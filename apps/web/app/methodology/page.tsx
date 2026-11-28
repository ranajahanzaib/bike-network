import { BookOpen } from "lucide-react";

export default function MethodologyPage() {
  return (
    <div className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-8 space-y-8 text-[#EDF3F8]">
      {/* Header */}
      <div className="border-b border-[#25313E] pb-6">
        <div className="flex items-center gap-2 text-sky-400 font-mono text-xs uppercase tracking-wider mb-1">
          <BookOpen className="h-4 w-4" />
          <span>Scientific Methodology & Formulation</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#EDF3F8]">
          Analytical Foundations & Data Science Standards
        </h1>
        <p className="text-sm text-[#94A3B8] mt-2 leading-relaxed">
          Comprehensive documentation of mathematical formulas, edge cases,
          assumptions, and scientific distinctions used across the Bike Network
          Atlas platform.
        </p>
      </div>

      {/* Principle 1: Independent Arrivals & Departures */}
      <section className="p-6 rounded-2xl bg-[#101720] border border-[#25313E] space-y-4">
        <h2 className="text-lg font-bold text-sky-400 flex items-center gap-2">
          <span>1. Independent Arrival & Departure Accounting</span>
        </h2>
        <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
          In typical rental dashboards, trips are aggregated solely by start
          timestamp. In Bike Network Atlas, arrivals are counted strictly by
          arrival timestamp (
          <code className="text-sky-400 font-mono">ended_at</code>) and
          departures are counted strictly by departure timestamp (
          <code className="text-rose-400 font-mono">started_at</code>).
        </p>
        <div className="p-4 rounded-xl bg-[#080C12] border border-[#25313E] font-mono text-xs space-y-2">
          <div className="text-sky-400">
            Arrivals = Count of trips ending at station during interval Δt
          </div>
          <div className="text-rose-400">
            Departures = Count of trips starting at station during interval Δt
          </div>
          <div className="text-[#EDF3F8]">Activity = Arrivals + Departures</div>
          <div className="text-emerald-400">
            Net Flow = Arrivals - Departures
          </div>
        </div>
      </section>

      {/* Principle 2: Normalized Imbalance */}
      <section className="p-6 rounded-2xl bg-[#101720] border border-[#25313E] space-y-4">
        <h2 className="text-lg font-bold text-sky-400 flex items-center gap-2">
          <span>2. Normalized Structural Imbalance Index</span>
        </h2>
        <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
          To compare flow pressure across stations of vastly differing activity
          scales, we compute the Normalized Imbalance ratio:
        </p>
        <div className="p-4 rounded-xl bg-[#080C12] border border-[#25313E] font-mono text-xs text-sky-400 text-center">
          Normalized Imbalance = (Arrivals - Departures) / (Arrivals +
          Departures)
        </div>
        <p className="text-xs text-[#94A3B8] leading-relaxed">
          This metric strictly ranges from{" "}
          <span className="font-mono text-[#EDF3F8]">-1.0</span> (pure depletion
          source) to <span className="font-mono text-[#EDF3F8]">+1.0</span>{" "}
          (pure accumulation sink), with{" "}
          <span className="font-mono text-[#EDF3F8]">0.0</span> indicating
          perfect equilibrium. When total activity is zero, the value is null.
        </p>
      </section>

      {/* Principle 3: Directional Asymmetry */}
      <section className="p-6 rounded-2xl bg-[#101720] border border-[#25313E] space-y-4">
        <h2 className="text-lg font-bold text-sky-400 flex items-center gap-2">
          <span>3. Directional Flow Asymmetry Between Station Pairs</span>
        </h2>
        <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
          For any directed station pair A → B, directional asymmetry measures
          the degree of one-way tidal movement relative to reverse flow B → A:
        </p>
        <div className="p-4 rounded-xl bg-[#080C12] border border-[#25313E] font-mono text-xs text-indigo-400 text-center">
          Asymmetry(A, B) = (Trips(A→B) - Trips(B→A)) / (Trips(A→B) +
          Trips(B→A))
        </div>
      </section>

      {/* Principle 4: Network Science & Edge Inversion */}
      <section className="p-6 rounded-2xl bg-[#101720] border border-[#25313E] space-y-4">
        <h2 className="text-lg font-bold text-sky-400 flex items-center gap-2">
          <span>4. Graph Routing & Edge Cost Inversion</span>
        </h2>
        <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
          When computing betweenness centrality or shortest-path metrics, raw
          trip counts represent flow volume, not geographical impedance. We
          transform edge volume{" "}
          <code className="text-sky-400 font-mono">W</code> into an edge routing
          resistance cost:
        </p>
        <div className="p-4 rounded-xl bg-[#080C12] border border-[#25313E] font-mono text-xs text-purple-400 text-center">
          Cost(u, v) = 1.0 / (Volume(u, v) + ε)
        </div>
      </section>
    </div>
  );
}
