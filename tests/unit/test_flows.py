"""Unit tests for independent arrivals/departures, net flow, and network conservation."""

import polars as pl
from bike_network.flows.calculator import FlowCalculator


def test_flow_calculator_arrivals_departures_imbalance():
    # Construct small test network: Station A (source), Station B (sink)
    # Trip 1: A -> B
    # Trip 2: A -> B
    # Trip 3: B -> A
    # Trip 4: A -> A (round trip)
    trips_df = pl.DataFrame({
        "ride_id": ["t1", "t2", "t3", "t4"],
        "start_station_id": ["A", "A", "B", "A"],
        "end_station_id": ["B", "B", "A", "A"],
        "duration_seconds": [300.0, 400.0, 500.0, 600.0],
        "member_casual": ["member", "member", "casual", "member"],
        "is_round_trip": [False, False, False, True],
        "exclusion_reason": ["valid", "valid", "valid", "valid"],
    })

    flows = FlowCalculator.calculate_station_flows(trips_df)
    flow_map = {row["station_id"]: row for row in flows.to_dicts()}

    # Station A: 3 departures (t1, t2, t4), 2 arrivals (t3, t4)
    # Net flow = 2 - 3 = -1 (Source)
    # Activity = 5
    # Normalized Imbalance = (2 - 3) / 5 = -0.20
    assert flow_map["A"]["departures"] == 3
    assert flow_map["A"]["arrivals"] == 2
    assert flow_map["A"]["net_flow"] == -1
    assert flow_map["A"]["activity"] == 5
    assert round(flow_map["A"]["normalized_imbalance"], 2) == -0.20

    # Station B: 1 departure (t3), 2 arrivals (t1, t2)
    # Net flow = 2 - 1 = +1 (Sink)
    # Activity = 3
    # Normalized Imbalance = (2 - 1) / 3 = +0.33
    assert flow_map["B"]["departures"] == 1
    assert flow_map["B"]["arrivals"] == 2
    assert flow_map["B"]["net_flow"] == 1
    assert round(flow_map["B"]["normalized_imbalance"], 2) == 0.33


def test_origin_destination_matrix_and_asymmetry():
    trips_df = pl.DataFrame({
        "ride_id": ["t1", "t2", "t3"],
        "start_station_id": ["A", "A", "B"],
        "end_station_id": ["B", "B", "A"],
        "duration_seconds": [300.0, 400.0, 500.0],
        "member_casual": ["member", "member", "casual"],
        "is_round_trip": [False, False, False],
        "exclusion_reason": ["valid", "valid", "valid"],
    })

    od = FlowCalculator.calculate_od_matrix(trips_df)
    od_list = od.to_dicts()
    ab = next(r for r in od_list if r["origin_id"] == "A" and r["destination_id"] == "B")
    # A->B: 2 trips, B->A: 1 trip. Asymmetry = (2 - 1) / (2 + 1) = 0.333
    assert ab["trip_count"] == 2
    assert round(ab["directional_asymmetry"], 2) == 0.33
