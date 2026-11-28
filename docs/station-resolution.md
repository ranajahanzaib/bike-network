# Station Entity Resolution Methodology

## The Identity Challenge

Urban bike-share stations frequently undergo:

1. Re-identification across dataset eras (numeric ID vs alphanumeric).
2. Street name standardization changes (e.g. `E 42 St` vs `East 42nd Street`).
3. Minor physical dock shifts during street redesigns.

## Multi-Candidate Scoring Algorithm

1. **Deterministic Exact Match**: Checked first against known canonical IDs and verified alias lookup tables.
2. **Geographic Proximity Window**: Stations within maximum radius $R = 120\text{m}$.
3. **Token Jaccard Name Similarity**:
   $$J(S_1, S_2) = \frac{|S_1 \cap S_2|}{|S_1 \cup S_2|}$$
   After removing punctuation, expanding standard road abbreviations (`St` $\to$ `street`, `Ave` $\to$ `avenue`), and stripping numeric ordinals (`42nd` $\to$ `42`).
4. **Composite Confidence**:
   $$\text{Score} = 0.6 \cdot J(S_1, S_2) + 0.4 \cdot \left(1 - \frac{\text{Distance}}{R}\right)$$
   Matches require $\text{Score} \ge 0.70$.
