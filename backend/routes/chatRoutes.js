
import express from "express";
import { askQuestion } from "../../chatbot-backend/chat/ask-question.js";

const router = express.Router();

// handle incoming POST /api/chat requests from the chatbot frontend
router.post("/", async (req, res) => {
    // extract the user's question from the JSON request body
    const message = req.body?.message;

    // check that the user provided a valid question (reject missing, non-string, or whitespace-only messages)
    if (typeof message !== "string" || !message.trim()) {
        return res.status(400).json({
            error: "Please provide a message.",
        });
    }

    // limit message length to avoid large LLM requests
    if (message.length > 2000) {
        return res.status(400).json({
            error: "Your message is too long.",
        });
    }

    try {
        // call RAG pipeline to get chatbot response, and wait for the generated answer and retrieved source documents
        const result = await askQuestion(message.trim());

        // map sources to the format expected by the frontend (title, url)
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
        });

        // return the response (conversationId is null for now, but change it once we have conversation history)
        return res.json({
            conversationId: null,
            answer: result.response,
            sources,
        });

    } catch (error) {
        // log error for debugging 
        console.error("Chatbot error:", error);

        // log error and return generic failure response to the frontend
        return res.status(502).json({
            error: "Unable to generate a response right now.",
        });
    }
});

export default router;