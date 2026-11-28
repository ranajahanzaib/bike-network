"use client";

import InteractiveMap from "@/components/InteractiveMap";
import StationDrawer from "@/components/StationDrawer";
import {
  ODConnection,
  Station,
  fetchFlows,
  fetchH3Hexagons,
  fetchStations,
} from "@/lib/api";
import { Pause, Play, RotateCcw, Sliders } from "lucide-react";
import { useEffect, useState } from "react";

export default function ExplorePage() {
  const [stations, setStations] = useState<Station[]>([]);
  const [connections, setConnections] = useState<ODConnection[]>([]);
  const [hexagons, setHexagons] = useState<any[]>([]);
  const [selectedStation, setSelectedStation] = useState<Station | null>(null);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [selectedBorough, setSelectedBorough] = useState<string>("All");
  const [showArcs, setShowArcs] = useState(true);
  const [showHexagons, setShowHexagons] = useState(false);
  const [colorMode, setColorMode] = useState<
    "imbalance" | "activity" | "community"
  >("imbalance");
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedHour, setSelectedHour] = useState(8);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [stns, flows, hex] = await Promise.all([
          fetchStations({ borough: selectedBorough }),
          fetchFlows(120),
          fetchH3Hexagons(8),
        ]);
        setStations(stns);
        setConnections(flows.connections || []);
        setHexagons(hex.hexagons || []);
      } catch (err) {
        console.error("Failed to load explorer data", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [selectedBorough]);

  // Animation timeline playback
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setSelectedHour((prev) => (prev + 1) % 24);
    }, 1200);
    return () => clearInterval(interval);
  }, [isPlaying]);

  return (
    <div className="relative flex-1 flex flex-col h-[calc(100vh-56px)] overflow-hidden bg-[#080C12]">
      {/* Top Filter Bar */}
      <div className="h-12 border-b border-[#25313E] bg-[#101720]/90 backdrop-blur-md px-4 flex items-center justify-between text-xs text-[#EDF3F8] z-20">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-medium text-sky-400">
            <Sliders className="h-4 w-4" />
            <span>Map Layers</span>
          </div>

          <div className="h-4 w-[1px] bg-[#25313E]" />

          {/* Borough Filter */}
          <select
            value={selectedBorough}
            onChange={(e) => setSelectedBorough(e.target.value)}
            className="bg-[#151E29] border border-[#25313E] rounded px-2.5 py-1 text-xs text-[#EDF3F8] focus:outline-none focus:border-sky-500"
          >
            <option value="All">All Boroughs</option>
            <option value="Manhattan">Manhattan</option>
            <option value="Brooklyn">Brooklyn</option>
            <option value="Queens">Queens</option>
            <option value="Jersey City/Hoboken">Jersey City & Hoboken</option>
          </select>

          {/* Color Mode */}
          <select
            value={colorMode}
            onChange={(e) => setColorMode(e.target.value as any)}
            className="bg-[#151E29] border border-[#25313E] rounded px-2.5 py-1 text-xs text-[#EDF3F8] focus:outline-none focus:border-sky-500"
          >
            <option value="imbalance">Net Flow Imbalance (Diverging)</option>
            <option value="activity">Total Activity Intensity</option>
            <option value="community">Mobility Community</option>
          </select>

          {/* Toggle Layers */}
          <label className="flex items-center gap-1.5 cursor-pointer text-[#94A3B8] hover:text-[#EDF3F8]">
            <input
              type="checkbox"
              checked={showArcs}
              onChange={(e) => setShowArcs(e.target.checked)}
              className="rounded bg-[#151E29] border-[#25313E] text-sky-500"
            />
            <span>OD Arcs</span>
          </label>

          <label className="flex items-center gap-1.5 cursor-pointer text-[#94A3B8] hover:text-[#EDF3F8]">
            <input
              type="checkbox"
              checked={showHexagons}
              onChange={(e) => setShowHexagons(e.target.checked)}
              className="rounded bg-[#151E29] border-[#25313E] text-sky-500"
            />
            <span>H3 Hexagons</span>
          </label>
        </div>

        {/* Legend */}
        <div className="hidden md:flex items-center gap-4 text-[11px] font-mono">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#38BDF8]" />
            <span className="text-[#94A3B8]">Net Inflow (+Sink)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F97360]" />
            <span className="text-[#94A3B8]">Net Outflow (-Source)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#8493A5]" />
            <span className="text-[#94A3B8]">Balanced</span>
          </div>
        </div>
      </div>

      {/* Main Map View */}
      <div className="relative flex-1 w-full min-h-0">
        <div className="absolute inset-0">
          <InteractiveMap
            stations={stations}
            connections={connections}
            hexagons={hexagons}
            selectedStation={selectedStation}
            onSelectStation={(st) => setSelectedStation(st)}
            showArcs={showArcs}
            showHexagons={showHexagons}
            colorMode={colorMode}
          />
        </div>

        {/* Station Inspector Side Drawer */}
        <StationDrawer
          station={selectedStation}
          onClose={() => setSelectedStation(null)}
        />
      </div>

      {/* Bottom Timeline Playback Controller */}
      <div className="h-14 border-t border-[#25313E] bg-[#101720]/95 backdrop-blur-md px-6 flex items-center justify-between text-xs text-[#EDF3F8] z-20">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="flex items-center justify-center h-8 w-8 rounded-full bg-sky-500 hover:bg-sky-400 text-[#080C12] font-semibold transition-all"
            title={isPlaying ? "Pause" : "Play Simulation"}
          >
            {isPlaying ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4 ml-0.5" />
            )}
          </button>
          <button
            onClick={() => setSelectedHour(0)}
            className="p-1.5 text-[#94A3B8] hover:text-[#EDF3F8] hover:bg-[#151E29] rounded transition-colors"
            title="Reset Timeline"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <div className="font-mono text-xs">
            <span className="text-[#94A3B8]">Timeline: </span>
            <span className="text-sky-400 font-bold">
              {selectedHour.toString().padStart(2, "0")}:00:00 EST
            </span>
          </div>
        </div>

        {/* Hour Slider */}
        <div className="flex-1 max-w-md mx-6 flex items-center gap-2">
          <span className="font-mono text-[10px] text-[#94A3B8]">00:00</span>
          <input
            type="range"
            min={0}
            max={23}
            value={selectedHour}
            onChange={(e) => setSelectedHour(Number(e.target.value))}
            className="w-full accent-sky-400 cursor-pointer"
          />
          <span className="font-mono text-[10px] text-[#94A3B8]">23:00</span>
        </div>

        <div className="text-[11px] text-[#94A3B8] font-mono">
          Showing {stations.length} stations · {connections.length} corridors
        </div>
      </div>
    </div>
  );
}
