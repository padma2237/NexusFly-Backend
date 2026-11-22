

const Groq = require("groq-sdk");

const MODEL = "openai/gpt-oss-20b";

async function generateWithGroq({
  contents,
  systemInstruction,
}) {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is not configured.");
  }

  const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
  });

  const messages = [];

  if (systemInstruction) {
    messages.push({
      role: "system",
      content: systemInstruction,
    });
  }

  for (const item of contents) {
    const text = item.parts
      ?.filter((part) => part.text)
      .map((part) => part.text)
      .join("\n");

    if (!text) continue;

    messages.push({
      role: item.role === "model"
        ? "assistant"
        : "user",
      content: text,
    });
  }

  if (messages.length === (systemInstruction ? 1 : 0)) {
    throw new Error("No text content available for Groq.");
  }

  const completion =
    await groq.chat.completions.create({
      model: MODEL,
      messages,
    });

  return completion.choices[0]?.message?.content || "";
}

module.exports = {
  generateWithGroq,
};
