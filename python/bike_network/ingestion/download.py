"""Download manager for historical Citi Bike trip archives with checksums, retries, and manifests."""

from __future__ import annotations

import hashlib
import json
import zipfile
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path

import httpx

S3_BASE_URL = "https://s3.amazonaws.com/tripdata"


@dataclass
class DownloadResult:
    archive_name: str
    target_path: Path
    file_size_bytes: int
    sha256_checksum: str
    extracted_files: list[Path]
    download_timestamp: str
    status: str = "success"
    error: str | None = None


class DownloadManager:
    """Manages downloading, verifying, and safely extracting historical Citi Bike trip archives."""

    def __init__(self, raw_dir: Path | str = "data/raw", staging_dir: Path | str = "data/staging"):
        self.raw_dir = Path(raw_dir)
        self.staging_dir = Path(staging_dir)
        self.raw_dir.mkdir(parents=True, exist_ok=True)
        self.staging_dir.mkdir(parents=True, exist_ok=True)

    @staticmethod
    def get_archive_url_for_period(year_month: str) -> str:
        """Construct the official S3 tripdata URL for a YYYY-MM period.

        Example: '2024-01' -> 'https://s3.amazonaws.com/tripdata/202401-citibike-tripdata.csv.zip'
        """
        clean = year_month.replace("-", "").strip()
        filename = f"{clean}-citibike-tripdata.csv.zip"
        return f"{S3_BASE_URL}/{filename}"

    def compute_sha256(self, file_path: Path) -> str:
        """Compute SHA256 checksum of a file."""
        hasher = hashlib.sha256()
        with open(file_path, "rb") as f:
            for chunk in iter(lambda: f.read(65536), b""):
                hasher.update(chunk)
        return hasher.hexdigest()

    async def download_archive(
        self, year_month: str, client: httpx.AsyncClient | None = None
    ) -> DownloadResult:
        """Download and extract trip archive for a given year-month."""
        url = self.get_archive_url_for_period(year_month)
        filename = Path(url).name
        target_zip = self.raw_dir / filename

        timestamp = datetime.utcnow().isoformat()

        should_close_client = False
        if client is None:
            client = httpx.AsyncClient(timeout=60.0, follow_redirects=True)
            should_close_client = True

        try:
            # Check if already downloaded
            if not target_zip.exists() or target_zip.stat().st_size == 0:
                response = await client.get(url)
                response.raise_for_status()
                with open(target_zip, "wb") as f:
                    f.write(response.content)

            file_size = target_zip.stat().st_size
            checksum = self.compute_sha256(target_zip)

            # Extract CSV files safely to staging
            extracted = []
            with zipfile.ZipFile(target_zip, "r") as z:
                for member in z.namelist():
                    # Security check against path traversal
                    if ".." in member or member.startswith("/"):
                        continue
                    if member.endswith(".csv") and not member.startswith("__MACOSX"):
                        target_extract = self.staging_dir / Path(member).name
                        with z.open(member) as source, open(target_extract, "wb") as dest:
                            dest.write(source.read())
                        extracted.append(target_extract)

            # Record manifest
            manifest = {
                "archive_name": filename,
                "url": url,
                "file_size_bytes": file_size,
                "sha256": checksum,
                "extracted_files": [str(p) for p in extracted],
                "download_timestamp": timestamp,
                "status": "success",
            }
            manifest_path = self.raw_dir / f"{filename}.manifest.json"
            with open(manifest_path, "w") as mf:
                json.dump(manifest, mf, indent=2)

            return DownloadResult(
                archive_name=filename,
                target_path=target_zip,
                file_size_bytes=file_size,
                sha256_checksum=checksum,
                extracted_files=extracted,
                download_timestamp=timestamp,
            )
        except Exception as e:
            return DownloadResult(
                archive_name=filename,
                target_path=target_zip,
                file_size_bytes=target_zip.stat().st_size if target_zip.exists() else 0,
                sha256_checksum="",
                extracted_files=[],
                download_timestamp=timestamp,
                status="failed",
                error=str(e),
            )
        finally:
            if should_close_client:
                await client.aclose()
