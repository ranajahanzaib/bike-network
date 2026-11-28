"""GBFS (General Bikeshare Feed Specification) client for live station information & status snapshots."""

from __future__ import annotations

from pathlib import Path

import httpx
from pydantic import BaseModel

GBFS_AUTO_DISCOVERY_URL = "https://gbfs.citibikenyc.com/gbfs/gbfs.json"


class GBFSStationInfo(BaseModel):
    station_id: str
    name: str
    lat: float
    lon: float
    capacity: int = 0
    rental_methods: list[str] = []


class GBFSStationStatus(BaseModel):
    station_id: str
    num_bikes_available: int
    num_ebikes_available: int = 0
    num_docks_available: int
    is_installed: int
    is_renting: int
    is_returning: int
    last_reported: int


class GBFSCollector:
    """Client for discovering, fetching, and archiving Citi Bike GBFS feeds."""

    def __init__(self, cache_dir: Path | str = "data/cache"):
        self.cache_dir = Path(cache_dir)
        self.cache_dir.mkdir(parents=True, exist_ok=True)

    async def discover_endpoints(self, client: httpx.AsyncClient | None = None) -> dict[str, str]:
        """Fetch GBFS auto-discovery manifest and return dictionary of feed URLs."""
        should_close = False
        if client is None:
            client = httpx.AsyncClient(timeout=15.0, follow_redirects=True)
            should_close = True

        try:
            resp = await client.get(GBFS_AUTO_DISCOVERY_URL)
            resp.raise_for_status()
            data = resp.json()
            feeds = data.get("data", {}).get("en", {}).get("feeds", [])
            return {f["name"]: f["url"] for f in feeds}
        finally:
            if should_close:
                await client.aclose()

    async def fetch_station_information(
        self, client: httpx.AsyncClient | None = None
    ) -> list[GBFSStationInfo]:
        """Fetch current station locations, names, and capacity."""
        endpoints = await self.discover_endpoints(client)
        info_url = endpoints.get("station_information", "https://gbfs.citibikenyc.com/gbfs/en/station_information.json")

        should_close = False
        if client is None:
            client = httpx.AsyncClient(timeout=15.0, follow_redirects=True)
            should_close = True

        try:
            resp = await client.get(info_url)
            resp.raise_for_status()
            stations_raw = resp.json().get("data", {}).get("stations", [])
            return [
                GBFSStationInfo(
                    station_id=str(s["station_id"]),
                    name=s.get("name", ""),
                    lat=float(s.get("lat", 0.0)),
                    lon=float(s.get("lon", 0.0)),
                    capacity=int(s.get("capacity", 0)),
                    rental_methods=s.get("rental_methods", []),
                )
                for s in stations_raw
            ]
        finally:
            if should_close:
                await client.aclose()

    async def fetch_station_status(
        self, client: httpx.AsyncClient | None = None
    ) -> list[GBFSStationStatus]:
        """Fetch live station status snapshot (bikes, docks, operational state)."""
        endpoints = await self.discover_endpoints(client)
        status_url = endpoints.get("station_status", "https://gbfs.citibikenyc.com/gbfs/en/station_status.json")

        should_close = False
        if client is None:
            client = httpx.AsyncClient(timeout=15.0, follow_redirects=True)
            should_close = True

        try:
            resp = await client.get(status_url)
            resp.raise_for_status()
            stations_raw = resp.json().get("data", {}).get("stations", [])
            return [
                GBFSStationStatus(
                    station_id=str(s["station_id"]),
                    num_bikes_available=int(s.get("num_bikes_available", 0)),
                    num_ebikes_available=int(s.get("num_ebikes_available", 0)),
                    num_docks_available=int(s.get("num_docks_available", 0)),
                    is_installed=int(s.get("is_installed", 1)),
                    is_renting=int(s.get("is_renting", 1)),
                    is_returning=int(s.get("is_returning", 1)),
                    last_reported=int(s.get("last_reported", 0)),
                )
                for s in stations_raw
            ]
        finally:
            if should_close:
                await client.aclose()
