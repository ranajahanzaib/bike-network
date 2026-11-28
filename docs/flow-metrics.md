# Core Flow Metrics & Mathematical Formulation

## Critical Scientific Distinction

**Flow is not Inventory.**

- Historical trip data measures completed rider movements.
- Negative net flow represents rider depletion pressure, not proof that a station became empty.
- Positive net flow represents rider accumulation pressure, not proof that a station became full.
- Only GBFS station-status observations establish actual shortages or saturation.

## Mathematical Definitions

### 1. Arrivals & Departures

For a station $s$ over a time interval $\Delta t = [t_0, t_1)$:

$$\text{Departures}(s, \Delta t) = |\{ \text{trip } i : \text{start\_station}(i) = s \land \text{started\_at}(i) \in \Delta t \}|$$

$$\text{Arrivals}(s, \Delta t) = |\{ \text{trip } i : \text{end\_station}(i) = s \land \text{ended\_at}(i) \in \Delta t \}|$$

### 2. Activity & Net Flow

$$\text{Activity}(s, \Delta t) = \text{Arrivals}(s, \Delta t) + \text{Departures}(s, \Delta t)$$

$$\text{Net Flow}(s, \Delta t) = \text{Arrivals}(s, \Delta t) - \text{Departures}(s, \Delta t)$$

### 3. Normalized Imbalance Ratio

$$\text{Normalized Imbalance}(s, \Delta t) = \frac{\text{Arrivals}(s, \Delta t) - \text{Departures}(s, \Delta t)}{\text{Arrivals}(s, \Delta t) + \text{Departures}(s, \Delta t)}$$

Where:

- Ratio ranges in $[-1.0, +1.0]$.
- Negative values denote net depletion sources.
- Positive values denote net accumulation sinks.
- Null when $\text{Activity} = 0$.

### 4. Directional Pair Asymmetry

For an origin-destination pair $A \to B$:

$$\text{Asymmetry}(A, B) = \frac{\text{Trips}(A \to B) - \text{Trips}(B \to A)}{\text{Trips}(A \to B) + \text{Trips}(B \to A)}$$
