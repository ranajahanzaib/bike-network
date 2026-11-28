"use client";

import InteractiveMap from "@/components/InteractiveMap";
import { fetchStations, Station } from "@/lib/api";
import { BarChart3, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export default function ComparePage() {
  const [stations, setStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const data = await fetchStations();
        setStations(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // Compute Morning Peak Station States (Commercial sinks accumulation, residential source depletion)
  const morningStations = stations.map((s) => {
    const isCommercial = [
      "Midtown",
      "Financial District",
      "Union Square",
    ].includes(s.neighborhood);
    const simulatedNet = isCommercial ? 35 : -35;
    return {
      ...s,
      net_flow: simulatedNet,
      normalized_imbalance: isCommercial ? 0.45 : -0.45,
    };
  });

  // Compute Evening Peak Station States (Tidal directional reversal)
  const eveningStations = stations.map((s) => {
    const isCommercial = [
      "Midtown",
      "Financial District",
      "Union Square",
    ].includes(s.neighborhood);
    const simulatedNet = isCommercial ? -35 : 35;
    return {
      ...s,
      net_flow: simulatedNet,
      normalized_imbalance: isCommercial ? -0.45 : 0.45,
    };
  });

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-56px)] bg-[#080C12] text-[#EDF3F8] overflow-hidden">
      {/* Top Header */}
      <div className="h-14 border-b border-[#25313E] bg-[#101720] px-6 flex items-center justify-between text-xs z-10 shrink-0">
        <div>
          <div className="flex items-center gap-2 text-sky-400 font-mono text-xs uppercase tracking-wider">
            <BarChart3 className="h-4 w-4" />
            <span>Comparative Analytical Workspace</span>
          </div>
          <h1 className="text-sm sm:text-base font-bold text-[#EDF3F8] mt-0.5">
            Synchronized Dual-Period Exploration: Morning vs. Evening Commuter
            Tide
          </h1>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
            <span className="text-[#94A3B8]">Accumulation Sink</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            <span className="text-[#94A3B8]">Depletion Source</span>
          </div>
        </div>
      </div>

      {/* Dual Maps Container (Side by Side) */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#25313E] relative overflow-hidden">
        {/* Left Map: Morning Peak */}
        <div className="relative w-full h-full flex flex-col">
          <div className="absolute top-4 left-4 z-20 bg-[#101720]/90 backdrop-blur-md border border-[#25313E] px-3 py-1.5 rounded-lg flex items-center gap-2 text-xs font-medium">
            <Sun className="h-4 w-4 text-amber-400" />
            <span className="text-[#EDF3F8]">Morning Peak</span>
            <span className="text-[#94A3B8] font-mono text-[11px]">
              07:00 – 10:00 EST
            </span>
          </div>
          <InteractiveMap
            stations={morningStations}
            showArcs={false}
            colorMode="imbalance"
          />
        </div>

        {/* Right Map: Evening Peak */}
        <div className="relative w-full h-full flex flex-col">
          <div className="absolute top-4 left-4 z-20 bg-[#101720]/90 backdrop-blur-md border border-[#25313E] px-3 py-1.5 rounded-lg flex items-center gap-2 text-xs font-medium">
            <Moon className="h-4 w-4 text-indigo-400" />
            <span className="text-[#EDF3F8]">Evening Peak</span>
            <span className="text-[#94A3B8] font-mono text-[11px]">
              16:00 – 19:00 EST
            </span>
          </div>
          <InteractiveMap
            stations={eveningStations}
            showArcs={false}
            colorMode="imbalance"
          />
        </div>
      </div>
    </div>
  );
}
