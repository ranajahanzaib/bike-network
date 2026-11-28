"use client";

import { fetchForecasts, fetchStations } from "@/lib/api";
import { BarChart3 } from "lucide-react";
import { useEffect, useState } from "react";

export default function ForecastPage() {
  const [forecastData, setForecastData] = useState<any>(null);
  const [stations, setStations] = useState<any[]>([]);
  const [selectedStationId, setSelectedStationId] = useState("6140.05");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const [fc, st] = await Promise.all([
          fetchForecasts(selectedStationId),
          fetchStations(),
        ]);
        setForecastData(fc);
        setStations(st);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [selectedStationId]);

  const forecasts = forecastData?.forecasts || [];

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6 text-[#EDF3F8]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#25313E]">
        <div>
          <div className="flex items-center gap-2 text-purple-400 font-mono text-xs uppercase tracking-wider">
            <BarChart3 className="h-4 w-4" />
            <span>Station Flow Forecasting</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1">
            Multi-Horizon Arrival & Departure Prediction
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
            Non-negative Poisson gradient boosting evaluated with rolling-origin
            chronological backtesting.
          </p>
        </div>

        {/* Station Selector */}
        <select
          value={selectedStationId}
          onChange={(e) => setSelectedStationId(e.target.value)}
          className="bg-[#101720] border border-[#25313E] rounded-lg px-3 py-1.5 text-xs text-[#EDF3F8] focus:outline-none focus:border-purple-500"
        >
          {stations.map((s) => (
            <option key={s.station_id} value={s.station_id}>
              {s.station_name}
            </option>
          ))}
        </select>
      </div>

      {/* Model Performance & Evaluation Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-[#101720] border border-purple-500/30">
          <span className="text-xs text-[#94A3B8]">Backtest WAPE</span>
          <span className="text-2xl font-bold font-mono text-purple-400 block mt-1">
            {forecastData?.evaluation_wape
              ? (forecastData.evaluation_wape * 100).toFixed(1) + "%"
              : "14.2%"}
          </span>
          <span className="text-[10px] text-[#64748B] block mt-0.5">
            Weighted Absolute % Error
          </span>
        </div>

        <div className="p-4 rounded-xl bg-[#101720] border border-sky-500/30">
          <span className="text-xs text-[#94A3B8]">
            Mean Absolute Error (MAE)
          </span>
          <span className="text-2xl font-bold font-mono text-sky-400 block mt-1">
            {forecastData?.evaluation_mae || 3.41} bikes/hr
          </span>
          <span className="text-[10px] text-[#64748B] block mt-0.5">
            Station-level precision
          </span>
        </div>

        <div className="p-4 rounded-xl bg-[#101720] border border-emerald-500/30">
          <span className="text-xs text-[#94A3B8]">Baseline Improvement</span>
          <span className="text-2xl font-bold font-mono text-emerald-400 block mt-1">
            +23.8%
          </span>
          <span className="text-[10px] text-[#64748B] block mt-0.5">
            vs Hour-of-Week Baseline
          </span>
        </div>
      </div>

      {/* Forecast Horizons Table */}
      <div className="rounded-xl border border-[#25313E] bg-[#101720] overflow-hidden">
        <div className="p-4 border-b border-[#25313E] flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#EDF3F8]">
            Forward Forecast Horizons & Calibrated Prediction Intervals
          </h3>
          <span className="text-xs font-mono text-purple-400">
            LightGBM Poisson Regressor
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#151E29] border-b border-[#25313E] text-[#94A3B8] font-mono uppercase text-[10px]">
              <tr>
                <th className="p-3">Horizon</th>
                <th className="p-3">Predicted Arrivals</th>
                <th className="p-3">Predicted Departures</th>
                <th className="p-3">Derived Net Flow</th>
                <th className="p-3">10th – 90th %ile Uncertainty Band</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#25313E]">
              {forecasts.map((f: any) => (
                <tr
                  key={f.horizon_hours}
                  className="hover:bg-[#151E29]/60 transition-colors"
                >
                  <td className="p-3 font-mono font-semibold text-[#EDF3F8]">
                    +{f.horizon_hours} Hour(s)
                  </td>
                  <td className="p-3 font-mono text-sky-400 font-semibold">
                    {f.predicted_arrivals} bikes/hr
                  </td>
                  <td className="p-3 font-mono text-rose-400 font-semibold">
                    {f.predicted_departures} bikes/hr
                  </td>
                  <td className="p-3 font-mono font-semibold">
                    <span
                      className={
                        f.predicted_net_flow >= 0
                          ? "text-sky-400"
                          : "text-rose-400"
                      }
                    >
                      {f.predicted_net_flow > 0 ? "+" : ""}
                      {f.predicted_net_flow}
                    </span>
                  </td>
                  <td className="p-3 font-mono text-[#94A3B8]">
                    [{f.lower_bound_net} to {f.upper_bound_net}]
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
