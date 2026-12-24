// Provider adapter: works with any OpenAI-compatible endpoint.
// Set these in .env.local and Vercel env vars:
//   AI_API_KEY, AI_BASE_URL (optional), AI_MODEL (optional)

const AI_API_KEY = process.env.AI_API_KEY ?? "";
const AI_BASE_URL = process.env.AI_BASE_URL ?? "https://api.groq.com/openai/v1";
const AI_MODEL = process.env.AI_MODEL ?? "llama-3.1-8b-instant";

export async function callLLM(
  system: string,
  user: string,
  timeoutMs = 4000
): Promise<string | null> {
  if (!AI_API_KEY) return null; // no key configured → caller uses fallback

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${AI_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${AI_API_KEY}`,
      },
      body: JSON.stringify({
        model: AI_MODEL,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        max_tokens: 60,
        temperature: 0.7,
      }),
      signal: controller.signal,
    });

    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    return typeof text === "string" && text.trim() ? text.trim() : null;
  } catch {
    return null; // timeout, network error, bad JSON → caller uses fallback
  } finally {
    clearTimeout(timer);
  }
}