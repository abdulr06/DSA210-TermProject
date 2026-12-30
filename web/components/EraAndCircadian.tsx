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
  { key: "win_pct", label: "Win %", unit: "%", decimals: 1 },
  { key: "matches", label: "Matches", unit: "", decimals: 0 },
  { key: "top_tier_rate_pct", label: "Top-Tier %", unit: "%", decimals: 1 },
  { key: "hours_played", label: "Hours", unit: "h", decimals: 1 },
];

const ERA_META: Record<string, { label: string; color: string; activeCls: string }> = {
  Prime_Creator_Era: {
    label: "Prime Creator",
    color: "#3b82f6",
    activeCls: "border-blue-400/50 bg-blue-500/15",
  },
  Channel_Decay_Era: {
    label: "Channel Decay",
    color: "#f59e0b",
    activeCls: "border-amber-400/50 bg-amber-500/15",
  },
  Post_Creator_Era: {
    label: "Post-Creator",
    color: "#10b981",
    activeCls: "border-emerald-400/50 bg-emerald-500/15",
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
    <div className="space-y-10">
      {/* Hypothesis 1 */}
      <section
        id="eras"
        className="scroll-mt-20 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6 sm:p-8"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-blue-400">
              Hypothesis 1 • Creator Burden
            </p>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-white">
              32-Season Gameplay Volume vs. Efficiency
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-zinc-400">
              Switch metrics or isolate an era below. Volume fell 72% after quitting YouTube while
              win efficiency climbed from 8.04% to 13.23% (Kruskal-Wallis p = 0.0333).
            </p>
          </div>

          <div className="inline-flex w-fit gap-1 rounded-xl border border-white/[0.08] bg-black/30 p-1 lg:shrink-0">
            {METRICS.map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => setMetric(m.key)}
                className={`whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                  metric === m.key
                    ? "bg-zinc-100 text-zinc-950"
                    : "text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-200"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-4">
          <button
            type="button"
            onClick={() => setActiveEra("ALL")}
            className={`rounded-xl border px-4 py-3 text-left transition ${
              activeEra === "ALL"
                ? "border-white/25 bg-white/[0.09] text-white"
                : "border-white/[0.07] bg-black/25 text-zinc-400 hover:border-white/[0.14] hover:text-zinc-200"
            }`}
          >
            <p className="text-[11px] font-medium uppercase tracking-wider opacity-75">Filter View</p>
            <p className="mt-1 text-sm font-semibold">All 32 Seasons</p>
          </button>

          {(["Prime_Creator_Era", "Channel_Decay_Era", "Post_Creator_Era"] as const).map((eraKey) => {
            const meta = ERA_META[eraKey];
            const isSelected = activeEra === eraKey;
            return (
              <button
                key={eraKey}
                type="button"
                onClick={() => setActiveEra(isSelected ? "ALL" : eraKey)}
                className={`rounded-xl border px-4 py-3 text-left transition ${
                  isSelected
                    ? meta.activeCls
                    : "border-white/[0.07] bg-black/25 hover:border-white/[0.14]"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: meta.color }} />
                  <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                    {meta.label}
                  </span>
                </div>
                <p className="mt-1 font-mono text-base font-semibold tabular-nums text-white">
                  {eraAverages[eraKey].toFixed(currentMetric.decimals)}
                  {currentMetric.unit}{" "}
                  <span className="font-sans text-[11px] font-normal text-zinc-500">avg</span>
                </p>
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-black/25 px-3.5 py-2.5 text-xs text-zinc-400">
          {hoveredSeason ? (
            <>
              <span className="font-medium text-white">
                {hoveredSeason.season}{" "}
                <span className="font-normal text-zinc-500">
                  ({ERA_META[hoveredSeason.era]?.label})
                </span>
              </span>
              <span className="font-mono tabular-nums text-zinc-300">
                Matches: <strong className="text-white">{hoveredSeason.matches}</strong> • Win:{" "}
                <strong className="text-white">{hoveredSeason.win_pct}%</strong> • Top-Tier:{" "}
                <strong className="text-white">{hoveredSeason.top_tier_rate_pct}%</strong> • Hours:{" "}
                <strong className="text-white">{hoveredSeason.hours_played}h</strong>
              </span>
            </>
          ) : (
            <span>Hover over any season bar to inspect full match, win rate, and playtime stats.</span>
          )}
        </div>

        <svg
          viewBox={`0 0 ${sW} ${sH}`}
          className="mt-4 h-auto w-full select-none"
          onMouseLeave={() => setHoverSeasonIdx(null)}
        >
          {sYTicks.map((tick) => {
            const y = sY(tick);
            return (
              <g key={tick}>
                <line
                  x1={sPad.left}
                  y1={y}
                  x2={sW - sPad.right}
                  y2={y}
                  stroke="rgba(255,255,255,0.07)"
                  strokeWidth={1}
                />
                <text x={sPad.left - 8} y={y + 4} textAnchor="end" fontSize={10.5} fill="#a1a1aa">
                  {Math.round(tick)}
                  {currentMetric.unit}
                </text>
              </g>
            );
          })}

          {metric === "win_pct" && (
            <>
              <line
                x1={sPad.left}
                y1={sY(eraAverages.Prime_Creator_Era)}
                x2={sW - sPad.right}
                y2={sY(eraAverages.Prime_Creator_Era)}
                stroke="#60a5fa"
                strokeWidth={1.3}
                strokeDasharray="4 4"
                opacity={0.75}
              />
              <line
                x1={sPad.left}
                y1={sY(eraAverages.Post_Creator_Era)}
                x2={sW - sPad.right}
                y2={sY(eraAverages.Post_Creator_Era)}
                stroke="#34d399"
                strokeWidth={1.3}
                strokeDasharray="4 4"
                opacity={0.75}
              />
            </>
          )}

          {seasons.map((s, idx) => {
            const x = sPad.left + idx * barStep + (barStep - barW) / 2;
            const y = sY(s[metric]);
            const h = Math.max(1, sPad.top + sPlotH - y);
            const isDimmed = activeEra !== "ALL" && s.era !== activeEra;
            const isHovered = hoverSeasonIdx === idx;
            const color = ERA_META[s.era]?.color ?? "#71717a";

            return (
              <g key={s.season} onMouseEnter={() => setHoverSeasonIdx(idx)} className="cursor-pointer">
                <rect
                  x={x}
                  y={y}
                  width={barW}
                  height={h}
                  rx={3}
                  fill={color}
                  opacity={isHovered ? 1 : isDimmed ? 0.16 : 0.85}
                  stroke={isHovered ? "#f4f4f5" : "none"}
                  strokeWidth={isHovered ? 1.5 : 0}
                />
                <rect
                  x={sPad.left + idx * barStep}
                  y={sPad.top}
                  width={barStep}
                  height={sPlotH}
                  fill="transparent"
                />
                {idx % 3 === 0 && (
                  <text
                    x={x + barW / 2}
                    y={sH - 22}
                    textAnchor="middle"
                    fontSize={9.5}
                    fill="#71717a"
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

      {/* Hypothesis 3 */}
      <section
        id="circadian"
        className="scroll-mt-20 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6 sm:p-8"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-amber-400">
              Hypothesis 3 • Routine Rewiring
            </p>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-white">
              Hourly Play-Time Shift Before vs. After Quitting
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-zinc-400">
              Normalized share of 2,310 playable clips by hour of day. Afternoon (13:00–15:00) and
              late-night (22:00) clip-grinding spikes collapsed into a single 17:00–21:00 evening window.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-400" /> Creator Era
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-orange-400" /> Post-Creator
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-xs bg-emerald-400/15 ring-1 ring-emerald-400/35" /> 17:00–21:00
            </span>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between rounded-lg border border-white/[0.06] bg-black/25 px-3.5 py-2.5 text-xs text-zinc-400">
          {hoveredCircadian ? (
            <>
              <span className="font-medium text-white">
                {String(hoveredCircadian.hour).padStart(2, "0")}:00 –{" "}
                {String(hoveredCircadian.hour).padStart(2, "0")}:59
              </span>
              <span className="font-mono tabular-nums">
                Creator:{" "}
                <strong className="text-blue-300">{hoveredCircadian.creator_pct.toFixed(2)}%</strong>{" "}
                • Post-Creator:{" "}
                <strong className="text-orange-300">
                  {hoveredCircadian.post_creator_pct.toFixed(2)}%
                </strong>
              </span>
            </>
          ) : (
            <span>Hover across any hour (00:00–23:00) to compare clip-saving distributions.</span>
          )}
        </div>

        <svg
          viewBox={`0 0 ${cW} ${cH}`}
          className="mt-4 h-auto w-full select-none"
          onMouseLeave={() => setHoverHour(null)}
        >
          <rect
            x={cX(17)}
            y={cPad.top}
            width={cX(21) - cX(17)}
            height={cPlotH}
            fill="#34d399"
            fillOpacity={0.09}
          />

          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const val = cMax * t;
            const y = cY(val);
            return (
              <g key={t}>
                <line
                  x1={cPad.left}
                  y1={y}
                  x2={cW - cPad.right}
                  y2={y}
                  stroke="rgba(255,255,255,0.07)"
                  strokeWidth={1}
                />
                <text x={cPad.left - 8} y={y + 4} textAnchor="end" fontSize={10.5} fill="#a1a1aa">
                  {val.toFixed(0)}%
                </text>
              </g>
            );
          })}

          <path d={creatorLine} fill="none" stroke="#60a5fa" strokeWidth={2.5} />
          <path d={postLine} fill="none" stroke="#fb923c" strokeWidth={2.5} />

          {circadian.map((d) => (
            <g key={d.hour}>
              <circle
                cx={cX(d.hour)}
                cy={cY(d.creator_pct)}
                r={hoverHour === d.hour ? 5 : 2.8}
                fill="#60a5fa"
                stroke="#07090e"
                strokeWidth={hoverHour === d.hour ? 1.5 : 0}
              />
              <circle
                cx={cX(d.hour)}
                cy={cY(d.post_creator_pct)}
                r={hoverHour === d.hour ? 5 : 2.8}
                fill="#fb923c"
                stroke="#07090e"
                strokeWidth={hoverHour === d.hour ? 1.5 : 0}
              />
            </g>
          ))}

          {hoverHour !== null && (
            <line
              x1={cX(hoverHour)}
              y1={cPad.top}
              x2={cX(hoverHour)}
              y2={cH - cPad.bottom}
              stroke="rgba(255,255,255,0.28)"
              strokeWidth={1}
              strokeDasharray="3 3"
            />
          )}

          {[0, 3, 6, 9, 12, 15, 17, 19, 21, 23].map((h) => (
            <text key={h} x={cX(h)} y={cH - 14} textAnchor="middle" fontSize={10.5} fill="#71717a">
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
                className="cursor-crosshair"
                onMouseEnter={() => setHoverHour(d.hour)}
              />
            );
          })}
        </svg>
      </section>
    </div>
  );
}