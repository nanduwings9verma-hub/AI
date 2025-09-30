import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const MODEL_NAME = "gemini-2.5-flash";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${GEMINI_API_KEY}`;
// Store conversation in memory (per session)
let conversation = [];

app.post("/chat", async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: "Message is required" });

  try {
    // Push user message into conversation
    conversation.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await fetch(GEMINI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: conversation,   // ✅ Send full history
        generationConfig: {
          maxOutputTokens: 512,
          temperature: 0.7
        }
      })
    });

    const data = await response.json();
    console.log("Gemini API Response:", JSON.stringify(data, null, 2));

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "⚠️ No reply generated.";

    // Push model reply into conversation
    conversation.push({
      role: "model",
      parts: [{ text: reply }]
    });

    res.json({ reply });
  } catch (err) {
    console.error("Error calling Gemini API:", err);
    res.status(500).json({ error: err.message });
  }
});


app.listen(5000, () => console.log("Server running on 5000"));
