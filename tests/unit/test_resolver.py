"""Unit tests for station entity resolution and deterministic vs proximity candidate scoring."""

from bike_network.stations.resolver import (
    StationEntityResolver,
    haversine_distance_meters,
    normalize_station_name,
)


def test_haversine_distance():
    # Grand Central to Times Square ~ 946 meters
    lat1, lon1 = 40.7521, -73.9774
    lat2, lon2 = 40.7580, -73.9855
    dist = haversine_distance_meters(lat1, lon1, lat2, lon2)
    assert 800 < dist < 1100


def test_normalize_station_name():
    raw = "E 42 St & Vanderbilt Ave / Grand Central"
    norm = normalize_station_name(raw)
    assert "street" in norm
    assert "avenue" in norm
    assert "/" not in norm


def test_station_resolver_deterministic_and_proximity():
    resolver = StationEntityResolver(max_distance_meters=150.0)
    resolver.register_canonical_station(
        station_id="stn_gc",
        name="E 42 St & Vanderbilt Ave",
        latitude=40.7521,
        longitude=-73.9774,
    )

    # 1. Exact ID match
    cand1 = resolver.resolve("stn_gc", "E 42 St & Vanderbilt Ave", 40.7521, -73.9774)
    assert cand1.canonical_id == "stn_gc"
    assert cand1.resolution_method == "deterministic_id"
    assert cand1.confidence_score == 1.0

    # 2. Proximity + slightly modified name match
    cand2 = resolver.resolve("unknown_legacy_99", "E 42nd Street and Vanderbilt", 40.7522, -73.9775)
    assert cand2.canonical_id == "stn_gc"
    assert cand2.resolution_method == "probabilistic_proximity_name"
    assert cand2.confidence_score >= 0.70
