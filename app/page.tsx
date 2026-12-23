export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      <div className="max-w-md mx-auto px-4 py-6">
        <header className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold tracking-tight">
            Krik<span className="text-emerald-400">buzz</span> Live
          </h1>
          <span className="text-xs px-2 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
            DEMO DATA
          </span>
        </header>

        <section className="rounded-xl bg-zinc-900 border border-zinc-800 p-5">
          <p className="text-sm text-zinc-400 mb-1">India vs Australia (Demo)</p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold">156/4</span>
            <span className="text-sm text-zinc-400">(18.2 ov)</span>
          </div>
          <p className="text-xs text-zinc-500 mt-2">
            Simulated live match — scores update every few seconds
          </p>
        </section>
      </div>
    </main>
  );
}