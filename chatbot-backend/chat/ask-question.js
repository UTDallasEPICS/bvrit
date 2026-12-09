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

/**
 * Returns response to prompt from LLM
 * @param prompt string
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
export async function askQuestion(prompt, onToken) {
  // START INITIAL TIMER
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

  // 3: construct system prompt
  let messages = [
    {
      role: "system",
      content: SYSTEM_PROMPT,
    },
    {
      role: "system",
      content:
        "Retrieved knowledge base content:\n\n" +
        context.result.points
          .map((chunk, index) =>
            DOCUMENT_FORMAT.replace("$INDEX$", index + 1)
              .replace("$URL$", chunk.payload.source_url)
              .replace("$CONTENT$", chunk.payload.text),
          )
          .join("\n"),
    },
    {
      role: "user",
      content: prompt,
    },
  ];
  
  // 4: Query Qwen through Ollama with streaming
  const generationTimeStart = performance.now();

  const llmResponse = await fetch(OLLAMA_URL + "/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: CHAT_MODEL,
      messages,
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
        if (!ttft)
          ttft = (performance.now() - startTime) / 1000;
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
    console.warn(
      "\nWarning: The LLM reached its generation limit."
    );
  }

  // CALCULATE TIME METRICS & PRINT
  const generationTime =
    (performance.now() - generationTimeStart) / 1000;

  console.log("\n\x1b[1;36mChatbot query time metrics:\x1b[m");
  console.log("Run time: " + (performance.now() - startTime) / 1000 + " seconds");
  console.log("Generation time: " + generationTime + " seconds");
  if (typeof onToken === "function") console.log("Time to first token: " + ttft + " seconds");

  // Return the generated response and retrieved sources
  return {
    response: fullResponse,
    sources: context.result.points.map((point) => ({
      id: point.payload.chunk_id ?? point.id,
      url: point.payload.source_url,
      text: point.payload.text,
    }))
  };
}
