# Changelog

All notable changes to the **Bike Network Atlas** platform will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-05-15

### Added

- **Core Data Pipeline**: S3 download manager, multi-era schema normalization, quarantine handling, and GBFS feed ingestion.
- **Station Entity Resolution**: Deterministic alias mapping and probabilistic Great-Circle proximity scoring with token Jaccard name matching.
- **Analytical Storage**: Embedded DuckDB relational tables and partitioned Parquet data caching.
- **Flow & Imbalance Analytics**: Independent timestamp accounting, Normalized Structural Imbalance index, and pair directional asymmetry.
- **Network Science**: NetworkX directed multigraph engine, shortest-path edge resistance cost inversion, and Louvain modularity community detection.
- **Spatial & Behavioral Clustering**: Uber H3 discrete global grid spatial aggregation (resolution 8) and 24-hour diurnal flow archetype signatures.
- **Forecasting Pipeline**: Non-negative LightGBM Poisson regressors, chronological rolling-origin backtesting, and 10th-90th percentile prediction intervals.
- **Rebalancing Simulator**: Fleet decision-support simulator enforcing strict bicycle inventory conservation and physical dock capacity bounds.
- **REST API**: Comprehensive FastAPI v1 endpoints with typed Pydantic models.
- **Next.js 15 Web Observatory**: GPU-accelerated deck.gl and MapLibre GL mapping layers with all 18 dedicated research views.
- **Documentation**: In-depth scientific methodology, data dictionary, performance benchmarks, and deployment guides.
