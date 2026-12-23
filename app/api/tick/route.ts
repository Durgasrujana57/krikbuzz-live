import { NextResponse } from "next/server";
import { generateBall } from "@/lib/simulator";
import { seedMatch } from "@/lib/seed";

export async function POST() {
  seedMatch();
  const result = generateBall("demo");
  return NextResponse.json({ ok: true, ball: result });
}