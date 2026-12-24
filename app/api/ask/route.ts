import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { callLLM } from "@/lib/ai";

export async function POST(req: Request) {
  const { question } = await req.json();
  if (!question || typeof question !== "string") {
    return NextResponse.json({ error: "question required" }, { status: 400 });
  }

  const db = getDb();
  const match = db.prepare("SELECT * FROM matches WHERE id = ?").get("demo");
  const recentBalls = db
    .prepare("SELECT over_number, ball_number, runs, is_wicket, commentary FROM balls WHERE match_id = ? ORDER BY id DESC LIMIT 12")
    .all("demo");

  const context = JSON.stringify({ match, recentBalls });

  const answer = await callLLM(
    "You are a cricket analyst. Answer ONLY using the provided match context. If the answer is not in the context, say 'Not enough data in the current match context.' Keep it under 40 words.",
    `Context: ${context}\nQuestion: ${question}`
  );

  return NextResponse.json({
    answer: answer ?? "AI is unavailable right now. Try again in a moment.",
    grounded: !!answer,
  });
}