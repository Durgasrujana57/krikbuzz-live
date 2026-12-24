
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

  if (!match) {
    console.error("Match not found:", matchId);
    return null;
  }

  const outcome = pickOutcome();
  const wicket = !!outcome.wicket;

  // Calculate next ball
  let balls = Number(match.balls) + 1;
  let overs = Number(match.overs);

  if (balls >= 6) {
    balls = 0;
    overs += 1;
  }

  const overNumber = overs + 1;
  const ballNumber = balls === 0 ? 6 : balls;

  // Generate fallback commentary
  const fallback = templateCommentary(
    outcome.runs,
    wicket,
    overNumber,
    ballNumber
  );

  // Generate AI commentary
  let aiText: string | null = null;

  try {
    aiText = await callLLM(
      "You are a live cricket commentator. Reply with ONE short line (max 20 words). No quotes, no extra text.",
      `Score: ${match.score}/${match.wickets}, ball ${overNumber}.${ballNumber}, outcome: ${
        wicket ? "WICKET" : outcome.runs + " run(s)"
      }.`
    );
  } catch (error) {
    console.error("AI commentary failed:", error);
  }

  const commentary = aiText?.trim() || fallback;

  // Calculate updated match score
  const score = Number(match.score) + outcome.runs;
  const wickets = Number(match.wickets) + (wicket ? 1 : 0);

  // Save ball and update score together
  const saveBall = db.transaction(() => {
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

    db.prepare(
      `UPDATE matches
       SET score = ?, wickets = ?, overs = ?, balls = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      score,
      wickets,
      overs,
      balls,
      Date.now(),
      matchId
    );
  });

  saveBall();

  return {
    runs: outcome.runs,
    wicket,
    commentary,
    overNumber,
    ballNumber,
    source: aiText?.trim() ? "ai" : "template",
    overs,
    balls,
    score,
    wickets,
  };
}
