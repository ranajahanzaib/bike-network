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
