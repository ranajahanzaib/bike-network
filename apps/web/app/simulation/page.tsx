"use client";

import { runSimulation } from "@/lib/api";
import { Play, Sliders } from "lucide-react";
import { useEffect, useState } from "react";

export default function SimulationPage() {
  const [initialPercentage, setInitialPercentage] = useState(0.5);
  const [transferBudget, setTransferBudget] = useState(15);
  const [enableRebalancing, setEnableRebalancing] = useState(true);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleSimulate = async () => {
    try {
      setLoading(true);
      const res = await runSimulation({
        initial_inventory_percentage: initialPercentage,
        transfer_budget_per_hour: transferBudget,
        enable_rebalancing: enableRebalancing,
        horizon_hours: 24,
      });
      setResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleSimulate();
  }, []);

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6 text-[#EDF3F8]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#25313E]">
        <div>
          <div className="flex items-center gap-2 text-sky-400 font-mono text-xs uppercase tracking-wider">
            <Sliders className="h-4 w-4" />
            <span>Decision-Support Simulation</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1">
            Rebalancing Scenario Simulator
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
            Simulate hypothetical operator redistribution strategies under
            inventory conservation constraints.
          </p>
        </div>
      </div>

      {/* Simulator Control Dashboard */}
      <div className="p-6 rounded-2xl bg-[#101720] border border-[#25313E] space-y-6">
        <h3 className="text-sm font-semibold text-[#EDF3F8]">
          Simulation Parameters
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Initial Inventory Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-[#94A3B8]">Initial Station Inventory:</span>
              <span className="font-mono text-sky-400 font-semibold">
                {Math.round(initialPercentage * 100)}% Capacity
              </span>
            </div>
            <input
              type="range"
              min={0.1}
              max={0.9}
              step={0.05}
              value={initialPercentage}
              onChange={(e) => setInitialPercentage(Number(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer"
            />
          </div>

          {/* Transfer Budget Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-[#94A3B8]">Hourly Transfer Budget:</span>
              <span className="font-mono text-sky-400 font-semibold">
                {transferBudget} bikes/hr
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={50}
              step={5}
              value={transferBudget}
              onChange={(e) => setTransferBudget(Number(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer"
            />
          </div>

          {/* Toggle Policy */}
          <div className="flex items-center gap-3 pt-4">
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={enableRebalancing}
                onChange={(e) => setEnableRebalancing(e.target.checked)}
                className="rounded bg-[#151E29] border-[#25313E] text-sky-400 h-4 w-4"
              />
              <span className="text-[#EDF3F8] font-medium">
                Enable Greedy Rebalancing
              </span>
            </label>
          </div>
        </div>

        <button
          onClick={handleSimulate}
          disabled={loading}
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-[#080C12] font-semibold text-xs transition-all shadow-md shadow-sky-500/20"
        >
          <Play className="h-4 w-4 fill-current" />
          <span>{loading ? "Simulating..." : "Run 24-Hour Simulation"}</span>
        </button>
      </div>

      {/* Simulation Results Display */}
      {result && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-[#101720] border border-[#25313E]">
              <span className="text-xs text-[#94A3B8]">
                Overall Service Rate
              </span>
              <span className="text-2xl font-bold font-mono text-emerald-400 block mt-1">
                {result.service_rate}%
              </span>
              <span className="text-[10px] text-[#64748B] block mt-0.5">
                Trips fulfilled without stockout
              </span>
            </div>

            <div className="p-4 rounded-xl bg-[#101720] border border-[#25313E]">
              <span className="text-xs text-[#94A3B8]">
                Total Bikes Relocated
              </span>
              <span className="text-2xl font-bold font-mono text-sky-400 block mt-1">
                {result.total_bikes_relocated}
              </span>
              <span className="text-[10px] text-[#64748B] block mt-0.5">
                Conserved vehicle transfers
              </span>
            </div>

            <div className="p-4 rounded-xl bg-[#101720] border border-[#25313E]">
              <span className="text-xs text-[#94A3B8]">
                Unfulfilled Departures
              </span>
              <span className="text-2xl font-bold font-mono text-rose-400 block mt-1">
                {result.unfulfilled_departures}
              </span>
              <span className="text-[10px] text-[#64748B] block mt-0.5">
                Empty station stockouts
              </span>
            </div>

            <div className="p-4 rounded-xl bg-[#101720] border border-[#25313E]">
              <span className="text-xs text-[#94A3B8]">
                Unfulfilled Arrivals
              </span>
              <span className="text-2xl font-bold font-mono text-amber-400 block mt-1">
                {result.unfulfilled_arrivals}
              </span>
              <span className="text-[10px] text-[#64748B] block mt-0.5">
                Full dock saturation
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
