import showcaseData from "../data/showcase_data.json";
import HeroKpis from "../components/HeroKpis";
import BurnoutSimulator from "../components/BurnoutSimulator";
import EraAndCircadian from "../components/EraAndCircadian";
import BurnoutTimeline from "../components/BurnoutTimeline";
import AnalyticsLabAndGallery from "../components/AnalyticsLabAndGallery";

export default function Home() {
  return (
    <div className="min-h-screen text-zinc-100">
      <nav className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#07090e]/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3 text-xs font-medium">
          <a href="#" className="font-semibold tracking-tight text-white">
            DSA210 <span className="text-zinc-500">•</span>{" "}
            <span className="text-zinc-300">Creator Burnout Study</span>
          </a>
          <div className="hidden items-center gap-6 text-zinc-400 sm:flex">
            <a href="#simulator" className="transition hover:text-white">
              Simulator
            </a>
            <a href="#eras" className="transition hover:text-white">
              H1: Eras
            </a>
            <a href="#burnout" className="transition hover:text-white">
              H2: Burnout
            </a>
            <a href="#circadian" className="transition hover:text-white">
              H3: Routine
            </a>
            <a href="#lab" className="transition hover:text-white">
              ML & Causal Lab
            </a>
            <a href="#gallery" className="transition hover:text-white">
              10 Figures
            </a>
          </div>
          <a
            href="https://github.com/abdulr06/DSA210-TermProject"
            target="_blank"
            rel="noreferrer"
            className="rounded-lg bg-zinc-100 px-3 py-1.5 font-medium text-zinc-950 transition hover:bg-white"
          >
            GitHub
          </a>
        </div>
      </nav>

      <HeroKpis kpis={showcaseData.kpis} />

      <main className="mx-auto max-w-6xl space-y-10 px-6 py-12">
        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                1. Creator Burden Confirmed
              </p>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
              Win rate jumped from <span className="font-medium text-zinc-100">8.04%</span> during
              Prime YouTube to <span className="font-medium text-zinc-100">13.23%</span> after
              quitting (Mann-Whitney U, p = 0.0222), independent of match volume.
            </p>
          </div>
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
              <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-400">
                2. Uploads Broke First
              </p>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
              Upload cadence structurally broke in{" "}
              <span className="font-medium text-zinc-100">December 2020</span> (p = 0.0001),
              dragging views down via a strong lag-1 relationship (r = 0.739).
            </p>
          </div>
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
              <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-400">
                3. Routine Rewired
              </p>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
              Afternoon and late-night clip-grinding spikes vanished after Nov 2023, collapsing
              play into a single <span className="font-medium text-zinc-100">17:00–21:00</span>{" "}
              evening window.
            </p>
          </div>
        </section>

        <BurnoutSimulator
          monthly={showcaseData.monthly_youtube}
          ridge={showcaseData.ridge_model}
        />

        <EraAndCircadian
          seasons={showcaseData.seasons}
          circadian={showcaseData.circadian}
        >
          <BurnoutTimeline monthly={showcaseData.monthly_youtube} />
        </EraAndCircadian>

        <AnalyticsLabAndGallery mlBenchmarks={showcaseData.ml_benchmarks} />
      </main>

      <footer className="mt-6 border-t border-white/[0.08] py-8 text-center text-xs text-zinc-500">
        Abdul Rehman Muhammad (36077) • DSA210 Fall 2026 • Built from personal gameplay & analytics logs
      </footer>
    </div>
  );
}