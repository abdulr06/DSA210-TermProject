"use client";
/* eslint-disable @next/next/no-img-element */

import { useState } from "react";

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
  { key: "ml", label: "Supervised ML & Thresholds" },
  { key: "causal", label: "Causal Inference" },
  { key: "unsupervised", label: "PCA & K-Means" },
  { key: "timeseries", label: "Time-Series Audit" },
];

const CAUSAL_ESTIMATES = [
  { method: "Naive Difference (Unadjusted)", ate: 69.1, note: "Raw mean gap (confounded by title hype)", color: "bg-rose-500" },
  { method: "Hajek IPW (Stabilized)", ate: 51.0, note: "95% CI [+19.2, +94.0] • Weighted balance", color: "bg-blue-600" },
  { method: "Outcome Model (T-Learner OLS)", ate: 44.3, note: "95% CI [-9.8, +91.6] • Pre-treatment controls", color: "bg-emerald-600" },
  { method: "1-NN Propensity Matching", ate: 26.7, note: "Closest score twin across N = 119 uploads", color: "bg-violet-600" },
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

  return (
    <div className="space-y-10">
      {/* Tabbed Advanced Methods Lab */}
      <section id="lab" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-700">
              Modeling, Causal & Diagnostic Lab
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Robustness Across Supervised, Causal, Unsupervised & Time-Series Methods
            </h2>
          </div>

          <div className="flex flex-wrap gap-2 lg:shrink-0">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`shrink-0 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  tab === t.key
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* TAB 1: SUPERVISED ML & THRESHOLD TUNING */}
        {tab === "ml" && (
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
                <h3 className="text-sm font-bold text-slate-900">
                  Task A: Creator vs. Post-Creator Sessions (N = 2,310 Clips)
                </h3>
                <p className="text-xs text-slate-600">
                  Comparing clip-level CV against leak-free unseen-session CV & bitrate ablation.
                </p>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-white text-[11px] uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Model</th>
                    <th className="px-3 py-2.5 text-right">Clip AUC</th>
                    <th className="px-3 py-2.5 text-right">Unseen AUC</th>
                    <th className="px-4 py-2.5 text-right">No File Size</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                  {mlBenchmarks.clip_sessions.map((row) => {
                    const isBest = row.model === "Random Forest";
                    return (
                      <tr key={row.model} className={isBest ? "bg-blue-50/60 font-semibold" : ""}>
                        <td className="px-4 py-2.5 font-sans text-slate-900">{row.model}</td>
                        <td className="px-3 py-2.5 text-right">{row.clip_auc.toFixed(3)}</td>
                        <td className="px-3 py-2.5 text-right text-blue-700">{row.group_auc.toFixed(3)}</td>
                        <td className="px-4 py-2.5 text-right">{row.no_size_auc.toFixed(3)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className="border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
                <strong>Threshold Tuning (Unseen RF):</strong> Lowering cutoff from{" "}
                <span className="font-mono">t = 0.50</span> to{" "}
                <span className="font-mono font-semibold text-emerald-700">t = 0.18</span> lifts
                Post-Creator recall from <strong>0.299 → 0.734</strong> and F1 from{" "}
                <strong>0.383 → 0.539</strong> (cutting False Negatives from 429 to 163).
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
                <h3 className="text-sm font-bold text-slate-900">
                  Task B: YouTube Breakout Uploads (&ge;100 Views, N = 124)
                </h3>
                <p className="text-xs text-slate-600">
                  Pre-upload cadence, title cues, and video format only (no post-upload CTR leakage).
                </p>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-white text-[11px] uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Model</th>
                    <th className="px-3 py-2.5 text-right">Accuracy</th>
                    <th className="px-3 py-2.5 text-right">F1-Score</th>
                    <th className="px-4 py-2.5 text-right">ROC-AUC</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                  {mlBenchmarks.youtube_breakout.map((row) => {
                    const isBest = row.model.startsWith("k-NN");
                    return (
                      <tr key={row.model} className={isBest ? "bg-emerald-50/60 font-semibold" : ""}>
                        <td className="px-4 py-2.5 font-sans text-slate-900">{row.model}</td>
                        <td className="px-3 py-2.5 text-right">{row.accuracy.toFixed(3)}</td>
                        <td className="px-3 py-2.5 text-right">{row.f1.toFixed(3)}</td>
                        <td className="px-4 py-2.5 text-right text-emerald-700">{row.auc.toFixed(3)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className="border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
                Every model beats the 52.4% majority baseline by 16–19 pp; lower-variance{" "}
                <strong>k-NN (0.802 AUC)</strong> and shallow pruned trees outperform deeper ensembles on N = 124.
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CAUSAL INFERENCE */}
        {tab === "causal" && (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <p className="text-sm leading-relaxed text-slate-600">
                Do <strong>Edited Highlights</strong> (T = 1, n = 24) genuinely cause more views than{" "}
                <strong>Casual Uploads</strong> (T = 0, n = 95), or is the raw +69.1 gap confounded?
                Adjusting only for pre-treatment confounders (title caps/length, upload cadence, weekend)
                while deliberately excluding post-treatment mediators (CTR, watch time) trims the lift by
                roughly 26–36%—confirming a positive format effect alongside title-hype confounding
                (pre-IPW |SMD| = 0.740 → 0.167).
              </p>

              <div className="space-y-3">
                {CAUSAL_ESTIMATES.map((item) => (
                  <div key={item.method} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-900">{item.method}</span>
                      <span className="font-mono font-bold text-slate-900">+{item.ate.toFixed(1)} views</span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className={`h-full rounded-full ${item.color}`}
                        style={{ width: `${Math.min(100, (item.ate / 75) * 100)}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] text-slate-500">{item.note}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 lg:col-span-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Diagnostic Chart (Click Gallery Below to Zoom)
                </p>
                <img
                  src="/figures/08_causal_video_format.png"
                  alt="Causal inference propensity overlap, SMD balance, and ATE comparison"
                  className="mt-3 w-full cursor-pointer rounded-lg border border-slate-200 bg-white"
                  onClick={() => setLightbox(FIGURES[7])}
                />
              </div>
              <p className="mt-3 text-xs text-slate-600">
                Propensity overlap spans <strong>[0.056, 0.634]</strong> (treated) vs.{" "}
                <strong>[0.033, 0.492]</strong> (control). Unobserved confounders such as thumbnail
                art quality remain a stated caveat.
              </p>
            </div>
          </div>
        )}

        {/* TAB 3: UNSUPERVISED PCA & K-MEANS */}
        {tab === "unsupervised" && (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <p className="text-sm leading-relaxed text-slate-600">
                Hiding all dates and era labels, <strong>PCA</strong> independently recovers the{" "}
                <strong>Creator Burden</strong> axis on PC1 (<strong>52.2%</strong> variance: negative
                loadings on matches/hours, positive on win % and top-tier finishes; PC1+PC2 ={" "}
                <strong>77.1%</strong>). Peak K-Means silhouette hits at <strong>K = 2 (0.325, ARI = 0.374)</strong>.
              </p>

              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-2.5">K = 3 Cluster Profile</th>
                      <th className="px-3 py-2.5 text-right">Seasons</th>
                      <th className="px-3 py-2.5 text-right">Avg Matches</th>
                      <th className="px-3 py-2.5 text-right">Win %</th>
                      <th className="px-4 py-2.5">Hidden Era Mix</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="px-4 py-2.5 font-semibold text-blue-700">Heavy Grind</td>
                      <td className="px-3 py-2.5 text-right font-mono">8</td>
                      <td className="px-3 py-2.5 text-right font-mono">565</td>
                      <td className="px-3 py-2.5 text-right font-mono">7.88%</td>
                      <td className="px-4 py-2.5 text-slate-600">5 Prime • 3 Decay • 0 Post</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-semibold text-amber-700">Transitional</td>
                      <td className="px-3 py-2.5 text-right font-mono">18</td>
                      <td className="px-3 py-2.5 text-right font-mono">170</td>
                      <td className="px-3 py-2.5 text-right font-mono">10.95%</td>
                      <td className="px-4 py-2.5 text-slate-600">2 Prime • 4 Decay • 12 Post</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-semibold text-emerald-700">Peak Efficiency</td>
                      <td className="px-3 py-2.5 text-right font-mono">6</td>
                      <td className="px-3 py-2.5 text-right font-mono">77</td>
                      <td className="px-3 py-2.5 text-right font-mono">16.47%</td>
                      <td className="px-4 py-2.5 text-slate-600">0 Prime • 1 Decay • 5 Post</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
                <strong>Session-Level Negative Control (306 Sessions):</strong> K-Means K = 2 scores
                Silhouette <strong>0.302</strong> but <strong>ARI = 0.000</strong> against the hidden
                burnout cutoff—proving raw session clusters follow weekday/volume spread rather than
                quitting YouTube, which justifies supervised classification.
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                PCA + K-Means Diagnostics (Click to Zoom)
              </p>
              <img
                src="/figures/09_unsupervised_pca_kmeans.png"
                alt="Unsupervised PCA and K-Means regime discovery"
                className="mt-3 w-full cursor-pointer rounded-lg border border-slate-200 bg-white"
                onClick={() => setLightbox(FIGURES[8])}
              />
            </div>
          </div>
        )}

        {/* TAB 4: TIME-SERIES AUDIT */}
        {tab === "timeseries" && (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <p className="text-sm leading-relaxed text-slate-600">
                Evaluated chronologically via 5-fold <strong>TimeSeriesSplit</strong> (40 out-of-sample
                months, never shuffled), <strong>Ridge Regression</strong> cuts MAE by 27.5% below the
                strongest lag-1 naive baseline. On the 14-month pre-break fit, residuals pass the
                white-noise Ljung-Box test (<strong>Q = 6.85, p = 0.1439</strong>, R&sup2; = 0.943), and
                daily views show zero weekday seasonality (N = 1,462 days, Kruskal-Wallis{" "}
                <strong>p = 0.5428</strong>).
              </p>

              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-2.5">Forecasting Model</th>
                      <th className="px-3 py-2.5 text-right">OOS MAE</th>
                      <th className="px-3 py-2.5 text-right">OOS RMSE</th>
                      <th className="px-4 py-2.5 text-right">OOS R&sup2;</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                    {TS_MODELS.map((m) => (
                      <tr key={m.model} className={m.highlight ? "bg-emerald-50/70 font-semibold" : ""}>
                        <td className="px-4 py-2.5 font-sans text-slate-900">{m.model}</td>
                        <td className="px-3 py-2.5 text-right">{m.mae.toFixed(1)}</td>
                        <td className="px-3 py-2.5 text-right">{m.rmse.toFixed(1)}</td>
                        <td className={`px-4 py-2.5 text-right ${m.highlight ? "text-emerald-700" : ""}`}>
                          {m.r2.toFixed(3)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                ACF, Residuals & Threshold Curve (Click to Zoom)
              </p>
              <img
                src="/figures/10_timeseries_and_threshold.png"
                alt="Time-series ACF, residuals, chronological split, and threshold sweep"
                className="mt-3 w-full cursor-pointer rounded-lg border border-slate-200 bg-white"
                onClick={() => setLightbox(FIGURES[9])}
              />
            </div>
          </div>
        )}
      </section>

      {/* Complete 10-Figure Lightbox Gallery */}
      <section id="gallery" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Reproducible Matplotlib Archive
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            All 10 Diagnostic Figures
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Click any chart to inspect full resolution. Every figure is regenerated automatically by{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">python run_pipeline.py</code>.
          </p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {FIGURES.map((fig) => (
            <button
              key={fig.file}
              type="button"
              onClick={() => setLightbox(fig)}
              className="group overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-left transition hover:border-blue-400 hover:shadow-sm"
            >
              <div className="aspect-[16/10] overflow-hidden bg-white p-1.5">
                <img
                  src={`/figures/${fig.file}`}
                  alt={fig.title}
                  loading="lazy"
                  className="h-full w-full object-contain transition duration-200 group-hover:scale-[1.03]"
                />
              </div>
              <div className="border-t border-slate-200 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-blue-700">{fig.tag}</p>
                <p className="mt-0.5 line-clamp-2 text-xs font-medium text-slate-800">{fig.title}</p>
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-5xl overflow-auto rounded-2xl bg-white p-5 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                  {lightbox.tag}
                </p>
                <h3 className="text-base font-bold text-slate-900">{lightbox.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                Close
              </button>
            </div>
            <img
              src={`/figures/${lightbox.file}`}
              alt={lightbox.title}
              className="mx-auto max-h-[76vh] w-auto rounded-lg border border-slate-200"
            />
          </div>
        </div>
      )}
    </div>
  );
}