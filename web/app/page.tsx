import showcaseData from "../data/showcase_data.json";
import HeroKpis from "../components/HeroKpis";
import BurnoutSimulator from "../components/BurnoutSimulator";
import EraAndCircadian from "../components/EraAndCircadian";
import BurnoutTimeline from "../components/BurnoutTimeline";
import AnalyticsLabAndGallery from "../components/AnalyticsLabAndGallery";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <nav className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3 text-xs font-medium">
          <span className="font-bold tracking-tight text-slate-900">
            DSA210 • Gaming Creator Autopsy
          </span>
          <div className="hidden items-center gap-5 text-slate-600 sm:flex">
            <a href="#simulator" className="hover:text-blue-600">Simulator</a>
            <a href="#eras" className="hover:text-blue-600">H1: Eras</a>
            <a href="#burnout" className="hover:text-blue-600">H2: Burnout</a>
            <a href="#circadian" className="hover:text-blue-600">H3: Routine</a>
            <a href="#lab" className="hover:text-blue-600">ML & Causal Lab</a>
            <a href="#gallery" className="hover:text-blue-600">10 Figures</a>
          </div>
          <a
            href="https://github.com/abdulr06/DSA210-TermProject"
            target="_blank"
            rel="noreferrer"
            className="rounded-md bg-slate-900 px-3 py-1.5 text-white transition hover:bg-slate-700"
          >
            GitHub
          </a>
        </div>
      </nav>

      <HeroKpis kpis={showcaseData.kpis} />

      <main className="mx-auto max-w-6xl space-y-10 px-6 py-12">
        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              1. Creator Burden Confirmed
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Win rate jumped from <strong>8.04%</strong> during Prime YouTube to{" "}
              <strong>13.23%</strong> after quitting (Mann-Whitney U, p = 0.0222), independent of
              match volume.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-rose-700">
              2. Uploads Broke First
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Upload cadence structurally broke in <strong>December 2020</strong> (p = 0.0001),
              dragging views down via a strong lag-1 relationship (r = 0.739).
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              3. Routine Rewired
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Afternoon and late-night clip-grinding spikes vanished after Nov 2023, collapsing
              play into a single <strong>17:00–21:00</strong> recreational evening window.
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

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        Abdul Rehman Muhammad (36077) • DSA210 Fall 2026 • Built from personal gameplay & analytics logs
      </footer>
    </div>
  );
}