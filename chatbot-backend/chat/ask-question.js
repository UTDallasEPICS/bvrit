/**
 * This file contains the askQuestion function, which is used to send
 *  a request to our chat model using a RAG pipeline.
 *
 * The function first retrieves context for the user's prompt by embedding
 *  it and querying the vector database to find the most relevant sources.
 *
 * It then sends that retrieved context along with the system prompt and
 *  the user's prompt to our CHAT_MODEL. The CHAT_MODEL generates a response
 *  and that is returned to the user. If the onToken function is provided,
 *  askQuestion will call it with each new generated token as an argument
 *  as tokens are generated (allowing for streaming).
 *
 * The model will also send past conversation history to the model, which it
 *  tracks using the conversationId parameter. If askQuestion has been called
 *  before with the conversationId, it will account for those past conversations.
 * 
 * This file also handles storing message histories for ongoing conversations.
 *  It runs a cleanup operation every 1 minute to clean up expired conversations.
 */
import {
  OLLAMA_URL,
  EMBEDDING_MODEL,
  requestJSON,
  QDRANT_URL,
  COLLECTION,
  CHAT_MODEL,
} from "../utils/utils.js";
import { readFile } from "node:fs/promises";

const SYSTEM_PROMPT = (
  await readFile(new URL("./context/system-prompt.txt", import.meta.url))
).toString();
const DOCUMENT_FORMAT = (
  await readFile(new URL("./context/document-format.txt", import.meta.url))
).toString();

const MAX_RETRIEVED_DOCUMENTS = 3;
const MAX_SAVED_INTERACTIONS = 2; // save at most past 2 user questions + model responses

// conversation history expiry constants
const EXPIRATION_SEC = 60 * 60; // expire after 1 hour
const CLEANUP_INTERVAL_MS = 60 * 1000; // cleanup every minute

// track past interactions for each conversationId
// Map: conversationId: string --> {messages: {role: string, content: string}[], expiration: Date}
let conversation_histories = new Map();

/**
 * Given a user's prompt and conversation ID, returns the LLM's response.
 *  The chatbot response will account for past conversation history
 *  if the function has been called before with the same conversation ID
 *  within a given timeframe.
 * @param prompt string the user's prompt
 * @param onToken function a function that is called every time a token is
 *  generated
 * @param conversationId string the ID of the current conversation
 * @returns response with following format:
 * {
 *   response: string,
 *   sources: {
 *     id: string,
 *     url: string,
 *     text: string
 *   }[]
 * }
 */
export async function askQuestion(
  prompt,
  onToken = null,
  conversationId = null,
) {
  // START INITIAL TIMER (for logging performance to console)
  const startTime = performance.now();
  let ttft = undefined; // Time to First Token

  // 1: embed question
  const embedding = await requestJSON(OLLAMA_URL + "/api/embed", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: EMBEDDING_MODEL,
      input: prompt,
      // Fail on overlong input instead of embedding a silently truncated chunk.
      truncate: false,
    }),
  });

  // 2: query Qdrant to find relevant context DEBUG
  const context = await requestJSON(
    `${QDRANT_URL}/collections/${COLLECTION}/points/query`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: embedding.embeddings[0],
        with_payload: true,
        limit: MAX_RETRIEVED_DOCUMENTS,
      }),
    },
  );

  // 3: construct chat model prompt
  let messages = [
    {
      role: "system",
      content: SYSTEM_PROMPT,
    },
    ...(conversation_histories.get(conversationId) == undefined
      ? []
      : conversation_histories.get(conversationId).messages),
    {
      role: "user",
      content: prompt,
    },
    {
      role: "system",
      content:
        "Retrieved knowledge base content for the user's query:\n\n" +
        context.result.points
          .map((chunk, index) =>
            DOCUMENT_FORMAT.replace("$INDEX$", index + 1)
              .replace("$URL$", chunk.payload.source_url)
              .replace("$CONTENT$", chunk.payload.text),
          )
          .join("\n"),
    },
  ];

  // 4: Query Qwen through Ollama with streaming
  const generationTimeStart = performance.now();

  const llmResponse = await fetch(OLLAMA_URL + "/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: CHAT_MODEL,
      messages: messages,
      think: false,
      stream: true,
      keep_alive: "30m",
      options: {
        num_ctx: 8192,
        num_predict: 768,
        temperature: 0.3,
      },
    }),
  });

  if (!llmResponse.ok) {
    throw new Error(await llmResponse.text());
  }

  if (!llmResponse.body) {
    throw new Error("Ollama returned no response stream.");
  }

  const reader = llmResponse.body.getReader();
  const decoder = new TextDecoder();

  let buffer = "";
  let fullResponse = "";
  let doneReason = "";

  function processLine(line) {
    if (!line.trim()) return;

    const data = JSON.parse(line);

    if (data.message?.content) {
      const token = data.message.content;
      fullResponse += token;

      // Send each piece to the terminal immediately, if onToken is given
      if (typeof onToken === "function") {
        if (!ttft) ttft = (performance.now() - startTime) / 1000;
        onToken(token);
      }
    }

    if (data.done) {
      doneReason = data.done_reason;
    }
  }

  // Process Ollama's newline-delimited JSON stream
  while (true) {
    const { value, done } = await reader.read();

    if (done) break;

    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split("\n");
    buffer = lines.pop();

    for (const line of lines) {
      processLine(line);
    }
  }

  // Process any remaining response data
  buffer += decoder.decode();

  if (buffer.trim()) {
    processLine(buffer);
  }

  if (doneReason === "length") {
    console.warn("\nWarning: The LLM reached its generation limit.");
  }

  // CALCULATE TIME METRICS & PRINT
  const generationTime = (performance.now() - generationTimeStart) / 1000;

  console.log("\n\x1b[1;36mChatbot query time metrics:\x1b[m");
  console.log(
    "Run time: " + (performance.now() - startTime) / 1000 + " seconds",
  );
  console.log("Generation time: " + generationTime + " seconds");
  if (typeof onToken === "function")
    console.log("Time to first token: " + ttft + " seconds");

  // add most recent turn of the conversation to conversation_histories
  let existing_conversation = conversation_histories.get(conversationId);

  if (
    existing_conversation == undefined ||
    !Array.isArray(existing_conversation.messages)
  )
    conversation_histories.set(conversationId, {
      messages: [
        { role: "user", content: prompt },
        { role: "assistant", content: fullResponse },
      ],
      expiration: new Date(Date.now() + EXPIRATION_SEC * 1000),
    });
  else {
    existing_conversation.messages.push(
      { role: "user", content: prompt },
      { role: "assistant", content: fullResponse },
    );
    if (existing_conversation.messages.length > MAX_SAVED_INTERACTIONS * 2)
      existing_conversation.messages.splice(0, 2);

    existing_conversation.expiration = new Date(
      Date.now() + EXPIRATION_SEC * 1000,
    );
  }

  // Return the generated response and retrieved sources
  return {
    response: fullResponse,
    sources: context.result.points.map((point) => ({
      id: point.payload.chunk_id ?? point.id,
      url: point.payload.source_url,
      text: point.payload.text,
    })),
  };
}

/* --------------------------------------------------------------------------
          Expired conversation cleanup code
-------------------------------------------------------------------------- */

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
  second: "numeric",
  fractionalSecondDigits: 1,
  hour12: false,
  timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
});

/**
 * Cleans up expired conversations in conversation_histories.
 */
function cleanupExpiredConversations() {
  const now = Date.now();

  for (const [conversationId, conversation] of conversation_histories)
    if (conversation.expiration.getTime() <= now) {
      conversation_histories.delete(conversationId);
      console.log(
        `\x1b[1;31mDeleted conversation ${conversationId}\x1b[0;31m, which expired on ${dateFormatter.format(conversation.expiration)}\x1b[m\n`,
      );
    }
}

// run cleanup every CLEANUP_INTERVAL_MS milliseconds
setInterval(cleanupExpiredConversations, CLEANUP_INTERVAL_MS);
