"use client";

import { fetchNetworkGraph, fetchNetworkMetrics } from "@/lib/api";
import { Network } from "lucide-react";
import { useEffect, useState } from "react";

export default function NetworkPage() {
  const [metrics, setMetrics] = useState<any>(null);
  const [graph, setGraph] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const [m, g] = await Promise.all([
          fetchNetworkMetrics(),
          fetchNetworkGraph(),
        ]);
        setMetrics(m);
        setGraph(g);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const nodes = graph?.nodes || [];
  const edges = graph?.edges || [];

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6 text-[#EDF3F8]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#25313E]">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 font-mono text-xs uppercase tracking-wider">
            <Network className="h-4 w-4" />
            <span>Network Science & Graph Theory</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1">
            Directed Graph Topology & Centrality
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
            Analyzing graph density, edge reciprocity, PageRank, and betweenness
            with inverted travel resistance.
          </p>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-[#101720] border border-[#25313E]">
          <span className="text-xs text-[#94A3B8]">Graph Density</span>
          <span className="text-2xl font-bold font-mono text-sky-400 block mt-1">
            {metrics?.density || "0.000"}
          </span>
          <span className="text-[10px] text-[#64748B] block mt-0.5">
            E / [V * (V - 1)]
          </span>
        </div>

        <div className="p-4 rounded-xl bg-[#101720] border border-[#25313E]">
          <span className="text-xs text-[#94A3B8]">Edge Reciprocity</span>
          <span className="text-2xl font-bold font-mono text-indigo-400 block mt-1">
            {metrics?.reciprocity
              ? (metrics.reciprocity * 100).toFixed(1) + "%"
              : "0.0%"}
          </span>
          <span className="text-[10px] text-[#64748B] block mt-0.5">
            Bidirectional Flow Fraction
          </span>
        </div>

        <div className="p-4 rounded-xl bg-[#101720] border border-[#25313E]">
          <span className="text-xs text-[#94A3B8]">Clustering Coefficient</span>
          <span className="text-2xl font-bold font-mono text-purple-400 block mt-1">
            {metrics?.average_clustering || "0.000"}
          </span>
          <span className="text-[10px] text-[#64748B] block mt-0.5">
            Local Transitivity
          </span>
        </div>

        <div className="p-4 rounded-xl bg-[#101720] border border-[#25313E]">
          <span className="text-xs text-[#94A3B8]">
            Strongly Connected Components
          </span>
          <span className="text-2xl font-bold font-mono text-emerald-400 block mt-1">
            {metrics?.num_strongly_connected_components || 1}
          </span>
          <span className="text-[10px] text-[#64748B] block mt-0.5">
            Full Reachability
          </span>
        </div>
      </div>

      {/* Topological Graph Explorer Layout */}
      <div className="p-6 rounded-2xl border border-[#25313E] bg-[#101720] space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[#EDF3F8]">
              Network Topological Adjacency & Hubs
            </h3>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              Ranked stations by NetworkX PageRank (damping α = 0.85).
            </p>
          </div>
          <span className="text-xs font-mono text-[#94A3B8]">
            {nodes.length} nodes · {edges.length} directed edges
          </span>
        </div>

        {/* Centrality Leaderboard */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#151E29] border-b border-[#25313E] text-[#94A3B8] font-mono uppercase text-[10px]">
              <tr>
                <th className="p-3">Rank</th>
                <th className="p-3">Station Node</th>
                <th className="p-3">Borough</th>
                <th className="p-3">PageRank Score</th>
                <th className="p-3">Community ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#25313E]">
              {nodes
                .sort((a: any, b: any) => b.pagerank - a.pagerank)
                .map((n: any, idx: number) => (
                  <tr
                    key={n.id}
                    className="hover:bg-[#151E29]/60 transition-colors"
                  >
                    <td className="p-3 font-mono text-[#94A3B8]">#{idx + 1}</td>
                    <td className="p-3 font-medium text-[#EDF3F8]">
                      {n.label}
                    </td>
                    <td className="p-3 text-[#94A3B8]">{n.borough}</td>
                    <td className="p-3 font-mono text-sky-400 font-semibold">
                      {n.pagerank.toFixed(5)}
                    </td>
                    <td className="p-3 font-mono">
                      <span className="px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/30 text-blue-400">
                        Community {n.community_id}
                      </span>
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
