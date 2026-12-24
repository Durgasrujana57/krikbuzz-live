
import Database from "better-sqlite3";

let db: Database.Database | null = null;

export function getDb() {
  if (!db) {
    db = new Database(":memory:"); // In-memory: resets on cold start, fine for demo

    db.exec(`
      CREATE TABLE IF NOT EXISTS matches (
        id TEXT PRIMARY KEY,
        team_a TEXT NOT NULL,
        team_b TEXT NOT NULL,
        score INTEGER DEFAULT 0,
        wickets INTEGER DEFAULT 0,
        overs INTEGER DEFAULT 0,
        balls INTEGER DEFAULT 0,
        updated_at INTEGER
      );

      CREATE TABLE IF NOT EXISTS balls (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        match_id TEXT NOT NULL,
        over_number INTEGER NOT NULL,
        ball_number INTEGER NOT NULL,
        runs INTEGER NOT NULL,
        is_wicket INTEGER DEFAULT 0,
        commentary TEXT,
        created_at INTEGER
      );

      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'fan',
        created_at INTEGER
      );
    `);
  }

  return db;
}
