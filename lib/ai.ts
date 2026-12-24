// Provider adapter: works with any OpenAI-compatible endpoint.
// Set these in .env.local and Vercel env vars:
//   AI_API_KEY, AI_BASE_URL (optional), AI_MODEL (optional)

const AI_API_KEY = process.env.AI_API_KEY ?? "";
const AI_BASE_URL = process.env.AI_BASE_URL ?? "https://api.groq.com/openai/v1";
const AI_MODEL = process.env.AI_MODEL ?? "openai/gpt-oss-120b";

export async function callLLM(
  system: string,
  user: string,
  timeoutMs = 12000
): Promise<string | null> {
  if (!AI_API_KEY) {
    console.error("callLLM: AI_API_KEY missing");
    return null;
  }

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
        max_tokens: 80,
        temperature: 0.7,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      console.error("callLLM HTTP error:", res.status, text.slice(0, 200));
      return null;
    }

    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    return typeof text === "string" && text.trim() ? text.trim() : null;
  } catch (e: any) {
    console.error("callLLM failed:", e?.name, e?.message);
    return null;
  } finally {
    clearTimeout(timer);
  }
}