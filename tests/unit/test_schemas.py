"""Unit tests for schema adapters, normalization, and exclusion reasons."""

import polars as pl
from bike_network.ingestion.schemas import (
    ExclusionReason,
    detect_schema_generation,
    normalize_trip_dataframe,
)


def test_detect_modern_schema():
    cols = ["ride_id", "rideable_type", "started_at", "ended_at", "start_station_id"]
    assert detect_schema_generation(cols) == "modern"


def test_detect_legacy_schema():
    cols = ["tripduration", "starttime", "stoptime", "start station id", "start station name"]
    assert detect_schema_generation(cols) == "legacy"


def test_normalize_valid_modern_trips():
    raw_data = pl.DataFrame({
        "ride_id": ["r1", "r2"],
        "rideable_type": ["classic_bike", "electric_bike"],
        "started_at": ["2024-05-01 08:00:00", "2024-05-01 08:30:00"],
        "ended_at": ["2024-05-01 08:15:00", "2024-05-01 08:30:10"],  # r2 is 10 sec (<30s)
        "start_station_id": ["stn_A", "stn_B"],
        "end_station_id": ["stn_B", "stn_C"],
        "start_station_name": ["Station A", "Station B"],
        "end_station_name": ["Station B", "Station C"],
        "start_lat": [40.75, 40.76],
        "start_lng": [-73.98, -73.97],
        "end_lat": [40.76, 40.77],
        "end_lng": [-73.97, -73.96],
        "member_casual": ["member", "casual"],
    })

    normalized = normalize_trip_dataframe(raw_data)
    assert normalized.height == 2
    assert "duration_seconds" in normalized.columns

    # r1 should be valid (15 min = 900s)
    r1 = normalized.filter(pl.col("ride_id") == "r1").to_dicts()[0]
    assert r1["exclusion_reason"] == ExclusionReason.VALID.value
    assert r1["duration_seconds"] == 900.0

    # r2 should be flagged as negative/too short (< 30s)
    r2 = normalized.filter(pl.col("ride_id") == "r2").to_dicts()[0]
    assert r2["exclusion_reason"] == ExclusionReason.NEGATIVE_DURATION.value
