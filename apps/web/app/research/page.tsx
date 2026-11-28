import { fetchResearchFindings, ResearchFinding } from "@/lib/api";
import { BookOpen } from "lucide-react";

export const revalidate = 60;

export default async function ResearchPage() {
  let findings: ResearchFinding[] = [];
  try {
    findings = await fetchResearchFindings();
  } catch (e) {
    // Fallback if needed
  }

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6 text-[#EDF3F8]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#25313E]">
        <div>
          <div className="flex items-center gap-2 text-sky-400 font-mono text-xs uppercase tracking-wider">
            <BookOpen className="h-4 w-4" />
            <span>Research Discovery Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1">
            Reproducible Empirical Discoveries
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
            Statistically grounded observations computed directly from validated
            spatiotemporal flows.
          </p>
        </div>
      </div>

      {/* Findings Cards */}
      <div className="space-y-6">
        {findings.map((f) => (
          <div
            key={f.id}
            className="p-6 rounded-2xl bg-[#101720] border border-[#25313E] space-y-4 hover:border-sky-500/40 transition-all"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-mono">
                <span className="px-2.5 py-0.5 rounded bg-sky-500/10 border border-sky-500/30 text-sky-400 font-semibold">
                  {f.category}
                </span>
                <span className="text-[#94A3B8]">{f.geographic_context}</span>
              </div>
              <span className="text-xs font-mono text-emerald-400 font-semibold">
                {f.quantitative_metric}
              </span>
            </div>

            <h3 className="text-base sm:text-lg font-bold text-[#EDF3F8]">
              {f.title}
            </h3>
            <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
              {f.observation}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[#25313E] text-xs">
              <div className="space-y-1">
                <span className="font-semibold text-[#EDF3F8] block">
                  Methodology & Formula:
                </span>
                <p className="text-[#94A3B8] text-[11px] leading-relaxed">
                  {f.methodology}
                </p>
              </div>
              <div className="space-y-1">
                <span className="font-semibold text-amber-400 block">
                  Scientific Limitations:
                </span>
                <p className="text-[#94A3B8] text-[11px] leading-relaxed">
                  {f.limitations}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-[#64748B] pt-2">
              <span>Baseline: {f.comparison_baseline}</span>
              <span>
                Sample Size: {f.sample_size.toLocaleString()} observations
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
