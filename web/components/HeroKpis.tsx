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
      label: "Win Rate Shift After Quitting",
      value: `${kpis.prime_win_pct}% -> ${kpis.post_win_pct}%`,
      sub: `+${winLift} pp across ${kpis.total_seasons} seasons (p = 0.0222)`,
      accent: "border-l-emerald-500",
    },
    {
      label: "Upload Cadence Structural Break",
      value: kpis.cadence_break_month,
      sub: "Lag-1 uploads -> views r = 0.739 (p < 0.0001)",
      accent: "border-l-rose-500",
    },
    {
      label: "Behavioral Regime Separation",
      value: "0.969 / 0.711",
      sub: "Random Forest AUC (Clip-level / Unseen-session CV)",
      accent: "border-l-blue-600",
    },
    {
      label: "Estimated Burnout Cost",
      value: "+18,446 views",
      sub: "+110.1% baseline Ridge counterfactual (+77% to +143% band)",
      accent: "border-l-amber-500",
    },
  ];

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-6 py-12 sm:py-16">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-700">
          <span className="rounded-full bg-blue-50 px-3 py-1">DSA210 Term Project</span>
          <span className="text-slate-400">•</span>
          <span className="text-slate-600">2018–2026 Multimodal Personal Study</span>
        </div>

        <h1 className="mt-4 max-w-3xl text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Why Do Gaming Creators Quit?
        </h1>

        <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600 sm:text-lg">
          An 8-year empirical autopsy combining{" "}
          <strong className="text-slate-900">{kpis.total_clips.toLocaleString()} local gameplay clips</strong>{" "}
          ({kpis.playable_clips.toLocaleString()} playable),{" "}
          <strong className="text-slate-900">{kpis.total_matches.toLocaleString()} Fortnite matches</strong>{" "}
          ({kpis.total_hours.toLocaleString()} hours), and{" "}
          <strong className="text-slate-900">{kpis.total_views.toLocaleString()} YouTube views</strong>{" "}
          to separate skill decline, algorithmic punishment, and creative burnout.
        </p>

        <div className="mt-6 flex flex-wrap gap-3 text-sm">
          <a
            href="#simulator"
            className="rounded-lg bg-blue-600 px-4 py-2.5 font-medium text-white shadow-sm transition hover:bg-blue-700"
          >
            Try Burnout Simulator
          </a>
          <a
            href="https://github.com/abdulr06/DSA210-TermProject"
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 font-medium text-slate-700 transition hover:bg-slate-50"
          >
            View GitHub Repo & Notebooks
          </a>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => (
            <div
              key={c.label}
              className={`rounded-xl border border-slate-200 border-l-4 ${c.accent} bg-slate-50/70 p-4`}
            >
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{c.label}</p>
              <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{c.value}</p>
              <p className="mt-1 text-xs leading-snug text-slate-600">{c.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </header>
  );
}