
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

      setAnswer(
        "Unable to get an AI response. Please try again."
      );
    } finally {
      setAsking(false);
    }
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      <div className="max-w-md mx-auto px-4 py-6">

        {/* Header */}
        <header className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold tracking-tight">
            Krik<span className="text-emerald-400">buzz</span> Live
          </h1>

          <div className="flex items-center gap-2">
            <a
              href="/auth"
              className="text-xs px-2 py-1 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700 hover:border-emerald-500"
            >
              Login / Signup
            </a>

            <span className="text-xs px-2 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
              DEMO DATA
            </span>
          </div>
        </header>

        {/* Scoreboard */}
        <section className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 mb-4">

          <div className="flex items-center justify-between mb-1">
            <p className="text-sm text-zinc-400">
              India vs Australia (Demo)
            </p>

            <span
              className={`text-xs ${
                connected
                  ? "text-emerald-400"
                  : "text-red-400"
              }`}
            >
              ● {connected ? "Live" : "Reconnecting…"}
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold">
              {match.score}/{match.wickets}
            </span>

            <span className="text-sm text-zinc-400">
              ({match.overs}.{match.balls} ov)
            </span>
          </div>

          <p className="text-xs text-zinc-500 mt-2">
            Simulated live match — scores update every 4 seconds
          </p>
        </section>

        {/* Ball Commentary */}
        <section className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">

          <h2 className="text-sm font-semibold text-zinc-300 mb-3">
            Ball-by-ball commentary
          </h2>

          {commentary.length === 0 ? (
            <p className="text-sm text-zinc-500">
              Waiting for first ball…
            </p>
          ) : (
            <ul className="space-y-2 max-h-80 overflow-y-auto">
              {commentary.map((line, i) => (
                <li
                  key={i}
                  className="text-sm text-zinc-200 border-b border-zinc-800 pb-2"
                >
                  {line}
                </li>
              ))}
            </ul>
          )}

          {/* AI Match Assistant */}
          <div className="mt-4 pt-4 border-t border-zinc-800">

            <h3 className="text-sm font-semibold text-emerald-400 mb-3">
              AI Match Assistant
            </h3>

            <div className="flex gap-2">
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") ask();
                }}
                placeholder="Ask about this match..."
                className="flex-1 min-w-0 bg-zinc-800 rounded-lg px-3 py-2 text-sm outline-none border border-zinc-700 focus:border-emerald-500"
              />

              <button
                onClick={ask}
                disabled={asking || !question.trim()}
                className="bg-emerald-600 hover:bg-emerald-500 px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
              >
                {asking ? "..." : "Ask"}
              </button>
            </div>

            {answer && (
              <div className="text-sm text-zinc-300 mt-3 bg-zinc-800 p-3 rounded-lg">
                {answer}
              </div>
            )}
          </div>
        </section>

        {/* Footer */}
        <footer className="text-center text-xs text-zinc-600 mt-6">
          Krikbuzz Live · AI-powered cricket simulation
        </footer>

      </div>
    </main>
  );
}
