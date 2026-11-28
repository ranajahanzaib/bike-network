"""High-fidelity demonstration dataset generator with authentic NYC coordinates & diurnal flow curves."""

from __future__ import annotations

import random
from datetime import datetime, timedelta

import polars as pl
from bike_network.ingestion.schemas import ExclusionReason, MemberType, RideableType

AUTHENTIC_NYC_STATIONS = [
    {
        "station_id": "6140.05",
        "station_name": "E 42 St & Vanderbilt Ave / Grand Central",
        "latitude": 40.7521,
        "longitude": -73.9774,
        "borough": "Manhattan",
        "neighborhood": "Midtown",
        "capacity": 55,
        "archetype": "sink_morning_source_evening",  # Major commercial destination
    },
    {
        "station_id": "5847.01",
        "station_name": "Union Square West & E 14 St",
        "latitude": 40.7358,
        "longitude": -73.9908,
        "borough": "Manhattan",
        "neighborhood": "Union Square",
        "capacity": 47,
        "archetype": "balanced_hub",
    },
    {
        "station_id": "6956.03",
        "station_name": "Columbus Circle & Central Park South",
        "latitude": 40.7672,
        "longitude": -73.9818,
        "borough": "Manhattan",
        "neighborhood": "Central Park",
        "capacity": 43,
        "archetype": "leisure_weekend",
    },
    {
        "station_id": "6032.08",
        "station_name": "Broadway & E 22 St / Flatiron",
        "latitude": 40.7403,
        "longitude": -73.9895,
        "borough": "Manhattan",
        "neighborhood": "Flatiron",
        "capacity": 39,
        "archetype": "commercial_hub",
    },
    {
        "station_id": "5058.07",
        "station_name": "Wall St & William St",
        "latitude": 40.7065,
        "longitude": -74.0091,
        "borough": "Manhattan",
        "neighborhood": "Financial District",
        "capacity": 51,
        "archetype": "sink_morning_source_evening",
    },
    {
        "station_id": "5145.02",
        "station_name": "South End Ave & Liberty St",
        "latitude": 40.7115,
        "longitude": -74.0157,
        "borough": "Manhattan",
        "neighborhood": "Battery Park City",
        "capacity": 35,
        "archetype": "residential_mixed",
    },
    {
        "station_id": "6331.01",
        "station_name": "8 Ave & W 31 St / Penn Station",
        "latitude": 40.7505,
        "longitude": -73.9946,
        "borough": "Manhattan",
        "neighborhood": "Midtown",
        "capacity": 62,
        "archetype": "balanced_hub",
    },
    {
        "station_id": "5442.06",
        "station_name": "Bedford Ave & N 7 St",
        "latitude": 40.7188,
        "longitude": -73.9575,
        "borough": "Brooklyn",
        "neighborhood": "Williamsburg",
        "capacity": 39,
        "archetype": "source_morning_sink_evening",  # Residential outflow morning
    },
    {
        "station_id": "5174.03",
        "station_name": "Front St & Washington St / DUMBO",
        "latitude": 40.7025,
        "longitude": -73.9894,
        "borough": "Brooklyn",
        "neighborhood": "DUMBO",
        "capacity": 31,
        "archetype": "mixed_waterfront",
    },
    {
        "station_id": "4675.08",
        "station_name": "Atlantic Ave & Fort Greene Pl",
        "latitude": 40.6868,
        "longitude": -73.9768,
        "borough": "Brooklyn",
        "neighborhood": "Fort Greene",
        "capacity": 45,
        "archetype": "transit_hub",
    },
    {
        "station_id": "5626.04",
        "station_name": "St Marks Pl & 2 Ave",
        "latitude": 40.7284,
        "longitude": -73.9871,
        "borough": "Manhattan",
        "neighborhood": "East Village",
        "capacity": 33,
        "archetype": "source_morning_sink_evening",
    },
    {
        "station_id": "5788.11",
        "station_name": "Lafayette St & Jersey St",
        "latitude": 40.7245,
        "longitude": -73.9956,
        "borough": "Manhattan",
        "neighborhood": "SoHo",
        "capacity": 29,
        "archetype": "commercial_leisure",
    },
    {
        "station_id": "5861.02",
        "station_name": "Christopher St & Greenwich St",
        "latitude": 40.7329,
        "longitude": -74.0071,
        "borough": "Manhattan",
        "neighborhood": "West Village",
        "capacity": 35,
        "archetype": "residential_mixed",
    },
    {
        "station_id": "6723.07",
        "station_name": "1 Ave & E 68 St",
        "latitude": 40.7650,
        "longitude": -73.9589,
        "borough": "Manhattan",
        "neighborhood": "Upper East Side",
        "capacity": 41,
        "archetype": "source_morning_sink_evening",
    },
    {
        "station_id": "7611.02",
        "station_name": "Central Park North & Lenox Ave",
        "latitude": 40.7994,
        "longitude": -73.9524,
        "borough": "Manhattan",
        "neighborhood": "Harlem",
        "capacity": 35,
        "archetype": "residential_leisure",
    },
    {
        "station_id": "HB102",
        "station_name": "Washington St & 1 St / Hoboken Terminal",
        "latitude": 40.7371,
        "longitude": -74.0306,
        "borough": "Jersey City/Hoboken",
        "neighborhood": "Hoboken",
        "capacity": 38,
        "archetype": "transit_hub",
    },
    {
        "station_id": "JC005",
        "station_name": "Grove St PATH",
        "latitude": 40.7195,
        "longitude": -74.0431,
        "borough": "Jersey City/Hoboken",
        "neighborhood": "Jersey City",
        "capacity": 42,
        "archetype": "transit_hub",
    },
    {
        "station_id": "6459.04",
        "station_name": "Queens Plaza North & Crescent St",
        "latitude": 40.7511,
        "longitude": -73.9407,
        "borough": "Queens",
        "neighborhood": "Long Island City",
        "capacity": 37,
        "archetype": "transit_hub",
    },
]


def generate_demonstration_trips(
    start_date: datetime = datetime(2024, 5, 1, 0, 0, 0),
    num_days: int = 14,
    trips_per_day: int = 2500,
    seed: int = 42,
) -> pl.DataFrame:
    """Generate authentic, scientifically calibrated demonstration trip dataset.

    Explicitly labeled as demonstration data, with real NYC stations, realistic
    commute tidal flows, weekend shifts, and trip durations.
    """
    random.seed(seed)
    stations = AUTHENTIC_NYC_STATIONS

    records = []

    for day in range(num_days):
        current_day = start_date + timedelta(days=day)
        is_weekend = current_day.weekday() >= 5

        for i in range(trips_per_day):
            # Diurnal hour distribution
            if not is_weekend:
                # Weekday: dual peak commute (08:00 and 18:00)
                hour_choice = random.choices(
                    list(range(24)),
                    weights=[
                        1, 1, 1, 1, 2, 4, 8, 20, 24, 14, 10, 11, 12, 11, 12, 14, 18, 26, 25, 16, 11, 8, 4, 2
                    ],
                )[0]
            else:
                # Weekend: bell curve centered at afternoon (14:00)
                hour_choice = random.choices(
                    list(range(24)),
                    weights=[
                        2, 1, 1, 1, 1, 2, 3, 5, 8, 12, 16, 20, 24, 25, 26, 25, 23, 20, 16, 12, 9, 6, 4, 3
                    ],
                )[0]

            minute = random.randint(0, 59)
            second = random.randint(0, 59)
            started_at = current_day.replace(hour=hour_choice, minute=minute, second=second)

            # Pick origin station based on time-of-day archetype
            if not is_weekend and (7 <= hour_choice <= 10):
                # Morning: Residential origins -> Commercial sinks
                origin_pool = [s for s in stations if "source_morning" in s["archetype"] or "residential" in s["archetype"]]
                dest_pool = [s for s in stations if "sink_morning" in s["archetype"] or "commercial" in s["archetype"] or "hub" in s["archetype"]]
            elif not is_weekend and (16 <= hour_choice <= 20):
                # Evening: Commercial origins -> Residential sinks
                origin_pool = [s for s in stations if "sink_morning" in s["archetype"] or "commercial" in s["archetype"] or "hub" in s["archetype"]]
                dest_pool = [s for s in stations if "source_morning" in s["archetype"] or "residential" in s["archetype"]]
            elif is_weekend:
                # Weekend: leisure & waterfront stations get extra traffic
                origin_pool = stations
                dest_pool = [s for s in stations if "leisure" in s["archetype"] or "waterfront" in s["archetype"] or "hub" in s["archetype"]]
            else:
                origin_pool = stations
                dest_pool = stations

            if not origin_pool:
                origin_pool = stations
            if not dest_pool:
                dest_pool = stations

            orig = random.choice(origin_pool)
            # Allow ~4% same-station round trips
            if random.random() < 0.04:
                dest = orig
                is_round_trip = True
                duration = random.randint(300, 2400)
            else:
                dest = random.choice([s for s in dest_pool if s["station_id"] != orig["station_id"]] or stations)
                is_round_trip = False
                duration = random.randint(180, 1800)

            ended_at = started_at + timedelta(seconds=duration)
            ride_id = f"demo_{day:02d}_{i:05d}"
            rideable = random.choice([RideableType.CLASSIC_BIKE.value, RideableType.ELECTRIC_BIKE.value])
            member = MemberType.MEMBER.value if random.random() < 0.78 else MemberType.CASUAL.value

            records.append({
                "ride_id": ride_id,
                "rideable_type": rideable,
                "started_at": started_at,
                "ended_at": ended_at,
                "start_station_id": orig["station_id"],
                "end_station_id": dest["station_id"],
                "start_station_name": orig["station_name"],
                "end_station_name": dest["station_name"],
                "start_lat": orig["latitude"],
                "start_lng": orig["longitude"],
                "end_lat": dest["latitude"],
                "end_lng": dest["longitude"],
                "member_casual": member,
                "duration_seconds": float(duration),
                "is_round_trip": is_round_trip,
                "exclusion_reason": ExclusionReason.VALID.value,
            })

    return pl.DataFrame(records)
