import showcaseData from "../data/showcase_data.json";
import HeroKpis from "../components/HeroKpis";
import BurnoutSimulator from "../components/BurnoutSimulator";
import EraAndCircadian from "../components/EraAndCircadian";
import BurnoutTimeline from "../components/BurnoutTimeline";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <HeroKpis kpis={showcaseData.kpis} />

      <main className="mx-auto max-w-6xl space-y-12 px-6 py-12">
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
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        Abdul Rehman Muhammad (36077) • DSA210 Fall 2026 • Built from personal gameplay & analytics logs
      </footer>
    </div>
  );
}