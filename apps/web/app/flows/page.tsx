"use client";

import { fetchFlows, ODConnection } from "@/lib/api";
import { GitBranch, Info } from "lucide-react";
import { useEffect, useState } from "react";

export default function FlowsPage() {
  const [connections, setConnections] = useState<ODConnection[]>([]);
  const [totalTrips, setTotalTrips] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filterAsymmetry, setFilterAsymmetry] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const data = await fetchFlows(150);
        setConnections(data.connections || []);
        setTotalTrips(data.total_trips || 0);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const displayed = filterAsymmetry
    ? connections.filter((c) => Math.abs(c.directional_asymmetry) > 0.35)
    : connections;

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6 text-[#EDF3F8]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#25313E]">
        <div>
          <div className="flex items-center gap-2 text-sky-400 font-mono text-xs uppercase tracking-wider">
            <GitBranch className="h-4 w-4" />
            <span>Origin-Destination Intelligence</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1">
            Directed Network Mobility Corridors
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
            Analyzing trip volume, median cycling duration, and directional
            asymmetry between station pairs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setFilterAsymmetry(!filterAsymmetry)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
              filterAsymmetry
                ? "bg-sky-500/20 border-sky-400 text-sky-400"
                : "bg-[#101720] border-[#25313E] text-[#94A3B8] hover:text-[#EDF3F8]"
            }`}
          >
            {filterAsymmetry
              ? "Showing Asymmetric Corridors (|Asym| > 0.35)"
              : "Filter High Asymmetry"}
          </button>
        </div>
      </div>

      {/* Scientific Distinction Notice */}
      <div className="p-4 rounded-xl bg-[#101720] border border-[#25313E] flex items-start gap-3 text-xs text-[#94A3B8]">
        <Info className="h-4 w-4 text-sky-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-[#EDF3F8]">
            Critical Methodology Notice:
          </strong>{" "}
          Origin-destination lines represent recorded trip endpoints. They do
          not constitute actual GPS cycling trajectories on streets. Directional
          asymmetry is calculated as{" "}
          <code className="text-sky-400 font-mono">
            (A→B - B→A) / (A→B + B→A)
          </code>
          .
        </p>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-[#101720] border border-[#25313E]">
          <span className="text-xs text-[#94A3B8]">Active Directed Pairs</span>
          <span className="text-2xl font-bold font-mono text-[#EDF3F8] block mt-1">
            {connections.length}
          </span>
        </div>
        <div className="p-4 rounded-xl bg-[#101720] border border-[#25313E]">
          <span className="text-xs text-[#94A3B8]">
            Aggregated Corridors Volume
          </span>
          <span className="text-2xl font-bold font-mono text-sky-400 block mt-1">
            {totalTrips.toLocaleString()} trips
          </span>
        </div>
        <div className="p-4 rounded-xl bg-[#101720] border border-[#25313E]">
          <span className="text-xs text-[#94A3B8]">High Asymmetry Share</span>
          <span className="text-2xl font-bold font-mono text-indigo-400 block mt-1">
            {Math.round(
              (connections.filter(
                (c) => Math.abs(c.directional_asymmetry) > 0.35,
              ).length /
                Math.max(1, connections.length)) *
                100,
            )}
            %
          </span>
        </div>
      </div>

      {/* Ranked Corridors Table */}
      <div className="rounded-xl border border-[#25313E] bg-[#101720] overflow-hidden">
        <div className="p-4 border-b border-[#25313E] flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#EDF3F8]">
            Top Origin-Destination Pairs by Volume
          </h3>
          <span className="text-xs font-mono text-[#94A3B8]">
            Showing {displayed.length} pairs
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#151E29] border-b border-[#25313E] text-[#94A3B8] font-mono uppercase text-[10px]">
              <tr>
                <th className="p-3">Rank</th>
                <th className="p-3">Origin Station</th>
                <th className="p-3">Destination Station</th>
                <th className="p-3">Volume</th>
                <th className="p-3">Median Duration</th>
                <th className="p-3">Directional Asymmetry</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#25313E]">
              {displayed.map((c, i) => (
                <tr
                  key={`${c.start_station_id}-${c.end_station_id}`}
                  className="hover:bg-[#151E29]/60 transition-colors"
                >
                  <td className="p-3 font-mono text-[#94A3B8]">#{i + 1}</td>
                  <td className="p-3 font-medium text-[#EDF3F8]">
                    {c.start_station_name}
                  </td>
                  <td className="p-3 font-medium text-[#EDF3F8]">
                    {c.end_station_name}
                  </td>
                  <td className="p-3 font-mono text-sky-400 font-semibold">
                    {c.trip_count.toLocaleString()}
                  </td>
                  <td className="p-3 font-mono text-[#94A3B8]">
                    {Math.round(c.median_duration_seconds / 60)} min (
                    {Math.round(c.median_duration_seconds)}s)
                  </td>
                  <td className="p-3 font-mono">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded text-[11px] ${
                        c.directional_asymmetry > 0.2
                          ? "bg-sky-500/10 text-sky-400 border border-sky-500/30"
                          : c.directional_asymmetry < -0.2
                            ? "bg-rose-500/10 text-rose-400 border border-rose-500/30"
                            : "bg-slate-500/10 text-slate-400"
                      }`}
                    >
                      {c.directional_asymmetry > 0 ? "+" : ""}
                      {c.directional_asymmetry.toFixed(2)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
