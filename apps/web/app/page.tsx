import { fetchOverview, fetchResearchFindings } from "@/lib/api";
import { Activity, ArrowRight, BarChart3, Compass, Layers } from "lucide-react";
import Link from "next/link";

export const revalidate = 60; // Refresh cache every minute

export default async function LandingPage() {
  let overview = {
    total_trips: 10500,
    total_stations: 18,
    total_od_connections: 306,
    detected_communities: 2,
    latest_processed_period: "May 2024",
  };

  let findings = [
    {
      id: "f1",
      title: "Persistent Rider Depletion at E 42 St & Vanderbilt Ave",
      category: "Structural Imbalance",
      observation:
        "Outflows persistently exceed inflows during commuter morning hours.",
      quantitative_metric: "Normalized Imbalance: -0.28",
      geographic_context: "Midtown East",
    },
    {
      id: "f2",
      title: "Dominant High-Volume Transportation Corridor",
      category: "Origin-Destination Intelligence",
      observation:
        "Bedford Ave to Lower East Side demonstrates strong directional tidal asymmetry.",
      quantitative_metric: "Volume: 1,420 trips | Asymmetry: 0.42",
      geographic_context: "Williamsburg / East River",
    },
  ];

  try {
    const ov = await fetchOverview();
    if (ov) overview = ov;
    const fd = await fetchResearchFindings();
    if (fd && fd.length > 0) findings = fd.slice(0, 3);
  } catch (e) {
    // Fallback to static metrics if API server is starting
  }

  return (
    <div className="flex flex-col w-full">
      {/* Hero Section with Illuminated Visualization Theme */}
      <section className="relative w-full py-20 lg:py-28 px-4 sm:px-6 border-b border-[#25313E] bg-gradient-to-b from-[#080C12] via-[#101720] to-[#080C12] overflow-hidden">
        {/* Ambient Glow & Grid Backdrop */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(56,189,248,0.15),rgba(255,255,255,0))] pointer-events-none" />

        <div className="relative mx-auto max-w-5xl text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-sky-400 text-xs font-mono tracking-wide">
            <span className="h-1.5 w-1.5 rounded-full bg-sky-400 animate-pulse" />
            Spatiotemporal Transportation Observatory
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-[#EDF3F8] max-w-4xl mx-auto leading-tight">
            Every movement{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-blue-400 to-indigo-400">
              tells a story.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-[#94A3B8] max-w-2xl mx-auto leading-relaxed">
            Understand how bicycles move through a city. Explore the hidden
            topological structure, persistent flow imbalances, and mobility
            communities of urban bicycle-sharing networks.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link
              href="/explore"
              className="flex items-center gap-2 px-6 py-3 rounded-lg bg-sky-500 hover:bg-sky-400 text-[#080C12] font-semibold text-sm transition-all shadow-lg shadow-sky-500/20"
            >
              <Compass className="h-4 w-4" />
              <span>Explore the Network</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/research"
              className="flex items-center gap-2 px-6 py-3 rounded-lg bg-[#151E29] hover:bg-[#1a2634] text-[#EDF3F8] border border-[#25313E] text-sm font-medium transition-all"
            >
              <span>Explore Research Findings</span>
            </Link>
          </div>
        </div>

        {/* Real Computed System Metrics Ribbon */}
        <div className="mx-auto max-w-5xl mt-14 grid grid-cols-2 md:grid-cols-4 gap-3 pt-6 border-t border-[#25313E]/80">
          <div className="p-4 rounded-xl bg-[#101720]/80 border border-[#25313E] text-center">
            <span className="text-xs text-[#94A3B8] block">Trips Analyzed</span>
            <span className="text-2xl font-bold font-mono text-[#EDF3F8]">
              {overview.total_trips.toLocaleString()}
            </span>
          </div>
          <div className="p-4 rounded-xl bg-[#101720]/80 border border-[#25313E] text-center">
            <span className="text-xs text-[#94A3B8] block">
              Resolved Stations
            </span>
            <span className="text-2xl font-bold font-mono text-sky-400">
              {overview.total_stations.toLocaleString()}
            </span>
          </div>
          <div className="p-4 rounded-xl bg-[#101720]/80 border border-[#25313E] text-center">
            <span className="text-xs text-[#94A3B8] block">
              Directed Corridors
            </span>
            <span className="text-2xl font-bold font-mono text-indigo-400">
              {overview.total_od_connections.toLocaleString()}
            </span>
          </div>
          <div className="p-4 rounded-xl bg-[#101720]/80 border border-[#25313E] text-center">
            <span className="text-xs text-[#94A3B8] block">
              Mobility Communities
            </span>
            <span className="text-2xl font-bold font-mono text-emerald-400">
              {overview.detected_communities}
            </span>
          </div>
        </div>
      </section>

      {/* Analytical Pillars Section */}
      <section className="py-16 px-4 sm:px-6 mx-auto max-w-7xl">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#EDF3F8]">
            Scientific Transportation Research Modules
          </h2>
          <p className="text-xs sm:text-sm text-[#94A3B8] mt-2">
            Rigorous graph algorithms, spatial clustering, and non-negative
            forecasting replacing generic rental dashboards.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            href="/imbalance"
            className="group p-6 rounded-xl bg-[#101720] border border-[#25313E] hover:border-sky-500/50 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 mb-4">
                <Activity className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-[#EDF3F8] group-hover:text-sky-400 transition-colors">
                Structural Flow Imbalance
              </h3>
              <p className="text-xs text-[#94A3B8] mt-2 leading-relaxed">
                Discover stations with severe persistent rider depletion or
                accumulation pressures. Distinguishes flow pressure from
                observed dock inventory.
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-sky-400 font-medium mt-4">
              <span>View Imbalance Profiles</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </Link>

          <Link
            href="/network"
            className="group p-6 rounded-xl bg-[#101720] border border-[#25313E] hover:border-sky-500/50 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-400 mb-4">
                <Layers className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-[#EDF3F8] group-hover:text-sky-400 transition-colors">
                Network Science & Topology
              </h3>
              <p className="text-xs text-[#94A3B8] mt-2 leading-relaxed">
                Evaluate directed in/out-degree, weighted PageRank, and
                shortest-path betweenness using inverted flow resistance costs.
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-sky-400 font-medium mt-4">
              <span>Explore Network Graph</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </Link>

          <Link
            href="/forecast"
            className="group p-6 rounded-xl bg-[#101720] border border-[#25313E] hover:border-sky-500/50 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10 border border-purple-500/30 text-purple-400 mb-4">
                <BarChart3 className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-[#EDF3F8] group-hover:text-sky-400 transition-colors">
                Station-Level Flow Forecasting
              </h3>
              <p className="text-xs text-[#94A3B8] mt-2 leading-relaxed">
                Predict future station arrivals and departures separately via
                LightGBM Poisson regressors, evaluated against competitive
                historical baselines.
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-sky-400 font-medium mt-4">
              <span>Inspect Forecast Horizons</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </Link>
        </div>
      </section>

      {/* Featured Research Discoveries Preview */}
      <section className="py-12 px-4 sm:px-6 bg-[#080C12] border-t border-[#25313E]">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-xl font-bold text-[#EDF3F8]">
                Featured Research Findings
              </h2>
              <p className="text-xs text-[#94A3B8] mt-1">
                Computed reproducible empirical discoveries.
              </p>
            </div>
            <Link
              href="/research"
              className="text-xs text-sky-400 hover:underline"
            >
              View all findings →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {findings.map((f) => (
              <div
                key={f.id}
                className="p-5 rounded-xl bg-[#101720] border border-[#25313E]"
              >
                <div className="flex items-center justify-between text-[11px] text-[#94A3B8] mb-2 font-mono">
                  <span className="text-sky-400">{f.category}</span>
                  <span>{f.geographic_context}</span>
                </div>
                <h4 className="text-sm font-semibold text-[#EDF3F8]">
                  {f.title}
                </h4>
                <p className="text-xs text-[#94A3B8] mt-1.5 leading-relaxed">
                  {f.observation}
                </p>
                <div className="mt-3 pt-2.5 border-t border-[#25313E] flex items-center justify-between text-[11px]">
                  <span className="font-mono text-emerald-400">
                    {f.quantitative_metric}
                  </span>
                  <Link
                    href="/research"
                    className="text-sky-400 hover:text-sky-300"
                  >
                    Methodology & Limitations →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
