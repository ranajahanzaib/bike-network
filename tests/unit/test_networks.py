"""Unit tests for NetworkX graph construction, centrality metrics, and Louvain communities."""

import polars as pl
from bike_network.networks.graph import BikeNetworkGraph


def test_network_graph_centrality_and_louvain():
    od_df = pl.DataFrame({
        "origin_id": ["A", "A", "B", "C", "D"],
        "destination_id": ["B", "C", "C", "D", "A"],
        "trip_count": [10, 5, 8, 12, 6],
    })

    net = BikeNetworkGraph()
    net.build_from_od_dataframe(od_df)

    metrics = net.calculate_global_metrics()
    assert metrics.num_nodes == 4
    assert metrics.num_edges == 5
    assert metrics.density > 0

    centralities = net.calculate_centralities()
    assert len(centralities) == 4
    assert "pagerank" in centralities["C"]
    assert "betweenness" in centralities["C"]

    communities = net.detect_communities()
    assert len(communities) == 4
