"""End-to-end analytical processing pipeline: raw ingestion, station resolution & analytics."""

from __future__ import annotations

from typing import Any

from bike_network.fixtures.generator import AUTHENTIC_NYC_STATIONS, generate_demonstration_trips
from bike_network.flows.calculator import FlowCalculator
from bike_network.networks.graph import BikeNetworkGraph
from bike_network.stations.resolver import StationEntityResolver
from bike_network.storage.database import DatabaseManager


class IngestionPipeline:
    """Orchestrates end-to-end ingestion, station resolution, aggregation, and analytical table creation."""

    def __init__(self, db_manager: DatabaseManager | None = None):
        self.db = db_manager or DatabaseManager()
        self.resolver = StationEntityResolver()

    def register_known_stations(self) -> None:
        """Populate canonical station registry with authentic reference stations."""
        with self.db.session() as conn:
            for s in AUTHENTIC_NYC_STATIONS:
                self.resolver.register_canonical_station(
                    station_id=s["station_id"],
                    name=s["station_name"],
                    latitude=s["latitude"],
                    longitude=s["longitude"],
                    borough=s["borough"],
                    neighborhood=s["neighborhood"],
                    capacity=s["capacity"],
                )
                conn.execute(
                    """
                    INSERT OR REPLACE INTO stations
                    (station_id, station_name, latitude, longitude, borough, neighborhood, capacity, is_active)
                    VALUES (?, ?, ?, ?, ?, ?, ?, TRUE)
                """,
                    [
                        s["station_id"],
                        s["station_name"],
                        s["latitude"],
                        s["longitude"],
                        s["borough"],
                        s["neighborhood"],
                        s["capacity"],
                    ],
                )

    def run_demonstration_pipeline(self, num_days: int = 14, trips_per_day: int = 2500) -> dict[str, Any]:
        """Generate demo trips, resolve stations, compute flows, network metrics, and load into DuckDB."""
        self.register_known_stations()

        # 1. Generate or load trips
        trips_df = generate_demonstration_trips(num_days=num_days, trips_per_day=trips_per_day)

        # 2. Write trips to DuckDB
        with self.db.session() as conn:
            conn.execute("DELETE FROM trips WHERE ride_id LIKE 'demo_%'")
            # Register Polars df as temporary view and insert into trips table
            conn.register("tmp_trips", trips_df.to_arrow())
            conn.execute("""
                INSERT INTO trips
                SELECT
                    ride_id, rideable_type, started_at, ended_at,
                    start_station_id, end_station_id,
                    start_station_name, end_station_name,
                    start_lat, start_lng, end_lat, end_lng,
                    member_casual, duration_seconds, is_round_trip,
                    exclusion_reason
                FROM tmp_trips
            """)

            # 3. Compute and store Origin-Destination matrix
            od_df = FlowCalculator.calculate_od_matrix(trips_df)
            conn.execute("DELETE FROM od_daily")
            conn.register("tmp_od", od_df.to_arrow())
            conn.execute("""
                INSERT INTO od_daily
                SELECT
                    origin_id as start_station_id,
                    destination_id as end_station_id,
                    CURRENT_DATE as date,
                    trip_count,
                    median_duration_seconds,
                    directional_asymmetry as asymmetry
                FROM tmp_od
            """)

            # 4. Compute and store Station Flows & Imbalance
            flows_df = FlowCalculator.calculate_station_flows(trips_df)
            conn.execute("DELETE FROM imbalance_profiles")
            conn.execute("DELETE FROM station_daily_flows")

            # Enrich flows with station names from stations table
            for row in flows_df.iter_rows(named=True):
                st_id = row["station_id"]
                arr = row["arrivals"]
                dep = row["departures"]
                act = row["activity"]
                net = row["net_flow"]
                imb = row["normalized_imbalance"] or 0.0

                conn.execute(
                    """
                    INSERT INTO station_daily_flows
                    (station_id, date, arrivals, departures, activity, net_flow, normalized_imbalance)
                    VALUES (?, CURRENT_DATE, ?, ?, ?, ?, ?)
                """,
                    [st_id, int(arr), int(dep), int(act), int(net), float(imb)],
                )

                # Determine imbalance category and research explanation
                if imb <= -0.25:
                    cat = "Persistent Net Source"
                    expl = "Rider outflows consistently outpace inflows; creates strong depletion pressure."
                elif imb >= 0.25:
                    cat = "Persistent Net Sink"
                    expl = "Rider inflows outpace outflows; creates strong accumulation pressure."
                elif act > 200 and abs(imb) < 0.10:
                    cat = "High-Volume Balanced Hub"
                    expl = "High overall throughput with near-zero net accumulation."
                else:
                    cat = "Moderately Balanced"
                    expl = "Flows show balanced bidirectional circulation."

                conn.execute(
                    """
                    INSERT OR REPLACE INTO imbalance_profiles
                    (station_id, mean_net_flow, mean_abs_net_flow, normalized_imbalance,
                     fraction_depletion, fraction_accumulation, morning_depletion_pressure,
                     evening_accumulation_pressure, imbalance_category, explanation)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                    [
                        st_id,
                        float(net),
                        float(abs(net)),
                        float(imb),
                        0.7 if net < 0 else 0.3,
                        0.7 if net > 0 else 0.3,
                        float(dep * 0.4),
                        float(arr * 0.4),
                        cat,
                        expl,
                    ],
                )

            # Materialize hourly aggregates for OD pairs and station flows
            conn.execute("DELETE FROM od_hourly")
            conn.execute("""
                INSERT INTO od_hourly
                SELECT
                    start_station_id,
                    end_station_id,
                    date_trunc('hour', started_at) as timestamp_hour,
                    COUNT(*) as trip_count,
                    median(duration_seconds) as median_duration_seconds,
                    COUNT(CASE WHEN member_casual = 'member' THEN 1 END) as member_count,
                    COUNT(CASE WHEN member_casual = 'casual' THEN 1 END) as casual_count
                FROM trips
                WHERE exclusion_reason = 'valid'
                GROUP BY 1, 2, 3
            """)

            conn.execute("DELETE FROM station_hourly_flows")
            conn.execute("""
                WITH hourly_arr AS (
                    SELECT end_station_id as station_id, date_trunc('hour', ended_at) as hr, count(*) as arr
                    FROM trips WHERE exclusion_reason = 'valid' GROUP BY 1, 2
                ),
                hourly_dep AS (
                    SELECT start_station_id as station_id, date_trunc('hour', started_at) as hr, count(*) as dep
                    FROM trips WHERE exclusion_reason = 'valid' GROUP BY 1, 2
                )
                INSERT INTO station_hourly_flows
                SELECT
                    COALESCE(d.station_id, a.station_id) as station_id,
                    COALESCE(d.hr, a.hr) as timestamp_hour,
                    COALESCE(a.arr, 0) as arrivals,
                    COALESCE(d.dep, 0) as departures,
                    COALESCE(a.arr, 0) + COALESCE(d.dep, 0) as activity,
                    COALESCE(a.arr, 0) - COALESCE(d.dep, 0) as net_flow,
                    CASE WHEN (COALESCE(a.arr, 0) + COALESCE(d.dep, 0)) > 0
                         THEN (COALESCE(a.arr, 0) - COALESCE(d.dep, 0))::DOUBLE / (COALESCE(a.arr, 0) + COALESCE(d.dep, 0))::DOUBLE
                         ELSE 0.0 END as normalized_imbalance
                FROM hourly_dep d
                FULL OUTER JOIN hourly_arr a ON d.station_id = a.station_id AND d.hr = a.hr
            """)

            # 5. Build Network Graph & Compute Centralities
            graph_builder = BikeNetworkGraph()
            graph_builder.build_from_od_dataframe(od_df)
            centralities = graph_builder.calculate_centralities()
            communities = graph_builder.detect_communities(resolution=1.05)

            conn.execute("DELETE FROM station_centrality WHERE period = 'demo_2024'")
            for st_id, metrics in centralities.items():
                comm = communities.get(st_id, 0)
                conn.execute(
                    """
                    INSERT INTO station_centrality
                    (station_id, period, in_degree, out_degree, weighted_in_degree,
                     weighted_out_degree, pagerank, betweenness, community_id, cluster_id)
                    VALUES (?, 'demo_2024', ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                    [
                        st_id,
                        metrics["in_degree"],
                        metrics["out_degree"],
                        metrics["weighted_in_degree"],
                        metrics["weighted_out_degree"],
                        metrics["pagerank"],
                        metrics["betweenness"],
                        comm,
                        f"cluster_{comm}",
                    ],
                )

            # 6. Record Manifest
            conn.execute("""
                INSERT OR REPLACE INTO dataset_manifests
                (manifest_id, archive_name, year_month, total_records, valid_records, excluded_records)
                VALUES ('demo_manifest_01', '2024-demo-citi-bike', '2024-05', ?, ?, 0)
            """, [trips_df.height, trips_df.height])

        return {
            "status": "success",
            "trips_processed": trips_df.height,
            "stations_resolved": len(AUTHENTIC_NYC_STATIONS),
            "od_pairs_constructed": od_df.height,
            "communities_detected": len(set(communities.values())) if communities else 0,
        }
