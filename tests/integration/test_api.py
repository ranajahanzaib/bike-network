"""Integration tests for all FastAPI v1 endpoints."""

from fastapi.testclient import TestClient

from apps.api.main import app

client = TestClient(app)


def test_health():
    res = client.get("/api/v1/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "healthy"
    assert data["database_connected"] is True


def test_overview():
    res = client.get("/api/v1/overview")
    assert res.status_code == 200
    data = res.json()
    assert data["total_trips"] > 0
    assert data["total_stations"] > 0


def test_metadata():
    res = client.get("/api/v1/metadata")
    assert res.status_code == 200
    data = res.json()
    assert "platform_name" in data
    assert data["platform_name"] == "Bike Network Atlas"


def test_stations_list():
    res = client.get("/api/v1/stations")
    assert res.status_code == 200
    stations = res.json()
    assert len(stations) > 0
    assert "station_id" in stations[0]
    assert "latitude" in stations[0]
    # Verify no integer underflow / overflow in station metrics
    for s in stations:
        assert abs(s["net_flow"]) < 50000
        assert s["arrivals"] >= 0
        assert s["departures"] >= 0
        assert s["activity"] >= 0


def test_station_profile():
    # Grand Central station_id: "6140.05"
    res = client.get("/api/v1/stations/6140.05")
    assert res.status_code == 200
    profile = res.json()
    assert profile["station"]["station_name"] is not None
    assert len(profile["hourly_profile"]) == 24
    for h in profile["hourly_profile"]:
        assert h["arrivals"] >= 0
        assert h["departures"] >= 0


def test_flows():
    res = client.get("/api/v1/flows?top_k=50")
    assert res.status_code == 200
    flows = res.json()
    assert len(flows["connections"]) > 0
    assert "start_lat" in flows["connections"][0]


def test_imbalance():
    res = client.get("/api/v1/imbalance")
    assert res.status_code == 200
    data = res.json()
    assert len(data["stations"]) > 0
    assert "normalized_imbalance" in data["stations"][0]
    for s in data["stations"]:
        assert abs(s["mean_net_flow"]) < 50000
        assert -1.0 <= s["normalized_imbalance"] <= 1.0


def test_network_metrics_and_graph():
    m_res = client.get("/api/v1/network/metrics")
    assert m_res.status_code == 200
    assert m_res.json()["num_nodes"] > 0

    g_res = client.get("/api/v1/network/graph")
    assert g_res.status_code == 200
    graph = g_res.json()
    assert len(graph["nodes"]) > 0
    assert len(graph["edges"]) > 0


def test_communities():
    res = client.get("/api/v1/communities")
    assert res.status_code == 200
    data = res.json()
    assert len(data["communities"]) > 0


def test_h3_spatial():
    res = client.get("/api/v1/spatial/h3?resolution=8")
    assert res.status_code == 200
    data = res.json()
    assert len(data["hexagons"]) > 0
    assert len(data["hexagons"][0]["polygon"]) > 3
    for h in data["hexagons"]:
        assert abs(h["net_flow"]) < 50000
        assert h["arrivals"] >= 0
        assert h["departures"] >= 0


def test_compare():
    payload = {"period_a": "Morning Peak", "period_b": "Evening Peak"}
    res = client.post("/api/v1/compare", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert len(data["differences"]) > 0


def test_forecasts():
    res = client.get("/api/v1/forecasts")
    assert res.status_code == 200
    data = res.json()
    assert len(data["forecasts"]) > 0
    assert data["evaluation_wape"] > 0


def test_simulation():
    payload = {
        "initial_inventory_percentage": 0.5,
        "transfer_budget_per_hour": 10,
        "enable_rebalancing": True,
        "horizon_hours": 12,
    }
    res = client.post("/api/v1/simulation", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["total_arrivals_served"] > 0
    assert data["service_rate"] > 0


def test_research_findings():
    res = client.get("/api/v1/research/findings")
    assert res.status_code == 200
    data = res.json()
    assert len(data["findings"]) > 0
    assert "methodology" in data["findings"][0]
