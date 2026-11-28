# Rebalancing Scenario Simulator

## Purpose

The simulator provides decision support for urban planners and fleet operators to test hypothetical bicycle relocation policies.

## Inventory Conservation & Physics

The simulator strictly enforces bicycle conservation:

1. **No Magic Inventories**: Bikes cannot be created or destroyed unless explicitly introduced by a fleet operator transfer budget.
2. **Dock Capacity Bounds**: At any station $s$ at time $t$:
   $$0 \le I(s, t) \le C(s)$$
3. **Unfulfilled Departures (Stockout)**: Occurs when rider demand $D(s, t) > I(s, t)$.
4. **Unfulfilled Arrivals (Saturation)**: Occurs when returning riders find no empty docks:
   $$A(s, t) > C(s) - I(s, t)$$

## Rebalancing Heuristic

When greedy rebalancing is enabled:

- **Donors**: Stations with inventory $> 75\%$ capacity.
- **Receivers**: Stations with inventory $< 25\%$ capacity.
- Rebalancing vans relocate surplus bicycles up to the hourly vehicle transfer budget.
