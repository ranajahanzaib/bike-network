"""Network science engine: directed weighted graphs, centrality, reciprocity, and community detection."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

import networkx as nx
import polars as pl


@dataclass
class NetworkMetrics:
    num_nodes: int
    num_edges: int
    density: float
    reciprocity: float
    num_strongly_connected_components: int
    num_weakly_connected_components: int
    average_clustering: float


class BikeNetworkGraph:
    """Directed weighted network model of station-to-station mobility flows."""

    def __init__(self):
        self.graph = nx.DiGraph()

    def build_from_od_dataframe(self, od_df: pl.DataFrame, min_weight: int = 1) -> None:
        """Construct directed graph from origin-destination aggregate dataframe."""
        self.graph.clear()

        # Expected columns: origin_id, destination_id, trip_count
        cols = od_df.columns
        origin_col = "origin_id" if "origin_id" in cols else "start_station_id"
        dest_col = "destination_id" if "destination_id" in cols else "end_station_id"
        weight_col = "trip_count" if "trip_count" in cols else "trips"

        filtered = od_df.filter(pl.col(weight_col) >= min_weight)

        for row in filtered.iter_rows(named=True):
            u = str(row[origin_col])
            v = str(row[dest_col])
            w = float(row[weight_col])
            if u == v:
                continue  # skip self-loops for network shortest-path algorithms
            self.graph.add_edge(u, v, weight=w)

    def calculate_global_metrics(self) -> NetworkMetrics:
        """Calculate macro-level network topology metrics."""
        G = self.graph
        n = G.number_of_nodes()
        m = G.number_of_edges()

        if n == 0:
            return NetworkMetrics(0, 0, 0.0, 0.0, 0, 0, 0.0)

        density = nx.density(G)
        reciprocity = nx.reciprocity(G) if m > 0 else 0.0
        scc = nx.number_strongly_connected_components(G)
        wcc = nx.number_weakly_connected_components(G)

        # Average clustering on undirected representation for speed
        undir = G.to_undirected()
        clustering = nx.average_clustering(undir)

        return NetworkMetrics(
            num_nodes=n,
            num_edges=m,
            density=round(density, 6),
            reciprocity=round(reciprocity, 4),
            num_strongly_connected_components=scc,
            num_weakly_connected_components=wcc,
            average_clustering=round(clustering, 4),
        )

    def calculate_centralities(self, max_betweenness_samples: int | None = 200) -> dict[str, dict[str, Any]]:
        """Compute in-degree, out-degree, PageRank, and betweenness centrality.

        Transforms edge flow into edge resistance (cost = 1.0 / weight) for shortest-path routing.
        """
        G = self.graph
        if G.number_of_nodes() == 0:
            return {}

        in_deg = dict(G.in_degree())
        out_deg = dict(G.out_degree())
        weighted_in = dict(G.in_degree(weight="weight"))
        weighted_out = dict(G.out_degree(weight="weight"))

        # PageRank (handles edge weights naturally)
        pagerank = nx.pagerank(G, weight="weight", alpha=0.85, max_iter=200)

        # Edge cost transformation for betweenness: higher flow = lower distance
        for u, v, d in G.edges(data=True):
            w = d.get("weight", 1.0)
            d["distance"] = 1.0 / (w + 1e-6)

        # Betweenness centrality with sampling for performance on large networks
        k_samples = min(max_betweenness_samples, G.number_of_nodes()) if max_betweenness_samples else None
        betweenness = nx.betweenness_centrality(G, weight="distance", k=k_samples, normalized=True)

        results: dict[str, dict[str, Any]] = {}
        for node in G.nodes():
            results[node] = {
                "station_id": node,
                "in_degree": in_deg.get(node, 0),
                "out_degree": out_deg.get(node, 0),
                "weighted_in_degree": round(weighted_in.get(node, 0.0), 1),
                "weighted_out_degree": round(weighted_out.get(node, 0.0), 1),
                "pagerank": round(pagerank.get(node, 0.0), 6),
                "betweenness": round(betweenness.get(node, 0.0), 6),
            }
        return results

    def detect_communities(self, resolution: float = 1.0) -> dict[str, int]:
        """Weighted community detection using Louvain modularity optimization."""
        # Convert to undirected weighted graph for Louvain modularity
        undir = nx.Graph()
        for u, v, d in self.graph.edges(data=True):
            w = d.get("weight", 1.0)
            if undir.has_edge(u, v):
                undir[u][v]["weight"] += w
            else:
                undir.add_edge(u, v, weight=w)

        if undir.number_of_nodes() == 0:
            return {}

        communities = nx.community.louvain_communities(undir, weight="weight", resolution=resolution, seed=42)

        node_to_comm: dict[str, int] = {}
        for comm_id, node_set in enumerate(communities):
            for node in node_set:
                node_to_comm[node] = comm_id
        return node_to_comm
