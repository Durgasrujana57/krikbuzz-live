
const AI_API_KEY = process.env.AI_API_KEY ?? "";
const AI_BASE_URL =
  (process.env.AI_BASE_URL ?? "https://api.groq.com/openai/v1").replace(/\/+$/, "");
const AI_MODEL = process.env.AI_MODEL ?? "openai/gpt-oss-20b";

export async function callLLM(
  system: string,
  user: string,
  timeoutMs = 20000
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
        max_tokens: 150,
        temperature: 0.7,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const errorText = await res.text().catch(() => "");
      console.error(
        "Groq API error:",
        res.status,
        errorText.slice(0, 500)
      );
      return null;
    }

    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;

    return typeof content === "string" && content.trim()
      ? content.trim()
      : null;
  } catch (error) {
    console.error("Groq request failed:", error);
    return null;
  } finally {
    clearTimeout(timer);
  }
}
