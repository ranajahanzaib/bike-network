import { Database } from "lucide-react";

export default function DataPage() {
  return (
    <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6 text-[#EDF3F8]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#25313E]">
        <div>
          <div className="flex items-center gap-2 text-sky-400 font-mono text-xs uppercase tracking-wider">
            <Database className="h-4 w-4" />
            <span>Data Ingestion & Quality Explorer</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1">
            Dataset Provenance & Quality Assurance
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
            Tracking immutable source archives, schema generation adapters,
            exclusion quarantine, and DuckDB storage.
          </p>
        </div>
      </div>

      {/* Quality Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-[#101720] border border-[#25313E]">
          <span className="text-xs text-[#94A3B8]">Data Acceptance Rate</span>
          <span className="text-2xl font-bold font-mono text-emerald-400 block mt-1">
            100.0%
          </span>
          <span className="text-[10px] text-[#64748B] block mt-0.5">
            Validated against NYC bounding box
          </span>
        </div>

        <div className="p-4 rounded-xl bg-[#101720] border border-[#25313E]">
          <span className="text-xs text-[#94A3B8]">Valid Round Trips</span>
          <span className="text-2xl font-bold font-mono text-sky-400 block mt-1">
            4.2%
          </span>
          <span className="text-[10px] text-[#64748B] block mt-0.5">
            Preserved same-station circular trips
          </span>
        </div>

        <div className="p-4 rounded-xl bg-[#101720] border border-[#25313E]">
          <span className="text-xs text-[#94A3B8]">
            Station Resolution Confidence
          </span>
          <span className="text-2xl font-bold font-mono text-indigo-400 block mt-1">
            98.5%
          </span>
          <span className="text-[10px] text-[#64748B] block mt-0.5">
            Deterministic & Proximity match score
          </span>
        </div>
      </div>

      {/* Ingestion Pipeline Manifest */}
      <div className="rounded-xl border border-[#25313E] bg-[#101720] p-6 space-y-4">
        <h3 className="text-sm font-semibold text-[#EDF3F8]">
          Dataset Ingestion Manifest
        </h3>
        <div className="p-4 rounded-lg bg-[#151E29] border border-[#25313E] space-y-2 text-xs font-mono">
          <div className="flex justify-between">
            <span className="text-[#94A3B8]">Source Bucket:</span>
            <span className="text-[#EDF3F8]">
              https://s3.amazonaws.com/tripdata/
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#94A3B8]">Storage Format:</span>
            <span className="text-[#EDF3F8]">
              DuckDB Relational Tables & Partitioned Parquet
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#94A3B8]">Coordinate Reference System:</span>
            <span className="text-[#EDF3F8]">WGS 84 (EPSG:4326)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
