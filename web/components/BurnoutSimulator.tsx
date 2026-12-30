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

interface RidgeModel {
  features: string[];
  scaler_mean: number[];
  scaler_scale: number[];
  coef: number[];
  intercept: number;
}

interface BurnoutSimulatorProps {
  monthly: MonthlyPoint[];
  ridge: RidgeModel;
}

const PRESETS = [
  { label: "Conservative", uploads: 6, highlightPct: 20 },
  { label: "Baseline", uploads: 8, highlightPct: 30 },
  { label: "Aggressive", uploads: 10, highlightPct: 35 },
];

export default function BurnoutSimulator({ monthly, ridge }: BurnoutSimulatorProps) {
  const [uploadsPerMonth, setUploadsPerMonth] = useState(8);
  const [highlightPct, setHighlightPct] = useState(30);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const series = useMemo(() => {
    const preBreak = monthly.filter((m) => m.is_pre_break === 1);
    const lastPre = preBreak[preBreak.length - 1];
    let prevViews = lastPre ? lastPre.views : 0;
    let prevUploads = lastPre ? lastPre.uploads : 0;
    let actualCum = 0;
    let simCum = 0;

    return monthly.map((row) => {
      actualCum += row.views;
      let simMonthly = row.views;

      if (row.is_pre_break === 0) {
        const raw = [uploadsPerMonth, highlightPct / 100, prevUploads, prevViews];
        let pred = ridge.intercept;
        for (let i = 0; i < raw.length; i++) {
          const z = (raw[i] - ridge.scaler_mean[i]) / ridge.scaler_scale[i];
          pred += z * ridge.coef[i];
        }
        simMonthly = Math.max(0, pred);
        prevViews = simMonthly;
        prevUploads = uploadsPerMonth;
      }

      simCum += simMonthly;
      return {
        month: row.month,
        isPreBreak: row.is_pre_break === 1,
        actualCum: Math.round(actualCum),
        simCum: Math.round(simCum),
      };
    });
  }, [monthly, ridge, uploadsPerMonth, highlightPct]);

  const lastPoint = series[series.length - 1];
  const actualTotal = lastPoint?.actualCum ?? 0;
  const simTotal = lastPoint?.simCum ?? 0;
  const diffViews = simTotal - actualTotal;
  const diffPct = actualTotal > 0 ? (diffViews / actualTotal) * 100 : 0;

  const width = 820;
  const height = 310;
  const pad = { top: 20, right: 24, bottom: 44, left: 60 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const rawMax = Math.max(actualTotal, simTotal, 20000);
  const yMax = Math.ceil(rawMax / 5000) * 5000;
  const breakIdx = series.findIndex((d) => d.month === "2020-12");

  const xPos = (i: number) =>
    pad.left + (i / Math.max(1, series.length - 1)) * plotW;
  const yPos = (val: number) => pad.top + plotH - (val / yMax) * plotH;

  const actualPath = series
    .map((d, i) => `${i === 0 ? "M" : "L"} ${xPos(i).toFixed(1)} ${yPos(d.actualCum).toFixed(1)}`)
    .join(" ");

  const simPath = series
    .map((d, i) => `${i === 0 ? "M" : "L"} ${xPos(i).toFixed(1)} ${yPos(d.simCum).toFixed(1)}`)
    .join(" ");

  const bandStart = Math.max(0, breakIdx);
  const areaPoints = [
    ...series
      .slice(bandStart)
      .map((d, idx) => `${xPos(bandStart + idx).toFixed(1)},${yPos(d.simCum).toFixed(1)}`),
    ...series
      .slice(bandStart)
      .reverse()
      .map((d, idx) => `${xPos(series.length - 1 - idx).toFixed(1)},${yPos(d.actualCum).toFixed(1)}`),
  ].join(" ");

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(yMax * t));
  const xTickIndices = series
    .map((_, i) => i)
    .filter((i) => i % 6 === 0 || i === series.length - 1);

  const activePoint = hoverIdx !== null ? series[hoverIdx] : lastPoint;

  return (
    <section
      id="simulator"
      className="scroll-mt-20 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6 sm:p-8"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-emerald-400">
            Interactive Counterfactual Model
          </p>
          <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-white">
            What If the Channel Never Burned Out?
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-zinc-400">
            Adjust post-2020 monthly upload frequency and edited highlight share. The browser runs
            the pre-break Ridge Regression trained on Nov 2019 – Dec 2020.
          </p>
        </div>

        <div className="inline-flex w-fit flex-wrap gap-1 rounded-xl border border-white/[0.08] bg-black/30 p-1 lg:shrink-0">
          {PRESETS.map((p) => {
            const isActive = uploadsPerMonth === p.uploads && highlightPct === p.highlightPct;
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setUploadsPerMonth(p.uploads);
                  setHighlightPct(p.highlightPct);
                }}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? "bg-zinc-100 text-zinc-950"
                    : "text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-200"
                }`}
              >
                {p.label} ({p.uploads}/mo)
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-7 grid gap-5 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-6 rounded-xl border border-white/[0.07] bg-black/25 p-5 lg:col-span-4">
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="uploads-slider" className="text-zinc-300">
                  Sustained Uploads / Month
                </label>
                <span className="rounded-md bg-blue-500/15 px-2 py-0.5 font-mono text-xs font-semibold tabular-nums text-blue-300 ring-1 ring-blue-400/20">
                  {uploadsPerMonth} / mo
                </span>
              </div>
              <input
                id="uploads-slider"
                type="range"
                min={1}
                max={14}
                step={1}
                value={uploadsPerMonth}
                onChange={(e) => setUploadsPerMonth(Number(e.target.value))}
                className="dark-slider slider-blue mt-3 w-full"
              />
              <div className="mt-2 flex justify-between text-[11px] text-zinc-500">
                <span>1 / mo</span>
                <span>Prime avg (8)</span>
                <span>14 / mo</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="highlight-slider" className="text-zinc-300">
                  Edited Highlights Share
                </label>
                <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-xs font-semibold tabular-nums text-emerald-300 ring-1 ring-emerald-400/20">
                  {highlightPct}%
                </span>
              </div>
              <input
                id="highlight-slider"
                type="range"
                min={0}
                max={60}
                step={5}
                value={highlightPct}
                onChange={(e) => setHighlightPct(Number(e.target.value))}
                className="dark-slider slider-emerald mt-3 w-full"
              />
              <div className="mt-2 flex justify-between text-[11px] text-zinc-500">
                <span>0% (Casual)</span>
                <span>30%</span>
                <span>60%</span>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 border-t border-white/[0.08] pt-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-zinc-400">Actual Views (Nov 2023)</span>
              <span className="font-mono font-medium tabular-nums text-zinc-200">
                {actualTotal.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-zinc-400">Simulated Views</span>
              <span className="font-mono font-semibold tabular-nums text-emerald-400">
                {simTotal.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-sm">
              <span className="text-zinc-300">Net Difference</span>
              <span
                className={`font-mono font-semibold tabular-nums ${
                  diffViews >= 0 ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {diffViews >= 0 ? "+" : ""}
                {diffViews.toLocaleString()} ({diffPct >= 0 ? "+" : ""}
                {diffPct.toFixed(1)}%)
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-white/[0.07] bg-black/25 p-5 lg:col-span-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 rounded-full bg-blue-400" /> Actual
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 border-t-2 border-dashed border-emerald-400" /> Simulated
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-0.5 border-l-2 border-dotted border-rose-400" /> Break (2020-12)
              </span>
            </div>
            {activePoint && (
              <div className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] tabular-nums text-zinc-300">
                <span className="text-white">{activePoint.month}</span>
                <span className="mx-1.5 text-zinc-600">|</span>
                <span className="text-blue-300">{activePoint.actualCum.toLocaleString()}</span>
                <span className="mx-1.5 text-zinc-600">vs</span>
                <span className="text-emerald-300">{activePoint.simCum.toLocaleString()}</span>
              </div>
            )}
          </div>

          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-auto w-full select-none"
            onMouseLeave={() => setHoverIdx(null)}
          >
            {yTicks.map((tick) => {
              const y = yPos(tick);
              return (
                <g key={tick}>
                  <line
                    x1={pad.left}
                    y1={y}
                    x2={width - pad.right}
                    y2={y}
                    stroke="rgba(255,255,255,0.07)"
                    strokeWidth={1}
                  />
                  <text
                    x={pad.left - 10}
                    y={y + 4}
                    textAnchor="end"
                    fontSize={11}
                    fill="#a1a1aa"
                  >
                    {tick === 0 ? "0" : `${(tick / 1000).toFixed(tick % 1000 === 0 ? 0 : 1)}k`}
                  </text>
                </g>
              );
            })}

            <polygon points={areaPoints} fill="#34d399" fillOpacity={0.14} />

            {breakIdx >= 0 && (
              <line
                x1={xPos(breakIdx)}
                y1={pad.top}
                x2={xPos(breakIdx)}
                y2={height - pad.bottom}
                stroke="#fb7185"
                strokeWidth={1.6}
                strokeDasharray="4 4"
                opacity={0.9}
              />
            )}

            <path d={actualPath} fill="none" stroke="#60a5fa" strokeWidth={2.5} />
            <path
              d={simPath}
              fill="none"
              stroke="#34d399"
              strokeWidth={2.5}
              strokeDasharray="6 4"
            />

            {hoverIdx !== null && (
              <g>
                <line
                  x1={xPos(hoverIdx)}
                  y1={pad.top}
                  x2={xPos(hoverIdx)}
                  y2={height - pad.bottom}
                  stroke="rgba(255,255,255,0.28)"
                  strokeWidth={1}
                />
                <circle
                  cx={xPos(hoverIdx)}
                  cy={yPos(series[hoverIdx].actualCum)}
                  r={4.5}
                  fill="#60a5fa"
                  stroke="#07090e"
                  strokeWidth={1.5}
                />
                <circle
                  cx={xPos(hoverIdx)}
                  cy={yPos(series[hoverIdx].simCum)}
                  r={4.5}
                  fill="#34d399"
                  stroke="#07090e"
                  strokeWidth={1.5}
                />
              </g>
            )}

            {xTickIndices.map((idx) => (
              <text
                key={series[idx].month}
                x={xPos(idx)}
                y={height - 16}
                textAnchor="middle"
                fontSize={11}
                fill="#71717a"
              >
                {series[idx].month}
              </text>
            ))}

            {series.map((d, i) => {
              const step = plotW / Math.max(1, series.length - 1);
              return (
                <rect
                  key={d.month}
                  x={xPos(i) - step / 2}
                  y={pad.top}
                  width={step}
                  height={plotH}
                  fill="transparent"
                  className="cursor-crosshair"
                  onMouseEnter={() => setHoverIdx(i)}
                />
              );
            })}
          </svg>
        </div>
      </div>
    </section>
  );
}