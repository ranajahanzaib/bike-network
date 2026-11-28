"use client";

import { fetchCommunities } from "@/lib/api";
import { Radio } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function CommunitiesPage() {
  const [communities, setCommunities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const data = await fetchCommunities();
        setCommunities(data.communities || []);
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
          <div className="flex items-center gap-2 text-purple-400 font-mono text-xs uppercase tracking-wider">
            <Radio className="h-4 w-4" />
            <span>Community Detection</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1">
            Mobility Communities & Modularity
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
            Data-driven station clusters derived through weighted Louvain
            modularity optimization.
          </p>
        </div>
      </div>

      {/* Community Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {communities.map((c) => {
          const internalRatio = Math.round(
            (c.internal_flow / Math.max(1, c.internal_flow + c.external_flow)) *
              100,
          );

          return (
            <div
              key={c.community_id}
              className="p-6 rounded-2xl bg-[#101720] border border-[#25313E] space-y-4 hover:border-purple-500/50 transition-all"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 text-[11px] font-mono text-purple-400 mb-1">
                    <span>Community #{c.community_id}</span>
                    <span>·</span>
                    <span>{c.dominant_borough}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#EDF3F8]">
                    {c.name}
                  </h3>
                </div>
                <div className="px-2.5 py-1 rounded bg-[#151E29] border border-[#25313E] text-xs font-mono text-sky-400 font-semibold">
                  {c.station_count} Stations
                </div>
              </div>

              {/* Flow Cohesion Bar */}
              <div className="space-y-1.5 pt-2 border-t border-[#25313E]">
                <div className="flex justify-between text-xs text-[#94A3B8]">
                  <span>Internal Network Cohesion</span>
                  <span className="font-mono text-emerald-400">
                    {internalRatio}% internal trips
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#151E29] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full"
                    style={{ width: `${internalRatio}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] font-mono text-[#64748B]">
                  <span>Internal: {c.internal_flow.toLocaleString()}</span>
                  <span>
                    Cross-Boundary: {c.external_flow.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Station Roster Sample */}
              <div className="pt-2">
                <span className="text-[11px] text-[#94A3B8] block mb-2 font-mono">
                  Member Stations:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {c.stations.map((st: any) => (
                    <Link
                      key={st.station_id}
                      href={`/stations/${encodeURIComponent(st.station_id)}`}
                      className="px-2 py-1 rounded bg-[#151E29] hover:bg-[#1e2a39] border border-[#25313E] text-[11px] text-[#EDF3F8] transition-colors"
                    >
                      {st.station_name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
