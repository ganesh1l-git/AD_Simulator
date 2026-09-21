'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useUIStore } from '@/stores/uiStore';

// SVG icon components — macOS SF-Symbol inspired clean vector iconography
const icons = {
  dashboard: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
      <rect x="3" y="3" width="7" height="7" rx="2" />
      <rect x="14" y="3" width="7" height="7" rx="2" />
      <rect x="3" y="14" width="7" height="7" rx="2" />
      <rect x="14" y="14" width="7" height="7" rx="2" />
    </svg>
  ),
  encyclopedia: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
      <path d="M4 19.5A2.5 2.5 0 016.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
      <line x1="8" y1="7" x2="16" y2="7" />
      <line x1="8" y1="11" x2="14" y2="11" />
    </svg>
  ),
  structure: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
      <path d="M12 2l8 4.5v7L12 18l-8-4.5v-7L12 2z" />
      <path d="M12 18v4" />
      <path d="M4 6.5L12 11l8-4.5" />
      <path d="M12 11v7" />
    </svg>
  ),
  threats: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
      <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  map: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
      <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
      <line x1="8" y1="2" x2="8" y2="18" />
      <line x1="16" y1="6" x2="16" y2="22" />
    </svg>
  ),
  simulation: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="3" />
      <line x1="12" y1="3" x2="12" y2="6" />
      <line x1="12" y1="18" x2="12" y2="21" />
      <line x1="3" y1="12" x2="6" y2="12" />
      <line x1="18" y1="12" x2="21" y2="12" />
    </svg>
  ),
  campaign: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
      <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
      <line x1="4" y1="22" x2="4" y2="15" />
    </svg>
  ),
  multiplayer: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 00-3-3.87" />
      <path d="M16 3.13a4 4 0 010 7.75" />
    </svg>
  ),
  procurement: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 7V5a4 4 0 00-8 0v2" />
      <line x1="12" y1="11" x2="12" y2="17" />
      <line x1="9" y1="14" x2="15" y2="14" />
    </svg>
  ),
  analytics: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
      <line x1="2" y1="20" x2="22" y2="20" />
    </svg>
  ),
  scenarios: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="8" y1="13" x2="16" y2="13" />
      <line x1="8" y1="17" x2="12" y2="17" />
    </svg>
  ),
  replay: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
      <polyline points="1 4 1 10 7 10" />
      <path d="M3.51 15a9 9 0 102.13-9.36L1 10" />
    </svg>
  ),
};

const navItems = [
  { href: '/', label: 'Command Center', icon: icons.dashboard },
  { href: '/encyclopedia', label: 'Encyclopedia', icon: icons.encyclopedia },
  { href: '/structure', label: 'Force Structure', icon: icons.structure },
  { href: '/threats', label: 'Threat Catalog', icon: icons.threats },
  { href: '/map', label: 'Strategy Map', icon: icons.map },
  { href: '/simulation/new', label: 'Simulation', icon: icons.simulation },
  { href: '/campaign', label: 'Campaign Ops', icon: icons.campaign },
  { href: '/multiplayer', label: 'Multiplayer C2', icon: icons.multiplayer },
  { href: '/procurement', label: 'Procurement', icon: icons.procurement },
  { href: '/analytics', label: 'Analytics', icon: icons.analytics },
  { href: '/scenarios', label: 'Scenarios', icon: icons.scenarios },
  { href: '/replay', label: 'Replay Vault', icon: icons.replay },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { sidebarCollapsed: collapsed, toggleSidebar } = useUIStore();
  const [optimisticHref, setOptimisticHref] = useState<string | null>(null);

  // Proactively warm up and prefetch routes in background so module transitions are instant
  useEffect(() => {
    // Prioritize high-demand modules immediately
    router.prefetch('/simulation/new');
    router.prefetch('/map');
    router.prefetch('/threats');
    router.prefetch('/structure');
    router.prefetch('/encyclopedia');
    router.prefetch('/replay');

    // Warm up the remaining navigation targets
    const timer = setTimeout(() => {
      navItems.forEach((item) => {
        router.prefetch(item.href);
      });
    }, 400);

    return () => clearTimeout(timer);
  }, [router]);

  // Clear optimistic href when pathname catches up
  useEffect(() => {
    setOptimisticHref(null);
  }, [pathname]);

  return (
    <aside
      className={`fixed left-0 top-0 h-full z-40 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]
        ${collapsed ? 'w-[68px]' : 'w-[236px]'}
        bg-[#07090e]/85 backdrop-blur-2xl -webkit-backdrop-blur-2xl
        border-r border-white/[0.07]
        shadow-[4px_0_24px_-4px_rgba(0,0,0,0.5)]`}
    >
      {/* Brand Header - macOS Squircle Badge */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-white/[0.07]">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-500/20 via-sky-400/10 to-indigo-500/20 border border-sky-400/30 flex items-center justify-center text-sky-400 font-bold text-xs flex-shrink-0 tracking-wider shadow-[0_0_16px_rgba(56,189,248,0.2),inset_0_1px_0_0_rgba(255,255,255,0.2)]">
          AD
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <div className="text-xs font-bold text-slate-100 tracking-tight flex items-center gap-1.5">
              IADES
              <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-sky-500/15 text-sky-400 font-semibold border border-sky-500/25">
                v2.0
              </span>
            </div>
            <div className="text-[10px] text-slate-400 truncate tracking-tight">
              Air Defence Simulator
            </div>
          </div>
        )}
      </div>

      {/* Collapse Toggle - Apple Round Floating Pill */}
      <button
        onClick={toggleSidebar}
        className="absolute -right-3 top-[22px] w-6 h-6 rounded-full bg-[#121829] border border-white/20
          flex items-center justify-center text-slate-400 hover:text-white hover:border-sky-400/50
          shadow-md active:scale-90 transition-all duration-150 z-50 cursor-pointer"
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        <svg
          className={`w-3 h-3 transition-transform duration-200 ${collapsed ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      {/* Section Label */}
      {!collapsed && (
        <div className="px-4 pt-4 pb-1">
          <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase">
            Operations
          </span>
        </div>
      )}

      {/* Navigation */}
      <nav className={`${collapsed ? 'mt-4' : 'mt-1'} px-2 space-y-1 overflow-y-auto max-h-[calc(100vh-140px)]`}>
        {navItems.map((item) => {
          const currentTarget = optimisticHref ?? pathname;
          const isActive = currentTarget === item.href || (item.href !== '/' && currentTarget?.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={true}
              onMouseEnter={() => router.prefetch(item.href)}
              onTouchStart={() => router.prefetch(item.href)}
              onClick={() => setOptimisticHref(item.href)}
              className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-200 relative group
                active:scale-[0.98]
                ${isActive
                  ? 'bg-white/[0.09] text-white border border-white/[0.12] font-semibold shadow-[0_2px_12px_rgba(0,0,0,0.3),inset_0_1px_0_0_rgba(255,255,255,0.18)]'
                  : 'text-neutral-400 hover:text-neutral-100 hover:bg-white/[0.05] border border-transparent'
                }`}
              title={collapsed ? item.label : undefined}
            >
              {/* Active Indicator - Glowing Apple Blue Capsule */}
              {isActive && (
                <div className="absolute left-1 top-2 bottom-2 w-1 rounded-full bg-[#0a84ff] shadow-[0_0_8px_rgba(10,132,255,0.8)]" />
              )}

              <span className={`flex-shrink-0 transition-transform duration-150 ${isActive ? 'text-[#0a84ff] scale-105' : 'text-neutral-400 group-hover:text-neutral-200'}`}>
                {item.icon}
              </span>

              {!collapsed && (
                <span className="text-xs tracking-tight truncate">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer System Indicator - Elevated Floating Capsule above dev badge */}
      <div className={`absolute bottom-16 left-0 right-0 px-3.5 py-2.5 mx-2.5 rounded-2xl border border-white/[0.08] bg-white/[0.04] backdrop-blur-2xl shadow-sm ${collapsed ? 'text-center' : ''}`}>
        {!collapsed && (
          <div className="text-[10px] text-neutral-400 leading-tight">
            <div className="text-neutral-200 font-medium flex items-center gap-1.5 mb-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
              IADES Engine Ready
            </div>
            <span className="text-neutral-500 font-mono text-[9px]">Simulation v2.4 • Nominal</span>
          </div>
        )}
        {collapsed && (
          <div className="inline-block w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]" title="System Operational" />
        )}
      </div>
    </aside>
  );
}
