"""DuckDB analytical database manager, schema migrations, and Parquet table materialization."""

from __future__ import annotations

from collections.abc import Generator
from contextlib import contextmanager
from pathlib import Path
from typing import Any

import duckdb

DEFAULT_DB_PATH = "data/processed/bike_network.duckdb"


class DatabaseManager:
    """Manages DuckDB analytical database connection, tables, views, and Parquet caching."""

    def __init__(self, db_path: Path | str = DEFAULT_DB_PATH, read_only: bool = False):
        self.db_path = Path(db_path)
        self.read_only = read_only
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        if not self.read_only and not self.db_path.exists():
            self.initialize_schema()

    def get_connection(self) -> duckdb.DuckDBPyConnection:
        """Create a new DuckDB connection (configured for read-only or read-write)."""
        return duckdb.connect(database=str(self.db_path), read_only=self.read_only)

    @contextmanager
    def session(self) -> Generator[duckdb.DuckDBPyConnection, None, None]:
        """Context manager for acquiring and safely closing a DuckDB connection."""
        conn = self.get_connection()
        try:
            yield conn
        finally:
            conn.close()

    def initialize_schema(self) -> None:
        """Initialize all canonical relational tables and analytical indices."""
        with self.session() as conn:
            conn.execute("""
            -- Canonical Stations
            CREATE TABLE IF NOT EXISTS stations (
                station_id VARCHAR PRIMARY KEY,
                station_name VARCHAR NOT NULL,
                latitude DOUBLE NOT NULL,
                longitude DOUBLE NOT NULL,
                borough VARCHAR DEFAULT 'Manhattan',
                neighborhood VARCHAR DEFAULT 'Unknown',
                capacity INTEGER DEFAULT 30,
                first_seen TIMESTAMP,
                last_seen TIMESTAMP,
                is_active BOOLEAN DEFAULT TRUE
            );

            -- Station Aliases and Historical Identifier Mappings
            CREATE TABLE IF NOT EXISTS station_aliases (
                alias_id VARCHAR PRIMARY KEY,
                source_id VARCHAR NOT NULL,
                canonical_station_id VARCHAR NOT NULL REFERENCES stations(station_id),
                station_name VARCHAR NOT NULL,
                latitude DOUBLE NOT NULL,
                longitude DOUBLE NOT NULL,
                match_method VARCHAR NOT NULL,
                match_confidence DOUBLE NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            -- Canonical Trips
            CREATE TABLE IF NOT EXISTS trips (
                ride_id VARCHAR PRIMARY KEY,
                rideable_type VARCHAR NOT NULL,
                started_at TIMESTAMP NOT NULL,
                ended_at TIMESTAMP NOT NULL,
                start_station_id VARCHAR NOT NULL,
                end_station_id VARCHAR NOT NULL,
                start_station_name VARCHAR,
                end_station_name VARCHAR,
                start_lat DOUBLE,
                start_lng DOUBLE,
                end_lat DOUBLE,
                end_lng DOUBLE,
                member_casual VARCHAR NOT NULL,
                duration_seconds DOUBLE NOT NULL,
                is_round_trip BOOLEAN NOT NULL,
                exclusion_reason VARCHAR DEFAULT 'valid'
            );

            -- Materialized Station Hourly Flows
            CREATE TABLE IF NOT EXISTS station_hourly_flows (
                station_id VARCHAR NOT NULL,
                timestamp_hour TIMESTAMP NOT NULL,
                arrivals INTEGER DEFAULT 0,
                departures INTEGER DEFAULT 0,
                activity INTEGER DEFAULT 0,
                net_flow INTEGER DEFAULT 0,
                normalized_imbalance DOUBLE,
                PRIMARY KEY (station_id, timestamp_hour)
            );

            -- Materialized Station Daily Flows
            CREATE TABLE IF NOT EXISTS station_daily_flows (
                station_id VARCHAR NOT NULL,
                date DATE NOT NULL,
                arrivals INTEGER DEFAULT 0,
                departures INTEGER DEFAULT 0,
                activity INTEGER DEFAULT 0,
                net_flow INTEGER DEFAULT 0,
                normalized_imbalance DOUBLE,
                peak_arrival_hour INTEGER,
                peak_departure_hour INTEGER,
                PRIMARY KEY (station_id, date)
            );

            -- Materialized Origin-Destination Aggregates (Hourly)
            CREATE TABLE IF NOT EXISTS od_hourly (
                start_station_id VARCHAR NOT NULL,
                end_station_id VARCHAR NOT NULL,
                timestamp_hour TIMESTAMP NOT NULL,
                trip_count INTEGER NOT NULL,
                median_duration_seconds DOUBLE,
                member_count INTEGER DEFAULT 0,
                casual_count INTEGER DEFAULT 0,
                PRIMARY KEY (start_station_id, end_station_id, timestamp_hour)
            );

            -- Materialized Origin-Destination Aggregates (Daily)
            CREATE TABLE IF NOT EXISTS od_daily (
                start_station_id VARCHAR NOT NULL,
                end_station_id VARCHAR NOT NULL,
                date DATE NOT NULL,
                trip_count INTEGER NOT NULL,
                median_duration_seconds DOUBLE,
                asymmetry DOUBLE,
                PRIMARY KEY (start_station_id, end_station_id, date)
            );

            -- Network Graph Metrics Snapshots
            CREATE TABLE IF NOT EXISTS station_centrality (
                station_id VARCHAR NOT NULL,
                period VARCHAR NOT NULL,
                in_degree INTEGER,
                out_degree INTEGER,
                weighted_in_degree DOUBLE,
                weighted_out_degree DOUBLE,
                pagerank DOUBLE,
                betweenness DOUBLE,
                community_id INTEGER,
                cluster_id VARCHAR,
                PRIMARY KEY (station_id, period)
            );

            -- Derived Structural Imbalance Profiles
            CREATE TABLE IF NOT EXISTS imbalance_profiles (
                station_id VARCHAR PRIMARY KEY,
                mean_net_flow DOUBLE NOT NULL,
                mean_abs_net_flow DOUBLE NOT NULL,
                normalized_imbalance DOUBLE NOT NULL,
                fraction_depletion DOUBLE NOT NULL,
                fraction_accumulation DOUBLE NOT NULL,
                morning_depletion_pressure DOUBLE,
                evening_accumulation_pressure DOUBLE,
                imbalance_category VARCHAR NOT NULL,
                explanation VARCHAR NOT NULL
            );

            -- Station Inflow/Outflow Forecasts
            CREATE TABLE IF NOT EXISTS station_forecasts (
                station_id VARCHAR NOT NULL,
                forecast_timestamp TIMESTAMP NOT NULL,
                horizon_hours INTEGER NOT NULL,
                predicted_arrivals DOUBLE NOT NULL,
                predicted_departures DOUBLE NOT NULL,
                predicted_net_flow DOUBLE NOT NULL,
                lower_bound_net DOUBLE,
                upper_bound_net DOUBLE,
                model_name VARCHAR NOT NULL,
                PRIMARY KEY (station_id, forecast_timestamp, horizon_hours)
            );

            -- Source Ingestion Manifests & Coverage
            CREATE TABLE IF NOT EXISTS dataset_manifests (
                manifest_id VARCHAR PRIMARY KEY,
                archive_name VARCHAR NOT NULL,
                year_month VARCHAR NOT NULL,
                total_records INTEGER NOT NULL,
                valid_records INTEGER NOT NULL,
                excluded_records INTEGER NOT NULL,
                ingested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                sha256 VARCHAR
            );

            -- Data Quality Reports
            CREATE TABLE IF NOT EXISTS data_quality_reports (
                report_id VARCHAR PRIMARY KEY,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                metric_name VARCHAR NOT NULL,
                metric_value DOUBLE NOT NULL,
                details VARCHAR
            );

            -- Helpful indices
            CREATE INDEX IF NOT EXISTS idx_trips_started ON trips(started_at);
            CREATE INDEX IF NOT EXISTS idx_trips_ended ON trips(ended_at);
            CREATE INDEX IF NOT EXISTS idx_trips_start_stn ON trips(start_station_id);
            CREATE INDEX IF NOT EXISTS idx_trips_end_stn ON trips(end_station_id);
            """)

    def execute_query(self, query: str, params: list[Any] | None = None) -> list[tuple]:
        """Execute query and return list of result tuples."""
        with self.session() as conn:
            cursor = conn.execute(query, params or [])
            return cursor.fetchall()
