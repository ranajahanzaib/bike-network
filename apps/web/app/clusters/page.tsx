"use client";

import { fetchH3Hexagons } from "@/lib/api";
import { Hexagon } from "lucide-react";
import { useEffect, useState } from "react";

export default function ClustersPage() {
  const [hexagons, setHexagons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const res = await fetchH3Hexagons(8);
        setHexagons(res.hexagons || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6 text-[#EDF3F8]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#25313E]">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs uppercase tracking-wider">
            <Hexagon className="h-4 w-4" />
            <span>Spatial & Behavioral Clustering</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1">
            H3 Hexagonal Aggregations & Diurnal Archetypes
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
            Uber H3 discrete global grid spatial indexing and 24-hour diurnal
            flow signatures.
          </p>
        </div>
      </div>

      {/* Hexagonal Clusters Table */}
      <div className="rounded-xl border border-[#25313E] bg-[#101720] overflow-hidden">
        <div className="p-4 border-b border-[#25313E] flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#EDF3F8]">
            H3 Spatial Cell Aggregates (Resolution 8)
          </h3>
          <span className="text-xs font-mono text-[#94A3B8]">
            {hexagons.length} Active Hexagons
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#151E29] border-b border-[#25313E] text-[#94A3B8] font-mono uppercase text-[10px]">
              <tr>
                <th className="p-3">H3 Index</th>
                <th className="p-3">Station Count</th>
                <th className="p-3">Total Activity</th>
                <th className="p-3">Arrivals</th>
                <th className="p-3">Departures</th>
                <th className="p-3">Net Flow</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#25313E]">
              {hexagons.map((h: any) => (
                <tr
                  key={h.h3_index}
                  className="hover:bg-[#151E29]/60 transition-colors"
                >
                  <td className="p-3 font-mono text-sky-400 font-semibold">
                    {h.h3_index}
                  </td>
                  <td className="p-3 font-mono text-[#EDF3F8]">
                    {h.station_count} stations
                  </td>
                  <td className="p-3 font-mono text-[#EDF3F8]">
                    {h.activity.toLocaleString()}
                  </td>
                  <td className="p-3 font-mono text-sky-400">
                    {h.arrivals.toLocaleString()}
                  </td>
                  <td className="p-3 font-mono text-rose-400">
                    {h.departures.toLocaleString()}
                  </td>
                  <td className="p-3 font-mono">
                    <span
                      className={
                        h.net_flow >= 0 ? "text-sky-400" : "text-rose-400"
                      }
                    >
                      {h.net_flow > 0 ? "+" : ""}
                      {h.net_flow}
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
