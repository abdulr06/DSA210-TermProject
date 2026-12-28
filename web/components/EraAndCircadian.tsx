"use client";

import { useMemo, useState, type ReactNode } from "react";

interface SeasonPoint {
  season: string;
  era: string;
  matches: number;
  win_pct: number;
  top_tier_rate_pct: number;
  hours_played: number;
}

interface CircadianPoint {
  hour: number;
  creator_pct: number;
  post_creator_pct: number;
}

interface Props {
  seasons: SeasonPoint[];
  circadian: CircadianPoint[];
  children?: ReactNode;
}

type MetricKey = "win_pct" | "matches" | "top_tier_rate_pct" | "hours_played";

const METRICS: { key: MetricKey; label: string; unit: string; decimals: number }[] = [
  { key: "win_pct", label: "Win Rate (%)", unit: "%", decimals: 1 },
  { key: "matches", label: "Matches Played", unit: "", decimals: 0 },
  { key: "top_tier_rate_pct", label: "Top-Tier Finish (%)", unit: "%", decimals: 1 },
  { key: "hours_played", label: "Hours Played", unit: "h", decimals: 1 },
];

const ERA_META: Record<string, { label: string; color: string; pill: string }> = {
  Prime_Creator_Era: {
    label: "Prime Creator",
    color: "#2563eb",
    pill: "bg-blue-50 text-blue-700 border-blue-200",
  },
  Channel_Decay_Era: {
    label: "Channel Decay",
    color: "#f59e0b",
    pill: "bg-amber-50 text-amber-800 border-amber-200",
  },
  Post_Creator_Era: {
    label: "Post-Creator",
    color: "#10b981",
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
};

function shortSeason(label: string): string {
  return label.replace("Ch.", "C").replace(" Season ", "S");
}

export default function EraAndCircadian({ seasons, circadian, children }: Props) {
  const [metric, setMetric] = useState<MetricKey>("win_pct");
  const [activeEra, setActiveEra] = useState<string>("ALL");
  const [hoverSeasonIdx, setHoverSeasonIdx] = useState<number | null>(null);
  const [hoverHour, setHoverHour] = useState<number | null>(null);

  const currentMetric = METRICS.find((m) => m.key === metric) ?? METRICS[0];

  const eraAverages = useMemo(() => {
    const groups: Record<string, number[]> = {
      Prime_Creator_Era: [],
      Channel_Decay_Era: [],
      Post_Creator_Era: [],
    };
    seasons.forEach((s) => {
      if (groups[s.era]) groups[s.era].push(s[metric]);
    });
    const avg = (arr: number[]) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);
    return {
      Prime_Creator_Era: avg(groups.Prime_Creator_Era),
      Channel_Decay_Era: avg(groups.Channel_Decay_Era),
      Post_Creator_Era: avg(groups.Post_Creator_Era),
    };
  }, [seasons, metric]);

  // Season SVG geometry (ceilings divisible by 4 for crisp integer ticks)
  const sW = 860;
  const sH = 290;
  const sPad = { top: 20, right: 20, bottom: 52, left: 54 };
  const sPlotW = sW - sPad.left - sPad.right;
  const sPlotH = sH - sPad.top - sPad.bottom;
  const maxVal = Math.max(...seasons.map((s) => s[metric]), 1);
  const yCeiling =
    metric === "matches" ? Math.ceil(maxVal / 200) * 200 : Math.ceil(maxVal / 20) * 20;
  const barStep = sPlotW / seasons.length;
  const barW = Math.max(8, barStep * 0.72);
  const sY = (v: number) => sPad.top + sPlotH - (v / yCeiling) * sPlotH;
  const sYTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => yCeiling * t);

  const hoveredSeason = hoverSeasonIdx !== null ? seasons[hoverSeasonIdx] : null;

  // Circadian SVG geometry
  const cW = 860;
  const cH = 250;
  const cPad = { top: 18, right: 20, bottom: 38, left: 48 };
  const cPlotW = cW - cPad.left - cPad.right;
  const cPlotH = cH - cPad.top - cPad.bottom;
  const cMax =
    Math.ceil(Math.max(...circadian.flatMap((d) => [d.creator_pct, d.post_creator_pct]), 12) / 5) *
    5;
  const cX = (h: number) => cPad.left + (h / 23) * cPlotW;
  const cY = (v: number) => cPad.top + cPlotH - (v / cMax) * cPlotH;

  const creatorLine = circadian
    .map((d, i) => `${i === 0 ? "M" : "L"} ${cX(d.hour).toFixed(1)} ${cY(d.creator_pct).toFixed(1)}`)
    .join(" ");
  const postLine = circadian
    .map(
      (d, i) =>
        `${i === 0 ? "M" : "L"} ${cX(d.hour).toFixed(1)} ${cY(d.post_creator_pct).toFixed(1)}`
    )
    .join(" ");

  const hoveredCircadian = hoverHour !== null ? circadian[hoverHour] : null;

  return (
    <div className="space-y-8">
      {/* 1. 32-Season Gameplay Explorer */}
      <section id="eras" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              Hypothesis 1 • Creator Burden
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              32-Season Gameplay Volume vs. Efficiency
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-600">
              Switch metrics or isolate an era below. Volume fell 72% after quitting YouTube while
              win efficiency climbed from 8.04% to 13.23% (Kruskal-Wallis p = 0.0333).
            </p>
          </div>

          <div className="flex flex-wrap gap-2 lg:shrink-0">
            {METRICS.map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => setMetric(m.key)}
                className={`shrink-0 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  metric === m.key
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Era summary pills (interactive filter) */}
        <div className="mt-5 grid gap-3 sm:grid-cols-4">
          <button
            type="button"
            onClick={() => setActiveEra("ALL")}
            className={`rounded-xl border px-4 py-2.5 text-left transition ${
              activeEra === "ALL"
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <p className="text-[11px] font-medium uppercase tracking-wide opacity-80">Filter View</p>
            <p className="mt-0.5 text-sm font-bold">All 32 Seasons</p>
          </button>

          {(["Prime_Creator_Era", "Channel_Decay_Era", "Post_Creator_Era"] as const).map((eraKey) => {
            const meta = ERA_META[eraKey];
            const isSelected = activeEra === eraKey;
            return (
              <button
                key={eraKey}
                type="button"
                onClick={() => setActiveEra(isSelected ? "ALL" : eraKey)}
                className={`rounded-xl border px-4 py-2.5 text-left transition ${
                  isSelected
                    ? "ring-2 ring-slate-900 " + meta.pill
                    : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: meta.color }} />
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                    {meta.label}
                  </span>
                </div>
                <p className="mt-1 font-mono text-base font-bold tabular-nums text-slate-900">
                  {eraAverages[eraKey].toFixed(currentMetric.decimals)}
                  {currentMetric.unit}{" "}
                  <span className="font-sans text-[11px] font-normal text-slate-500">avg</span>
                </p>
              </button>
            );
          })}
        </div>

        {/* Hover readout strip */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3.5 py-2 text-xs text-slate-600">
          {hoveredSeason ? (
            <>
              <span className="font-semibold text-slate-900">
                {hoveredSeason.season}{" "}
                <span className="font-normal text-slate-500">
                  ({ERA_META[hoveredSeason.era]?.label})
                </span>
              </span>
              <span className="font-mono tabular-nums text-slate-700">
                Matches: <strong>{hoveredSeason.matches}</strong> • Win:{" "}
                <strong>{hoveredSeason.win_pct}%</strong> • Top-Tier:{" "}
                <strong>{hoveredSeason.top_tier_rate_pct}%</strong> • Hours:{" "}
                <strong>{hoveredSeason.hours_played}h</strong>
              </span>
            </>
          ) : (
            <span>Hover over any season bar to inspect full match, win rate, and playtime stats.</span>
          )}
        </div>

        {/* SVG Bar Chart */}
        <svg
          viewBox={`0 0 ${sW} ${sH}`}
          className="mt-3 h-auto w-full select-none"
          onMouseLeave={() => setHoverSeasonIdx(null)}
        >
          {sYTicks.map((tick) => {
            const y = sY(tick);
            return (
              <g key={tick}>
                <line x1={sPad.left} y1={y} x2={sW - sPad.right} y2={y} stroke="#e2e8f0" strokeWidth={1} />
                <text x={sPad.left - 8} y={y + 4} textAnchor="end" fontSize={10.5} fill="#64748b">
                  {Math.round(tick)}
                  {currentMetric.unit}
                </text>
              </g>
            );
          })}

          {/* Reference mean lines when viewing Win Rate */}
          {metric === "win_pct" && (
            <>
              <line
                x1={sPad.left}
                y1={sY(eraAverages.Prime_Creator_Era)}
                x2={sW - sPad.right}
                y2={sY(eraAverages.Prime_Creator_Era)}
                stroke="#2563eb"
                strokeWidth={1.3}
                strokeDasharray="4 4"
                opacity={0.7}
              />
              <line
                x1={sPad.left}
                y1={sY(eraAverages.Post_Creator_Era)}
                x2={sW - sPad.right}
                y2={sY(eraAverages.Post_Creator_Era)}
                stroke="#10b981"
                strokeWidth={1.3}
                strokeDasharray="4 4"
                opacity={0.7}
              />
            </>
          )}

          {seasons.map((s, idx) => {
            const x = sPad.left + idx * barStep + (barStep - barW) / 2;
            const y = sY(s[metric]);
            const h = Math.max(1, sPad.top + sPlotH - y);
            const isDimmed = activeEra !== "ALL" && s.era !== activeEra;
            const isHovered = hoverSeasonIdx === idx;
            const color = ERA_META[s.era]?.color ?? "#64748b";

            return (
              <g key={s.season} onMouseEnter={() => setHoverSeasonIdx(idx)} className="cursor-pointer">
                <rect
                  x={x}
                  y={y}
                  width={barW}
                  height={h}
                  rx={3}
                  fill={color}
                  opacity={isHovered ? 1 : isDimmed ? 0.18 : 0.85}
                  stroke={isHovered ? "#0f172a" : "none"}
                  strokeWidth={isHovered ? 1.5 : 0}
                />
                {/* Invisible taller hit area */}
                <rect x={sPad.left + idx * barStep} y={sPad.top} width={barStep} height={sPlotH} fill="transparent" />
                {idx % 3 === 0 && (
                  <text
                    x={x + barW / 2}
                    y={sH - 22}
                    textAnchor="middle"
                    fontSize={9.5}
                    fill="#64748b"
                  >
                    {shortSeason(s.season)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </section>

      {/* Slotted Hypothesis 2 (BurnoutTimeline) */}
      {children}

      {/* 3. Hourly Circadian Shift Explorer */}
      <section id="circadian" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
              Hypothesis 3 • Routine Rewiring
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Hourly Play-Time Shift Before vs. After Quitting
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-600">
              Normalized share of 2,310 playable clips by hour of day. Afternoon (13:00–15:00) and
              late-night (22:00) clip-grinding spikes collapsed into a single 17:00–21:00 evening window.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-600" /> Creator Era
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-orange-600" /> Post-Creator
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-xs bg-emerald-500/20 ring-1 ring-emerald-500/40" /> 17:00–21:00 Window
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-lg bg-slate-50 px-3.5 py-2 text-xs text-slate-600">
          {hoveredCircadian ? (
            <>
              <span className="font-semibold text-slate-900">
                {String(hoveredCircadian.hour).padStart(2, "0")}:00 – {String(hoveredCircadian.hour).padStart(2, "0")}:59
              </span>
              <span className="font-mono tabular-nums">
                Creator Era: <strong className="text-blue-700">{hoveredCircadian.creator_pct.toFixed(2)}%</strong> •
                Post-Creator: <strong className="text-orange-700">{hoveredCircadian.post_creator_pct.toFixed(2)}%</strong>
              </span>
            </>
          ) : (
            <span>Hover across any hour (00:00–23:00) to compare clip-saving distributions.</span>
          )}
        </div>

        <svg
          viewBox={`0 0 ${cW} ${cH}`}
          className="mt-3 h-auto w-full select-none"
          onMouseLeave={() => setHoverHour(null)}
        >
          {/* Shaded 17:00-21:00 recreational evening band */}
          <rect
            x={cX(17)}
            y={cPad.top}
            width={cX(21) - cX(17)}
            height={cPlotH}
            fill="#10b981"
            fillOpacity={0.1}
          />

          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const val = cMax * t;
            const y = cY(val);
            return (
              <g key={t}>
                <line x1={cPad.left} y1={y} x2={cW - cPad.right} y2={y} stroke="#e2e8f0" strokeWidth={1} />
                <text x={cPad.left - 8} y={y + 4} textAnchor="end" fontSize={10.5} fill="#64748b">
                  {val.toFixed(0)}%
                </text>
              </g>
            );
          })}

          <path d={creatorLine} fill="none" stroke="#2563eb" strokeWidth={2.5} />
          <path d={postLine} fill="none" stroke="#ea580c" strokeWidth={2.5} />

          {circadian.map((d) => (
            <g key={d.hour}>
              <circle cx={cX(d.hour)} cy={cY(d.creator_pct)} r={hoverHour === d.hour ? 5 : 2.8} fill="#2563eb" />
              <circle cx={cX(d.hour)} cy={cY(d.post_creator_pct)} r={hoverHour === d.hour ? 5 : 2.8} fill="#ea580c" />
            </g>
          ))}

          {hoverHour !== null && (
            <line
              x1={cX(hoverHour)}
              y1={cPad.top}
              x2={cX(hoverHour)}
              y2={cH - cPad.bottom}
              stroke="#94a3b8"
              strokeWidth={1}
              strokeDasharray="3 3"
            />
          )}

          {[0, 3, 6, 9, 12, 15, 17, 19, 21, 23].map((h) => (
            <text key={h} x={cX(h)} y={cH - 14} textAnchor="middle" fontSize={10.5} fill="#64748b">
              {String(h).padStart(2, "0")}:00
            </text>
          ))}

          {circadian.map((d) => {
            const step = cPlotW / 23;
            return (
              <rect
                key={d.hour}
                x={cX(d.hour) - step / 2}
                y={cPad.top}
                width={step}
                height={cPlotH}
                fill="transparent"
                onMouseEnter={() => setHoverHour(d.hour)}
              />
            );
          })}
        </svg>
      </section>
    </div>
  );
}