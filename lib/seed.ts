import { getDb } from "./db";

export function seedMatch() {
  const db = getDb();
  const existing = db.prepare("SELECT id FROM matches WHERE id = ?").get("demo");
  if (!existing) {
    db.prepare(
      `INSERT INTO matches (id, team_a, team_b, score, wickets, overs, balls, updated_at)
       VALUES (?, ?, ?, 0, 0, 0, 0, ?)`
    ).run("demo", "India", "Australia", Date.now());
  }
  return db.prepare("SELECT * FROM matches WHERE id = ?").get("demo");
}