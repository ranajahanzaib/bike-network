"use client";

import { fetchStations, Station } from "@/lib/api";
import { ArrowRight, MapPin, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function StationsPage() {
  const [stations, setStations] = useState<Station[]>([]);
  const [search, setSearch] = useState("");
  const [borough, setBorough] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const data = await fetchStations({
          borough: borough !== "All" ? borough : undefined,
          search: search || undefined,
        });
        setStations(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [borough, search]);

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6 text-[#EDF3F8]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#25313E]">
        <div>
          <div className="flex items-center gap-2 text-sky-400 font-mono text-xs uppercase tracking-wider">
            <MapPin className="h-4 w-4" />
            <span>Station Entity Registry</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1">
            Searchable Station Directory
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
            Canonical station entities, geographical coordinates, capacity
            observations, and flow status.
          </p>
        </div>

        {/* Search & Filter Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="h-4 w-4 absolute left-3 top-2.5 text-[#94A3B8]" />
            <input
              type="text"
              placeholder="Search station name or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-[#101720] border border-[#25313E] rounded-lg pl-9 pr-3 py-1.5 text-xs text-[#EDF3F8] placeholder-[#64748B] focus:outline-none focus:border-sky-500 w-64"
            />
          </div>

          <select
            value={borough}
            onChange={(e) => setBorough(e.target.value)}
            className="bg-[#101720] border border-[#25313E] rounded-lg px-3 py-1.5 text-xs text-[#EDF3F8] focus:outline-none focus:border-sky-500"
          >
            <option value="All">All Boroughs</option>
            <option value="Manhattan">Manhattan</option>
            <option value="Brooklyn">Brooklyn</option>
            <option value="Queens">Queens</option>
            <option value="Jersey City/Hoboken">Jersey City & Hoboken</option>
          </select>
        </div>
      </div>

      {/* Stations Table */}
      <div className="rounded-xl border border-[#25313E] bg-[#101720] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#151E29] border-b border-[#25313E] text-[#94A3B8] font-mono uppercase text-[10px]">
              <tr>
                <th className="p-3">Station Name</th>
                <th className="p-3">ID</th>
                <th className="p-3">Borough</th>
                <th className="p-3">Docks</th>
                <th className="p-3">Total Activity</th>
                <th className="p-3">Net Flow</th>
                <th className="p-3">Normalized Imbalance</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#25313E]">
              {stations.map((s) => (
                <tr
                  key={s.station_id}
                  className="hover:bg-[#151E29]/60 transition-colors"
                >
                  <td className="p-3 font-medium text-[#EDF3F8]">
                    <Link
                      href={`/stations/${encodeURIComponent(s.station_id)}`}
                      className="hover:text-sky-400 transition-colors"
                    >
                      {s.station_name}
                    </Link>
                  </td>
                  <td className="p-3 font-mono text-[#94A3B8]">
                    {s.station_id}
                  </td>
                  <td className="p-3 text-[#94A3B8]">{s.borough}</td>
                  <td className="p-3 font-mono text-[#EDF3F8]">{s.capacity}</td>
                  <td className="p-3 font-mono text-[#EDF3F8]">
                    {s.activity?.toLocaleString() || 0}
                  </td>
                  <td className="p-3 font-mono">
                    <span
                      className={
                        (s.net_flow || 0) >= 0
                          ? "text-sky-400"
                          : "text-rose-400"
                      }
                    >
                      {(s.net_flow || 0) > 0 ? "+" : ""}
                      {s.net_flow}
                    </span>
                  </td>
                  <td className="p-3 font-mono">
                    {s.normalized_imbalance !== null
                      ? s.normalized_imbalance.toFixed(2)
                      : "0.00"}
                  </td>
                  <td className="p-3 text-right">
                    <Link
                      href={`/stations/${encodeURIComponent(s.station_id)}`}
                      className="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300 font-medium text-xs"
                    >
                      <span>Profile</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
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
