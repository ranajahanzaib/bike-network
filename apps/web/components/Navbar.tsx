"use client";

import {
  Activity,
  BarChart3,
  BookOpen,
  Compass,
  FileText,
  GitBranch,
  Layers,
  Menu,
  Radio,
  Search,
  Sliders,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: "Explorer", href: "/explore", icon: Compass },
    { label: "Flows", href: "/flows", icon: GitBranch },
    { label: "Imbalance", href: "/imbalance", icon: Activity },
    { label: "Stations", href: "/stations", icon: Search },
    { label: "Network", href: "/network", icon: Layers },
    { label: "Communities", href: "/communities", icon: Radio },
    { label: "Compare", href: "/compare", icon: BarChart3 },
    { label: "Forecast", href: "/forecast", icon: BarChart3 },
    { label: "Simulation", href: "/simulation", icon: Sliders },
    { label: "Research", href: "/research", icon: BookOpen },
    { label: "Data", href: "/data", icon: FileText },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#25313E] bg-[#080C12]/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Brand identity */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600/20 border border-blue-500/40 text-blue-400 group-hover:border-blue-400 transition-colors">
            <Compass className="h-5 w-5 text-sky-400" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold tracking-wide text-[#EDF3F8]">
              Bike Network Atlas
            </span>
            <span className="text-[10px] tracking-wider uppercase text-[#94A3B8] font-mono">
              NYC Observatory
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  isActive
                    ? "bg-[#151E29] text-sky-400 border border-[#25313E] shadow-sm"
                    : "text-[#94A3B8] hover:text-[#EDF3F8] hover:bg-[#101720]"
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 ${isActive ? "text-sky-400" : "text-[#64748B]"}`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right action / Status */}
        <div className="hidden sm:flex items-center gap-3">
          <Link
            href="/methodology"
            className="text-xs text-[#94A3B8] hover:text-[#EDF3F8] transition-colors"
          >
            Methodology
          </Link>
          <div className="flex items-center gap-1.5 rounded-full bg-[#101720] border border-[#25313E] px-2.5 py-1 text-[11px] text-[#94A3B8]">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-mono text-[10px]">DuckDB Connected</span>
          </div>
        </div>

        {/* Mobile menu trigger */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden p-2 text-[#94A3B8] hover:text-[#EDF3F8]"
          aria-label="Toggle Navigation"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Mobile nav drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-b border-[#25313E] bg-[#101720] px-4 py-3 space-y-1">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-sm ${
                  isActive
                    ? "bg-[#151E29] text-sky-400 font-medium"
                    : "text-[#94A3B8] hover:bg-[#151E29] hover:text-[#EDF3F8]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
