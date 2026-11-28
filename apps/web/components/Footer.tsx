import Link from "next/link";

export default function Footer() {
  return (
    <footer className="w-full border-t border-[#25313E] bg-[#080C12] py-8 text-xs text-[#94A3B8]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-col items-center md:items-start gap-1">
          <div className="flex items-center gap-2">
            <span className="font-medium text-[#EDF3F8]">
              Bike Network Atlas
            </span>
            <span className="text-[#64748B]">|</span>
            <span className="font-mono text-[11px]">v1.0.0-research</span>
          </div>
          <p className="text-[11px] text-[#64748B]">
            A spatiotemporal observatory of urban bicycle-sharing networks.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 text-[11px]">
          <Link
            href="/methodology"
            className="hover:text-[#EDF3F8] transition-colors"
          >
            Methodology & Formulas
          </Link>
          <Link href="/data" className="hover:text-[#EDF3F8] transition-colors">
            Data Quality & Provenance
          </Link>
          <Link
            href="/research"
            className="hover:text-[#EDF3F8] transition-colors"
          >
            Reproducible Findings
          </Link>
          <Link
            href="/about"
            className="hover:text-[#EDF3F8] transition-colors"
          >
            About Project
          </Link>
          <a
            href="https://citibikenyc.com/data-sharing-policy"
            target="_blank"
            rel="noreferrer"
            className="hover:text-[#EDF3F8] transition-colors underline decoration-[#25313E]"
          >
            Citi Bike Data Policy
          </a>
        </div>
      </div>
    </footer>
  );
}
