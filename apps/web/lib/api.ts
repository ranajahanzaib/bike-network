/**
 * API Client for Bike Network Atlas.
 * Interacts with the FastAPI v1 backend.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8008";

export interface Station {
  station_id: string;
  station_name: string;
  latitude: number;
  longitude: number;
  borough: string;
  neighborhood: string;
  capacity: number;
  is_active: boolean;
  arrivals: number;
  departures: number;
  activity: number;
  net_flow: number;
  normalized_imbalance: number | null;
  community_id?: number;
  cluster_id?: string;
  imbalance_category?: string;
}

export interface ODConnection {
  start_station_id: string;
  end_station_id: string;
  start_station_name: string;
  end_station_name: string;
  start_lat: number;
  start_lng: number;
  end_lat: number;
  end_lng: number;
  trip_count: number;
  median_duration_seconds: number;
  directional_asymmetry: number;
}

export interface OverviewData {
  total_trips: number;
  total_stations: number;
  total_od_connections: number;
  detected_communities: number;
  latest_processed_period: string;
  historical_coverage_start: string;
  historical_coverage_end: string;
}

export interface ResearchFinding {
  id: string;
  title: string;
  category: string;
  observation: string;
  quantitative_metric: string;
  geographic_context: string;
  analysis_period: string;
  comparison_baseline: string;
  sample_size: number;
  methodology: string;
  limitations: string;
}

export async function fetchOverview(): Promise<OverviewData> {
  const res = await fetch(`${API_BASE}/api/v1/overview`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch overview data");
  return res.json();
}

export async function fetchStations(params?: {
  borough?: string;
  search?: string;
  min_activity?: number;
}): Promise<Station[]> {
  const searchParams = new URLSearchParams();
  if (params?.borough && params.borough !== "All")
    searchParams.append("borough", params.borough);
  if (params?.search) searchParams.append("search", params.search);
  if (params?.min_activity)
    searchParams.append("min_activity", params.min_activity.toString());

  const res = await fetch(
    `${API_BASE}/api/v1/stations?${searchParams.toString()}`,
    { cache: "no-store" },
  );
  if (!res.ok) throw new Error("Failed to fetch stations");
  return res.json();
}

export async function fetchStationProfile(id: string): Promise<any> {
  const res = await fetch(
    `${API_BASE}/api/v1/stations/${encodeURIComponent(id)}`,
    { cache: "no-store" },
  );
  if (!res.ok) throw new Error(`Failed to fetch station profile for ${id}`);
  return res.json();
}

export async function fetchFlows(
  topK: number = 100,
): Promise<{ connections: ODConnection[]; total_trips: number }> {
  const res = await fetch(`${API_BASE}/api/v1/flows?top_k=${topK}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch OD flows");
  return res.json();
}

export async function fetchImbalance(): Promise<any> {
  const res = await fetch(`${API_BASE}/api/v1/imbalance`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch imbalance data");
  return res.json();
}

export async function fetchNetworkMetrics(): Promise<any> {
  const res = await fetch(`${API_BASE}/api/v1/network/metrics`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch network metrics");
  return res.json();
}

export async function fetchNetworkGraph(): Promise<any> {
  const res = await fetch(`${API_BASE}/api/v1/network/graph`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch network graph");
  return res.json();
}

export async function fetchCommunities(): Promise<any> {
  const res = await fetch(`${API_BASE}/api/v1/communities`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch communities");
  return res.json();
}

export async function fetchH3Hexagons(resolution: number = 8): Promise<any> {
  const res = await fetch(
    `${API_BASE}/api/v1/spatial/h3?resolution=${resolution}`,
    { cache: "no-store" },
  );
  if (!res.ok) throw new Error("Failed to fetch H3 hexagons");
  return res.json();
}

export async function fetchForecasts(stationId?: string): Promise<any> {
  const url = stationId
    ? `${API_BASE}/api/v1/forecasts?station_id=${stationId}`
    : `${API_BASE}/api/v1/forecasts`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch forecasts");
  return res.json();
}

export async function runSimulation(payload: any): Promise<any> {
  const res = await fetch(`${API_BASE}/api/v1/simulation`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to run simulation");
  return res.json();
}

export async function fetchResearchFindings(): Promise<ResearchFinding[]> {
  const res = await fetch(`${API_BASE}/api/v1/research/findings`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch research findings");
  const data = await res.json();
  return data.findings || [];
}
