# Station-Level Arrival & Departure Forecasting

## Forecasting Objectives

The platform forecasts:

1. **Future Inflows (Arrivals)**: Returns per hour.
2. **Future Outflows (Departures)**: Unlocks per hour.
3. **Derived Net Flow**: $\hat{\text{Net}} = \hat{\text{Arr}} - \hat{\text{Dep}}$.

Predictions are computed across configurable forward horizons ($+1\text{h}$, $+3\text{h}$, $+6\text{h}$, $+24\text{h}$).

## Model Architecture

### 1. Baselines

Every advanced model is benchmarked against rigorous temporal baselines:

- **Historical Average**: Global station mean.
- **Recent Persistence**: Flow at $t-1$.
- **Same-Hour Previous Day**: Flow at $t-24\text{h}$.
- **Hour-of-Week Seasonal Baseline**: Historical mean conditioned on $(D, H)$.

### 2. Machine Learning: LightGBM Poisson Regressor

We employ gradient boosted decision trees with a Poisson loss objective:

$$\mathcal{L}(y, \hat{y}) = \hat{y} - y \log(\hat{y}) + \log(y!)$$

The Poisson link function naturally constrains predictions to non-negative counts ($\hat{y} \ge 0$).

## Backtesting & Evaluation Metrics

We use rolling-origin chronological splits to eliminate future leakage:

- **Weighted Absolute Percentage Error (WAPE)**:
  $$\text{WAPE} = \frac{\sum |y_i - \hat{y}_i|}{\sum y_i}$$
- **Mean Absolute Error (MAE)**
- **Root Mean Squared Error (RMSE)**
- **Quantile Uncertainty Bands**: 10th and 90th percentile dispersion intervals.
