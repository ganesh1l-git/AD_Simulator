'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { api } from '@/lib/api';
import { STRATEGIC_AIRBASES } from '@/components/map/IndiaGeoData';
import {
  HANGAR_UNITS,
  THEATER_OPERATIONS,
  GAME_LAUNCH_MODES,
  HangarUnitSpec,
  TheaterOperation,
} from '@/components/lobby/CombatLobbyData';
import type { HangarCameraAngle } from '@/components/lobby/GameLobbyHangar3D';

const GameLobbyHangar3D = dynamic(
  () => import('@/components/lobby/GameLobbyHangar3D'),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#0b0c0e] text-[#c8a96a] gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-[#c8a96a]/30 border-t-[#c8a96a] animate-spin" />
        <span className="font-mono text-xs tracking-widest uppercase">
          Loading Airbase Shelter HAS-07...
        </span>
      </div>
    ),
  }
);

// Instant Single-Shell Modular Game Views (zero route reload delay)
const CampaignModule = dynamic(() => import('./campaign/page'), { ssr: false });
const TheaterMapModule = dynamic(() => import('./map/page'), { ssr: false });
const MultiplayerModule = dynamic(() => import('./multiplayer/page'), { ssr: false });
const ScenariosModule = dynamic(() => import('./scenarios/page'), { ssr: false });
const ProcurementModule = dynamic(() => import('./procurement/page'), { ssr: false });

function UnitVectorIcon({
  category,
  className = 'w-4 h-4',
}: {
  category: HangarUnitSpec['category'];
  className?: string;
}) {
  if (category === 'FIGHTER') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
        <path d="M12 2L14.5 9.5L21 13.5V15.5L14.5 13.5V18.5L17.5 21V22.5L12 21L6.5 22.5V21L9.5 18.5V13.5L3 15.5V13.5L9.5 9.5L12 2Z" />
      </svg>
    );
  }
  if (category === 'SAM') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
        <path d="M5 19L15 5l3 2L8 21H5v-2z" />
        <path d="M13 7l4 3" />
        <rect x="3" y="19" width="18" height="2" rx="1" />
      </svg>
    );
  }
  if (category === 'RADAR') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
        <path d="M12 20V14" />
        <path d="M8 20h8" />
        <path d="M5 12a7 7 0 0 1 14 0" />
        <path d="M8.5 12a3.5 3.5 0 0 1 7 0" />
        <circle cx="12" cy="12" r="1" fill="currentColor" />
      </svg>
    );
  }
  if (category === 'UAV') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
        <path d="M2 12h20" />
        <path d="M12 4v14" />
        <path d="M9 18l3-2 3 2" />
        <circle cx="12" cy="9" r="1.5" />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path d="M12 2L15 8v10l3 3H6l3-3V8l3-6z" />
      <path d="M9 12h6" />
    </svg>
  );
}

const FRONTLINE_BASE_IDS = ['adampur', 'ambala', 'hasimara', 'leh', 'jodhpur', 'sirsa', 'ins-hansa'];

export type ModularShellTab = 'hangar' | 'campaign' | 'map' | 'multiplayer' | 'scenarios' | 'procurement' | 'sandbox';

export default function CombatLobbyPage() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<ModularShellTab>('hangar');
  const [selectedUnitId, setSelectedUnitId] = useState<HangarUnitSpec['id']>('rafale');
  const [selectedOperation, setSelectedOperation] = useState<TheaterOperation>(THEATER_OPERATIONS[0]);
  const [briefingOpen, setBriefingOpen] = useState(false);
  const [briefingTab, setBriefingTab] = useState<'operations' | 'airbases'>('operations');
  const [specsOpen, setSpecsOpen] = useState(true);
  const [allegianceFilter, setAllegianceFilter] = useState<'ALL' | 'ALLIED' | 'OPFOR'>('ALL');
  const [cameraAngle, setCameraAngle] = useState<HangarCameraAngle>('iso');
  const [autoRotate, setAutoRotate] = useState(false);
  const [engineRunning, setEngineRunning] = useState(false);
  const [hudHidden, setHudHidden] = useState(false);

  const [warChestM, setWarChestM] = useState<number>(2500);
  const [opsCount, setOpsCount] = useState<number>(14);

  // Warm modular chunks on idle so tab switching and sidebar jumps are near-instantaneous
  useEffect(() => {
    const preload = () => {
      void import('./campaign/page');
      void import('./map/page');
      void import('./multiplayer/page');
      void import('./scenarios/page');
      void import('./procurement/page');
      router.prefetch('/simulation/new');
      router.prefetch('/encyclopedia');
      router.prefetch('/analytics');
    };
    const timer = setTimeout(preload, 700);
    return () => clearTimeout(timer);
  }, [router]);

  useEffect(() => {
    let mounted = true;
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (!token || token === 'undefined') return;

    Promise.allSettled([api.analytics.overview(), api.procurement.budget()]).then(([ovRes, budRes]) => {
      if (!mounted) return;
      if (ovRes.status === 'fulfilled' && (ovRes.value as any)?.success) {
        const d = (ovRes.value as any).data;
        if (typeof d?.totalSimulations === 'number') setOpsCount(d.totalSimulations);
      }
      if (budRes.status === 'fulfilled' && (budRes.value as any)?.success) {
        const d = (budRes.value as any).data;
        if (typeof d?.totalSpent === 'number') {
          setWarChestM(Math.max(0, 5000 - d.totalSpent));
        }
      }
    });

    return () => {
      mounted = false;
    };
  }, []);

  const selectedUnit = useMemo(
    () => HANGAR_UNITS.find((u) => u.id === selectedUnitId) || HANGAR_UNITS[0],
    [selectedUnitId]
  );

  const visibleDockUnits = useMemo(() => {
    if (allegianceFilter === 'ALL') return HANGAR_UNITS;
    return HANGAR_UNITS.filter((u) => u.allegiance === allegianceFilter);
  }, [allegianceFilter]);

  const frontlineBases = useMemo(
    () => STRATEGIC_AIRBASES.filter((b) => FRONTLINE_BASE_IDS.includes(b.id)),
    []
  );

  const handleSelectOperation = (op: TheaterOperation) => {
    setSelectedOperation(op);
    setSelectedUnitId(op.recommendedUnit);
    if (op.mode === 'CAMPAIGN') setActiveTab('campaign');
    else setActiveTab('hangar');
  };

  const handleModeSwitch = (id: ModularShellTab) => {
    if (id === 'sandbox') {
      router.push('/simulation/new');
      return;
    }
    setActiveTab(id);
  };

  const isOpfor = selectedUnit.allegiance === 'OPFOR';

  return (
    <div className={`relative w-full h-full min-h-[calc(100vh-3.5rem)] bg-[#0b0c0e] text-zinc-100 flex flex-col overflow-hidden ${activeTab === 'hangar' ? 'select-none' : ''}`}>
      {/* ==================================================================== */}
      {/* PERSISTENT SINGLE-SHELL WAR THUNDER TOP COMMAND BAR                  */}
      {/* ==================================================================== */}
      <div className="relative z-30 px-3 py-2 bg-[#101215]/95 border-b border-white/[0.08] flex items-center justify-between gap-2 shrink-0">
        {/* Left: Status & Ops Briefing */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="px-2 py-1 rounded-md bg-[#181a1f] border border-emerald-500/25 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span className="text-[10.5px] font-mono font-semibold text-zinc-200">HAS-07 READY</span>
          </div>

          {activeTab === 'hangar' && !hudHidden && (
            <button
              type="button"
              onClick={() => setBriefingOpen((b) => !b)}
              className={`px-2.5 py-1 rounded-md border text-[10.5px] font-mono font-semibold transition-all cursor-pointer ${
                briefingOpen
                  ? 'bg-[#c8a96a]/15 border-[#c8a96a]/50 text-[#d4bc89]'
                  : 'bg-[#181a1f] border-white/10 text-zinc-300 hover:text-white hover:border-white/25'
              }`}
            >
              {briefingOpen ? 'CLOSE BRIEFING' : `BRIEFING (${opsCount})`}
            </button>
          )}
        </div>

        {/* Center: Instant In-Shell Modular Mode Tabs + Signature Crimson TO BATTLE CTA */}
        <div className="flex items-center gap-2 min-w-0 overflow-x-auto">
          <div className="flex items-center p-0.5 rounded-lg bg-[#0b0c0e] border border-white/10">
            {GAME_LAUNCH_MODES.map((m) => {
              const active = activeTab === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleModeSwitch(m.id as ModularShellTab)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#22252b] text-[#e4d5b7] border border-[#c8a96a]/40 shadow-sm font-semibold'
                      : 'text-zinc-400 hover:text-zinc-100 border border-transparent'
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => router.push('/simulation/new')}
            className="group px-4 py-1.5 rounded-lg bg-gradient-to-b from-[#b91c1c] to-[#881313] hover:from-[#dc2626] hover:to-[#991b1b] text-white border border-red-400/35 shadow-lg active:scale-[0.98] transition-all cursor-pointer flex items-center gap-2 shrink-0"
          >
            <div className="text-left">
              <div className="text-[11px] font-extrabold tracking-widest uppercase leading-none">
                TO BATTLE
              </div>
              <div className="text-[8.5px] font-mono text-red-100/80 mt-0.5 leading-none">
                3D Tactical Wargame
              </div>
            </div>
            <svg className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          </button>
        </div>

        {/* Right: Hangar View Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          {activeTab === 'hangar' ? (
            <>
              {!hudHidden && (
                <>
                  <button
                    type="button"
                    onClick={() => setEngineRunning((e) => !e)}
                    className={`hidden sm:inline-flex px-2.5 py-1 rounded-md border text-[10px] font-mono font-semibold cursor-pointer transition-colors ${
                      engineRunning
                        ? 'bg-[#c8a96a]/20 border-[#c8a96a]/55 text-[#e4d5b7]'
                        : 'bg-[#181a1f] border-white/10 text-zinc-300 hover:text-white'
                    }`}
                  >
                    {engineRunning ? 'AB ACTIVE' : 'START ENGINE'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpecsOpen((s) => !s)}
                    className="px-2.5 py-1 rounded-md bg-[#181a1f] border border-white/10 text-[10px] font-mono text-zinc-300 hover:text-white cursor-pointer"
                  >
                    {specsOpen ? 'HIDE SPECS' : 'SPECS'}
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setHudHidden((h) => !h)}
                className="px-2.5 py-1 rounded-md bg-[#181a1f] border border-white/12 text-[10px] font-mono text-zinc-300 hover:text-white cursor-pointer"
              >
                {hudHidden ? 'RESTORE HUD' : 'CLEAN VIEW'}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setActiveTab('hangar')}
              className="px-3 py-1 rounded-md bg-[#22252b] border border-[#c8a96a]/40 text-[#e4d5b7] text-[10.5px] font-mono font-bold cursor-pointer hover:bg-[#2c3038]"
            >
              ← RETURN TO HANGAR
            </button>
          )}
        </div>
      </div>

      {/* ==================================================================== */}
      {/* ACTIVE MODULAR STAGE (0ms CLIENT-SIDE TRANSITION)                    */}
      {/* ==================================================================== */}
      {activeTab === 'hangar' ? (
        <div className="relative flex-1 overflow-hidden">
          {/* FULLSCREEN HARDENED AIRBASE HANGAR BAY 3D SCENE */}
          <div className="absolute inset-0 z-0">
            <GameLobbyHangar3D
              unit={selectedUnit}
              cameraAngle={cameraAngle}
              autoRotate={autoRotate}
              engineRunning={engineRunning}
            />
          </div>

          {/* Subtle Framing Vignette */}
          <div className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(circle_at_center,transparent_60%,rgba(11,12,14,0.24)_100%)]" />

          {/* COLLAPSIBLE LEFT BRIEFING DRAWER */}
          {!hudHidden && briefingOpen && (
            <div className="absolute left-3 top-3 z-20 w-[305px] max-h-[calc(100%-8.5rem)] flex flex-col rounded-xl bg-[#111317]/92 backdrop-blur-xl border border-white/12 shadow-2xl overflow-hidden">
              <div className="flex border-b border-white/10 bg-black/30 p-1 gap-1">
                {[
                  { id: 'operations', label: 'MISSIONS' },
                  { id: 'airbases', label: 'AIRBASES (82)' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setBriefingTab(t.id as 'operations' | 'airbases')}
                    className={`flex-1 py-1 rounded-md text-[10px] font-mono font-semibold cursor-pointer ${
                      briefingTab === t.id
                        ? 'bg-[#22252b] text-[#e4d5b7] border border-[#c8a96a]/35'
                        : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {briefingTab === 'operations' ? (
                <div className="flex-1 overflow-y-auto p-3 space-y-2">
                  {THEATER_OPERATIONS.map((op) => {
                    const active = selectedOperation.id === op.id;
                    return (
                      <button
                        key={op.id}
                        type="button"
                        onClick={() => handleSelectOperation(op)}
                        className={`w-full text-left p-2.5 rounded-lg border transition-all cursor-pointer ${
                          active
                            ? 'bg-[#22252b] border-[#c8a96a]/45'
                            : 'bg-white/[0.02] border-white/8 hover:bg-white/[0.05]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <span className="text-[10px] font-mono text-[#c8a96a] font-semibold">
                            {op.codeName}
                          </span>
                          <span className="text-[9px] font-mono text-zinc-400">{op.difficulty}</span>
                        </div>
                        <div className="text-xs font-bold text-white">{op.title}</div>
                        <div className="text-[10px] text-zinc-400 mt-0.5">
                          {op.sector} • {op.airbaseName}
                        </div>
                      </button>
                    );
                  })}
                  <div className="p-2.5 rounded-lg bg-black/40 border border-white/8 space-y-2">
                    <p className="text-[11px] text-zinc-300 leading-relaxed">{selectedOperation.briefing}</p>
                    <button
                      type="button"
                      onClick={() =>
                        selectedOperation.mode === 'CAMPAIGN'
                          ? setActiveTab('campaign')
                          : router.push(selectedOperation.launchHref)
                      }
                      className="w-full py-2 rounded-md bg-[#c8a96a] hover:bg-[#d4bc89] text-[#0b0c0e] font-mono text-[10.5px] font-bold uppercase cursor-pointer"
                    >
                      Deploy Briefed Mission
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
                  {frontlineBases.map((base) => (
                    <button
                      key={base.id}
                      type="button"
                      onClick={() => setActiveTab('map')}
                      className="w-full text-left p-2 rounded-lg bg-white/[0.03] hover:bg-white/[0.07] border border-white/8 transition-all cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-white truncate">{base.name}</span>
                        <span className="text-[9.5px] font-mono text-emerald-400 shrink-0">
                          {base.runways || 'Active'}
                        </span>
                      </div>
                      <div className="text-[10px] text-zinc-400 truncate mt-0.5">
                        {base.command} • {base.squadrons || 'Strike / AD Wing'}
                      </div>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setActiveTab('map')}
                    className="w-full py-2 mt-1 rounded-md bg-[#22252b] hover:bg-[#2c3038] border border-[#c8a96a]/35 text-[#e4d5b7] font-mono text-[10.5px] font-bold uppercase cursor-pointer"
                  >
                    Open Full 113-Base Theater Map
                  </button>
                </div>
              )}
            </div>
          )}

          {/* SLIM RIGHT TELEMETRY CARD (Matte Obsidian + Muted Champagne Brass) */}
          {!hudHidden && specsOpen && (
            <div className="hidden lg:flex absolute right-3 top-3 z-20 w-[262px] flex-col rounded-xl bg-[#111317]/88 backdrop-blur-xl border border-white/12 p-3 shadow-2xl space-y-2.5">
              <div>
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`inline-block text-[9px] font-mono font-bold px-2 py-0.5 rounded border ${
                      isOpfor
                        ? 'text-red-300 bg-red-950/50 border-red-500/35'
                        : 'text-[#d4bc89] bg-[#c8a96a]/12 border-[#c8a96a]/35'
                    }`}
                  >
                    {selectedUnit.allegiance} • {selectedUnit.tier}
                  </span>
                  <span className="text-[9.5px] font-mono text-zinc-400 tabular-nums">
                    ${warChestM.toLocaleString()}M
                  </span>
                </div>
                <h2 className="text-sm font-extrabold text-white mt-1.5 leading-tight">
                  {selectedUnit.fullName}
                </h2>
                <p className="text-[10px] font-mono text-[#c8a96a] mt-0.5">{selectedUnit.station}</p>
              </div>

              <div className="p-2.5 rounded-lg bg-black/45 border border-white/8 space-y-1.5">
                {[
                  { label: 'Range', val: selectedUnit.stats.rangeLabel, pct: selectedUnit.stats.rangePct },
                  { label: 'Speed', val: selectedUnit.stats.speedLabel, pct: selectedUnit.stats.speedPct },
                  { label: 'Ceiling', val: selectedUnit.stats.ceilingLabel, pct: selectedUnit.stats.ceilingPct },
                  { label: 'Combat Pk', val: selectedUnit.stats.lethalityLabel, pct: selectedUnit.stats.lethalityPct },
                ].map((bar) => (
                  <div key={bar.label} className="space-y-0.5">
                    <div className="flex items-center justify-between text-[9.5px] font-mono gap-2">
                      <span className="text-zinc-400 shrink-0">{bar.label}</span>
                      <span className="text-zinc-200 font-semibold tabular-nums truncate">{bar.val}</span>
                    </div>
                    <div className="h-1 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${bar.pct}%`,
                          backgroundColor: selectedUnit.accentHex,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-1">
                {selectedUnit.armaments.slice(0, 4).map((item) => (
                  <span
                    key={item}
                    className="px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/10 text-[9px] font-mono text-zinc-300"
                  >
                    {item}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setActiveTab('campaign')}
                  className="col-span-2 py-2 rounded-md bg-[#c8a96a] hover:bg-[#d4bc89] text-[#0b0c0e] font-mono text-[10.5px] font-extrabold tracking-wider uppercase transition-all cursor-pointer"
                >
                  Enter 100-Level Campaign
                </button>
                <button
                  type="button"
                  onClick={() => router.push('/simulation/new')}
                  className="py-1.5 rounded-md bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-[9.5px] font-mono text-zinc-200 uppercase cursor-pointer"
                >
                  3D Wargame
                </button>
                <button
                  type="button"
                  onClick={() => router.push(isOpfor ? '/encyclopedia?tab=threats' : '/encyclopedia')}
                  className="py-1.5 rounded-md bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-[9.5px] font-mono text-zinc-200 uppercase cursor-pointer"
                >
                  {isOpfor ? 'Threats' : 'Specs Wiki'}
                </button>
              </div>
            </div>
          )}

          {/* BOTTOM CAMERA RIG & UNIT LINEUP STRIP */}
          <div className="absolute bottom-3 inset-x-3 z-20 flex flex-col items-center gap-2 pointer-events-none">
            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2">
              <div className="flex items-center p-0.5 rounded-full bg-[#111317]/90 backdrop-blur-xl border border-white/12 shadow-xl">
                {([
                  { id: 'ALL', label: 'All' },
                  { id: 'ALLIED', label: 'IAF / AD' },
                  { id: 'OPFOR', label: 'OPFOR' },
                ] as const).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setAllegianceFilter(tab.id)}
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono transition-colors cursor-pointer ${
                      allegianceFilter === tab.id
                        ? 'bg-[#c8a96a]/20 text-[#e4d5b7] border border-[#c8a96a]/40'
                        : 'text-zinc-400 hover:text-white border border-transparent'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-0.5 p-0.5 rounded-full bg-[#111317]/90 backdrop-blur-xl border border-white/12 shadow-xl">
                {(['iso', 'front', 'profile', 'top'] as HangarCameraAngle[]).map((ang) => (
                  <button
                    key={ang}
                    type="button"
                    onClick={() => setCameraAngle(ang)}
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase transition-colors cursor-pointer ${
                      cameraAngle === ang
                        ? 'bg-[#c8a96a]/20 text-[#e4d5b7] border border-[#c8a96a]/40'
                        : 'text-zinc-400 hover:text-white border border-transparent'
                    }`}
                  >
                    {ang === 'front' ? 'NOSE' : ang === 'profile' ? 'SIDE' : ang.toUpperCase()}
                  </button>
                ))}
                <div className="w-px h-3 bg-white/15 mx-0.5" />
                <button
                  type="button"
                  onClick={() => setAutoRotate((r) => !r)}
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase transition-colors cursor-pointer ${
                    autoRotate
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/35'
                      : 'text-zinc-400 hover:text-white border border-transparent'
                  }`}
                >
                  {autoRotate ? 'ORBIT ON' : 'ORBIT OFF'}
                </button>
              </div>
            </div>

            {!hudHidden && (
              <div className="pointer-events-auto w-full max-w-[1360px] p-1.5 rounded-xl bg-[#111317]/92 backdrop-blur-xl border border-white/12 shadow-2xl">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                  {visibleDockUnits.map((unit) => {
                    const isSelected = selectedUnit.id === unit.id;
                    const opfor = unit.allegiance === 'OPFOR';
                    return (
                      <button
                        key={unit.id}
                        type="button"
                        onClick={() => setSelectedUnitId(unit.id)}
                        className={`relative min-w-[122px] flex-1 p-2 rounded-lg border text-left transition-all cursor-pointer group ${
                          isSelected
                            ? opfor
                              ? 'bg-red-950/35 border-red-500/55'
                              : 'bg-[#22252b] border-[#c8a96a]/60'
                            : 'bg-white/[0.02] border-white/8 hover:bg-white/[0.06] hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 mb-0.5">
                          <span
                            className={`text-[8.5px] font-mono font-semibold ${
                              opfor ? 'text-red-400' : 'text-[#c8a96a]'
                            }`}
                          >
                            {unit.tier}
                          </span>
                          <span className="text-zinc-400 group-hover:text-white transition-colors">
                            <UnitVectorIcon category={unit.category} className="w-3.5 h-3.5" />
                          </span>
                        </div>
                        <div className="text-xs font-bold text-white truncate">{unit.shortName}</div>
                        <div className="text-[9px] font-mono text-zinc-400 truncate">{unit.designation}</div>
                        {isSelected && (
                          <div
                            className="absolute inset-x-3 bottom-0 h-0.5 rounded-full"
                            style={{ backgroundColor: unit.accentHex }}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto bg-[#0b0c0e] p-4 md:p-5">
          <div className="max-w-[1600px] mx-auto w-full">
            {activeTab === 'campaign' && <CampaignModule />}
            {activeTab === 'map' && <TheaterMapModule />}
            {activeTab === 'multiplayer' && <MultiplayerModule />}
            {activeTab === 'scenarios' && <ScenariosModule />}
            {activeTab === 'procurement' && <ProcurementModule />}
          </div>
        </div>
      )}
    </div>
  );
}
