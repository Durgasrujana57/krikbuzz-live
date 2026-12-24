
import { NextResponse } from "next/server";
import { generateBall } from "@/lib/simulator";
import { seedMatch } from "@/lib/seed";

export async function POST() {
  try {
    seedMatch();

    // Wait for the ball generation to finish
    const result = await generateBall("demo");

    if (!result) {
      return NextResponse.json(
        { ok: false, error: "Match not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      ball: {
        runs: Number(result.runs ?? 0),
        wicket: Boolean(result.wicket),
        commentary: result.commentary ?? "Ball completed.",
        overNumber: Number(result.overNumber ?? 0),
        ballNumber: Number(result.ballNumber ?? 0),
        source: result.source ?? "template",
      },
    });
  } catch (error) {
    console.error("Tick API error:", error);

    return NextResponse.json(
      { ok: false, error: "Failed to generate ball" },
      { status: 500 }
    );
  }
}
