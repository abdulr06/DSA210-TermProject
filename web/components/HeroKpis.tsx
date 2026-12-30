interface Kpis {
  total_clips: number;
  playable_clips: number;
  total_seasons: number;
  total_matches: number;
  total_hours: number;
  total_views: number;
  prime_win_pct: number;
  post_win_pct: number;
  cadence_break_month: string;
}

export default function HeroKpis({ kpis }: { kpis: Kpis }) {
  const winLift = (kpis.post_win_pct - kpis.prime_win_pct).toFixed(2);

  const cards = [
    {
      label: "Win Rate After Quitting",
      value: `${kpis.prime_win_pct}% → ${kpis.post_win_pct}%`,
      sub: `+${winLift} pp across ${kpis.total_seasons} seasons (p = 0.0222)`,
      dot: "bg-emerald-400",
    },
    {
      label: "Cadence Structural Break",
      value: kpis.cadence_break_month,
      sub: "Lag-1 uploads → views r = 0.739 (p < 0.0001)",
      dot: "bg-rose-400",
    },
    {
      label: "Behavioral Separation",
      value: "0.969 / 0.711",
      sub: "Random Forest AUC (Clip / Unseen-session CV)",
      dot: "bg-blue-400",
    },
    {
      label: "Estimated Burnout Cost",
      value: "+18,446 views",
      sub: "+110.1% baseline Ridge (+77% to +143% band)",
      dot: "bg-amber-400",
    },
  ];

  return (
    <header className="border-b border-white/[0.08]">
      <div className="mx-auto max-w-6xl px-6 py-14 sm:py-20">
        <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-medium uppercase tracking-widest text-zinc-400">
          <span className="rounded-full border border-blue-400/25 bg-blue-500/10 px-3 py-1 font-semibold text-blue-300">
            DSA210 Term Project
          </span>
          <span className="text-zinc-600">•</span>
          <span>2018–2026 Multimodal Personal Study</span>
        </div>

        <h1 className="mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
          Why Do Gaming Creators Quit?
        </h1>

        <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
          An 8-year empirical autopsy combining{" "}
          <span className="font-medium text-zinc-100">
            {kpis.total_clips.toLocaleString()} local gameplay clips
          </span>{" "}
          ({kpis.playable_clips.toLocaleString()} playable),{" "}
          <span className="font-medium text-zinc-100">
            {kpis.total_matches.toLocaleString()} Fortnite matches
          </span>{" "}
          ({kpis.total_hours.toLocaleString()} hrs), and{" "}
          <span className="font-medium text-zinc-100">
            {kpis.total_views.toLocaleString()} YouTube views
          </span>{" "}
          to separate skill decline, algorithmic drops, and creative burnout.
        </p>

        <div className="mt-7 flex flex-wrap gap-3 text-sm">
          <a
            href="#simulator"
            className="rounded-lg bg-zinc-100 px-4 py-2.5 font-medium text-zinc-950 transition hover:bg-white"
          >
            Try Burnout Simulator
          </a>
          <a
            href="https://github.com/abdulr06/DSA210-TermProject"
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border border-white/12 bg-white/[0.04] px-4 py-2.5 font-medium text-zinc-200 transition hover:border-white/20 hover:bg-white/[0.08]"
          >
            GitHub Repo & Notebooks
          </a>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => (
            <div
              key={c.label}
              className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 transition hover:border-white/[0.15] hover:bg-white/[0.04]"
            >
              <div className="flex items-center gap-2">
                <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
                <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                  {c.label}
                </p>
              </div>
              <p className="mt-3 font-mono text-2xl font-semibold tracking-tight tabular-nums text-white">
                {c.value}
              </p>
              <p className="mt-1.5 text-xs leading-snug text-zinc-500">{c.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </header>
  );
}