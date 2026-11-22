
const {
  generateWithGroq,
} = require("./providers/groq");

async function generateAIResponse({
  generateWithGemini,
  systemInstruction,
  contents,
  hasImages,
}) {
  try {
    // Primary provider: Gemini
    const answer = await generateWithGemini({
      systemInstruction,
      contents,
    });

    if (!answer || !answer.trim()) {
      throw new Error("Gemini returned an empty response.");
    }

    console.log("AI Provider: Gemini");

    return {
      answer,
      provider: "gemini",
    };

  } catch (geminiError) {
    const status = Number(
      geminiError?.status ||
      geminiError?.statusCode
    );

    const message = geminiError?.message || "";

    const isTemporaryFailure =
      [408, 429, 500, 502, 503, 504].includes(status) ||
      /ECONNRESET|ETIMEDOUT|EAI_AGAIN|ECONNREFUSED/.test(
        geminiError?.code || ""
      ) ||
      /\b(408|429|500|502|503|504)\b/.test(message);

    // Groq currently supports text only in our adapter.
    if (hasImages || !isTemporaryFailure) {
      throw geminiError;
    }

    console.warn(
      "Gemini temporarily unavailable. Trying Groq..."
    );

    // Fallback provider: Groq
    const answer = await generateWithGroq({
      systemInstruction,
      contents,
    });

    if (!answer || !answer.trim()) {
      throw new Error("Groq returned an empty response.");
    }

    console.log("AI Provider: Groq (Fallback)");

    return {
      answer,
      provider: "groq",
    };
  }
}

module.exports = {
  generateAIResponse,
};
