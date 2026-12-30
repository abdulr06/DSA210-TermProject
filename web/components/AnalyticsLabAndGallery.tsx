"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from "react";

interface ClipBench {
  model: string;
  clip_auc: number;
  group_auc: number;
  no_size_auc: number;
}

interface YtBench {
  model: string;
  accuracy: number;
  f1: number;
  auc: number;
}

interface Props {
  mlBenchmarks: {
    clip_sessions: ClipBench[];
    youtube_breakout: YtBench[];
  };
}

type TabKey = "ml" | "causal" | "unsupervised" | "timeseries";

const TABS: { key: TabKey; label: string }[] = [
  { key: "ml", label: "Supervised ML" },
  { key: "causal", label: "Causal Inference" },
  { key: "unsupervised", label: "PCA & K-Means" },
  { key: "timeseries", label: "Time-Series" },
];

const CAUSAL_ESTIMATES = [
  { method: "Naive Difference (Unadjusted)", ate: 69.1, note: "Raw mean gap (confounded by title hype)", color: "bg-rose-400" },
  { method: "Hajek IPW (Stabilized)", ate: 51.0, note: "95% CI [+19.2, +94.0] • Weighted balance", color: "bg-blue-400" },
  { method: "Outcome Model (T-Learner OLS)", ate: 44.3, note: "95% CI [-9.8, +91.6] • Pre-treatment controls", color: "bg-emerald-400" },
  { method: "1-NN Propensity Matching", ate: 26.7, note: "Closest score twin across N = 119 uploads", color: "bg-violet-400" },
];

const TS_MODELS = [
  { model: "Mean Baseline", mae: 408.5, rmse: 495.3, r2: -0.267, highlight: false },
  { model: "Naive (Last Train Mo)", mae: 385.4, rmse: 527.9, r2: -0.439, highlight: false },
  { model: "1-Step Naive (Lag-1)", mae: 261.0, rmse: 404.8, r2: 0.154, highlight: false },
  { model: "Ridge Regression", mae: 189.3, rmse: 291.6, r2: 0.561, highlight: true },
];

const FIGURES = [
  { file: "01_creator_burden_seasons.png", tag: "Phase 1 • EDA", title: "32-Season Volume & Win Efficiency" },
  { file: "02_youtube_burnout_timeline.png", tag: "Phase 1 • EDA", title: "YouTube Upload vs. Views Break (2020-12)" },
  { file: "03_clip_circadian_shift.png", tag: "Phase 1 • EDA", title: "Hourly Clipping Circadian Shift" },
  { file: "04_ml_regime_roc_and_pruning.png", tag: "Phase 2 • ML", title: "ROC Curves & Decision Tree Pruning" },
  { file: "05_interpretable_regime_tree.png", tag: "Phase 2 • ML", title: "Interpretable 3-Level Regime Tree" },
  { file: "06_counterfactual_channel_growth.png", tag: "Phase 2 • Counterfactual", title: "Ridge Counterfactual Sensitivity Band" },
  { file: "07_rf_diagnostics.png", tag: "Phase 2 • ML", title: "Random Forest Confusion Matrix & Importances" },
  { file: "08_causal_video_format.png", tag: "Causal • Week 12", title: "Propensity Overlap, SMD Balance & ATE" },
  { file: "09_unsupervised_pca_kmeans.png", tag: "Unsupervised • Weeks 10–11", title: "PCA Projection, Loadings & K-Means (ARI)" },
  { file: "10_timeseries_and_threshold.png", tag: "Time-Series • Weeks 9 & 13", title: "ACF, Residuals, TimeSeriesSplit & Threshold Sweep" },
];

export default function AnalyticsLabAndGallery({ mlBenchmarks }: Props) {
  const [tab, setTab] = useState<TabKey>("ml");
  const [lightbox, setLightbox] = useState<(typeof FIGURES)[number] | null>(null);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  return (
    <div className="space-y-10">
      <section
        id="lab"
        className="scroll-mt-20 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6 sm:p-8"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-violet-400">
              Modeling, Causal & Diagnostic Lab
            </p>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-white">
              Robustness Across Methods
            </h2>
          </div>

          <div className="inline-flex w-fit flex-wrap gap-1 rounded-xl border border-white/[0.08] bg-black/30 p-1 lg:shrink-0">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                  tab === t.key
                    ? "bg-zinc-100 text-zinc-950"
                    : "text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-200"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* TAB 1: SUPERVISED ML */}
        {tab === "ml" && (
          <div className="mt-7 grid gap-5 lg:grid-cols-2">
            <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-black/25">
              <div className="border-b border-white/[0.08] bg-white/[0.03] px-4 py-3.5">
                <h3 className="text-sm font-semibold text-white">
                  Task A: Creator vs. Post-Creator Sessions (N = 2,310)
                </h3>
                <p className="mt-0.5 text-xs text-zinc-400">
                  Clip-level CV vs. unseen-session CV & bitrate ablation.
                </p>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/[0.06] text-[11px] uppercase tracking-wider text-zinc-500">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Model</th>
                    <th className="px-3 py-2.5 text-right font-medium">Clip AUC</th>
                    <th className="px-3 py-2.5 text-right font-medium">Unseen AUC</th>
                    <th className="px-4 py-2.5 text-right font-medium">No Size</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05] font-mono tabular-nums text-zinc-300">
                  {mlBenchmarks.clip_sessions.map((row) => {
                    const isBest = row.model === "Random Forest";
                    return (
                      <tr key={row.model} className={isBest ? "bg-blue-500/10 text-white" : ""}>
                        <td className="px-4 py-2.5 font-sans font-medium">{row.model}</td>
                        <td className="px-3 py-2.5 text-right">{row.clip_auc.toFixed(3)}</td>
                        <td className={`px-3 py-2.5 text-right ${isBest ? "font-semibold text-blue-300" : ""}`}>
                          {row.group_auc.toFixed(3)}
                        </td>
                        <td className="px-4 py-2.5 text-right">{row.no_size_auc.toFixed(3)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className="border-t border-white/[0.08] bg-white/[0.02] px-4 py-3 text-xs leading-relaxed text-zinc-400">
                <span className="font-medium text-zinc-200">Threshold Tuning (Unseen RF):</span>{" "}
                Lowering cutoff <span className="font-mono">0.50 → </span>
                <span className="font-mono font-semibold text-emerald-400">0.18</span> lifts recall{" "}
                <strong className="text-zinc-200">0.299 → 0.734</strong> and F1{" "}
                <strong className="text-zinc-200">0.383 → 0.539</strong> (FNs cut from 429 to 163).
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-black/25">
              <div className="border-b border-white/[0.08] bg-white/[0.03] px-4 py-3.5">
                <h3 className="text-sm font-semibold text-white">
                  Task B: Breakout Uploads (&ge;100 Views, N = 124)
                </h3>
                <p className="mt-0.5 text-xs text-zinc-400">
                  Pre-upload cadence, title cues, and video format only.
                </p>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/[0.06] text-[11px] uppercase tracking-wider text-zinc-500">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Model</th>
                    <th className="px-3 py-2.5 text-right font-medium">Accuracy</th>
                    <th className="px-3 py-2.5 text-right font-medium">F1-Score</th>
                    <th className="px-4 py-2.5 text-right font-medium">ROC-AUC</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05] font-mono tabular-nums text-zinc-300">
                  {mlBenchmarks.youtube_breakout.map((row) => {
                    const isBest = row.model.startsWith("k-NN");
                    return (
                      <tr key={row.model} className={isBest ? "bg-emerald-500/10 text-white" : ""}>
                        <td className="px-4 py-2.5 font-sans font-medium">{row.model}</td>
                        <td className="px-3 py-2.5 text-right">{row.accuracy.toFixed(3)}</td>
                        <td className="px-3 py-2.5 text-right">{row.f1.toFixed(3)}</td>
                        <td className={`px-4 py-2.5 text-right ${isBest ? "font-semibold text-emerald-300" : ""}`}>
                          {row.auc.toFixed(3)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className="border-t border-white/[0.08] bg-white/[0.02] px-4 py-3 text-xs leading-relaxed text-zinc-400">
                Every model beats the 52.4% majority baseline by 16–19 pp; lower-variance{" "}
                <strong className="text-zinc-200">k-NN (0.802 AUC)</strong> edges out deeper trees on N = 124.
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CAUSAL INFERENCE */}
        {tab === "causal" && (
          <div className="mt-7 grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <p className="text-sm leading-relaxed text-zinc-400">
                Do <span className="font-medium text-zinc-100">Edited Highlights</span> (T = 1, n = 24)
                cause more views than <span className="font-medium text-zinc-100">Casual Uploads</span>{" "}
                (T = 0, n = 95)? Controlling for pre-treatment confounders (title caps/length, cadence,
                weekend) while excluding post-treatment mediators (CTR, watch time) trims the naive
                +69.1 gap by ~26–36%—leaving a positive format effect after reducing title-hype
                imbalance (|SMD| 0.740 → 0.167).
              </p>

              <div className="space-y-2.5">
                {CAUSAL_ESTIMATES.map((item) => (
                  <div
                    key={item.method}
                    className="rounded-xl border border-white/[0.07] bg-black/25 p-3.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-zinc-200">{item.method}</span>
                      <span className="font-mono font-semibold tabular-nums text-white">
                        +{item.ate.toFixed(1)} views
                      </span>
                    </div>
                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                      <div
                        className={`h-full rounded-full ${item.color}`}
                        style={{ width: `${Math.min(100, (item.ate / 75) * 100)}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] text-zinc-500">{item.note}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-white/[0.07] bg-black/25 p-4 lg:col-span-5">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  Diagnostic Chart (Click to Zoom)
                </p>
                <div className="mt-3 rounded-lg bg-[#f4f4f5] p-1.5 ring-1 ring-white/10">
                  <img
                    src="/figures/08_causal_video_format.png"
                    alt="Causal inference propensity overlap, SMD balance, and ATE comparison"
                    className="w-full cursor-zoom-in rounded-sm"
                    onClick={() => setLightbox(FIGURES[7])}
                  />
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-zinc-500">
                Overlap spans <span className="font-mono text-zinc-300">[0.056, 0.634]</span> (treated)
                vs. <span className="font-mono text-zinc-300">[0.033, 0.492]</span> (control).
                Unobserved factors like thumbnail quality remain a caveat.
              </p>
            </div>
          </div>
        )}

        {/* TAB 3: UNSUPERVISED */}
        {tab === "unsupervised" && (
          <div className="mt-7 grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <p className="text-sm leading-relaxed text-zinc-400">
                With all dates and era labels hidden, <span className="font-medium text-zinc-100">PCA</span>{" "}
                recovers the <span className="font-medium text-zinc-100">Creator Burden</span> axis on
                PC1 (<span className="text-zinc-200">52.2%</span> variance; PC1+PC2 ={" "}
                <span className="text-zinc-200">77.1%</span>). Peak K-Means silhouette hits at{" "}
                <span className="font-medium text-zinc-100">K = 2 (0.325, ARI = 0.374)</span>.
              </p>

              <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-black/25">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-white/[0.06] text-[11px] uppercase tracking-wider text-zinc-500">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">K = 3 Profile</th>
                      <th className="px-3 py-2.5 text-right font-medium">Seasons</th>
                      <th className="px-3 py-2.5 text-right font-medium">Matches</th>
                      <th className="px-3 py-2.5 text-right font-medium">Win %</th>
                      <th className="px-4 py-2.5 font-medium">Hidden Era Mix</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05] text-zinc-300">
                    <tr>
                      <td className="px-4 py-2.5 font-medium text-blue-400">Heavy Grind</td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums">8</td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums">565</td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums">7.88%</td>
                      <td className="px-4 py-2.5 text-zinc-400">5 Prime • 3 Decay • 0 Post</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-medium text-amber-400">Transitional</td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums">18</td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums">170</td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums">10.95%</td>
                      <td className="px-4 py-2.5 text-zinc-400">2 Prime • 4 Decay • 12 Post</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-medium text-emerald-400">Peak Efficiency</td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums">6</td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums">77</td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums">16.47%</td>
                      <td className="px-4 py-2.5 text-zinc-400">0 Prime • 1 Decay • 5 Post</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="rounded-xl border border-white/[0.07] bg-black/25 px-4 py-3 text-xs leading-relaxed text-zinc-400">
                <span className="font-medium text-zinc-200">Session-Level Negative Control (306 Sessions):</span>{" "}
                K = 2 scores Silhouette <strong className="text-zinc-200">0.302</strong> but{" "}
                <strong className="text-zinc-200">ARI = 0.000</strong>—showing raw clusters follow
                session size and weekday spread rather than quitting YouTube.
              </div>
            </div>

            <div className="rounded-xl border border-white/[0.07] bg-black/25 p-4 lg:col-span-5">
              <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                PCA + K-Means (Click to Zoom)
              </p>
              <div className="mt-3 rounded-lg bg-[#f4f4f5] p-1.5 ring-1 ring-white/10">
                <img
                  src="/figures/09_unsupervised_pca_kmeans.png"
                  alt="Unsupervised PCA and K-Means regime discovery"
                  className="w-full cursor-zoom-in rounded-sm"
                  onClick={() => setLightbox(FIGURES[8])}
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: TIME-SERIES */}
        {tab === "timeseries" && (
          <div className="mt-7 grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <p className="text-sm leading-relaxed text-zinc-400">
                Evaluated chronologically via 5-fold{" "}
                <span className="font-medium text-zinc-100">TimeSeriesSplit</span> (40 out-of-sample
                months), <span className="font-medium text-zinc-100">Ridge Regression</span> cuts MAE
                by 27.5% below lag-1 naive. Pre-break residuals pass Ljung-Box (
                <span className="text-zinc-200">Q = 6.85, p = 0.1439</span>, R&sup2; = 0.943), with no
                weekday seasonality across N = 1,462 daily rows (p = 0.5428).
              </p>

              <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-black/25">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-white/[0.06] text-[11px] uppercase tracking-wider text-zinc-500">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">Forecasting Model</th>
                      <th className="px-3 py-2.5 text-right font-medium">OOS MAE</th>
                      <th className="px-3 py-2.5 text-right font-medium">OOS RMSE</th>
                      <th className="px-4 py-2.5 text-right font-medium">OOS R&sup2;</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05] font-mono tabular-nums text-zinc-300">
                    {TS_MODELS.map((m) => (
                      <tr key={m.model} className={m.highlight ? "bg-emerald-500/10 text-white" : ""}>
                        <td className="px-4 py-2.5 font-sans font-medium">{m.model}</td>
                        <td className="px-3 py-2.5 text-right">{m.mae.toFixed(1)}</td>
                        <td className="px-3 py-2.5 text-right">{m.rmse.toFixed(1)}</td>
                        <td className={`px-4 py-2.5 text-right ${m.highlight ? "font-semibold text-emerald-300" : ""}`}>
                          {m.r2.toFixed(3)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-xl border border-white/[0.07] bg-black/25 p-4 lg:col-span-5">
              <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                ACF, Residuals & Thresholds (Click to Zoom)
              </p>
              <div className="mt-3 rounded-lg bg-[#f4f4f5] p-1.5 ring-1 ring-white/10">
                <img
                  src="/figures/10_timeseries_and_threshold.png"
                  alt="Time-series ACF, residuals, chronological split, and threshold sweep"
                  className="w-full cursor-zoom-in rounded-sm"
                  onClick={() => setLightbox(FIGURES[9])}
                />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 10-Figure Archive */}
      <section
        id="gallery"
        className="scroll-mt-20 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6 sm:p-8"
      >
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400">
            Reproducible Matplotlib Archive
          </p>
          <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-white">
            All 10 Diagnostic Figures
          </h2>
          <p className="mt-1.5 text-sm text-zinc-400">
            Click any chart to inspect full resolution. Regenerated automatically via{" "}
            <code className="rounded border border-white/10 bg-black/30 px-1.5 py-0.5 font-mono text-xs text-zinc-200">
              python run_pipeline.py
            </code>
            .
          </p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {FIGURES.map((fig) => (
            <button
              key={fig.file}
              type="button"
              onClick={() => setLightbox(fig)}
              className="group overflow-hidden rounded-xl border border-white/[0.08] bg-black/25 text-left transition hover:border-blue-400/50 hover:bg-white/[0.04]"
            >
              <div className="aspect-[16/10] overflow-hidden bg-[#f4f4f5] p-1.5">
                <img
                  src={`/figures/${fig.file}`}
                  alt={fig.title}
                  loading="lazy"
                  className="h-full w-full object-contain transition duration-200 group-hover:scale-[1.03]"
                />
              </div>
              <div className="border-t border-white/[0.06] p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-400">
                  {fig.tag}
                </p>
                <p className="mt-0.5 line-clamp-2 text-xs font-medium text-zinc-200">{fig.title}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-5xl overflow-auto rounded-2xl border border-white/15 bg-[#0f1117] p-5 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-400">
                  {lightbox.tag}
                </p>
                <h3 className="text-base font-semibold text-white">{lightbox.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="rounded-lg border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-white/[0.12]"
              >
                Close (Esc)
              </button>
            </div>
            <div className="rounded-xl bg-[#f4f4f5] p-2">
              <img
                src={`/figures/${lightbox.file}`}
                alt={lightbox.title}
                className="mx-auto max-h-[75vh] w-auto rounded-md"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}