# Performance Engineering & Benchmarks

## Backend Architecture

- **In-Process Analytical Engine**: DuckDB executes multi-million record aggregations in sub-second time without IPC overhead.
- **Column Pruning & Pushdown**: DuckDB Parquet reader scans only queried columns (`start_station_id`, `end_station_id`, `started_at`, `ended_at`).
- **Concurrent Read Scaling**: Read-only connection mode enables frictionless concurrency for FastAPI request workers.

## Frontend Optimization

- **GPU Shader Layers**: deck.gl delegates point rendering (`ScatterplotLayer`) and directional lines (`ArcLayer`) to WebGL / WebGPU buffers.
- **Level of Detail (LOD)**: Viewport-aware rendering and top-$K$ corridor filtering prevent DOM overload.
