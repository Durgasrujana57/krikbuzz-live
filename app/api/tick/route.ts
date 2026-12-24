
import { NextResponse } from "next/server";
import { generateBall } from "@/lib/simulator";
import { seedMatch } from "@/lib/seed";

export async function POST() {
  try {
    // Initialize demo match
    seedMatch();

    // Generate next ball
    const result = await generateBall("demo");

    if (!result) {
      return NextResponse.json(
        { ok: false, error: "Match not found" },
        { status: 404 }
      );
    }

    // Return complete ball and match information
    return NextResponse.json({
      ok: true,
      ball: {
        runs: Number(result.runs ?? 0),
        wicket: Boolean(result.wicket),
        commentary: result.commentary ?? "Ball completed.",
        overNumber: Number(result.overNumber ?? 0),
        ballNumber: Number(result.ballNumber ?? 0),
        source: result.source ?? "template",

        // Updated scoreboard fields
        score: Number(result.score ?? 0),
        wickets: Number(result.wickets ?? 0),
        overs: Number(result.overs ?? 0),
        balls: Number(result.balls ?? 0),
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
