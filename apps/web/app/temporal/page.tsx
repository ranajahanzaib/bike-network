"use client";

import { Clock, Moon, Sun } from "lucide-react";
import { useState } from "react";

export default function TemporalPage() {
  const [selectedPeriod, setSelectedPeriod] = useState<
    "weekday" | "weekend" | "seasonal"
  >("weekday");

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6 text-[#EDF3F8]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#25313E]">
        <div>
          <div className="flex items-center gap-2 text-sky-400 font-mono text-xs uppercase tracking-wider">
            <Clock className="h-4 w-4" />
            <span>Temporal Network Evolution</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1">
            Diurnal, Weekly & Seasonal Network Dynamics
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
            Observe how the urban mobility network transitions across hours,
            weekdays, weekends, and seasons.
          </p>
        </div>

        {/* Period Selector Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-[#101720] border border-[#25313E] rounded-lg text-xs">
          <button
            onClick={() => setSelectedPeriod("weekday")}
            className={`px-3 py-1.5 rounded-md font-medium transition-all ${
              selectedPeriod === "weekday"
                ? "bg-[#151E29] text-sky-400 border border-[#25313E]"
                : "text-[#94A3B8]"
            }`}
          >
            Weekday Commute
          </button>
          <button
            onClick={() => setSelectedPeriod("weekend")}
            className={`px-3 py-1.5 rounded-md font-medium transition-all ${
              selectedPeriod === "weekend"
                ? "bg-[#151E29] text-sky-400 border border-[#25313E]"
                : "text-[#94A3B8]"
            }`}
          >
            Weekend Leisure
          </button>
          <button
            onClick={() => setSelectedPeriod("seasonal")}
            className={`px-3 py-1.5 rounded-md font-medium transition-all ${
              selectedPeriod === "seasonal"
                ? "bg-[#151E29] text-sky-400 border border-[#25313E]"
                : "text-[#94A3B8]"
            }`}
          >
            Seasonal Intensity
          </button>
        </div>
      </div>

      {/* Comparison Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-[#101720] border border-[#25313E] space-y-3">
          <div className="flex items-center gap-2 text-sky-400 font-semibold text-sm">
            <Sun className="h-4 w-4" />
            <span>Morning Peak (07:00 – 10:00)</span>
          </div>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            Residential neighborhoods (Williamsburg, East Village, Upper East
            Side) act as strong net sources, exporting commuters to Midtown and
            the Financial District. Stations near rail terminals (Grand Central,
            Penn Station) experience intensive arrival accumulation.
          </p>
          <div className="pt-2 border-t border-[#25313E] flex items-center justify-between text-xs font-mono text-[#EDF3F8]">
            <span>Average Trip Duration:</span>
            <span className="text-sky-400 font-semibold">12.4 minutes</span>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-[#101720] border border-[#25313E] space-y-3">
          <div className="flex items-center gap-2 text-rose-400 font-semibold text-sm">
            <Moon className="h-4 w-4" />
            <span>Evening Peak (16:00 – 19:00)</span>
          </div>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            Directional reversal: commercial centers rapidly deplete as riders
            return to residential districts and transit hubs. Bridges and East
            River crossings see concentrated inbound flows into Brooklyn and
            Queens.
          </p>
          <div className="pt-2 border-t border-[#25313E] flex items-center justify-between text-xs font-mono text-[#EDF3F8]">
            <span>Average Trip Duration:</span>
            <span className="text-rose-400 font-semibold">14.1 minutes</span>
          </div>
        </div>
      </div>
    </div>
  );
}
