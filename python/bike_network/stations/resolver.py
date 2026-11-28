"""Station entity resolution engine.

Solves the multi-year identity problem across name changes, coordinate drift,
and legacy vs modern station IDs with deterministic matching & proximity scoring.
"""

from __future__ import annotations

import math
import re
from dataclasses import dataclass
from typing import Any


def haversine_distance_meters(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate the great-circle distance between two points in meters."""
    R = 6371000.0  # Earth's radius in meters
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = (
        math.sin(delta_phi / 2.0) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2.0) ** 2
    )
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return R * c


def normalize_station_name(name: str) -> str:
    """Normalize station name: lowercase, strip punctuation, expand common abbreviations."""
    if not name:
        return ""
    n = name.lower().strip()
    n = re.sub(r"[^\w\s&]", " ", n)
    # Strip ordinal suffixes on street numbers (e.g., 42nd -> 42, 1st -> 1)
    n = re.sub(r"(\d+)(st|nd|rd|th)\b", r"\1", n)
    # Standardize street terminology
    replacements = {
        r"\bst\b": "street",
        r"\bave\b": "avenue",
        r"\brd\b": "road",
        r"\bblvd\b": "boulevard",
        r"\bpkwy\b": "parkway",
        r"\bpl\b": "place",
        r"\bsq\b": "square",
        r"\b&\b": "and",
    }
    for pattern, rep in replacements.items():
        n = re.sub(pattern, rep, n)
    n = re.sub(r"\s+", " ", n).strip()
    return n


@dataclass
class ResolutionCandidate:
    canonical_id: str
    canonical_name: str
    distance_meters: float
    name_similarity: float
    confidence_score: float
    resolution_method: str


class StationEntityResolver:
    """Resolves raw historical and live feed station observations to canonical station entities."""

    def __init__(self, max_distance_meters: float = 120.0, min_confidence: float = 0.70):
        self.max_distance_meters = max_distance_meters
        self.min_confidence = min_confidence
        # Internal registries: canonical_id -> station dict
        self._canonical_stations: dict[str, dict[str, Any]] = {}
        # source_id -> canonical_id
        self._source_to_canonical: dict[str, str] = {}

    def register_canonical_station(
        self,
        station_id: str,
        name: str,
        latitude: float,
        longitude: float,
        borough: str = "Manhattan",
        neighborhood: str = "Unknown",
        capacity: int = 30,
    ) -> None:
        """Register a canonical station entity."""
        clean_id = str(station_id).strip()
        self._canonical_stations[clean_id] = {
            "station_id": clean_id,
            "station_name": name.strip(),
            "norm_name": normalize_station_name(name),
            "latitude": float(latitude),
            "longitude": float(longitude),
            "borough": borough,
            "neighborhood": neighborhood,
            "capacity": capacity,
        }
        self._source_to_canonical[clean_id] = clean_id

    def add_known_alias(self, source_id: str, canonical_id: str) -> None:
        """Add deterministic mapping override."""
        self._source_to_canonical[str(source_id).strip()] = str(canonical_id).strip()

    def resolve(
        self, source_id: str, source_name: str, latitude: float, longitude: float
    ) -> ResolutionCandidate:
        """Resolve a station observation to its canonical entity."""
        src_id = str(source_id).strip()
        src_norm = normalize_station_name(source_name)

        # 1. Deterministic alias or direct ID match
        if src_id in self._source_to_canonical:
            canon_id = self._source_to_canonical[src_id]
            if canon_id in self._canonical_stations:
                st = self._canonical_stations[canon_id]
                dist = haversine_distance_meters(latitude, longitude, st["latitude"], st["longitude"])
                return ResolutionCandidate(
                    canonical_id=canon_id,
                    canonical_name=st["station_name"],
                    distance_meters=round(dist, 1),
                    name_similarity=1.0,
                    confidence_score=1.0,
                    resolution_method="deterministic_id",
                )

        # 2. Candidate proximity & name matching
        best_candidate: ResolutionCandidate | None = None
        highest_score = -1.0

        for canon_id, st in self._canonical_stations.items():
            dist = haversine_distance_meters(latitude, longitude, st["latitude"], st["longitude"])
            if dist > self.max_distance_meters:
                continue

            # Compute Jaccard token similarity on normalized names
            tokens_src = set(src_norm.split())
            tokens_tgt = set(st["norm_name"].split())
            union = tokens_src | tokens_tgt
            intersection = tokens_src & tokens_tgt
            name_sim = len(intersection) / len(union) if union else 0.0

            # Distance score: 1.0 at 0m, 0.0 at max_distance_meters
            dist_score = max(0.0, 1.0 - (dist / self.max_distance_meters))

            # Composite confidence score
            composite = 0.6 * name_sim + 0.4 * dist_score

            if composite > highest_score and composite >= self.min_confidence:
                highest_score = composite
                best_candidate = ResolutionCandidate(
                    canonical_id=canon_id,
                    canonical_name=st["station_name"],
                    distance_meters=round(dist, 1),
                    name_similarity=round(name_sim, 3),
                    confidence_score=round(composite, 3),
                    resolution_method="probabilistic_proximity_name",
                )

        if best_candidate:
            return best_candidate

        # 3. New Station Entity Creation (if no match exists)
        new_canonical_id = f"stn_{src_id}" if src_id else f"stn_geo_{abs(hash((latitude, longitude))) % 1000000}"
        self.register_canonical_station(
            station_id=new_canonical_id,
            name=source_name or f"Station {src_id}",
            latitude=latitude,
            longitude=longitude,
        )
        if src_id:
            self._source_to_canonical[src_id] = new_canonical_id

        return ResolutionCandidate(
            canonical_id=new_canonical_id,
            canonical_name=source_name or f"Station {src_id}",
            distance_meters=0.0,
            name_similarity=1.0,
            confidence_score=0.9,
            resolution_method="new_canonical_entity",
        )
