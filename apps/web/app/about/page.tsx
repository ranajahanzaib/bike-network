import { Compass } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-8 space-y-8 text-[#EDF3F8]">
      {/* Header */}
      <div className="border-b border-[#25313E] pb-6">
        <div className="flex items-center gap-2 text-sky-400 font-mono text-xs uppercase tracking-wider mb-1">
          <Compass className="h-4 w-4" />
          <span>Product Identity & Mission</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#EDF3F8]">
          About Bike Network Atlas
        </h1>
        <p className="text-sm text-[#94A3B8] mt-2 leading-relaxed">
          A spatiotemporal observatory of urban bicycle-sharing networks for
          transportation researchers, urban planners, network scientists, and
          curious citizens.
        </p>
      </div>

      {/* Mission & Positioning */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-[#101720] border border-[#25313E] space-y-3">
          <h3 className="text-base font-semibold text-sky-400">
            Scientific Research Mission
          </h3>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            Bike Network Atlas models how bicycles move through dense urban
            environments, examines structural topological properties of
            bicycle-sharing networks, uncovers persistent flow imbalances, and
            predicts station-level demand.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-[#101720] border border-[#25313E] space-y-3">
          <h3 className="text-base font-semibold text-indigo-400">
            Design Philosophy
          </h3>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            Combining the interactive exploration of Kepler.gl and Uber Movement
            with the rigor of academic network science. The map is the principal
            research interface, rendered via high-performance GPU shaders.
          </p>
        </div>
      </div>

      {/* Architecture & Tech Stack */}
      <div className="p-6 rounded-2xl bg-[#101720] border border-[#25313E] space-y-4">
        <h3 className="text-base font-semibold text-[#EDF3F8]">
          Technology Architecture
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs font-mono">
          <div className="p-3 rounded-lg bg-[#151E29] border border-[#25313E]">
            <span className="text-[#94A3B8] block text-[10px]">
              Data Engineering
            </span>
            <span className="text-[#EDF3F8] font-bold mt-1 block">
              DuckDB + Polars
            </span>
          </div>
          <div className="p-3 rounded-lg bg-[#151E29] border border-[#25313E]">
            <span className="text-[#94A3B8] block text-[10px]">
              Network Science
            </span>
            <span className="text-sky-400 font-bold mt-1 block">
              NetworkX + SciPy
            </span>
          </div>
          <div className="p-3 rounded-lg bg-[#151E29] border border-[#25313E]">
            <span className="text-[#94A3B8] block text-[10px]">
              Spatial Indexing
            </span>
            <span className="text-emerald-400 font-bold mt-1 block">
              Uber H3 + Shapely
            </span>
          </div>
          <div className="p-3 rounded-lg bg-[#151E29] border border-[#25313E]">
            <span className="text-[#94A3B8] block text-[10px]">
              Machine Learning
            </span>
            <span className="text-purple-400 font-bold mt-1 block">
              LightGBM Poisson
            </span>
          </div>
          <div className="p-3 rounded-lg bg-[#151E29] border border-[#25313E]">
            <span className="text-[#94A3B8] block text-[10px]">
              API Framework
            </span>
            <span className="text-amber-400 font-bold mt-1 block">
              FastAPI + Pydantic
            </span>
          </div>
          <div className="p-3 rounded-lg bg-[#151E29] border border-[#25313E]">
            <span className="text-[#94A3B8] block text-[10px]">
              GPU Visualization
            </span>
            <span className="text-rose-400 font-bold mt-1 block">
              deck.gl + MapLibre
            </span>
          </div>
        </div>
      </div>

      {/* Attribution & Data Sharing */}
      <div className="p-6 rounded-2xl bg-[#101720] border border-[#25313E] space-y-2 text-xs text-[#94A3B8] leading-relaxed">
        <h4 className="font-semibold text-[#EDF3F8]">
          Data Attribution & Licensing
        </h4>
        <p>
          Bicycle trip data provided by NYC Citi Bike and NYC Open Data under
          the official Citi Bike Data Sharing Policy. This platform is
          open-source under the MIT License for research, academic, and
          municipal transportation analysis.
        </p>
      </div>
    </div>
  );
}
