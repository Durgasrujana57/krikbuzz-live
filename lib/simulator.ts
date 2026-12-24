
import { getDb } from "./db";
import { callLLM } from "./ai";

const RUN_OUTCOMES = [
  { runs: 0, weight: 35 },
  { runs: 1, weight: 30 },
  { runs: 2, weight: 12 },
  { runs: 4, weight: 12 },
  { runs: 6, weight: 6 },
  { runs: 0, weight: 5, wicket: true },
];

function pickOutcome() {
  const total = RUN_OUTCOMES.reduce((s, o) => s + o.weight, 0);
  let r = Math.random() * total;

  for (const o of RUN_OUTCOMES) {
    r -= o.weight;
    if (r <= 0) return o;
  }

  return RUN_OUTCOMES[0];
}

function templateCommentary(
  runs: number,
  wicket: boolean,
  over: number,
  ball: number
) {
  if (wicket) return `OUT! Big wicket in over ${over}.${ball}.`;
  if (runs === 6) return "SIX! Clean strike over the ropes.";
  if (runs === 4) return "FOUR! Found the gap beautifully.";
  if (runs === 0) return "Dot ball, good pressure from the bowler.";

  return `${runs} run${runs > 1 ? "s" : ""} taken.`;
}

export async function generateBall(matchId = "demo") {
  const db = getDb();

  const match = db
    .prepare("SELECT * FROM matches WHERE id = ?")
    .get(matchId) as any;

  if (!match) return null;

  const outcome = pickOutcome();
  const wicket = !!outcome.wicket;

  // Advance ball counter
  let balls = match.balls + 1;
  let overs = match.overs;

  if (balls >= 6) {
    balls = 0;
    overs += 1;
  }

  const overNumber = overs + 1;
  const ballNumber = balls;

  const fallback = templateCommentary(
    outcome.runs,
    wicket,
    overNumber,
    ballNumber
  );

  // Generate AI commentary
  const aiText = await callLLM(
    "You are a live cricket commentator. Reply with ONE short line (max 20 words). No quotes, no extra text.",
    `Score: ${match.score}/${match.wickets}, ball ${overNumber}.${ballNumber}, outcome: ${
      wicket ? "WICKET" : outcome.runs + " run(s)"
    }.`
  );

  // Use template if AI fails
  const commentary = aiText?.trim() || fallback;

  // Save ball details
  db.prepare(
    `INSERT INTO balls
     (match_id, over_number, ball_number, runs, is_wicket, commentary, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    matchId,
    overNumber,
    ballNumber,
    outcome.runs,
    wicket ? 1 : 0,
    commentary,
    Date.now()
  );

  // Update match score
  db.prepare(
    `UPDATE matches
     SET score = ?, wickets = ?, overs = ?, balls = ?, updated_at = ?
     WHERE id = ?`
  ).run(
    match.score + outcome.runs,
    match.wickets + (wicket ? 1 : 0),
    overs,
    balls,
    Date.now(),
    matchId
  );

  return {
    runs: outcome.runs,
    wicket,
    commentary,
    overNumber,
    ballNumber,
    source: aiText?.trim() ? "ai" : "template",
  };
}
