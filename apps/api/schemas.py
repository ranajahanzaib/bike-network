"""Pydantic schemas and typed models for the Bike Network Atlas API."""

from __future__ import annotations

from typing import Any

from pydantic import BaseModel


class ResponseMeta(BaseModel):
    version: str = "1.0.0"
    data_snapshot: str = "NYC Citi Bike (May 2024 Demonstration & Historical)"
    observation_count: int = 0
    warnings: list[str] = []
    units: dict[str, str] = {
        "duration": "seconds",
        "distance": "meters",
        "net_flow": "riders (arrivals - departures)",
        "normalized_imbalance": "dimensionless ratio [-1.0, 1.0]",
    }


class HealthResponse(BaseModel):
    status: str
    database_connected: bool
    version: str
    timestamp: str


class OverviewResponse(BaseModel):
    total_trips: int
    total_stations: int
    total_od_connections: int
    detected_communities: int
    latest_processed_period: str
    historical_coverage_start: str
    historical_coverage_end: str
    meta: ResponseMeta


class StationItem(BaseModel):
    station_id: str
    station_name: str
    latitude: float
    longitude: float
    borough: str
    neighborhood: str
    capacity: int
    is_active: bool
    arrivals: int = 0
    departures: int = 0
    activity: int = 0
    net_flow: int = 0
    normalized_imbalance: float | None = None
    community_id: int | None = None
    cluster_id: str | None = None
    imbalance_category: str | None = None


class StationProfileResponse(BaseModel):
    station: StationItem
    explanation: str | None = None
    hourly_profile: list[dict[str, Any]] = []
    top_origins: list[dict[str, Any]] = []
    top_destinations: list[dict[str, Any]] = []
    centrality: dict[str, Any] = {}
    meta: ResponseMeta


class ODConnection(BaseModel):
    start_station_id: str
    end_station_id: str
    start_station_name: str
    end_station_name: str
    start_lat: float
    start_lng: float
    end_lat: float
    end_lng: float
    trip_count: int
    median_duration_seconds: float
    directional_asymmetry: float


class FlowsResponse(BaseModel):
    connections: list[ODConnection]
    total_trips: int
    meta: ResponseMeta


class AnimationParticle(BaseModel):
    ride_id: str
    start_lat: float
    start_lng: float
    end_lat: float
    end_lng: float
    start_time_sec: int
    end_time_sec: int
    is_round_trip: bool


class AnimationResponse(BaseModel):
    time_window_start: str
    time_window_end: str
    duration_seconds: int
    particles: list[AnimationParticle]
    meta: ResponseMeta


class ImbalanceStation(BaseModel):
    station_id: str
    station_name: str
    latitude: float
    longitude: float
    borough: str
    mean_net_flow: float
    normalized_imbalance: float
    imbalance_category: str
    explanation: str


class ImbalanceResponse(BaseModel):
    stations: list[ImbalanceStation]
    persistent_sources_count: int
    persistent_sinks_count: int
    balanced_hubs_count: int
    meta: ResponseMeta


class NetworkMetricsResponse(BaseModel):
    num_nodes: int
    num_edges: int
    density: float
    reciprocity: float
    num_strongly_connected_components: int
    num_weakly_connected_components: int
    average_clustering: float
    meta: ResponseMeta


class NetworkGraphResponse(BaseModel):
    nodes: list[dict[str, Any]]
    edges: list[dict[str, Any]]
    meta: ResponseMeta


class CommunityItem(BaseModel):
    community_id: int
    name: str
    station_count: int
    total_activity: int
    internal_flow: int
    external_flow: int
    dominant_borough: str
    stations: list[StationItem]


class CommunitiesResponse(BaseModel):
    communities: list[CommunityItem]
    meta: ResponseMeta


class ClusterItem(BaseModel):
    cluster_id: str
    archetype: str
    station_count: int
    stations: list[StationItem]


class ClustersResponse(BaseModel):
    clusters: list[ClusterItem]
    meta: ResponseMeta


class H3AggregateItem(BaseModel):
    h3_index: str
    station_count: int
    activity: int
    net_flow: int
    arrivals: int
    departures: int
    polygon: list[list[float]]


class H3Response(BaseModel):
    resolution: int
    hexagons: list[H3AggregateItem]
    meta: ResponseMeta


class CompareRequest(BaseModel):
    period_a: str
    period_b: str
    metric: str = "activity"
    station_ids: list[str] = []


class CompareResponse(BaseModel):
    period_a_summary: dict[str, Any]
    period_b_summary: dict[str, Any]
    differences: list[dict[str, Any]]
    meta: ResponseMeta


class ForecastItem(BaseModel):
    station_id: str
    forecast_timestamp: str
    horizon_hours: int
    predicted_arrivals: float
    predicted_departures: float
    predicted_net_flow: float
    lower_bound_net: float
    upper_bound_net: float
    model_name: str


class ForecastResponse(BaseModel):
    forecasts: list[ForecastItem]
    evaluation_wape: float
    evaluation_mae: float
    baseline_comparison: str
    meta: ResponseMeta


class SimulationRequest(BaseModel):
    initial_inventory_percentage: float = 0.50
    transfer_budget_per_hour: int = 15
    enable_rebalancing: bool = True
    horizon_hours: int = 24


class SimulationResponse(BaseModel):
    scenario_name: str
    total_arrivals_served: int
    total_departures_served: int
    unfulfilled_departures: int
    unfulfilled_arrivals: int
    total_bikes_relocated: int
    service_rate: float
    station_trajectories: dict[str, list[int]]
    transfers: list[dict[str, Any]]
    meta: ResponseMeta


class ResearchFindingItem(BaseModel):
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


class ResearchFindingsResponse(BaseModel):
    findings: list[ResearchFindingItem]
    meta: ResponseMeta
