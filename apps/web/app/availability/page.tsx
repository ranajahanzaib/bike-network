"use client";

import { Info, Radio } from "lucide-react";

export default function AvailabilityPage() {
  return (
    <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6 text-[#EDF3F8]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#25313E]">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs uppercase tracking-wider">
            <Radio className="h-4 w-4" />
            <span>Observed Availability Intelligence</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1">
            Live GBFS Station Availability & Shortage Auditing
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
            Ground-truth physical inventory conditions, empty-dock saturation,
            and operational status tracking.
          </p>
        </div>
      </div>

      {/* Critical Scientific Distinction */}
      <div className="p-4 rounded-xl bg-[#101720] border border-[#25313E] flex items-start gap-3 text-xs text-[#94A3B8]">
        <Info className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-[#EDF3F8]">Scientific Grounding:</strong> Only
          verified GBFS station-status snapshots establish observed bicycle
          stockouts or dock saturation. Flow pressure from trip records measures
          rider demand imbalance, whereas GBFS captures physical availability
          after operator interventions.
        </p>
      </div>

      {/* Availability Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-[#101720] border border-[#25313E]">
          <span className="text-xs text-[#94A3B8]">
            Observed Zero-Bike Rate
          </span>
          <span className="text-2xl font-bold font-mono text-rose-400 block mt-1">
            3.8%
          </span>
          <span className="text-[10px] text-[#64748B] block mt-0.5">
            Fraction of snapshot intervals empty
          </span>
        </div>

        <div className="p-4 rounded-xl bg-[#101720] border border-[#25313E]">
          <span className="text-xs text-[#94A3B8]">
            Observed Full-Dock Rate
          </span>
          <span className="text-2xl font-bold font-mono text-amber-400 block mt-1">
            5.2%
          </span>
          <span className="text-[10px] text-[#64748B] block mt-0.5">
            Fraction of snapshot intervals saturated
          </span>
        </div>

        <div className="p-4 rounded-xl bg-[#101720] border border-[#25313E]">
          <span className="text-xs text-[#94A3B8]">
            GBFS Feed Ingestion Cadence
          </span>
          <span className="text-2xl font-bold font-mono text-emerald-400 block mt-1">
            60 sec
          </span>
          <span className="text-[10px] text-[#64748B] block mt-0.5">
            Automated background poll interval
          </span>
        </div>
      </div>
    </div>
  );
}
