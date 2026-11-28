"use client";

import { fetchImbalance } from "@/lib/api";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Info,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function ImbalancePage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const res = await fetchImbalance();
        setData(res);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const stations = data?.stations || [];
  const sources = stations.filter((s: any) => s.normalized_imbalance <= -0.15);
  const sinks = stations.filter((s: any) => s.normalized_imbalance >= 0.15);
  const balanced = stations.filter(
    (s: any) => s.normalized_imbalance > -0.15 && s.normalized_imbalance < 0.15,
  );

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6 text-[#EDF3F8]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#25313E]">
        <div>
          <div className="flex items-center gap-2 text-rose-400 font-mono text-xs uppercase tracking-wider">
            <Activity className="h-4 w-4" />
            <span>Structural Imbalance Analytics</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1">
            Station Depletion & Accumulation Pressure
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
            Systematic identification of persistent rider-driven imbalances
            across morning and evening cycles.
          </p>
        </div>
      </div>

      {/* Critical Scientific Distinction Alert */}
      <div className="p-4 rounded-xl bg-[#101720] border border-[#25313E] flex items-start gap-3 text-xs text-[#94A3B8]">
        <Info className="h-4 w-4 text-sky-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-[#EDF3F8]">Flow is not Inventory:</strong>{" "}
          Negative net flow indicates rider-driven depletion pressure; it does
          not prove a station was physically empty. Positive net flow indicates
          accumulation pressure; it does not prove dock saturation. Physical
          availability requires verified GBFS dock snapshots.
        </p>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-[#101720] border border-rose-500/30">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Persistent Sources (Depletion)</span>
            <ArrowDownRight className="h-4 w-4 text-rose-400" />
          </div>
          <span className="text-2xl font-bold font-mono text-rose-400 block mt-1">
            {sources.length} Stations
          </span>
          <span className="text-[11px] text-[#64748B] block mt-0.5">
            Normalized Imbalance &le; -0.15
          </span>
        </div>

        <div className="p-4 rounded-xl bg-[#101720] border border-sky-500/30">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Persistent Sinks (Accumulation)</span>
            <ArrowUpRight className="h-4 w-4 text-sky-400" />
          </div>
          <span className="text-2xl font-bold font-mono text-sky-400 block mt-1">
            {sinks.length} Stations
          </span>
          <span className="text-[11px] text-[#64748B] block mt-0.5">
            Normalized Imbalance &ge; +0.15
          </span>
        </div>

        <div className="p-4 rounded-xl bg-[#101720] border border-slate-500/30">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Balanced Mobility Hubs</span>
            <RefreshCw className="h-4 w-4 text-slate-400" />
          </div>
          <span className="text-2xl font-bold font-mono text-slate-300 block mt-1">
            {balanced.length} Stations
          </span>
          <span className="text-[11px] text-[#64748B] block mt-0.5">
            Near-zero net excursion
          </span>
        </div>
      </div>

      {/* Diverging Imbalance Distribution List */}
      <div className="rounded-xl border border-[#25313E] bg-[#101720] overflow-hidden">
        <div className="p-4 border-b border-[#25313E]">
          <h3 className="text-sm font-semibold text-[#EDF3F8]">
            Station Imbalance Diverging Spectrum [-1.0 to +1.0]
          </h3>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            Computed as (Arrivals - Departures) / (Arrivals + Departures)
          </p>
        </div>

        <div className="divide-y divide-[#25313E]">
          {stations.map((s: any) => {
            const imb = s.normalized_imbalance;
            const isSink = imb >= 0;
            const absWidth = Math.min(100, Math.abs(imb) * 100);

            return (
              <div
                key={s.station_id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#151E29]/60 transition-colors"
              >
                <div className="w-full sm:w-1/3">
                  <Link
                    href={`/stations/${encodeURIComponent(s.station_id)}`}
                    className="font-medium text-xs sm:text-sm text-[#EDF3F8] hover:text-sky-400 transition-colors"
                  >
                    {s.station_name}
                  </Link>
                  <div className="text-[11px] text-[#94A3B8] font-mono mt-0.5">
                    {s.borough} · ID: {s.station_id}
                  </div>
                </div>

                {/* Diverging Bar */}
                <div className="w-full sm:w-1/3 flex items-center gap-2">
                  <div className="relative flex-1 h-3 bg-[#080C12] rounded-full overflow-hidden border border-[#25313E]">
                    {/* Center zero line */}
                    <div className="absolute left-1/2 top-0 bottom-0 w-[1px] bg-[#64748B] z-10" />
                    {isSink ? (
                      <div
                        className="absolute top-0 bottom-0 bg-sky-400 rounded-r"
                        style={{ left: "50%", width: `${absWidth / 2}%` }}
                      />
                    ) : (
                      <div
                        className="absolute top-0 bottom-0 bg-rose-400 rounded-l"
                        style={{ right: "50%", width: `${absWidth / 2}%` }}
                      />
                    )}
                  </div>
                  <span
                    className={`font-mono text-xs w-14 text-right font-semibold ${
                      isSink ? "text-sky-400" : "text-rose-400"
                    }`}
                  >
                    {imb > 0 ? "+" : ""}
                    {imb.toFixed(2)}
                  </span>
                </div>

                <div className="w-full sm:w-1/4 text-right">
                  <span className="inline-block text-[11px] font-mono px-2 py-0.5 rounded bg-[#151E29] border border-[#25313E] text-[#94A3B8]">
                    {s.imbalance_category}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
