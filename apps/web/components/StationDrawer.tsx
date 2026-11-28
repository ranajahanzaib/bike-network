"use client";

import { Station } from "@/lib/api";
import { Activity, ArrowRight, X } from "lucide-react";
import Link from "next/link";

interface StationDrawerProps {
  station: Station | null;
  onClose: () => void;
}

export default function StationDrawer({
  station,
  onClose,
}: StationDrawerProps) {
  if (!station) return null;

  const isNetPositive = (station.net_flow || 0) >= 0;

  return (
    <div className="absolute top-4 right-4 z-20 w-80 max-h-[calc(100%-32px)] overflow-y-auto bg-[#101720]/95 backdrop-blur-lg border border-[#25313E] rounded-xl shadow-2xl p-4 text-xs text-[#EDF3F8] transition-all">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#25313E]">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase font-mono tracking-wider text-[#94A3B8]">
            {station.borough} · {station.neighborhood || "District"}
          </span>
          <h3 className="text-sm font-semibold text-[#EDF3F8] mt-0.5">
            {station.station_name}
          </h3>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded text-[#94A3B8] hover:text-[#EDF3F8] hover:bg-[#151E29]"
          aria-label="Close Inspector"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-2 gap-2 my-3">
        <div className="p-2.5 rounded-lg bg-[#151E29] border border-[#25313E]">
          <span className="text-[10px] text-[#94A3B8] block">
            Total Activity
          </span>
          <span className="text-base font-bold font-mono text-[#EDF3F8]">
            {station.activity?.toLocaleString() || "0"}
          </span>
        </div>
        <div className="p-2.5 rounded-lg bg-[#151E29] border border-[#25313E]">
          <span className="text-[10px] text-[#94A3B8] block">
            Net Rider Flow
          </span>
          <span
            className={`text-base font-bold font-mono ${
              isNetPositive ? "text-sky-400" : "text-rose-400"
            }`}
          >
            {isNetPositive ? "+" : ""}
            {station.net_flow}
          </span>
        </div>
      </div>

      {/* Flow Composition */}
      <div className="space-y-2 py-2 border-t border-[#25313E]">
        <div className="flex justify-between items-center text-[11px]">
          <span className="text-[#94A3B8]">Arrivals (Returns):</span>
          <span className="font-mono text-[#EDF3F8]">
            {station.arrivals?.toLocaleString() || 0}
          </span>
        </div>
        <div className="flex justify-between items-center text-[11px]">
          <span className="text-[#94A3B8]">Departures (Unlocks):</span>
          <span className="font-mono text-[#EDF3F8]">
            {station.departures?.toLocaleString() || 0}
          </span>
        </div>
        <div className="flex justify-between items-center text-[11px]">
          <span className="text-[#94A3B8]">Normalized Imbalance:</span>
          <span className="font-mono text-sky-400">
            {station.normalized_imbalance !== null
              ? station.normalized_imbalance.toFixed(2)
              : "0.00"}
          </span>
        </div>
        <div className="flex justify-between items-center text-[11px]">
          <span className="text-[#94A3B8]">Capacity:</span>
          <span className="font-mono text-[#EDF3F8]">
            {station.capacity} docks
          </span>
        </div>
      </div>

      {/* Behavioral Classification */}
      <div className="my-3 p-2.5 rounded-lg bg-[#080C12] border border-[#25313E] text-[11px]">
        <div className="flex items-center gap-1.5 text-sky-400 font-medium mb-1">
          <Activity className="h-3.5 w-3.5" />
          <span>{station.imbalance_category || "Balanced Mobility Hub"}</span>
        </div>
        <p className="text-[#94A3B8] text-[10.5px] leading-relaxed">
          {isNetPositive
            ? "Station acts as an urban sink with persistent inflow pressure during morning and daytime hours."
            : "Station demonstrates source behavior with heavy outflow depletion pressure during commute peaks."}
        </p>
      </div>

      {/* Link to Station Profile */}
      <Link
        href={`/stations/${encodeURIComponent(station.station_id)}`}
        className="flex items-center justify-between w-full mt-2 py-2 px-3 rounded-lg bg-blue-600/20 border border-blue-500/40 text-sky-400 hover:bg-blue-600/30 text-xs font-medium transition-all"
      >
        <span>Open Complete Research Profile</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}
