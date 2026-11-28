"""Spatial and behavioral clustering modules for stations and mobility regions."""

from __future__ import annotations

from typing import Any

import h3
import numpy as np
import polars as pl
from sklearn.cluster import DBSCAN, KMeans


class SpatialClusterer:
    """Spatial indexing via Uber H3 hexagons and DBSCAN geographic density clusters."""

    @staticmethod
    def assign_h3_hexagons(stations_df: pl.DataFrame, resolution: int = 8) -> pl.DataFrame:
        """Assign H3 spatial index to stations given latitude and longitude."""
        lats = stations_df["latitude"].to_list()
        lngs = stations_df["longitude"].to_list()

        hex_ids = [h3.latlng_to_cell(lat, lng, resolution) for lat, lng in zip(lats, lngs)]
        return stations_df.with_columns(pl.Series("h3_index", hex_ids))

    @staticmethod
    def aggregate_h3_activity(
        stations_with_flow: pl.DataFrame, resolution: int = 8
    ) -> list[dict[str, Any]]:
        """Aggregate station activity, net flow, and station counts into H3 hexagons."""
        st_h3 = SpatialClusterer.assign_h3_hexagons(stations_with_flow, resolution)

        agg = (
            st_h3.group_by("h3_index")
            .agg([
                pl.len().alias("station_count"),
                pl.col("activity").sum().alias("total_activity"),
                pl.col("net_flow").sum().alias("total_net_flow"),
                pl.col("arrivals").sum().alias("total_arrivals"),
                pl.col("departures").sum().alias("total_departures"),
            ])
            .to_dicts()
        )

        results = []
        for row in agg:
            hex_id = row["h3_index"]
            boundary = h3.cell_to_boundary(hex_id)
            # GeoJSON coordinates format: [lng, lat]
            coords = [[b[1], b[0]] for b in boundary]
            if coords:
                coords.append(coords[0])  # close ring

            results.append({
                "h3_index": hex_id,
                "station_count": row["station_count"],
                "activity": row["total_activity"],
                "net_flow": row["total_net_flow"],
                "arrivals": row["total_arrivals"],
                "departures": row["total_departures"],
                "polygon": coords,
            })
        return results

    @staticmethod
    def compute_dbscan_hotspots(
        stations_df: pl.DataFrame, eps_meters: float = 600.0, min_samples: int = 3
    ) -> pl.DataFrame:
        """Cluster stations geographically using DBSCAN with Great-Circle distance."""
        # Convert lat/lon to radians for Haversine metric in scikit-learn
        coords_rad = np.radians(stations_df[["latitude", "longitude"]].to_numpy())
        # Earth radius ~ 6,371,000 meters
        eps_rad = eps_meters / 6371000.0

        db = DBSCAN(eps=eps_rad, min_samples=min_samples, metric="haversine")
        cluster_labels = db.fit_predict(coords_rad)

        return stations_df.with_columns(pl.Series("spatial_cluster", cluster_labels))


class BehavioralClusterer:
    """Diurnal temporal and behavioral clustering of stations based on normalized flow signatures."""

    @staticmethod
    def extract_station_signatures(hourly_flows_df: pl.DataFrame) -> tuple[list[str], np.ndarray]:
        """Extract 24-hour normalized arrival/departure vector per station."""
        # Pivot hourly flows: stations x (24 hours arrivals + 24 hours departures)
        st_ids = hourly_flows_df["station_id"].unique().to_list()
        feature_matrix = []

        for st_id in st_ids:
            st_data = hourly_flows_df.filter(pl.col("station_id") == st_id)
            # Create 24-hr profile
            arr_profile = np.zeros(24)
            dep_profile = np.zeros(24)

            for row in st_data.iter_rows(named=True):
                h = row.get("hour", 0)
                if 0 <= h < 24:
                    arr_profile[h] += row.get("arrivals", 0)
                    dep_profile[h] += row.get("departures", 0)

            # Normalize to sum to 1.0 (shape-based clustering, independent of absolute volume)
            sum_arr = arr_profile.sum()
            sum_dep = dep_profile.sum()
            if sum_arr > 0:
                arr_profile /= sum_arr
            if sum_dep > 0:
                dep_profile /= sum_dep

            feature_matrix.append(np.concatenate([arr_profile, dep_profile]))

        return st_ids, np.array(feature_matrix)

    @staticmethod
    def cluster_stations(
        hourly_flows_df: pl.DataFrame, n_clusters: int = 5
    ) -> dict[str, dict[str, Any]]:
        """Cluster stations into behavioral archetypes (Morning Source, Evening Sink, Balanced Hub, etc.)."""
        st_ids, X = BehavioralClusterer.extract_station_signatures(hourly_flows_df)
        if len(st_ids) < n_clusters or X.shape[0] == 0:
            return {st: {"cluster_id": 0, "archetype": "Balanced"} for st in st_ids}

        kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
        labels = kmeans.fit_predict(X)

        archetype_names = [
            "Morning Depletion / Residential",
            "Evening Inflow / Commercial Hub",
            "Continuous Balanced Hub",
            "Leisure & Weekend Oriented",
            "Tidal Transit Node",
        ]

        result = {}
        for st_id, lbl in zip(st_ids, labels):
            name = archetype_names[lbl % len(archetype_names)]
            result[st_id] = {
                "cluster_id": int(lbl),
                "archetype": name,
            }
        return result
