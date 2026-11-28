# Network Science & Graph Topology in Bike Network Atlas

## Graph Formulation

The bicycle-sharing system is modeled as a directed, weighted multigraph:

$$G = (V, E, W)$$

Where:

- $V$: The set of canonical stations.
- $E$: Directed edges $(u, v)$ where trips originated at station $u$ and terminated at station $v$.
- $W(u, v)$: Total observed trips along directed pair $(u, v)$ over the filtered time period.

## Shortest Path & Routing Resistance

A crucial network science pitfall is interpreting trip volume as geographical distance. In mobility networks:

- **High volume** indicates high flow affinity, ease of connection, or high demand.
- **Low volume** indicates high impedance, elevation change, or low connectivity.

To compute betweenness and harmonic centrality, we define edge resistance cost:

$$d(u, v) = \frac{1}{W(u, v) + \varepsilon}$$

## Centrality Measurements

1. **In-Degree & Out-Degree**: Counts of distinct origin and destination connections.
2. **Weighted Degree**: Total volume passing through station nodes.
3. **PageRank ($\alpha = 0.85$)**: Identifies structural hubs that receive trips from other structurally prominent hubs.
4. **Betweenness Centrality**: Quantifies the fraction of shortest flow-weighted paths passing through a station, revealing critical transit bridging bottlenecks.

## Mobility Community Detection

Communities are identified via Louvain modularity optimization on the weighted graph:

$$Q = \frac{1}{2m} \sum_{i,j} \left[ A_{ij} - \frac{k_i k_j}{2m} \right] \delta(c_i, c_j)$$

This partitions the city into natural mobility catchment basins (e.g., Lower Manhattan core, Brooklyn waterfront, Midtown East rail corridor) that frequently cross administrative district boundaries.
