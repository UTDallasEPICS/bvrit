
import express from "express";
import { askQuestion } from "../../chatbot-backend/chat/ask-question.js";

const GROUP_TOKENS = 1; // send tokens to frontend in groups of 1

const router = express.Router();

// handle incoming POST /api/chat requests from the chatbot frontend
router.post("/", async (req, res) => {
    // extract the user's question & conversation ID from the JSON request body
    const message = req.body?.message;
    const conversationId = req.body?.conversationId;

    // check that the user provided a valid question (reject missing, non-string, or whitespace-only messages)
    if (typeof message !== "string" || !message.trim()) {
        return res.status(400).json({
            error: "Please provide a message.",
        });
    }

    // validate conversation ID
    if (conversationId !== null && conversationId !== undefined && typeof conversationId !== "string")
        return res.status(400).json({
            error: "Invalid conversation ID. Must be a string, null, or undefined.",
        });

    // limit message length to avoid large LLM requests
    if (message.length > 2000) {
        return res.status(400).json({
            error: "Your message is too long.",
        });
    }

    // set response headers to indicate the response is streamed
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    try {
        // call RAG pipeline to get chatbot response, and wait for the generated answer and retrieved source documents
        let tokens = [];
        const result = await askQuestion(
            message.trim(),
            (token) => {
                tokens.push(token);
                if (tokens.length === GROUP_TOKENS) {
                    res.write(`data: ${JSON.stringify({ token: tokens.join("") })}\n\n`);
                    tokens = [];
                }
            },
            conversationId
        );
        
        // send remaining tokens
        if (tokens.length > 0)
            res.write(`data: ${JSON.stringify({ token: tokens.join("") })}\n\n`);

        // map sources to the format expected by the frontend (title, url)
        // also remove duplicate URLs
        const existingUrls = new Set();
        const sources = result.sources.map((source, index) => {
            // fallback title is for ex "Source 1" if the URL is invalid
            let title = `Source ${index + 1}`;

            try {
                // try to extract the hostname from the URL for a nicer title
                title = new URL(source.url).hostname;
            } catch {
                // use the fallback title if the URL is invalid
            }

            return {
                title,
                url: source.url,
            };
        }).filter((source) => {
            if (existingUrls.has(source.url)) return false;

            existingUrls.add(source.url);
            return true;
        });

        // send response last token 
        res.write(`data: ${
            JSON.stringify({
                done: true,
                conversationId: conversationId,
                sources: sources,
            })
        }\n\n`);

        // indicate stream end
        res.end();
    } catch (error) {
        // log error for debugging 
        console.error("Chatbot error:", error);

        // log error and return generic failure response to the frontend
        res.write(`data: ${JSON.stringify({ error: "Unable to generate a response right now."})}\n\n`);
        res.end();
    }
});

export default router;
