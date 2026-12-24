
import { NextResponse } from "next/server";
import { generateBall } from "@/lib/simulator";
import { seedMatch } from "@/lib/seed";

export async function POST() {
  try {
    // Ensure demo match exists
    seedMatch();

    // Generate next ball with AI commentary
    const result = await generateBall("demo");

    if (!result) {
      return NextResponse.json(
        { ok: false, error: "Match not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      ball: result,
    });
  } catch (error) {
    console.error("Tick API error:", error);

    return NextResponse.json(
      { ok: false, error: "Failed to generate ball" },
      { status: 500 }
    );
  }
}
