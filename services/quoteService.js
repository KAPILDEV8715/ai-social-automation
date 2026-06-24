
import { getGeminiClient } from "../config/gemini.js";

function extractJsonFromText(text) {
  try {
    return JSON.parse(text);
  } catch {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start === -1 || end === -1) {
      throw new Error(`Failed to parse JSON from Gemini. Raw: ${text}`);
    }
    return JSON.parse(text.slice(start, end + 1));
  }
}

function isRetryableGeminiError(err) {
  const msg = String(err?.message || err || "");
  return /503|UNAVAILABLE|high demand|temporarily unavailable/i.test(msg);
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function generateQuote({ niche = "motivation" } = {}) {
  const ai = getGeminiClient();


  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  const prompt = `
Generate a unique motivational quote for the niche: ${niche}.

Return ONLY valid JSON (no markdown) with this exact schema:
{
  "quote": "...",
  "caption": "...",
  "hashtags": ["...", "..."]
}

Rules:
- quote: 8-18 words, no emojis
- caption: 1-2 short sentences
- hashtags: 6-12 lowercase hashtags, no duplicates
`.trim();

  const maxAttempts = Number(process.env.GEMINI_MAX_ATTEMPTS || 5);
  let lastErr;

  const allowFallback =
    String(process.env.GEMINI_ALLOW_FALLBACK || "").toLowerCase() === "true";

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {

    try {
      const result = await ai.models.generateContent({
        model,
        contents: [{ role: "user", parts: [{ text: prompt }] }]
      });

      const text =
        result?.response?.text?.() ??
        result?.response?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") ??
        "";

      // If the provider returns empty response while retrying, treat as retryable.
      if (!text || !text.trim()) {
        throw new Error("Gemini returned empty response text");
      }

      const data = extractJsonFromText(text);

      if (!data.quote || !data.caption || !Array.isArray(data.hashtags)) {
        throw new Error("Gemini response did not match expected schema");
      }

      return data;
    } catch (err) {
      lastErr = err;
      const retryable = isRetryableGeminiError(err) || /empty response/i.test(String(err?.message || err));
      if (!retryable || attempt === maxAttempts) break;

      const backoffMs = Math.min(30000, 1000 * 2 ** (attempt - 1));
      console.warn(`[Gemini] attempt ${attempt}/${maxAttempts} failed. Retrying in ${backoffMs}ms...`);
      await sleep(backoffMs);
    }
  }

  // Optional fallback so the rest of Phase 1 can still be generated offline.
  if (String(process.env.GEMINI_ALLOW_FALLBACK || "").toLowerCase() === "true") {
    console.warn("[Gemini] Falling back to static quote (GEMINI_ALLOW_FALLBACK=true)");
    return {
      quote: "Discipline builds the future that motivation only imagines.",
      caption: "Stay consistent—your results are coming.",
      hashtags: ["discipline", "motivation", "consistency", "mindset", "success", "growth"]
    };
  }

  throw lastErr;

}


