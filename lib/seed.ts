
import bcrypt from "bcryptjs";
import { getDb } from "./db";

export function seedMatch() {
  const db = getDb();

  const existing = db
    .prepare("SELECT id FROM matches WHERE id = ?")
    .get("demo");

  if (!existing) {
    db.prepare(
      `INSERT INTO matches
       (id, team_a, team_b, score, wickets, overs, balls, updated_at)
       VALUES (?, ?, ?, 0, 0, 0, 0, ?)`
    ).run("demo", "India", "Australia", Date.now());
  }

  return db.prepare("SELECT * FROM matches WHERE id = ?").get("demo");
}

export function seedAdmin() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) return; // No environment variables → skip

  const db = getDb();

  const existing = db
    .prepare("SELECT id FROM users WHERE email = ?")
    .get(email);

  if (existing) return; // Already seeded

  const hash = bcrypt.hashSync(password, 10);

  db.prepare(
    `INSERT INTO users
     (email, password_hash, role, created_at)
     VALUES (?, ?, 'admin', ?)`
  ).run(email, hash, Date.now());
}
