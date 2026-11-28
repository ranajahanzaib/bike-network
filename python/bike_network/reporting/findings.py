"""Research discovery engine: computes reproducible findings with methodology and statistics."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

import polars as pl


@dataclass
class ResearchFinding:
    id: str
    title: str
    category: str
    observation: str
    quantitative_metric: str
    geographic_context: str
    analysis_period: str
    comparison_baseline: str
    sample_size: int
    methodology: str
    limitations: str


class ResearchDiscoveryEngine:
    """Analyzes computed station and network flows to extract statistically grounded research findings."""

    @staticmethod
    def discover_findings(
        station_flows: pl.DataFrame,
        od_pairs: pl.DataFrame,
        centrality_data: dict[str, dict[str, Any]],
        analysis_period: str = "Historical 2024",
    ) -> list[ResearchFinding]:
        """Generate deterministic research findings based on computed flow distributions."""
        findings: list[ResearchFinding] = []

        # 1. Top Persistent Source Stations (Depletion pressure)
        top_sources = (
            station_flows.filter(pl.col("activity") > 50)
            .sort("normalized_imbalance", descending=False)
            .head(3)
            .to_dicts()
        )
        if top_sources:
            st = top_sources[0]
            st_name = st.get("station_name", st.get("station_id", "Station"))
            imb = round(st.get("normalized_imbalance", 0.0), 3)
            dep = st.get("departures", 0)
            arr = st.get("arrivals", 0)
            findings.append(
                ResearchFinding(
                    id="finding_persistent_source",
                    title=f"Persistent Rider Depletion at {st_name}",
                    category="Structural Imbalance",
                    observation=f"{st_name} experiences persistent net outflows, departing {dep:,} riders against {arr:,} arrivals (imbalance index: {imb}).",
                    quantitative_metric=f"Normalized Imbalance = {imb:.2f}",
                    geographic_context=st.get("borough", "Manhattan / Brooklyn"),
                    analysis_period=analysis_period,
                    comparison_baseline="Network-wide balanced flow (imbalance = 0.0)",
                    sample_size=st.get("activity", 0),
                    methodology="Normalized Imbalance calculation (Arr - Dep) / (Arr + Dep) over validated trip intervals.",
                    limitations="Depletion pressure indicates rider demand imbalance; it does not measure whether the operator intervened with rebalancing vans or if the dock physically became empty.",
                )
            )

        # 2. Top Persistent Sink Stations (Accumulation pressure)
        top_sinks = (
            station_flows.filter(pl.col("activity") > 50)
            .sort("normalized_imbalance", descending=True)
            .head(3)
            .to_dicts()
        )
        if top_sinks:
            st = top_sinks[0]
            st_name = st.get("station_name", st.get("station_id", "Station"))
            imb = round(st.get("normalized_imbalance", 0.0), 3)
            arr = st.get("arrivals", 0)
            dep = st.get("departures", 0)
            findings.append(
                ResearchFinding(
                    id="finding_persistent_sink",
                    title=f"Severe Bicycle Accumulation Pressure at {st_name}",
                    category="Structural Imbalance",
                    observation=f"{st_name} acts as a major net destination, absorbing {arr:,} arrivals compared to {dep:,} departures (imbalance index: +{imb}).",
                    quantitative_metric=f"Normalized Imbalance = +{imb:.2f}",
                    geographic_context=st.get("borough", "Manhattan"),
                    analysis_period=analysis_period,
                    comparison_baseline="Network median net flow",
                    sample_size=st.get("activity", 0),
                    methodology="Independent arrival timestamp aggregation vs departure timestamp aggregation.",
                    limitations="Positive net flow denotes rider accumulation pressure; observed dock saturation requires real-time GBFS dock availability feeds.",
                )
            )

        # 3. Dominant Directed Mobility Corridors
        top_pair = od_pairs.sort("trip_count", descending=True).head(1).to_dicts()
        if top_pair:
            p = top_pair[0]
            origin = p.get("origin_id", "")
            dest = p.get("destination_id", "")
            count = p.get("trip_count", 0)
            asym = round(p.get("directional_asymmetry", 0.0), 3)
            findings.append(
                ResearchFinding(
                    id="finding_dominant_corridor",
                    title="Dominant High-Volume Transportation Corridor",
                    category="Origin-Destination Intelligence",
                    observation=f"Connection {origin} → {dest} recorded {count:,} trips with directional asymmetry of {asym:.2f}.",
                    quantitative_metric=f"Volume: {count:,} trips | Asymmetry: {asym:.2f}",
                    geographic_context="Inter-borough / Core Commercial Artery",
                    analysis_period=analysis_period,
                    comparison_baseline="Average station-pair volume",
                    sample_size=count,
                    methodology="Directed weighted origin-destination matrix with directional asymmetry (A->B - B->A)/(A->B + B->A).",
                    limitations="Origin-destination lines connect start and end stations; they do not represent actual GPS trajectories taken by cyclists on city streets.",
                )
            )

        # 4. Central Hubs in the Network Topology
        if centrality_data:
            top_hub_id = max(centrality_data.keys(), key=lambda k: centrality_data[k].get("pagerank", 0.0))
            hub = centrality_data[top_hub_id]
            pr = hub.get("pagerank", 0.0)
            deg = hub.get("in_degree", 0) + hub.get("out_degree", 0)
            findings.append(
                ResearchFinding(
                    id="finding_network_hub",
                    title=f"Structural Hub Station: {top_hub_id}",
                    category="Network Science",
                    observation=f"Station {top_hub_id} demonstrates top topological centrality with PageRank {pr:.5f} and {deg} active directed connections.",
                    quantitative_metric=f"PageRank = {pr:.5f} | Degree = {deg}",
                    geographic_context="Central Transit Node",
                    analysis_period=analysis_period,
                    comparison_baseline="Uniform graph PageRank distribution (1 / N)",
                    sample_size=deg,
                    methodology="NetworkX directed weighted PageRank (alpha=0.85) and shortest-path cost inversion.",
                    limitations="Graph centrality measures topological connectivity, which may not always correlate directly with physical street capacity.",
                )
            )

        return findings
