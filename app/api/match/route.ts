import { NextResponse } from "next/server";
import { seedMatch } from "@/lib/seed";
import { getDb } from "@/lib/db";

export async function GET() {
  seedMatch(); // idempotent — safe to call every request
  const db = getDb();
  const match = db.prepare("SELECT * FROM matches WHERE id = ?").get("demo");
  return NextResponse.json(match);
}