"""Schema definitions, adapters, and data validation rules for historical trip data."""

from __future__ import annotations

from datetime import datetime
from enum import StrEnum

import polars as pl
from pydantic import BaseModel


class DatasetGeneration(StrEnum):
    """Historical Citi Bike dataset schema generations."""

    LEGACY = "legacy"  # Pre-2021 format: tripduration, starttime, stoptime, start station id, ...
    JC_LEGACY = "jc_legacy"  # Jersey City legacy format
    MODERN = "modern"  # 2021+ format: ride_id, rideable_type, started_at, ended_at, start_station_id, ...


class RideableType(StrEnum):
    CLASSIC_BIKE = "classic_bike"
    ELECTRIC_BIKE = "electric_bike"
    DOCKED_BIKE = "docked_bike"
    UNKNOWN = "unknown"


class MemberType(StrEnum):
    MEMBER = "member"
    CASUAL = "casual"
    UNKNOWN = "unknown"


class ExclusionReason(StrEnum):
    VALID = "valid"
    MISSING_STATION_ID = "missing_station_id"
    MISSING_COORDINATES = "missing_coordinates"
    INVALID_COORDINATES = "invalid_coordinates"
    INVALID_TIMESTAMPS = "invalid_timestamps"
    NEGATIVE_DURATION = "negative_duration"
    EXTREME_DURATION = "extreme_duration"
    GEOGRAPHIC_OUTLIER = "geographic_outlier"


# NYC Metropolitan Bounding Box for spatial sanity validation
NYC_MIN_LAT = 40.50
NYC_MAX_LAT = 40.95
NYC_MIN_LON = -74.30
NYC_MAX_LON = -73.70

# Duration validation limits (in seconds)
MIN_TRIP_DURATION_SECONDS = 30  # Filter sub-30-second false unlocks
MAX_TRIP_DURATION_SECONDS = 24 * 3600  # Filter lost bikes / multi-day data glitches


class CanonicalTrip(BaseModel):
    """Canonical representation of a bicycle trip across all dataset generations."""

    ride_id: str
    rideable_type: RideableType
    started_at: datetime
    ended_at: datetime
    start_station_id: str
    end_station_id: str
    start_station_name: str
    end_station_name: str
    start_lat: float
    start_lng: float
    end_lat: float
    end_lng: float
    member_casual: MemberType
    duration_seconds: float
    is_round_trip: bool
    exclusion_reason: ExclusionReason = ExclusionReason.VALID


def detect_schema_generation(columns: list[str]) -> DatasetGeneration:
    """Detect schema generation based on column names."""
    col_set = {c.strip().lower() for c in columns}
    if "ride_id" in col_set and "started_at" in col_set:
        return DatasetGeneration.MODERN
    if "tripduration" in col_set or "trip duration" in col_set:
        return DatasetGeneration.LEGACY
    # Fallback to modern if start_time or started_at exists
    return DatasetGeneration.MODERN


def normalize_trip_dataframe(df: pl.DataFrame) -> pl.DataFrame:
    """Normalize raw Polars DataFrame from any schema generation into the canonical schema.

    Preserves valid same-station round trips while categorizing exclusion reasons
    instead of silently discarding rows.
    """
    cols = {c.strip().lower(): c for c in df.columns}
    gen = detect_schema_generation(list(cols.keys()))

    if gen == DatasetGeneration.MODERN:
        # Standardize 2021+ schema
        ride_id_col = cols.get("ride_id", "ride_id")
        rideable_col = cols.get("rideable_type", "rideable_type")
        start_time_col = cols.get("started_at", "started_at")
        end_time_col = cols.get("ended_at", "ended_at")
        start_id_col = cols.get("start_station_id", "start_station_id")
        end_id_col = cols.get("end_station_id", "end_station_id")
        start_name_col = cols.get("start_station_name", "start_station_name")
        end_name_col = cols.get("end_station_name", "end_station_name")
        start_lat_col = cols.get("start_lat", "start_lat")
        start_lng_col = cols.get("start_lng", "start_lng")
        end_lat_col = cols.get("end_lat", "end_lat")
        end_lng_col = cols.get("end_lng", "end_lng")
        member_col = cols.get("member_casual", "member_casual")

        normalized = df.select([
            pl.col(ride_id_col).cast(pl.Utf8).alias("ride_id"),
            pl.col(rideable_col).cast(pl.Utf8).fill_null("unknown").alias("rideable_type"),
            (
                pl.col(start_time_col).str.to_datetime("%Y-%m-%d %H:%M:%S", strict=False)
                if df.schema[ride_id_col] == pl.Utf8 and df[start_time_col].dtype == pl.Utf8
                else pl.col(start_time_col).cast(pl.Datetime)
            ).alias("started_at"),
            (
                pl.col(end_time_col).str.to_datetime("%Y-%m-%d %H:%M:%S", strict=False)
                if df[end_time_col].dtype == pl.Utf8
                else pl.col(end_time_col).cast(pl.Datetime)
            ).alias("ended_at"),
            pl.col(start_id_col).cast(pl.Utf8).fill_null("").alias("start_station_id"),
            pl.col(end_id_col).cast(pl.Utf8).fill_null("").alias("end_station_id"),
            pl.col(start_name_col).cast(pl.Utf8).fill_null("Unknown Station").alias("start_station_name"),
            pl.col(end_name_col).cast(pl.Utf8).fill_null("Unknown Station").alias("end_station_name"),
            pl.col(start_lat_col).cast(pl.Float64).alias("start_lat"),
            pl.col(start_lng_col).cast(pl.Float64).alias("start_lng"),
            pl.col(end_lat_col).cast(pl.Float64).alias("end_lat"),
            pl.col(end_lng_col).cast(pl.Float64).alias("end_lng"),
            pl.col(member_col).cast(pl.Utf8).fill_null("casual").alias("member_casual"),
        ])
    else:
        # Standardize legacy pre-2021 schema
        start_time_col = next((cols[k] for k in cols if "starttime" in k or "start time" in k), "starttime")
        end_time_col = next((cols[k] for k in cols if "stoptime" in k or "stop time" in k), "stoptime")
        start_id_col = next((cols[k] for k in cols if "start station id" in k), "start station id")
        end_id_col = next((cols[k] for k in cols if "end station id" in k), "end station id")
        start_name_col = next((cols[k] for k in cols if "start station name" in k), "start station name")
        end_name_col = next((cols[k] for k in cols if "end station name" in k), "end station name")
        start_lat_col = next((cols[k] for k in cols if "start station latitude" in k), "start station latitude")
        start_lng_col = next((cols[k] for k in cols if "start station longitude" in k), "start station longitude")
        end_lat_col = next((cols[k] for k in cols if "end station latitude" in k), "end station latitude")
        end_lng_col = next((cols[k] for k in cols if "end station longitude" in k), "end station longitude")
        usertype_col = next((cols[k] for k in cols if "usertype" in k or "user type" in k), "usertype")

        normalized = df.select([
            pl.concat_str([pl.lit("leg_"), pl.int_range(0, df.height).cast(pl.Utf8)]).alias("ride_id"),
            pl.lit("classic_bike").alias("rideable_type"),
            (
                pl.col(start_time_col).str.to_datetime("%Y-%m-%d %H:%M:%S", strict=False)
                if df[start_time_col].dtype == pl.Utf8
                else pl.col(start_time_col).cast(pl.Datetime)
            ).alias("started_at"),
            (
                pl.col(end_time_col).str.to_datetime("%Y-%m-%d %H:%M:%S", strict=False)
                if df[end_time_col].dtype == pl.Utf8
                else pl.col(end_time_col).cast(pl.Datetime)
            ).alias("ended_at"),
            pl.col(start_id_col).cast(pl.Utf8).fill_null("").alias("start_station_id"),
            pl.col(end_id_col).cast(pl.Utf8).fill_null("").alias("end_station_id"),
            pl.col(start_name_col).cast(pl.Utf8).fill_null("Unknown Station").alias("start_station_name"),
            pl.col(end_name_col).cast(pl.Utf8).fill_null("Unknown Station").alias("end_station_name"),
            pl.col(start_lat_col).cast(pl.Float64).alias("start_lat"),
            pl.col(start_lng_col).cast(pl.Float64).alias("start_lng"),
            pl.col(end_lat_col).cast(pl.Float64).alias("end_lat"),
            pl.col(end_lng_col).cast(pl.Float64).alias("end_lng"),
            (
                pl.when(pl.col(usertype_col).str.to_lowercase().str.contains("subscriber"))
                .then(pl.lit("member"))
                .otherwise(pl.lit("casual"))
            ).alias("member_casual"),
        ])

    # Compute duration in seconds
    normalized = normalized.with_columns([
        ((pl.col("ended_at") - pl.col("started_at")).dt.total_milliseconds() / 1000.0).alias("duration_seconds"),
        (
            (pl.col("start_station_id") != "")
            & (pl.col("start_station_id") == pl.col("end_station_id"))
        ).alias("is_round_trip"),
    ])

    # Classify exclusion reason
    normalized = normalized.with_columns(
        pl.when(pl.col("started_at").is_null() | pl.col("ended_at").is_null())
        .then(pl.lit(ExclusionReason.INVALID_TIMESTAMPS.value))
        .when((pl.col("start_station_id") == "") | (pl.col("end_station_id") == ""))
        .then(pl.lit(ExclusionReason.MISSING_STATION_ID.value))
        .when(
            pl.col("start_lat").is_null()
            | pl.col("start_lng").is_null()
            | pl.col("end_lat").is_null()
            | pl.col("end_lng").is_null()
        )
        .then(pl.lit(ExclusionReason.MISSING_COORDINATES.value))
        .when(
            (pl.col("start_lat") < NYC_MIN_LAT)
            | (pl.col("start_lat") > NYC_MAX_LAT)
            | (pl.col("start_lng") < NYC_MIN_LON)
            | (pl.col("start_lng") > NYC_MAX_LON)
            | (pl.col("end_lat") < NYC_MIN_LAT)
            | (pl.col("end_lat") > NYC_MAX_LAT)
            | (pl.col("end_lng") < NYC_MIN_LON)
            | (pl.col("end_lng") > NYC_MAX_LON)
        )
        .then(pl.lit(ExclusionReason.GEOGRAPHIC_OUTLIER.value))
        .when(pl.col("duration_seconds") < MIN_TRIP_DURATION_SECONDS)
        .then(pl.lit(ExclusionReason.NEGATIVE_DURATION.value))
        .when(pl.col("duration_seconds") > MAX_TRIP_DURATION_SECONDS)
        .then(pl.lit(ExclusionReason.EXTREME_DURATION.value))
        .otherwise(pl.lit(ExclusionReason.VALID.value))
        .alias("exclusion_reason")
    )

    return normalized
