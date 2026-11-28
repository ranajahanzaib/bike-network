# Bike Network Atlas

[![CI](https://github.com/ranajahanzaib/bike-network/actions/workflows/ci.yml/badge.svg)](https://github.com/ranajahanzaib/bike-network/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Python: 3.12](https://img.shields.io/badge/Python-3.12-3776AB.svg?logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688.svg?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Next.js](https://img.shields.io/badge/Next.js-15-black.svg?logo=next.js&logoColor=white)](https://nextjs.org)
[![DuckDB](https://img.shields.io/badge/DuckDB-OLAP-FFF000.svg?logo=duckdb&logoColor=black)](https://duckdb.org)

> **Understand how bicycles move through a city.**  
> A spatiotemporal observatory of urban bicycle-sharing networks.

---

## Showcase Demonstration

![Bike Network Atlas — Flagship 3D Spatiotemporal Network Explorer](docs/screenshots/overview.png)
_Flagship GPU spatiotemporal explorer: 3D directed movement corridors rendered via deck.gl ArcLayer and MapLibre GL JS, featuring diurnal timeline playback, diverging net flow imbalance pressure (cyan sinks vs. coral sources), and station inspection._

---

## 1. Overview & Research Mission

**Bike Network Atlas** is a production-quality, scientific transportation network intelligence platform. It models how bicycles circulate between stations, analyzes the topological structure of bike-share networks, discovers persistent directional flow imbalances, extracts diurnal and seasonal movement patterns, and forecasts future station-level arrivals and departures.

Unlike generic rental dashboards, Bike Network Atlas is built as an interactive scientific research instrument for transportation researchers, urban planners, data scientists, and network scientists.

### Key Questions Answered

- **Depletion vs. Accumulation**: Which stations consistently lose bicycles and which accumulate them?
- **Dominant Corridors**: Which origin-destination connections exhibit strong directional asymmetry?
- **Diurnal Dynamics**: How does the network transition between morning commute outflows and evening return inflows?
- **Network Centrality**: Which stations act as structural hubs bridging urban transit corridors?
- **Mobility Communities**: Which groups of stations form naturally cohesive catchment basins?
- **Decision Support**: How would hypothetical rebalancing strategies perform under inventory conservation?
- **Predictability**: Can future station arrivals and departures be forecast reliably using non-negative models?

---

## 2. Platform Visual Tour

### Synchronized Dual-Period Exploration (Morning vs. Evening Commuter Tide)

![Comparative Dual-Map Exploration](docs/screenshots/compare.png)
_Synchronized dual-map viewport demonstrating diurnal commuter tidal reversal: Midtown commercial sinks (cyan accumulation) in the morning peak transition to residential return sources (coral depletion) in the evening peak._

### Structural Imbalance & Flow Asymmetry

| Station Depletion & Accumulation Pressure                                                                                                          | Directed Mobility Corridors & Asymmetry                                                                                     |
| -------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| ![Station Imbalance Spectrum](docs/screenshots/imbalance.png)                                                                                      | ![Directed Mobility Corridors](docs/screenshots/flows.png)                                                                  |
| _Diverging normalized imbalance spectrum $[-1.0, +1.0]$ categorizing persistent net sources, persistent net sinks, and high-volume balanced hubs._ | _Directed origin-destination corridor analysis with trip counts, median ride durations, and directional asymmetry metrics._ |

### Non-Negative Forecasting & Decision-Support Simulation

| Multi-Horizon Poisson Regressor Forecasts                                                                                         | Rebalancing Scenario Simulator                                                                                                                   |
| --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| ![Multi-Horizon Forecasts](docs/screenshots/forecast.png)                                                                         | ![Rebalancing Simulator](docs/screenshots/simulation.png)                                                                                        |
| _LightGBM Poisson regression generating arrival and departure forecasts with 10th–90th quantile calibrated prediction intervals._ | _Interactive rebalancing simulator with strict bicycle conservation, tracking service rates and unfulfilled demand under vehicle budget limits._ |

### Graph Topology & Mobility Communities

| Directed Graph Centrality & PageRank                                                                                              | Louvain Mobility Communities                                                                                                        |
| --------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| ![Network Graph Centrality](docs/screenshots/network.png)                                                                         | ![Louvain Mobility Communities](docs/screenshots/communities.png)                                                                   |
| _NetworkX PageRank and betweenness centrality with inverted edge impedance (travel resistance: $\text{Cost} = 1/\text{Volume}$)._ | _Data-driven spatial mobility communities derived through weighted Louvain modularity optimization with internal cohesion metrics._ |

---

## 3. Command-Line Interface (CLI)

Bike Network Atlas includes a dedicated Typer & Rich CLI for pipeline orchestration, database inspection, and automated ingestion:

![Bike Network Atlas CLI Session](docs/screenshots/cli-demo.png)

```bash
# Display system status, database statistics, and table row counts
python -m bike_network.cli.main info

# Run quickstart pipeline with calibrated NYC canonical stations and flows
python -m bike_network.cli.main quickstart --num-days 14 --trips-per-day 2500

# Download historical monthly archive from official Citi Bike S3 bucket
python -m bike_network.cli.main download --period 2024-05
```

---

## 4. Visual Direction & Aesthetic

The application utilizes a dark-first scientific visual system inspired by Kepler.gl, Uber Movement, CARTO, and Observable:

| Element             | Hex Code  | Purpose                            |
| ------------------- | --------- | ---------------------------------- |
| Primary Background  | `#080C12` | Deep observatory canvas            |
| Elevated Surface    | `#101720` | Analytical panels & cards          |
| Secondary Surface   | `#151E29` | Table rows & control inputs        |
| Borders             | `#25313E` | Crisp, subtle scientific framing   |
| Positive Net Inflow | `#38BDF8` | Cyan accumulation pressure (sinks) |
| Negative Net Inflow | `#F97360` | Coral depletion pressure (sources) |
| Balanced Flow       | `#8493A5` | Neutral equilibrium                |
| Network Connections | `#60A5FA` | Luminous origin-destination arcs   |
| Selected Feature    | `#F4D35E` | Focused highlights                 |
| ML Predictions      | `#A78BFA` | Uncertainty intervals              |

---

## 5. Technology Stack

- **Data Engineering**: Python 3.12, `uv`, Polars, DuckDB, PyArrow, GeoPandas, Shapely, PyProj, Uber H3.
- **Network Science**: NetworkX, NumPy, SciPy (Louvain community modularity, weighted PageRank, inverted edge impedance betweenness).
- **Machine Learning**: LightGBM (Poisson loss for non-negative counts), scikit-learn, rolling-origin backtesting.
- **Backend API**: FastAPI, Pydantic v2, Uvicorn.
- **Frontend Observatory**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, MapLibre GL JS, deck.gl (GPU ArcLayer, ScatterplotLayer, PolygonLayer), Lucide icons.
- **DevOps & Quality**: Docker, Docker Compose, GitHub Actions, Ruff, Pytest.

---

## 6. Critical Scientific Distinctions

1. **Flow is not Inventory**: Trip records reveal completed rider movements. Negative net flow denotes rider-driven depletion pressure; it does not prove a station became empty. Physical dock stockouts require verified GBFS status snapshots.
2. **Origin-Destination Lines are not GPS Trajectories**: Connecting lines represent recorded origins and destinations, not street cycling paths.
3. **Commuting is Inferred, Not Directly Observed**: Recurring peak morning/evening tidal patterns suggest commuter-like behavior without establishing individual trip purposes.
4. **Graph Edge Inversion**: In network flow graphs, trip counts represent volume. Betweenness centrality inverts volume to travel resistance: $\text{Cost}(u, v) = 1 / (\text{Volume} + \varepsilon)$.

---

## 7. Repository Structure

```
bike-network/
  apps/
    api/              # FastAPI v1 REST server & Pydantic schemas
    web/              # Next.js 15 App Router frontend observatory
  python/
    bike_network/
      clustering/     # Uber H3 hexagons & diurnal behavioral archetypes
      cli/            # Typer & Rich CLI
      fixtures/       # Calibrated demonstration data generator
      flows/          # Independent arrivals/departures & conservation
      forecasting/    # LightGBM Poisson models & rolling-origin backtesting
      ingestion/      # S3 download manager, schema adapters, GBFS collector
      networks/       # NetworkX graph topology & Louvain communities
      processing/     # End-to-end ingestion & materialization pipeline
      reporting/      # Automated reproducible research discovery engine
      simulation/     # Rebalancing scenario simulator with inventory conservation
      stations/       # Station entity resolution (deterministic & proximity)
      storage/        # DuckDB analytical schema & connection lifecycle
  docs/
    screenshots/      # High-resolution application screenshots & CLI recordings
    *.md              # In-depth scientific methodology documentation
  infrastructure/     # Dockerfiles for API & Web
  tests/
    unit/             # Unit tests for core algorithms
    integration/      # API endpoint integration tests
  compose.yaml        # Docker Compose deployment
  Makefile            # Development & build automation
  pyproject.toml      # Python dependencies & build config
```

---

## 8. Getting Started

### Prerequisites

- Python 3.12+ (or `uv` installed)
- Node.js 22+ & `pnpm` (12.3.4+)

### Quickstart Installation

```bash
# 1. Clone the repository
git clone https://github.com/ranajahanzaib/bike-network.git
cd bike-network

# 2. Setup dependencies & virtual environment
make setup

# 3. Ingest demonstration dataset (NYC canonical stations & calibrated flows)
make quickstart

# 4. Run test suite & code linting
make test
make lint

# 5. Launch development servers
make dev-api   # FastAPI on http://localhost:8000
make dev-web   # Next.js on http://localhost:3000
```

---

## 9. Interactive Routes & Pages

| Route            | Purpose                                                                   |
| ---------------- | ------------------------------------------------------------------------- |
| `/`              | Interactive landing & research overview with real database counters       |
| `/explore`       | Flagship GPU map explorer (deck.gl ArcLayer, ScatterplotLayer + MapLibre) |
| `/flows`         | Origin-destination intelligence & directional asymmetry table             |
| `/imbalance`     | Station structural imbalance spectrum (persistent sources vs. sinks)      |
| `/stations`      | Searchable canonical station directory with borough filtering             |
| `/stations/[id]` | Station research profile, 24-hour diurnal profile & top corridors         |
| `/network`       | Network topology, PageRank, and shortest-path centrality                  |
| `/communities`   | Louvain mobility communities & catchment basins                           |
| `/clusters`      | Spatial H3 hexagonal grids & behavioral clusters                          |
| `/temporal`      | Diurnal, weekday vs. weekend, and seasonal transitions                    |
| `/compare`       | Synchronized dual-map workspace (Morning vs. Evening Peak)                |
| `/forecast`      | Multi-horizon prediction with 10th–90th quantile uncertainty intervals    |
| `/availability`  | Observed GBFS station availability & shortage tracking                    |
| `/simulation`    | Interactive rebalancing decision-support simulator                        |
| `/research`      | Reproducible research findings with limitations                           |
| `/data`          | Dataset provenance & data quality explorer                                |
| `/methodology`   | Scientific methodology & formulas                                         |
| `/about`         | Project identity, architecture, and citations                             |

---

## 10. REST API Specification

| Endpoint                    | Method | Description                                                      |
| --------------------------- | ------ | ---------------------------------------------------------------- |
| `/health`                   | GET    | Service health check and DuckDB connectivity                     |
| `/api/v1/overview`          | GET    | High-level system statistics (trips, stations, OD pairs)         |
| `/api/v1/stations`          | GET    | Searchable canonical station list with flow metrics              |
| `/api/v1/stations/{id}`     | GET    | Detailed station profile, 24-hr profile, and top connections     |
| `/api/v1/flows`             | GET    | Directed origin-destination pairs with coordinates and asymmetry |
| `/api/v1/flows/timeseries`  | GET    | Hourly system-wide arrival and departure distributions           |
| `/api/v1/imbalance`         | GET    | Station structural imbalance metrics (sources vs. sinks)         |
| `/api/v1/network/metrics`   | GET    | Global graph topology (density, reciprocity, clustering)         |
| `/api/v1/network/graph`     | GET    | Directed graph payload formatted for deck.gl & Sigma.js          |
| `/api/v1/communities`       | GET    | Louvain mobility communities with station rosters                |
| `/api/v1/spatial/h3`        | GET    | Hexagonal spatial activity aggregation using Uber H3             |
| `/api/v1/compare`           | POST   | Synchronized dual-period comparative analysis                    |
| `/api/v1/forecasts`         | GET    | Station arrival/departure forecasts with prediction intervals    |
| `/api/v1/simulation`        | POST   | Hypothetical rebalancing simulation under conservation           |
| `/api/v1/research/findings` | GET    | Automatically mined research discoveries and empirical findings  |

---

## 11. Deployment via Docker Compose

```bash
docker compose up --build -d
```

- API Health Check: `http://localhost:8000/health`
- Interactive OpenAPI Docs: `http://localhost:8000/docs`
- Web Application: `http://localhost:3000`

---

## 12. License & Custom Work

[![Hire me](https://img.shields.io/badge/Open%20to%20work-work%40withrana.com-brightgreen)](mailto:work@withrana.com) [![LinkedIn](https://img.shields.io/badge/LinkedIn-workwithrana-0A66C2?style=flat&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/workwithrana)
[![Upwork](https://img.shields.io/badge/Upwork-Hire%20Me-14A800?style=flat&logo=upwork&logoColor=white)](https://www.upwork.com/freelancers/~01bbcf6edb91a8df5f)
[![Contra](https://img.shields.io/badge/Contra-Hire%20Me-000000?style=flat)](https://contra.com/ranajahanzaib/)

**License:** MIT, see [LICENSE](LICENSE). Free for personal, academic, and commercial use.

**Data Source**: NYC Citi Bike trip archives and NYC Open Data.

**Author:** Rana Jahanzaib

**Need this built for your stack?** Email me what you're working on: work@withrana.com
