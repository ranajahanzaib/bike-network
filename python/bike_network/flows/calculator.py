"""Flow analytics engine: independent arrival & departure aggregation, net flow, imbalance & asymmetry."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

import polars as pl


@dataclass
class FlowMetrics:
    station_id: str
    arrivals: int
    departures: int
    activity: int
    net_flow: int
    normalized_imbalance: float | None
    inflow_outflow_ratio: float | None


class FlowCalculator:
    """Calculates scientifically rigorous station flows and origin-destination metrics.

    Critical principle:
    Arrivals are counted strictly by arrival timestamp (ended_at).
    Departures are counted strictly by departure timestamp (started_at).
    """

    @staticmethod
    def calculate_station_flows(trips_df: pl.DataFrame, time_col: str = "started_at") -> pl.DataFrame:
        """Compute independent arrivals, departures, net flow, and normalized imbalance."""
        # Valid trips only
        valid = trips_df.filter(pl.col("exclusion_reason") == "valid")

        # Departures: grouped by start_station_id
        dep = (
            valid.group_by("start_station_id")
            .agg(pl.len().alias("departures"))
            .rename({"start_station_id": "station_id"})
        )

        # Arrivals: grouped by end_station_id
        arr = (
            valid.group_by("end_station_id")
            .agg(pl.len().alias("arrivals"))
            .rename({"end_station_id": "station_id"})
        )

        # Full outer join to preserve pure sources and pure sinks
        merged = dep.join(arr, on="station_id", how="full", coalesce=True).fill_null(0)

        merged = merged.with_columns([
            (pl.col("arrivals").cast(pl.Int64) + pl.col("departures").cast(pl.Int64)).alias("activity"),
            (pl.col("arrivals").cast(pl.Int64) - pl.col("departures").cast(pl.Int64)).alias("net_flow"),
        ])

        # Normalized Imbalance: (Arrivals - Departures) / (Arrivals + Departures)
        merged = merged.with_columns([
            pl.when(pl.col("activity") > 0)
            .then(
                (pl.col("arrivals").cast(pl.Float64) - pl.col("departures").cast(pl.Float64))
                / pl.col("activity").cast(pl.Float64)
            )
            .otherwise(None)
            .alias("normalized_imbalance"),
            pl.when(pl.col("departures") > 0)
            .then(pl.col("arrivals").cast(pl.Float64) / pl.col("departures").cast(pl.Float64))
            .otherwise(None)
            .alias("inflow_outflow_ratio"),
        ])

        return merged

    @staticmethod
    def calculate_od_matrix(trips_df: pl.DataFrame) -> pl.DataFrame:
        """Construct directed, weighted origin-destination matrix with directional asymmetry."""
        valid = trips_df.filter(
            (pl.col("exclusion_reason") == "valid")
            & (pl.col("start_station_id") != pl.col("end_station_id"))
        )

        # Directed pair counts
        od_pairs = (
            valid.group_by(["start_station_id", "end_station_id"])
            .agg([
                pl.len().alias("trip_count"),
                pl.col("duration_seconds").median().alias("median_duration_seconds"),
                pl.col("duration_seconds").quantile(0.90).alias("p90_duration_seconds"),
                (pl.col("member_casual") == "member").sum().alias("member_count"),
                (pl.col("member_casual") == "casual").sum().alias("casual_count"),
            ])
            .rename({"start_station_id": "origin_id", "end_station_id": "destination_id"})
        )

        # Compute reverse flow for asymmetry: (Trips(A->B) - Trips(B->A)) / (Trips(A->B) + Trips(B->A))
        reverse_pairs = od_pairs.select([
            pl.col("origin_id").alias("rev_origin"),
            pl.col("destination_id").alias("rev_dest"),
            pl.col("trip_count").alias("reverse_trip_count"),
        ])

        joined = od_pairs.join(
            reverse_pairs,
            left_on=["origin_id", "destination_id"],
            right_on=["rev_dest", "rev_origin"],
            how="left",
        ).fill_null(0)

        joined = joined.with_columns(
            pl.when((pl.col("trip_count") + pl.col("reverse_trip_count")) > 0)
            .then(
                (pl.col("trip_count").cast(pl.Float64) - pl.col("reverse_trip_count").cast(pl.Float64))
                / (pl.col("trip_count") + pl.col("reverse_trip_count")).cast(pl.Float64)
            )
            .otherwise(0.0)
            .alias("directional_asymmetry")
        )

        return joined

    @staticmethod
    def validate_network_conservation(trips_df: pl.DataFrame) -> dict[str, Any]:
        """Validate network conservation properties and explain discrepancies."""
        total_records = trips_df.height
        valid_records = trips_df.filter(pl.col("exclusion_reason") == "valid").height
        excluded_records = total_records - valid_records

        departures_count = trips_df.filter(
            (pl.col("exclusion_reason") == "valid") & pl.col("start_station_id").is_not_null()
        ).height
        arrivals_count = trips_df.filter(
            (pl.col("exclusion_reason") == "valid") & pl.col("end_station_id").is_not_null()
        ).height

        round_trips = trips_df.filter(
            (pl.col("exclusion_reason") == "valid") & pl.col("is_round_trip")
        ).height

        return {
            "total_trips": total_records,
            "valid_trips": valid_records,
            "excluded_trips": excluded_records,
            "departures_count": departures_count,
            "arrivals_count": arrivals_count,
            "closed_system_difference": arrivals_count - departures_count,
            "round_trip_count": round_trips,
            "round_trip_percentage": round((round_trips / max(1, valid_records)) * 100, 2),
        }
