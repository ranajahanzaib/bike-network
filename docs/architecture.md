# Bike Network Atlas — Architecture & Data Pipeline

## Overview

Bike Network Atlas is an end-to-end spatiotemporal transportation network research platform designed to model, analyze, and predict bicycle flows in urban bike-sharing systems.

```
                      Official Data Sources
                    (Citi Bike S3 / GBFS)
                              ↓
                  Download & Integrity Manager
                    (SHA-256 / Auto-Retry)
                              ↓
                 Immutable Staging & Quarantine
                              ↓
                   Schema Generation Adapters
                   (Legacy 2013-2020 vs 2021+)
                              ↓
                   Station Entity Resolution
                (Deterministic & Proximity Jaccard)
                              ↓
                   Canonical Trip Records
                              ↓
                Partitioned Parquet & DuckDB OLAP
                              ↓
      ┌───────────────────────┼───────────────────────┐
      ↓                       ↓                       ↓
Flow Analytics         Network Science         Forecasting & ML
(Arrivals/Departures) (PageRank/Louvain)     (LightGBM Poisson)
      └───────────────────────┬───────────────────────┘
                              ↓
                     FastAPI REST Engine
                           (/api/v1)
                              ↓
            Next.js App Router & deck.gl GPU Layers
```

## Key Architectural Decisions

1. **OLAP Storage Engine**: DuckDB with partitioned Parquet storage provides analytical sub-second query performance over millions of trip records without requiring heavy distributed infrastructure.
2. **Independent Flow Conservation**: Arrivals are strictly aggregated by `ended_at` timestamp; departures are strictly aggregated by `started_at` timestamp.
3. **Graph Resistance Inversion**: Shortest-path routing in transportation network graphs transforms trip volume into cost using `Cost(u,v) = 1 / (Weight(u,v) + ε)`.
4. **Non-Negative Count Forecasting**: Predictions use Poisson regression to preserve mathematical non-negativity without arbitrary post-hoc clipping.
