"use client";

import { useMemo, useState } from "react";

interface MonthlyPoint {
  month: string;
  views: number;
  uploads: number;
  highlights: number;
  highlight_share: number;
  is_pre_break: number;
}

export default function BurnoutTimeline({ monthly }: { monthly: MonthlyPoint[] }) {
  const [splitHighlights, setSplitHighlights] = useState(true);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const summary = useMemo(() => {
    const pre = monthly.filter((m) => m.is_pre_break === 1);
    const post = monthly.filter((m) => m.is_pre_break === 0);
    const avg = (arr: MonthlyPoint[], fn: (d: MonthlyPoint) => number) =>
      arr.length ? arr.reduce((s, d) => s + fn(d), 0) / arr.length : 0;

    return {
      preMonths: pre.length,
      postMonths: post.length,
      preUploads: avg(pre, (d) => d.uploads),
      postUploads: avg(post, (d) => d.uploads),
      preViews: avg(pre, (d) => d.views),
      postViews: avg(post, (d) => d.views),
    };
  }, [monthly]);

  const width = 860;
  const height = 285;
  const pad = { top: 20, right: 48, bottom: 42, left: 54 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxViews = Math.max(...monthly.map((d) => d.views), 100);
  const viewsCeiling = Math.ceil(maxViews / 400) * 400;
  const maxUploads = Math.max(...monthly.map((d) => d.uploads), 4);
  const uploadsCeiling = Math.ceil(maxUploads / 4) * 4;

  const step = plotW / monthly.length;
  const barW = Math.max(6, step * 0.62);
  const xCenter = (i: number) => pad.left + i * step + step / 2;
  const yViews = (v: number) => pad.top + plotH - (v / viewsCeiling) * plotH;
  const yUploads = (u: number) => pad.top + plotH - (u / uploadsCeiling) * plotH;

  const breakIdx = monthly.findIndex((d) => d.month === "2020-12");

  const viewsLine = monthly
    .map((d, i) => `${i === 0 ? "M" : "L"} ${xCenter(i).toFixed(1)} ${yViews(d.views).toFixed(1)}`)
    .join(" ");

  const viewsArea = [
    `M ${xCenter(0).toFixed(1)} ${(pad.top + plotH).toFixed(1)}`,
    ...monthly.map((d, i) => `L ${xCenter(i).toFixed(1)} ${yViews(d.views).toFixed(1)}`),
    `L ${xCenter(monthly.length - 1).toFixed(1)} ${(pad.top + plotH).toFixed(1)}`,
    "Z",
  ].join(" ");

  const tickFracs = [0, 0.25, 0.5, 0.75, 1];
  const xTickIndices = monthly
    .map((_, i) => i)
    .filter((i) => i % 6 === 0 || i === monthly.length - 1);

  const hovered = hoverIdx !== null ? monthly[hoverIdx] : null;
  const uploadDropPct =
    summary.preUploads > 0
      ? ((summary.preUploads - summary.postUploads) / summary.preUploads) * 100
      : 0;

  return (
    <section
      id="burnout"
      className="scroll-mt-20 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6 sm:p-8"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-rose-400">
            Hypothesis 2 • Algorithmic Burnout
          </p>
          <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-white">
            Did Views Fall First, or Did Uploads?
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-zinc-400">
            49 months of YouTube Studio logs (Nov 2019 – Nov 2023). Change-point detection pins the
            upload structural break to <span className="font-medium text-zinc-100">December 2020</span>{" "}
            (p = 0.0001), preceding the view collapse (lag-1 uploads → views r = 0.739, p &lt; 0.0001).
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSplitHighlights((v) => !v)}
          className={`shrink-0 whitespace-nowrap rounded-lg border px-3.5 py-2 text-xs font-medium transition ${
            splitHighlights
              ? "border-amber-400/35 bg-amber-500/15 text-amber-300"
              : "border-white/10 bg-white/[0.04] text-zinc-400 hover:text-zinc-200"
          }`}
        >
          {splitHighlights ? "Montages Split: On" : "Split Edited Highlights"}
        </button>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-white/[0.07] bg-black/25 px-4 py-3.5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-blue-400">
            Pre-Break ({summary.preMonths} Months)
          </p>
          <p className="mt-1 font-mono text-base font-semibold tabular-nums text-white">
            {summary.preUploads.toFixed(1)} uploads/mo{" "}
            <span className="font-sans text-xs font-normal text-zinc-500">
              • {Math.round(summary.preViews).toLocaleString()} views/mo
            </span>
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-black/25 px-4 py-3.5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-rose-400">
            Post-Break ({summary.postMonths} Months)
          </p>
          <p className="mt-1 font-mono text-base font-semibold tabular-nums text-white">
            {summary.postUploads.toFixed(1)} uploads/mo{" "}
            <span className="font-sans text-xs font-normal text-rose-400">
              (-{uploadDropPct.toFixed(0)}%)
            </span>
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-black/25 px-4 py-3.5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
            Lead-Lag Evidence
          </p>
          <p className="mt-1 font-mono text-base font-semibold tabular-nums text-white">
            r = 0.916 / 0.739{" "}
            <span className="font-sans text-xs font-normal text-zinc-500">(same-mo / lag-1)</span>
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-black/25 px-3.5 py-2.5 text-xs text-zinc-400">
        {hovered ? (
          <>
            <span className="font-medium text-white">
              {hovered.month}{" "}
              <span
                className={`ml-1.5 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                  hovered.is_pre_break === 1
                    ? "bg-blue-500/20 text-blue-300"
                    : "bg-rose-500/20 text-rose-300"
                }`}
              >
                {hovered.is_pre_break === 1 ? "Pre-Break" : "Post-Break"}
              </span>
            </span>
            <span className="font-mono tabular-nums text-zinc-300">
              Views: <strong className="text-blue-300">{hovered.views.toLocaleString()}</strong> •
              Uploads: <strong className="text-rose-300">{hovered.uploads}</strong>
              {hovered.uploads > 0 && (
                <>
                  {" "}
                  (Highlights: <strong className="text-amber-300">{hovered.highlights}</strong>)
                </>
              )}
            </span>
          </>
        ) : (
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 rounded-full bg-blue-400" /> Monthly Views (Left)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-rose-400/80" />{" "}
              {splitHighlights ? "Casual Uploads" : "All Uploads"} (Right)
            </span>
            {splitHighlights && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-amber-400" /> Edited Highlights
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-0.5 border-l-2 border-dashed border-zinc-200" /> Break (2020-12)
            </span>
          </div>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="mt-4 h-auto w-full select-none"
        onMouseLeave={() => setHoverIdx(null)}
      >
        {tickFracs.map((f) => {
          const vTick = Math.round(viewsCeiling * f);
          const uTick = Math.round(uploadsCeiling * f);
          const y = yViews(vTick);
          return (
            <g key={f}>
              <line
                x1={pad.left}
                y1={y}
                x2={width - pad.right}
                y2={y}
                stroke="rgba(255,255,255,0.07)"
                strokeWidth={1}
              />
              <text x={pad.left - 8} y={y + 4} textAnchor="end" fontSize={10.5} fill="#60a5fa">
                {vTick.toLocaleString()}
              </text>
              <text x={width - pad.right + 8} y={y + 4} textAnchor="start" fontSize={10.5} fill="#fb7185">
                {uTick}
              </text>
            </g>
          );
        })}

        <path d={viewsArea} fill="#3b82f6" fillOpacity={0.14} />

        {monthly.map((d, i) => {
          const x = xCenter(i) - barW / 2;
          const totalH = pad.top + plotH - yUploads(d.uploads);
          const hlH = pad.top + plotH - yUploads(d.highlights);
          const casualH = Math.max(0, totalH - hlH);
          const isHovered = hoverIdx === i;

          return (
            <g key={d.month}>
              {d.uploads > 0 &&
                (splitHighlights ? (
                  <>
                    {d.highlights > 0 && (
                      <rect
                        x={x}
                        y={pad.top + plotH - hlH}
                        width={barW}
                        height={hlH}
                        rx={1.5}
                        fill="#fbbf24"
                        opacity={isHovered ? 1 : 0.85}
                      />
                    )}
                    {casualH > 0 && (
                      <rect
                        x={x}
                        y={pad.top + plotH - totalH}
                        width={barW}
                        height={casualH}
                        rx={1.5}
                        fill="#fb7185"
                        opacity={isHovered ? 0.95 : 0.58}
                      />
                    )}
                  </>
                ) : (
                  <rect
                    x={x}
                    y={pad.top + plotH - totalH}
                    width={barW}
                    height={totalH}
                    rx={1.5}
                    fill="#fb7185"
                    opacity={isHovered ? 0.95 : 0.65}
                  />
                ))}
            </g>
          );
        })}

        <path d={viewsLine} fill="none" stroke="#60a5fa" strokeWidth={2.4} />

        {breakIdx >= 0 && (
          <g>
            <line
              x1={xCenter(breakIdx)}
              y1={pad.top}
              x2={xCenter(breakIdx)}
              y2={pad.top + plotH}
              stroke="#e4e4e7"
              strokeWidth={1.6}
              strokeDasharray="5 4"
              opacity={0.85}
            />
            <text
              x={xCenter(breakIdx) + 6}
              y={pad.top + 12}
              fontSize={10}
              fontWeight="600"
              fill="#f4f4f5"
            >
              Break (2020-12)
            </text>
          </g>
        )}

        {hoverIdx !== null && (
          <g>
            <line
              x1={xCenter(hoverIdx)}
              y1={pad.top}
              x2={xCenter(hoverIdx)}
              y2={pad.top + plotH}
              stroke="rgba(255,255,255,0.28)"
              strokeWidth={1}
            />
            <circle
              cx={xCenter(hoverIdx)}
              cy={yViews(monthly[hoverIdx].views)}
              r={4.5}
              fill="#60a5fa"
              stroke="#07090e"
              strokeWidth={1.5}
            />
          </g>
        )}

        {xTickIndices.map((idx) => (
          <text
            key={monthly[idx].month}
            x={xCenter(idx)}
            y={height - 14}
            textAnchor="middle"
            fontSize={10.5}
            fill="#71717a"
          >
            {monthly[idx].month}
          </text>
        ))}

        {monthly.map((d, i) => (
          <rect
            key={`hit-${d.month}`}
            x={pad.left + i * step}
            y={pad.top}
            width={step}
            height={plotH}
            fill="transparent"
            className="cursor-crosshair"
            onMouseEnter={() => setHoverIdx(i)}
          />
        ))}
      </svg>
    </section>
  );
}