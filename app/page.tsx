"use client";

import { useEffect, useRef, useState } from "react";

type Ball = {
  runs: number;
  wicket: boolean;
  commentary: string;
  overNumber: number;
  ballNumber: number;
  source?: "ai" | "template";
  score: number;
  wickets: number;
  overs: number;
  balls: number;
};

type MatchState = {
  score: number;
  wickets: number;
  overs: number;
  balls: number;
};

export default function Home() {
  const [match, setMatch] = useState<MatchState>({
    score: 0,
    wickets: 0,
    overs: 0,
    balls: 0,
  });

  const [commentary, setCommentary] = useState<string[]>([]);
  const [connected, setConnected] = useState(false);

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [asking, setAsking] = useState(false);

  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Automatic ball updates every 4 seconds
  useEffect(() => {
    let active = true;
    let busy = false;

    const tick = async () => {
      if (busy || !active) return;
      busy = true;

      try {
        const res = await fetch("/api/tick", {
          method: "POST",
        });

        if (!res.ok) {
          throw new Error("Failed to fetch next ball");
        }

        const data = await res.json();
        const ball: Ball | null = data.ball;

        if (!active || !ball) return;

        setConnected(true);

        // Use backend match values
        setMatch({
          score: ball.score,
          wickets: ball.wickets,
          overs: ball.overs,
          balls: ball.balls,
        });

        // Update commentary
        setCommentary((prev) => [
          `${ball.overNumber}.${ball.ballNumber} — ${ball.commentary}`,
          ...prev.slice(0, 19),
        ]);
      } catch (error) {
        console.error("Tick error:", error);
        setConnected(false);
      } finally {
        busy = false;
      }
    };

    tick();
    tickRef.current = setInterval(tick, 4000);

    return () => {
      active = false;
      if (tickRef.current) {
        clearInterval(tickRef.current);
      }
    };
  }, []);

  // Ask AI about the match
  const ask = async () => {
    if (!question.trim() || asking) return;

    setAsking(true);
    setAnswer("");

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Request failed");
      }

      setAnswer(data.answer || "No answer received.");
    } catch (error) {
      console.error("AI assistant error:", error);
      setAnswer("Unable to get an AI response. Please try again.");
    } finally {
      setAsking(false);
    }
  };

  const last6 = commentary.slice(0, 6);
  const totalBalls = match.overs * 6 + match.balls;
  const runRate =
    totalBalls > 0 ? (match.score / (totalBalls / 6)).toFixed(2) : "0.00";

  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      {/* Ambient background glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-150 h-150 rounded-full bg-emerald-500/10 blur-3xl" />
      </div>

      <div className="relative max-w-md mx-auto px-4 py-6">
        {/* Header */}
        <header className="flex items-center justify-between mb-5">
          <h1 className="text-2xl font-bold tracking-tight">
            Krik<span className="text-emerald-400">buzz</span> Live
          </h1>

          <div className="flex items-center gap-2">
            <a
              href="/auth"
              className="text-xs px-2.5 py-1.5 rounded-full bg-zinc-900 text-zinc-300 border border-zinc-700 hover:border-emerald-500 transition"
            >
              Login
            </a>

            <span className="text-[10px] px-2 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
              DEMO
            </span>
          </div>
        </header>

        {/* Broadcast Scoreboard */}
        <section className="rounded-2xl overflow-hidden border border-zinc-800 bg-linear-to-b from-zinc-900 to-zinc-950 mb-4">
          {/* Top bar */}
          <div className="flex items-center justify-between px-4 py-2 bg-zinc-900/80 border-b border-zinc-800">
            <span className="text-xs text-zinc-400">
              India vs Australia (Demo)
            </span>
            <span className="flex items-center gap-1.5 text-xs text-emerald-400">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              {connected ? "LIVE" : "RECONNECTING"}
            </span>
          </div>

          {/* Score */}
          <div className="px-5 py-5">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-zinc-500 mb-1">
                  India
                </p>
                <p className="text-4xl font-extrabold tabular-nums">
                  {match.score}
                  <span className="text-zinc-500 text-2xl">
                    /{match.wickets}
                  </span>
                </p>
              </div>

              <div className="text-right">
                <p className="text-[10px] uppercase tracking-widest text-zinc-500 mb-1">
                  Overs
                </p>
                <p className="text-xl font-semibold tabular-nums text-zinc-300">
                  {match.overs}.{match.balls}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between mt-3 text-xs">
              <span className="text-zinc-500">Run rate</span>
              <span className="text-emerald-400 font-semibold tabular-nums">
                {runRate}
              </span>
            </div>
          </div>

          {/* Last 6 balls strip */}
          {last6.length > 0 && (
            <div className="px-4 py-3 border-t border-zinc-800 bg-zinc-900/40">
              <p className="text-[10px] uppercase tracking-widest text-zinc-500 mb-2">
                Last 6 balls
              </p>
              <div className="flex gap-1.5">
                {[...last6].reverse().map((line, i) => {
                  const isWicket = line.includes("OUT");
                  const isSix = line.includes("SIX");
                  const isFour = line.includes("FOUR");
                  const isDot = line.includes("Dot");

                  const cls = isWicket
                    ? "bg-red-500/20 text-red-400 border-red-500/40"
                    : isSix
                    ? "bg-purple-500/20 text-purple-300 border-purple-500/40"
                    : isFour
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                    : isDot
                    ? "bg-zinc-800 text-zinc-500 border-zinc-700"
                    : "bg-zinc-800 text-zinc-300 border-zinc-700";

                  const label = isWicket
                    ? "W"
                    : isSix
                    ? "6"
                    : isFour
                    ? "4"
                    : isDot
                    ? "•"
                    : line.match(/\d+/)?.[0] ?? "·";

                  return (
                    <span
                      key={i}
                      className={`w-7 h-7 rounded-full border flex items-center justify-center text-xs font-bold ${cls}`}
                    >
                      {label}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Commentary Timeline */}
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 mb-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-zinc-300">
              Ball-by-ball
            </h2>
            <span className="text-[10px] text-zinc-600">updates every 4s</span>
          </div>

          {commentary.length === 0 ? (
            <p className="text-sm text-zinc-500">Waiting for first ball…</p>
          ) : (
            <ul className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {commentary.map((line, i) => {
                const isWicket = line.includes("OUT");
                const isBoundary =
                  line.includes("FOUR") || line.includes("SIX");
                const bar = isWicket
                  ? "border-red-500"
                  : isBoundary
                  ? "border-emerald-500"
                  : "border-zinc-700";

                return (
                  <li
                    key={i}
                    className={`text-sm text-zinc-200 pl-3 border-l-2 ${bar} py-0.5`}
                  >
                    {line}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* AI Assistant Dock */}
        <section className="rounded-2xl border border-emerald-500/20 bg-linear-to-b from-emerald-500/5 to-transparent p-4">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs font-semibold text-emerald-400">
              ✦ AI Match Assistant
            </span>
          </div>

          {/* Quick chips */}
          <div className="flex gap-1.5 mb-3 flex-wrap">
            {["Current score?", "Run rate?", "Last wicket?"].map((q) => (
              <button
                key={q}
                onClick={() => setQuestion(q)}
                className="text-[11px] px-2.5 py-1 rounded-full bg-zinc-900 border border-zinc-700 text-zinc-400 hover:border-emerald-500 hover:text-emerald-300 transition"
              >
                {q}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") ask();
              }}
              placeholder="Ask about this match..."
              className="flex-1 min-w-0 bg-zinc-900 rounded-lg px-3 py-2 text-sm outline-none border border-zinc-700 focus:border-emerald-500"
            />

            <button
              onClick={ask}
              disabled={asking || !question.trim()}
              className="bg-emerald-600 hover:bg-emerald-500 px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50 transition"
            >
              {asking ? "..." : "Ask"}
            </button>
          </div>

          {answer && (
            <div className="text-sm text-zinc-200 mt-3 bg-zinc-900 border border-emerald-500/20 p-3 rounded-lg">
              {answer}
            </div>
          )}
        </section>

        <footer className="text-center text-[10px] text-zinc-700 mt-6">
          Krikbuzz Live · AI-powered cricket simulation
        </footer>
      </div>
    </main>
  );
}