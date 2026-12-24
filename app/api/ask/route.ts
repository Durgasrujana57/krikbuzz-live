import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { callLLM } from "@/lib/ai";
import { seedMatch } from "@/lib/seed";

export async function POST(req: Request) {
  try {
    const { question } = await req.json();

    if (!question || typeof question !== "string") {
      return NextResponse.json(
        { error: "question required" },
        { status: 400 }
      );
    }

    // Ensure demo match exists on cold-start serverless instances
    seedMatch();

    const db = getDb();
    const match = db
      .prepare("SELECT * FROM matches WHERE id = ?")
      .get("demo");

    const recentBalls = db
      .prepare(
        `SELECT over_number, ball_number, runs, is_wicket, commentary
         FROM balls
         WHERE match_id = ?
         ORDER BY id DESC
         LIMIT 12`
      )
      .all("demo");

    const context = JSON.stringify({
      match: match ?? {
        id: "demo",
        team_a: "India",
        team_b: "Australia",
        score: 0,
        wickets: 0,
        overs: 0,
        balls: 0,
      },
      recentBalls,
    });

    const answer = await callLLM(
      "You are a cricket analyst. Answer ONLY using the provided match context. If the answer is not in the context, say 'Not enough data in the current match context.' Keep it under 40 words.",
      `Context: ${context}\nQuestion: ${question}`
    );

    return NextResponse.json({
      answer: answer ?? "AI is unavailable right now. Try again in a moment.",
      grounded: !!answer,
    });
  } catch (error: any) {
    console.error("ASK route error:", error?.message ?? error);
    return NextResponse.json(
      {
        error: "Internal server error",
        answer: "Something went wrong while processing your question.",
        grounded: false,
      },
      { status: 500 }
    );
  }
}