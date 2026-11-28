# Deployment & Operations Guide

## Local Development

```bash
# 1. Setup virtual environment & dependencies
make setup

# 2. Run quickstart pipeline (populates DuckDB with demonstration dataset)
make quickstart

# 3. Start backend API (port 8000)
make dev-api

# 4. Start frontend web application (port 3000)
make dev-web
```

## Production Docker Deployment

Bike Network Atlas includes a containerized Docker Compose stack:

```bash
docker compose up --build -d
```

### Services

- **api** (`FastAPI`, Python 3.12, Uvicorn, port 8000)
- **web** (`Next.js 15`, Node 22, port 3000)
- **Persistent Data Volume**: `./data` mounted into container.

## Environment Configuration

Create a `.env` file based on `.env.example`:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
DUCKDB_PATH=data/processed/bike_network.duckdb
```
