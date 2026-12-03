'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { STRATEGIC_AIRBASES } from '@/components/map/IndiaGeoData';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Combat Lobby',
  '/encyclopedia': 'Weapon & Force Encyclopedia',
  '/map': 'Strategic Airbases Map',
  '/simulation/new': 'Tactical Wargame',
  '/campaign': 'Campaign Ops',
  '/multiplayer': 'Multiplayer C2',
  '/procurement': 'Procurement',
  '/analytics': 'Analytics',
  '/scenarios': 'Scenarios',
  '/replay': 'Replay Vault',
  '/admin': 'Command Admin',
};

const QUICK_ROUTES = [
  { title: 'Combat Lobby (3D Hangar)', subtitle: 'Main Game Lobby & Launch Console', href: '/', tag: 'LOBBY' },
  { title: 'Tactical Wargame Sandbox', subtitle: 'Launch 3D / DCS F10 / BVR Combat', href: '/simulation/new', tag: 'PLAY' },
  { title: 'Strategic Airbases Map', subtitle: '113 India, Pakistan & China Airbases', href: '/map', tag: 'MAP' },
  { title: 'Campaign Operations', subtitle: 'Multi-Mission Theater Progression', href: '/campaign', tag: 'CAMPAIGN' },
  { title: 'Multiplayer C2 Rooms', subtitle: '1v1 / 2v2 / 5v5 Real-Time Matches', href: '/multiplayer', tag: 'ONLINE' },
  { title: 'Instant Scenarios', subtitle: 'Browse & Create Mission Briefings', href: '/scenarios', tag: 'MISSIONS' },
  { title: 'Force Structure & Arsenal', subtitle: 'IAF Aircraft, SAMs & Weapons Inventory', href: '/encyclopedia?tab=structure', tag: 'FLEET' },
  { title: 'Threat Catalog (OPFOR)', subtitle: 'Hostile Missiles, Fighters & Drones', href: '/encyclopedia?tab=threats', tag: 'OPFOR' },
  { title: 'Procurement Treasury', subtitle: 'Acquire & Upgrade Air Defence Units', href: '/procurement', tag: 'ARMORY' },
  { title: 'Replay Vault', subtitle: 'Review Past Sorties & Interceptions', href: '/replay', tag: 'AAR' },
];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [uptime, setUptime] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const timer = setInterval(() => {
      setUptime(Math.floor((Date.now() - start) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setSearchFocused(false);
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const formatUptime = (s: number) => {
    const h = Math.floor(s / 3600).toString().padStart(2, '0');
    const m = Math.floor((s % 3600) / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${h}:${m}:${sec}`;
  };

  const pageTitle = useMemo(() => {
    if (!pathname) return 'Combat Lobby';
    if (ROUTE_TITLES[pathname]) return ROUTE_TITLES[pathname];
    const match = Object.keys(ROUTE_TITLES).find((r) => r !== '/' && pathname.startsWith(r));
    return match ? ROUTE_TITLES[match] : 'Combat Lobby';
  }, [pathname]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return QUICK_ROUTES.slice(0, 6);
    const matchingRoutes = QUICK_ROUTES.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.subtitle.toLowerCase().includes(q) ||
        r.tag.toLowerCase().includes(q)
    );
    const matchingBases = STRATEGIC_AIRBASES.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.location.toLowerCase().includes(q) ||
        (b.icao && b.icao.toLowerCase().includes(q))
    )
      .slice(0, 5)
      .map((b) => ({
        title: `${b.name}${b.icao ? ` (${b.icao})` : ''}`,
        subtitle: `${b.location} • ${b.airDefence.systems.slice(0, 2).join(', ')}`,
        href: '/map',
        tag: b.command,
      }));
    return [...matchingRoutes, ...matchingBases].slice(0, 8);
  }, [searchQuery]);

  return (
    <header className="h-14 sticky top-0 z-30 flex items-center justify-between px-6
      bg-[#0b0c0e]/95
      border-b border-white/[0.08]
      shadow-[0_4px_24px_-4px_rgba(0,0,0,0.45),inset_0_-1px_0_0_rgba(255,255,255,0.02)]">
      
      {/* Left: Dynamic Route Breadcrumb */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-xs font-medium tracking-tight">
          <span className="text-neutral-400 font-semibold tracking-wide">IADES</span>
          <span className="text-neutral-600">/</span>
          <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/[0.08] text-neutral-200 text-[11px] font-medium tracking-tight">
            {pageTitle}
          </span>
        </div>
      </div>

      {/* Center: Functional Spotlight Game Search & Quick Jump */}
      <div className="flex-1 max-w-md mx-6 relative">
        <div className="relative group">
          <svg
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 group-focus-within:text-[#c8a96a] transition-colors pointer-events-none"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Quick-jump missions, modes, or airbases..."
            className="w-full bg-white/[0.04] border border-white/[0.08] hover:border-white/[0.14]
              focus:border-[#c8a96a]/50 focus:bg-white/[0.07] focus:outline-none focus:ring-2 focus:ring-[#c8a96a]/20
              pl-10 pr-12 py-1.5 rounded-full text-xs text-neutral-100 placeholder-neutral-500
              transition-all duration-200"
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white/[0.08] border border-white/[0.1] text-[9px] font-mono text-neutral-400 pointer-events-none">
            ⌘K
          </kbd>
        </div>

        {searchFocused && (
          <div className="absolute top-11 inset-x-0 rounded-2xl bg-[#0e1013]/95 backdrop-blur-2xl border border-white/15 shadow-2xl p-1.5 z-50 space-y-0.5">
            {searchResults.length > 0 ? (
              searchResults.map((item, idx) => (
                <button
                  key={`${item.href}-${idx}`}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setSearchFocused(false);
                    setSearchQuery('');
                    router.push(item.href);
                  }}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl hover:bg-white/[0.08] text-left transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white truncate">{item.title}</div>
                    <div className="text-[10px] text-zinc-400 truncate">{item.subtitle}</div>
                  </div>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#c8a96a]/15 text-[#d4bc89] border border-[#c8a96a]/30 shrink-0">
                    {item.tag}
                  </span>
                </button>
              ))
            ) : (
              <div className="px-3 py-3 text-xs text-zinc-400 text-center">No matching modes or bases found.</div>
            )}
          </div>
        )}
      </div>

      {/* Right: Session Telemetry & Commander Profile */}
      <div className="flex items-center gap-3">
        <div className="hidden lg:flex items-center gap-2.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08]">
          <div className="flex items-center gap-1.5 text-[11px]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)] animate-pulse" />
            <span className="font-semibold text-emerald-400 tracking-wide text-[10px]">ENGINE LIVE</span>
          </div>
          <div className="w-px h-3 bg-white/10" />
          <div className="flex items-center gap-1 text-[11px] text-neutral-400 font-sans">
            <span className="text-[10px] text-neutral-500 font-mono">UP</span>
            <span className="text-neutral-300 font-medium tabular-nums font-mono">{formatUptime(uptime)}</span>
          </div>
        </div>

        <div className="w-px h-4 bg-white/[0.08] hidden sm:block" />

        <button
          onClick={() => router.push('/map')}
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-[#c8a96a]/30 text-[#d4bc89] text-[10px] font-mono transition-colors cursor-pointer"
          title="Open Strategic Airbases Map"
        >
          <span>THEATER MAP</span>
        </button>

        <button
          onClick={() => router.push('/campaign')}
          className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full hover:bg-white/[0.06] active:scale-97 border border-transparent hover:border-white/[0.08] transition-all duration-150 cursor-pointer"
        >
          <div className="w-7 h-7 rounded-full bg-[#22252b] border border-[#c8a96a]/45 flex items-center justify-center text-[#d4bc89] text-[10px] font-bold shadow-sm">
            OP
          </div>
          <div className="hidden md:block text-left">
            <div className="text-[11px] font-semibold text-neutral-200 tracking-tight leading-tight">Commander</div>
            <div className="text-[9.5px] text-neutral-400 font-sans tracking-tight leading-tight">IAF Defense C2</div>
          </div>
        </button>
      </div>
    </header>
  );
}
