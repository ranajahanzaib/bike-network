"""Command-line interface for Bike Network Atlas data ingestion, pipelines, and models."""

from __future__ import annotations

import typer
from rich.console import Console
from rich.table import Table

app = typer.Typer(
    name="bike-network",
    help="Bike Network Atlas — Spatiotemporal transportation network research platform.",
)
console = Console()


@app.command()
def quickstart(
    num_days: int = typer.Option(14, help="Number of simulated days for demo pipeline"),
    trips_per_day: int = typer.Option(2000, help="Trips generated per day"),
) -> None:
    """Run quickstart demonstration pipeline with authentic NYC stations & flows."""
    from bike_network.processing.pipeline import IngestionPipeline

    console.print("[bold cyan]Executing Bike Network Atlas Quickstart Pipeline...[/bold cyan]")
    pipeline = IngestionPipeline()
    result = pipeline.run_demonstration_pipeline(num_days=num_days, trips_per_day=trips_per_day)

    table = Table(title="Pipeline Execution Summary", border_style="cyan")
    table.add_column("Metric", style="white")
    table.add_column("Value", style="green")

    for k, v in result.items():
        table.add_row(str(k), str(v))

    console.print(table)
    console.print("[bold green]✔ Quickstart dataset successfully loaded into DuckDB![/bold green]")


@app.command()
def download(
    period: str = typer.Option("2024-01", help="Year-Month period (YYYY-MM) to download from S3"),
) -> None:
    """Download historical Citi Bike archive from official S3 bucket."""
    import asyncio

    from bike_network.ingestion.download import DownloadManager

    console.print(f"[bold cyan]Downloading Citi Bike archive for {period}...[/bold cyan]")
    mgr = DownloadManager()

    async def _run():
        return await mgr.download_archive(period)

    res = asyncio.run(_run())
    if res.status == "success":
        console.print(f"[bold green]✔ Downloaded {res.archive_name} ({res.file_size_bytes:,} bytes)[/bold green]")
        console.print(f"Extracted files: {res.extracted_files}")
    else:
        console.print(f"[bold red]✖ Download failed: {res.error}[/bold red]")


@app.command()
def info() -> None:
    """Display system status, database statistics, and table row counts."""
    from bike_network.storage.database import DatabaseManager

    db = DatabaseManager()
    console.print("[bold cyan]Bike Network Atlas Database Status:[/bold cyan]")
    with db.session() as conn:
        tables = conn.execute("SHOW TABLES").fetchall()
        table = Table(title="Database Tables", border_style="blue")
        table.add_column("Table Name", style="white")
        table.add_column("Row Count", style="green")

        for (t,) in tables:
            try:
                cnt = conn.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0]
                table.add_row(t, f"{cnt:,}")
            except Exception:
                table.add_row(t, "N/A")
        console.print(table)


if __name__ == "__main__":
    app()
