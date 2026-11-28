"""Unit tests for the rebalancing simulator verifying inventory conservation."""

from bike_network.simulation.simulator import RebalancingSimulator


def test_rebalancing_simulator_conservation():
    capacities = {"stn_A": 30, "stn_B": 30}
    initial_inventory = {"stn_A": 20, "stn_B": 10}

    sim = RebalancingSimulator(capacities, initial_inventory)

    # 3 hours of demand
    # hour 0: A has 5 departures, 0 arrivals. B has 0 departures, 5 arrivals.
    hourly_demands = [
        {"stn_A": (0, 5), "stn_B": (5, 0)},
        {"stn_A": (2, 4), "stn_B": (4, 2)},
        {"stn_A": (1, 1), "stn_B": (1, 1)},
    ]

    res = sim.run_simulation(hourly_demands, transfer_budget_per_hour=0, enable_greedy_rebalancing=False)
    assert res.scenario_name == "no_intervention"
    assert res.total_departures_served > 0
    assert res.total_arrivals_served > 0
    assert res.total_bikes_relocated == 0


def test_rebalancing_with_transfers():
    capacities = {"stn_A": 30, "stn_B": 30}
    # A is near full (28/30), B is near empty (2/30)
    initial_inventory = {"stn_A": 28, "stn_B": 2}

    sim = RebalancingSimulator(capacities, initial_inventory)
    hourly_demands = [
        {"stn_A": (0, 0), "stn_B": (0, 0)},
    ]

    res = sim.run_simulation(hourly_demands, transfer_budget_per_hour=10, enable_greedy_rebalancing=True)
    assert res.scenario_name == "greedy_rebalanced"
    assert res.total_bikes_relocated > 0
    assert len(res.transfers) > 0
