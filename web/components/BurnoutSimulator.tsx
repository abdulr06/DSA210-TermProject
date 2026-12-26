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
  { label: "Baseline Prime", uploads: 8, highlightPct: 30 },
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
      // eslint-disable-next-line react-hooks/immutability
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

  // SVG chart dimensions
  const width = 820;
  const height = 310;
  const pad = { top: 20, right: 24, bottom: 44, left: 64 };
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
    ...series.slice(bandStart).map((d, idx) => `${xPos(bandStart + idx).toFixed(1)},${yPos(d.simCum).toFixed(1)}`),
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
    <section id="simulator" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Interactive Counterfactual Model
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            What If the Channel Never Burned Out?
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Adjust post-2020 monthly upload frequency and edited highlight share below. The browser
            runs the exact pre-break Ridge Regression trained on Nov 2019 – Dec 2020.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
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
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {p.label} ({p.uploads}/mo)
              </button>
            );
          })}
        </div>
      </div>

      {/* Controls & Live Readout */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-xl border border-slate-200 bg-slate-50 p-5 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="uploads-slider" className="font-medium text-slate-700">
                Sustained Uploads / Month
              </label>
              <span className="rounded bg-blue-100 px-2 py-0.5 font-mono text-xs font-bold text-blue-800">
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
              className="mt-2 w-full accent-blue-600"
            />
            <div className="mt-1 flex justify-between text-[11px] text-slate-500">
              <span>1 / mo</span>
              <span>Prime avg (8)</span>
              <span>14 / mo</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="highlight-slider" className="font-medium text-slate-700">
                Edited Highlights Share
              </label>
              <span className="rounded bg-emerald-100 px-2 py-0.5 font-mono text-xs font-bold text-emerald-800">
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
              className="mt-2 w-full accent-emerald-600"
            />
            <div className="mt-1 flex justify-between text-[11px] text-slate-500">
              <span>0% (All Casual)</span>
              <span>30%</span>
              <span>60%</span>
            </div>
          </div>

          <div className="space-y-2 border-t border-slate-200 pt-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Actual Views (Nov 2023)</span>
              <span className="font-mono font-semibold text-slate-900">
                {actualTotal.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Simulated Views</span>
              <span className="font-mono font-bold text-emerald-700">
                {simTotal.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-sm shadow-2xs ring-1 ring-slate-200">
              <span className="font-medium text-slate-700">Net Difference</span>
              <span
                className={`font-mono font-bold ${
                  diffViews >= 0 ? "text-emerald-700" : "text-rose-700"
                }`}
              >
                {diffViews >= 0 ? "+" : ""}
                {diffViews.toLocaleString()} ({diffPct >= 0 ? "+" : ""}
                {diffPct.toFixed(1)}%)
              </span>
            </div>
          </div>
        </div>

        {/* Interactive SVG Trajectory Chart */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 lg:col-span-8">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 bg-blue-600" /> Actual Cumulative
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 border-t-2 border-dashed border-emerald-500" /> Simulated
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-0.5 border-l-2 border-dotted border-rose-500" /> Break (2020-12)
              </span>
            </div>
            {activePoint && (
              <div className="rounded bg-slate-100 px-2.5 py-1 font-mono text-[11px] text-slate-700">
                <strong>{activePoint.month}</strong> | Actual: {activePoint.actualCum.toLocaleString()} | Sim:{" "}
                {activePoint.simCum.toLocaleString()}
              </div>
            )}
          </div>

          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-auto w-full select-none"
            onMouseLeave={() => setHoverIdx(null)}
          >
            {/* Horizontal grid & Y ticks */}
            {yTicks.map((tick) => {
              const y = yPos(tick);
              return (
                <g key={tick}>
                  <line
                    x1={pad.left}
                    y1={y}
                    x2={width - pad.right}
                    y2={y}
                    stroke="#e2e8f0"
                    strokeWidth={1}
                  />
                  <text
                    x={pad.left - 10}
                    y={y + 4}
                    textAnchor="end"
                    fontSize={11}
                    fill="#64748b"
                  >
                    {tick === 0 ? "0" : `${(tick / 1000).toFixed(tick % 1000 === 0 ? 0 : 1)}k`}
                  </text>
                </g>
              );
            })}

            {/* Shaded opportunity cost band */}
            <polygon points={areaPoints} fill="#10b981" fillOpacity={0.14} />

            {/* Cadence break vertical line */}
            {breakIdx >= 0 && (
              <line
                x1={xPos(breakIdx)}
                y1={pad.top}
                x2={xPos(breakIdx)}
                y2={height - pad.bottom}
                stroke="#ef4444"
                strokeWidth={1.75}
                strokeDasharray="4 4"
              />
            )}

            {/* Curves */}
            <path d={actualPath} fill="none" stroke="#2563eb" strokeWidth={2.5} />
            <path
              d={simPath}
              fill="none"
              stroke="#10b981"
              strokeWidth={2.5}
              strokeDasharray="6 4"
            />

            {/* Hover vertical guide & dots */}
            {hoverIdx !== null && (
              <g>
                <line
                  x1={xPos(hoverIdx)}
                  y1={pad.top}
                  x2={xPos(hoverIdx)}
                  y2={height - pad.bottom}
                  stroke="#94a3b8"
                  strokeWidth={1}
                />
                <circle
                  cx={xPos(hoverIdx)}
                  cy={yPos(series[hoverIdx].actualCum)}
                  r={4.5}
                  fill="#2563eb"
                />
                <circle
                  cx={xPos(hoverIdx)}
                  cy={yPos(series[hoverIdx].simCum)}
                  r={4.5}
                  fill="#10b981"
                />
              </g>
            )}

            {/* X ticks */}
            {xTickIndices.map((idx) => (
              <text
                key={series[idx].month}
                x={xPos(idx)}
                y={height - 16}
                textAnchor="middle"
                fontSize={11}
                fill="#64748b"
              >
                {series[idx].month}
              </text>
            ))}

            {/* Invisible hover zones for smooth month inspection */}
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