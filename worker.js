export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    const json = (data, status = 200) =>
      new Response(JSON.stringify(data), {
        status,
        headers: {
          "Content-Type": "application/json; charset=utf-8"
        }
      });

    if (url.pathname === "/api/status") {
      return json({ status: "STAR26 online" });
    }

    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        if (!env.OPENAI_API_KEY) {
          return json({ error: "API key не настроен" }, 500);
        }

        const body = await request.json();
        const message = body.message;

        if (!message || typeof message !== "string") {
          return json({ error: "Введите сообщение" }, 400);
        }

        const history = Array.isArray(body.history)
          ? body.history.slice(-12).filter(item =>
              ["user", "assistant"].includes(item.role) &&
              typeof item.content === "string"
            )
          : [];

        const response = await fetch(
          "https://api.openai.com/v1/responses",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${env.OPENAI_API_KEY}`
            },
            body: JSON.stringify({
              model: env.OPENAI_MODEL || "gpt-5.5",
              instructions: "Ты STAR26 — умный, дружелюбный ИИ-помощник. Отвечай понятно и полезно на языке пользователя.",
              input: [
                ...history,
                { role: "user", content: message.slice(0, 10000) }
              ]
            })
          }
        );

        const result = await response.json();

        if (!response.ok) {
          console.error("OpenAI error:", result);
          return json({
            error: result.error?.message || "Ошибка OpenAI API"
          }, response.status);
        }

        const reply = result.output_text ||
          result.output?.flatMap(item => item.content || [])
            .filter(item => item.type === "output_text")
            .map(item => item.text).join("") ||
          "Не удалось получить ответ.";

        return json({ reply });

      } catch (error) {
        console.error(error);
        return json({
          error: "Ошибка STAR26: " + error.message
        }, 500);
      }
    }

    return env.ASSETS.fetch(request);
  }
};
