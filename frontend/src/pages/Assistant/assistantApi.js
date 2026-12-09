import { mockReply } from "./assistantMockData";

/* ---------------- Settings: the only things to change ---------------- */
const USE_MOCK = false;           // true = test data, false = real backend
const API_URL = "/api/chat";     // your Express route (use a full origin if the API is on another domain)
const AUTH_TOKEN_KEY = "token";  // localStorage key for your login token; null if you only use cookies

/*
  Backend contract
  POST API_URL
    request : { message: string, conversationId: string | null }
    response: { conversationId: string,
                answer: string,   // [1], [2] mark sources; lines starting "- " become bullets
                sources: [{ title: string, url: string }] }   // [] if nothing was retrieved
    errors  : any non-2xx, optionally { error: "message shown to the user" }
*/
export async function sendMessage({ message, conversationId, signal, onToken, onComplete }) {
  if (USE_MOCK) return mockReply({ message, conversationId, signal });

  const headers = { "Content-Type": "application/json" };
  const token = readToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(API_URL, {
    method: "POST",
    headers,
    credentials: "include",
    body: JSON.stringify({ message, conversationId: conversationId ?? null }),
    signal,
  });

  if (!res.ok) {
    let detail = "";
    try {
      detail = (await res.json()).error || "";
    } catch {
      /* no JSON body */
    }
    throw new Error(detail || `Request failed (${res.status})`);
  }

  // verify response stream is readable
  if (!res.body)
    throw new Error("Response body is not readable.");

  // read streamed response from backend
  const reader = res.body.getReader();
  const decoder = new TextDecoder(); // for decoding the byte stream as string
  
  let buffer = "";

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break; // when res.end() is called

      // Decode incoming bytes as string and add to buffer
      buffer += decoder.decode(value, { stream: true });

      // split complete event objects by newlines
      // event is { token: string } OR { done: true, conversationId, sources }
      // OR {error: string} for error
      const events = buffer.split("\n\n");

      // store the last (potentially incomplete event) for evaluation later
      buffer = events.pop();

      for (const event of events) {
        const dataLine = event.split("\n").find(line => line.startsWith("data: "));

        // skip invalid events without "data: " prefix
        if (!dataLine) continue;

        // read data object (ignoring data: prefix)
        const data = JSON.parse(dataLine.slice(6));

        if (data.error)
          throw new Error(data.error);

        if (data.token !== undefined)
          onToken?.(data.token); // call onToken with the token

        if (data.done)
          onComplete?.({
            conversationId: data.conversationId,
            sources: data.sources,
          });
      }
    }

    // flush remaining bytes from decoder
    buffer += decoder.decode();

  } finally {
    // indicate that this thread is done reading the stream
    reader.releaseLock();
  }
}

function readToken() {
  try {
    return AUTH_TOKEN_KEY ? localStorage.getItem(AUTH_TOKEN_KEY) : null;
  } catch {
    return null;
  }
}