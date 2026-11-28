"""Research script for running ad-hoc network flow and imbalance analysis."""

from bike_network.storage.database import DatabaseManager
from bike_network.networks.graph import BikeNetworkGraph
from bike_network.flows.calculator import FlowCalculator
import polars as pl

def main():
    db = DatabaseManager()
    print("Executing ad-hoc research flow analysis...")
    with db.session() as conn:
        trips_arrow = conn.execute("SELECT * FROM trips LIMIT 5000").arrow()
        trips_df = pl.from_arrow(trips_arrow)

    flows = FlowCalculator.calculate_station_flows(trips_df)
    print("\nTop 5 Stations by Imbalance Ratio:")
    top_sources = flows.sort("normalized_imbalance").head(5)
    print(top_sources.select(["station_id", "arrivals", "departures", "net_flow", "normalized_imbalance"]))

if __name__ == "__main__":
    main()
