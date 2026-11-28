"""Rebalancing scenario simulator with inventory conservation & dock capacity constraints."""

from __future__ import annotations

from dataclasses import dataclass, field


@dataclass
class StationState:
    station_id: str
    capacity: int
    initial_inventory: int
    current_inventory: int
    unfulfilled_departures: int = 0
    unfulfilled_arrivals: int = 0
    total_arrivals: int = 0
    total_departures: int = 0
    inventory_trajectory: list[int] = field(default_factory=list)


@dataclass
class SimulationTransfer:
    hour: int
    source_station_id: str
    target_station_id: str
    bikes_moved: int


@dataclass
class SimulationResult:
    scenario_name: str
    total_arrivals_served: int
    total_departures_served: int
    unfulfilled_departures: int
    unfulfilled_arrivals: int
    total_bikes_relocated: int
    service_rate: float
    station_trajectories: dict[str, list[int]]
    transfers: list[SimulationTransfer]


class RebalancingSimulator:
    """Hypothetical decision-support simulator for evaluating bike redistribution policies.

    Conserves inventory strictly: no bikes created or destroyed without documented operator injection.
    """

    def __init__(self, station_capacities: dict[str, int], initial_inventories: dict[str, int]):
        self.capacities = station_capacities
        self.initial_inventories = {
            st: min(self.capacities.get(st, 30), max(0, initial_inventories.get(st, 15)))
            for st in station_capacities
        }

    def run_simulation(
        self,
        hourly_demands: list[dict[str, tuple[int, int]]],  # hour -> {st_id: (arrivals, departures)}
        transfer_budget_per_hour: int = 0,
        enable_greedy_rebalancing: bool = False,
    ) -> SimulationResult:
        """Run step-by-step simulation over time horizon."""
        states = {
            st: StationState(
                station_id=st,
                capacity=self.capacities[st],
                initial_inventory=self.initial_inventories[st],
                current_inventory=self.initial_inventories[st],
                inventory_trajectory=[self.initial_inventories[st]],
            )
            for st in self.capacities
        }

        all_transfers: list[SimulationTransfer] = []

        for h, demand_step in enumerate(hourly_demands):
            # 1. First process departures (rider unlocks)
            for st_id, state in states.items():
                _, dep_demand = demand_step.get(st_id, (0, 0))
                # Number of departures that can be fulfilled
                possible_dep = min(dep_demand, state.current_inventory)
                unfulfilled_dep = dep_demand - possible_dep

                state.current_inventory -= possible_dep
                state.total_departures += possible_dep
                state.unfulfilled_departures += unfulfilled_dep

            # 2. Process arrivals (rider returns)
            for st_id, state in states.items():
                arr_demand, _ = demand_step.get(st_id, (0, 0))
                available_docks = state.capacity - state.current_inventory
                # Number of arrivals that can find an empty dock
                possible_arr = min(arr_demand, available_docks)
                unfulfilled_arr = arr_demand - possible_arr

                state.current_inventory += possible_arr
                state.total_arrivals += possible_arr
                state.unfulfilled_arrivals += unfulfilled_arr

            # 3. Optional greedy rebalancing: move bikes from near-full stations to near-empty stations
            if enable_greedy_rebalancing and transfer_budget_per_hour > 0:
                budget_left = transfer_budget_per_hour
                # Find donors (stations > 75% full) and receivers (stations < 25% full)
                donors = sorted(
                    [s for s in states.values() if s.current_inventory > 0.75 * s.capacity],
                    key=lambda s: s.current_inventory / s.capacity,
                    reverse=True,
                )
                receivers = sorted(
                    [s for s in states.values() if s.current_inventory < 0.25 * s.capacity],
                    key=lambda s: s.current_inventory / s.capacity,
                )

                for donor in donors:
                    for recv in receivers:
                        if budget_left <= 0:
                            break
                        surplus = max(0, donor.current_inventory - int(0.5 * donor.capacity))
                        deficit = max(0, int(0.5 * recv.capacity) - recv.current_inventory)
                        qty = min(surplus, deficit, budget_left)
                        if qty > 0:
                            donor.current_inventory -= qty
                            recv.current_inventory += qty
                            budget_left -= qty
                            all_transfers.append(
                                SimulationTransfer(
                                    hour=h,
                                    source_station_id=donor.station_id,
                                    target_station_id=recv.station_id,
                                    bikes_moved=qty,
                                )
                            )

            # Record trajectory
            for st_id, state in states.items():
                state.inventory_trajectory.append(state.current_inventory)

        # Aggregate summary metrics
        total_arr = sum(s.total_arrivals for s in states.values())
        total_dep = sum(s.total_departures for s in states.values())
        unfulfilled_arr = sum(s.unfulfilled_arrivals for s in states.values())
        unfulfilled_dep = sum(s.unfulfilled_departures for s in states.values())
        total_demand = total_arr + total_dep + unfulfilled_arr + unfulfilled_dep
        served = total_arr + total_dep
        service_rate = round((served / max(1, total_demand)) * 100, 2)

        return SimulationResult(
            scenario_name="greedy_rebalanced" if enable_greedy_rebalancing else "no_intervention",
            total_arrivals_served=total_arr,
            total_departures_served=total_dep,
            unfulfilled_departures=unfulfilled_dep,
            unfulfilled_arrivals=unfulfilled_arr,
            total_bikes_relocated=sum(t.bikes_moved for t in all_transfers),
            service_rate=service_rate,
            station_trajectories={s.station_id: s.inventory_trajectory for s in states.values()},
            transfers=all_transfers,
        )
