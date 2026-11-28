import { fetchStationProfile } from "@/lib/api";
import { ArrowDownRight, ArrowLeft, ArrowUpRight } from "lucide-react";
import Link from "next/link";

export const revalidate = 60;

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function StationProfilePage({ params }: PageProps) {
  const { id } = await params;
  let profile = null;

  try {
    profile = await fetchStationProfile(id);
  } catch (e) {
    // If not found
  }

  if (!profile) {
    return (
      <div className="flex-1 max-w-4xl mx-auto p-12 text-center space-y-4">
        <h2 className="text-xl font-bold text-[#EDF3F8]">Station Not Found</h2>
        <p className="text-xs text-[#94A3B8]">
          The station with ID &quot;{id}&quot; could not be resolved in the
          canonical database.
        </p>
        <Link
          href="/stations"
          className="inline-flex items-center gap-2 text-sky-400 text-xs"
        >
          <ArrowLeft className="h-4 w-4" /> Back to station directory
        </Link>
      </div>
    );
  }

  const s = profile.station;
  const isNetPositive = (s.net_flow || 0) >= 0;

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6 text-[#EDF3F8]">
      {/* Back button */}
      <Link
        href="/stations"
        className="inline-flex items-center gap-1.5 text-xs text-[#94A3B8] hover:text-[#EDF3F8] transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Station Directory</span>
      </Link>

      {/* Header Profile Banner */}
      <div className="p-6 rounded-2xl bg-[#101720] border border-[#25313E] flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-[#94A3B8] mb-1">
            <span className="text-sky-400">{s.borough}</span>
            <span>·</span>
            <span>{s.neighborhood}</span>
            <span>·</span>
            <span>ID: {s.station_id}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#EDF3F8]">
            {s.station_name}
          </h1>
          <p className="text-xs text-[#94A3B8] mt-2 max-w-2xl leading-relaxed">
            {profile.explanation}
          </p>
        </div>

        {/* Quick status pill */}
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-[#151E29] border border-[#25313E] text-center min-w-[100px]">
            <span className="text-[10px] text-[#94A3B8] block">Capacity</span>
            <span className="text-lg font-bold font-mono text-[#EDF3F8]">
              {s.capacity} docks
            </span>
          </div>
          <div className="p-3 rounded-xl bg-[#151E29] border border-[#25313E] text-center min-w-[100px]">
            <span className="text-[10px] text-[#94A3B8] block">PageRank</span>
            <span className="text-lg font-bold font-mono text-sky-400">
              {profile.centrality?.pagerank || "0.000"}
            </span>
          </div>
        </div>
      </div>

      {/* Analytical Pillars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-[#101720] border border-[#25313E]">
          <span className="text-xs text-[#94A3B8]">
            Total Recorded Activity
          </span>
          <span className="text-2xl font-bold font-mono text-[#EDF3F8] block mt-1">
            {s.activity?.toLocaleString() || 0}
          </span>
          <span className="text-[10px] text-[#64748B] block mt-0.5">
            Arrivals + Departures
          </span>
        </div>

        <div className="p-4 rounded-xl bg-[#101720] border border-[#25313E]">
          <span className="text-xs text-[#94A3B8]">Net Rider Flow</span>
          <span
            className={`text-2xl font-bold font-mono block mt-1 ${
              isNetPositive ? "text-sky-400" : "text-rose-400"
            }`}
          >
            {isNetPositive ? "+" : ""}
            {s.net_flow}
          </span>
          <span className="text-[10px] text-[#64748B] block mt-0.5">
            {isNetPositive ? "Accumulation Pressure" : "Depletion Pressure"}
          </span>
        </div>

        <div className="p-4 rounded-xl bg-[#101720] border border-[#25313E]">
          <span className="text-xs text-[#94A3B8]">Normalized Imbalance</span>
          <span className="text-2xl font-bold font-mono text-sky-400 block mt-1">
            {s.normalized_imbalance !== null
              ? s.normalized_imbalance.toFixed(2)
              : "0.00"}
          </span>
          <span className="text-[10px] text-[#64748B] block mt-0.5">
            Scale: -1.0 to +1.0
          </span>
        </div>

        <div className="p-4 rounded-xl bg-[#101720] border border-[#25313E]">
          <span className="text-xs text-[#94A3B8]">Network Degree</span>
          <span className="text-2xl font-bold font-mono text-indigo-400 block mt-1">
            {(profile.centrality?.in_degree || 0) +
              (profile.centrality?.out_degree || 0)}
          </span>
          <span className="text-[10px] text-[#64748B] block mt-0.5">
            In: {profile.centrality?.in_degree || 0} | Out:{" "}
            {profile.centrality?.out_degree || 0}
          </span>
        </div>
      </div>

      {/* 24-Hour Diurnal Flow Curve */}
      <div className="p-5 rounded-xl bg-[#101720] border border-[#25313E] space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[#EDF3F8]">
              24-Hour Diurnal Flow Profile
            </h3>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              Hourly independent arrivals (returns) vs departures (unlocks).
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-mono">
            <span className="flex items-center gap-1.5 text-sky-400">
              <span className="h-2 w-2 rounded-full bg-sky-400" /> Arrivals
            </span>
            <span className="flex items-center gap-1.5 text-rose-400">
              <span className="h-2 w-2 rounded-full bg-rose-400" /> Departures
            </span>
          </div>
        </div>

        {/* CSS Bar Chart for 24 Hours */}
        <div className="grid grid-cols-24 gap-1 h-36 items-end pt-6 border-b border-[#25313E]">
          {profile.hourly_profile.map((h: any) => {
            const maxVal = Math.max(
              1,
              ...profile.hourly_profile.map((x: any) =>
                Math.max(x.arrivals, x.departures),
              ),
            );
            const arrHeight = Math.max(
              4,
              Math.round((h.arrivals / maxVal) * 100),
            );
            const depHeight = Math.max(
              4,
              Math.round((h.departures / maxVal) * 100),
            );

            return (
              <div
                key={h.hour}
                className="flex flex-col items-center gap-0.5 group relative"
              >
                <div className="flex items-end gap-0.5 w-full justify-center h-28">
                  <div
                    className="w-1.5 bg-sky-400 rounded-t transition-all group-hover:bg-sky-300"
                    style={{ height: `${arrHeight}%` }}
                    title={`Hour ${h.hour}: ${h.arrivals} arrivals`}
                  />
                  <div
                    className="w-1.5 bg-rose-400 rounded-t transition-all group-hover:bg-rose-300"
                    style={{ height: `${depHeight}%` }}
                    title={`Hour ${h.hour}: ${h.departures} departures`}
                  />
                </div>
                <span className="text-[9px] font-mono text-[#64748B]">
                  {h.hour}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top Origins & Destinations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Top Origins */}
        <div className="p-5 rounded-xl bg-[#101720] border border-[#25313E] space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#EDF3F8]">
            <ArrowDownRight className="h-4 w-4 text-sky-400" />
            <span>Top Inflow Origins (Riders Arriving Here)</span>
          </div>
          <div className="divide-y divide-[#25313E]">
            {profile.top_origins.map((o: any, i: number) => (
              <div
                key={o.id}
                className="py-2.5 flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-medium text-[#EDF3F8]">{o.name}</span>
                  <span className="text-[10px] text-[#94A3B8] font-mono block">
                    ID: {o.id}
                  </span>
                </div>
                <span className="font-mono text-sky-400 font-semibold">
                  {o.trips} trips
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Destinations */}
        <div className="p-5 rounded-xl bg-[#101720] border border-[#25313E] space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#EDF3F8]">
            <ArrowUpRight className="h-4 w-4 text-rose-400" />
            <span>Top Outflow Destinations (Riders Departing To)</span>
          </div>
          <div className="divide-y divide-[#25313E]">
            {profile.top_destinations.map((d: any, i: number) => (
              <div
                key={d.id}
                className="py-2.5 flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-medium text-[#EDF3F8]">{d.name}</span>
                  <span className="text-[10px] text-[#94A3B8] font-mono block">
                    ID: {d.id}
                  </span>
                </div>
                <span className="font-mono text-rose-400 font-semibold">
                  {d.trips} trips
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
