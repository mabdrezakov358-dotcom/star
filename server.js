const express = require("express");
const OpenAI = require("openai");
const path = require("path");

const app = express();

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

const ai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  timeout: 60000,
  maxRetries: 2
});

app.get("/api/status", (req, res) => {
  res.json({ status: "STAR26 online" });
});

app.post("/api/chat", async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        error: "Введите сообщение"
      });
    }

    const safeHistory = Array.isArray(history)
      ? history.slice(-12).filter(item =>
          ["user", "assistant"].includes(item.role) &&
          typeof item.content === "string"
        )
      : [];

    const response = await ai.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5.5",
      instructions: "Ты STAR26 — умный, дружелюбный ИИ-помощник. Отвечай понятно и полезно на языке пользователя.",
      input: [
        ...safeHistory,
        { role: "user", content: message.slice(0, 10000) }
      ]
    });

    res.json({
      reply: response.output_text
    });

  } catch (error) {
    console.error("STAR26 API error:", error.message);

    res.status(500).json({
      error: "STAR26 временно не может ответить. Попробуйте ещё раз."
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("STAR26 запущен на порту " + PORT);
});
