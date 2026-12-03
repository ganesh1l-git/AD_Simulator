'use client';

import { useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import StrategyMap2D from '@/components/map/StrategyMap2D';
import { STRATEGIC_AIRBASES } from '@/components/map/IndiaGeoData';
import { FOREIGN_FORWARD_AIRBASES } from '@/components/map/OpenSourceTacticalFeed';

const GodsEyeLeafletMap = dynamic(() => import('@/components/map/GodsEyeLeafletMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[#0b0c0e] text-[#d4bc89] font-mono text-xs gap-3">
      <div className="w-8 h-8 rounded-full border-2 border-[#c8a96a] border-t-transparent animate-spin shadow-[0_0_12px_rgba(200,169,106,0.45)]" />
      <span className="tracking-widest uppercase">Initializing Military Airbases Map...</span>
    </div>
  )
});

const StrategyMap3D = dynamic(() => import('@/components/map/StrategyMap3D'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[#0b0c0e] text-[#d4bc89] font-mono text-xs gap-3">
      <div className="w-8 h-8 rounded-full border-2 border-[#c8a96a] border-t-transparent animate-spin shadow-[0_0_12px_rgba(200,169,106,0.45)]" />
      <span className="tracking-widest uppercase">Initializing 3D Airbases Map...</span>
    </div>
  )
});

export default function MapPage() {
  const [viewMode, setViewMode] = useState<'leaflet' | '3d-globe' | '2d'>('leaflet');
  const [tileProvider, setTileProvider] = useState<'satellite' | 'dark' | 'street'>('satellite');
  const [sensorMode, setSensorMode] = useState<'normal' | 'nvg' | 'flir' | 'crt'>('normal');
  const [countryFilter, setCountryFilter] = useState<'ALL' | 'IN' | 'PK' | 'CN'>('ALL');
  const [rulerActive, setRulerActive] = useState(false);
  const [baseSearch, setBaseSearch] = useState('');

  const [cameraPreset, setCameraPreset] = useState<
    'national' | 'western' | 'northern' | 'eastern' | 'peninsular' | 'topdown'
  >('national');

  const [selectedEntity, setSelectedEntity] = useState<any>(STRATEGIC_AIRBASES[0]);

  const pakistanAirbases = useMemo(
    () => FOREIGN_FORWARD_AIRBASES.filter(b => b.country === 'PK'),
    []
  );
  const chinaAirbases = useMemo(
    () => FOREIGN_FORWARD_AIRBASES.filter(b => b.country === 'CN'),
    []
  );

  const directoryBases = useMemo(() => {
    const query = baseSearch.trim().toLowerCase();
    const all = [
      ...STRATEGIC_AIRBASES.map(b => ({ ...b, _countryCode: 'IN' as const })),
      ...FOREIGN_FORWARD_AIRBASES.map(b => ({ ...b, _countryCode: b.country }))
    ];
    return all.filter(b => {
      if (countryFilter !== 'ALL' && b._countryCode !== countryFilter) return false;
      if (!query) return true;
      return (
        b.name.toLowerCase().includes(query) ||
        b.location.toLowerCase().includes(query) ||
        (b.icao && b.icao.toLowerCase().includes(query))
      );
    });
  }, [countryFilter, baseSearch]);

  const selectedCountryCode: 'IN' | 'PK' | 'CN' = selectedEntity?.country === 'PK'
    ? 'PK'
    : selectedEntity?.country === 'CN'
    ? 'CN'
    : 'IN';

  const countryTheme = selectedCountryCode === 'PK'
    ? {
        label: 'PAKISTAN (PAF)',
        badge: 'bg-red-500/15 text-red-300 border-red-500/30',
        cardBorder: 'border-red-500/30',
        adBox: 'bg-red-950/35 border-red-500/30',
        adHeading: 'text-red-400',
        adPill: 'bg-red-500/15 text-red-200 border-red-500/30'
      }
    : selectedCountryCode === 'CN'
    ? {
        label: 'CHINA (PLAAF)',
        badge: 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30',
        cardBorder: 'border-yellow-500/30',
        adBox: 'bg-yellow-950/30 border-yellow-500/30',
        adHeading: 'text-yellow-300',
        adPill: 'bg-yellow-500/15 text-yellow-200 border-yellow-500/30'
      }
    : {
        label: 'INDIA',
        badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
        cardBorder: 'border-emerald-500/30',
        adBox: 'bg-emerald-950/35 border-emerald-500/30',
        adHeading: 'text-emerald-400',
        adPill: 'bg-emerald-500/15 text-emerald-200 border-emerald-500/30'
      };

  const totalAirbasesCount = STRATEGIC_AIRBASES.length + FOREIGN_FORWARD_AIRBASES.length;

  return (
    <div className="space-y-4 relative">
      {/* Top Header & Airbases Controls */}
      <div className="card p-6 border border-white/10 bg-zinc-900/75 backdrop-blur-xl shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#22c55e]" />
              <span className="text-[11px] font-mono tracking-widest text-[#d4bc89] uppercase font-semibold">
                STRATEGIC MILITARY AIRBASES MAP
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-mono">
                {totalAirbasesCount} AIRBASES
              </span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-bold text-white tracking-tight">
              Regional Military Air Bases Explorer
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              Airbases color-coded by country (India: Emerald Green, Pakistan: Red, China: Yellow). Click any airbase to view base details and stationed air defence systems.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* 3-Way Map View Switcher */}
            <div className="p-1 rounded-xl bg-zinc-950/85 border border-white/10 flex items-center gap-1 shadow-inner">
              <button
                onClick={() => setViewMode('leaflet')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer ${
                  viewMode === 'leaflet'
                    ? 'bg-[#c8a96a] text-[#0b0c0e] shadow-lg shadow-[#c8a96a]/20'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>God&apos;s Eye Map</span>
              </button>
              <button
                onClick={() => setViewMode('3d-globe')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer ${
                  viewMode === '3d-globe'
                    ? 'bg-gradient-to-r from-[#4b7a48] to-[#5c8a58] text-white shadow-lg shadow-emerald-500/20'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>3D Earth Globe</span>
              </button>
              <button
                onClick={() => setViewMode('2d')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer ${
                  viewMode === '2d'
                    ? 'bg-[#c8a96a] text-[#0b0c0e] shadow-lg shadow-[#c8a96a]/20'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>2D Vector</span>
              </button>
            </div>
          </div>
        </div>

        {/* Optics, Sector Camera Presets, Country Filter & Ruler */}
        <div className="mt-5 pt-4 border-t border-white/5 flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Sensor Optics */}
          <div className="flex items-center gap-1.5 bg-slate-950/60 p-1 rounded-xl border border-white/5">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider px-2">
              Optics:
            </span>
            {[
              { id: 'normal', label: 'Optical', icon: '👁️' },
              { id: 'nvg', label: 'NVG', icon: '🟢' },
              { id: 'flir', label: 'FLIR', icon: '🔥' },
              { id: 'crt', label: 'CRT', icon: '💻' }
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => setSensorMode(opt.id as any)}
                className={`px-2.5 py-1 rounded-lg font-medium text-[11px] transition-all flex items-center gap-1 ${
                  sensorMode === opt.id
                    ? 'bg-white/15 text-white border border-white/20 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                <span>{opt.icon}</span>
                <span>{opt.label}</span>
              </button>
            ))}
          </div>

          {/* Sector Camera Presets */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
            <span className="text-[11px] font-mono text-slate-500 uppercase tracking-wider mr-1">
              Sectors:
            </span>
            {[
              { id: 'national', label: 'All Regions' },
              { id: 'western', label: 'Western Sector' },
              { id: 'northern', label: 'Northern / Ladakh' },
              { id: 'eastern', label: 'Eastern / Tibet' },
              { id: 'peninsular', label: 'Peninsular' }
            ].map(sec => (
              <button
                key={sec.id}
                onClick={() => setCameraPreset(sec.id as any)}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  cameraPreset === sec.id
                    ? 'bg-white/15 text-white border border-white/20 shadow-sm'
                    : 'bg-white/5 text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {sec.label}
              </button>
            ))}
          </div>

          {/* Airbase Country Filters & Distance Ruler */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setCountryFilter('ALL')}
              className={`px-2.5 py-1 rounded-lg font-mono text-[11px] transition-all border ${
                countryFilter === 'ALL'
                  ? 'bg-white/15 text-white border-white/30'
                  : 'bg-white/5 text-slate-400 border-white/5 hover:text-white'
              }`}
            >
              All ({totalAirbasesCount})
            </button>
            <button
              onClick={() => setCountryFilter('IN')}
              className={`px-2.5 py-1 rounded-lg font-mono text-[11px] transition-all flex items-center gap-1.5 border cursor-pointer ${
                countryFilter === 'IN'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50'
                  : 'bg-white/5 text-zinc-400 border-white/5 hover:text-emerald-300'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
              <span>India ({STRATEGIC_AIRBASES.length})</span>
            </button>
            <button
              onClick={() => setCountryFilter('PK')}
              className={`px-2.5 py-1 rounded-lg font-mono text-[11px] transition-all flex items-center gap-1.5 border ${
                countryFilter === 'PK'
                  ? 'bg-red-500/20 text-red-300 border-red-400/50'
                  : 'bg-white/5 text-slate-400 border-white/5 hover:text-red-300'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" />
              <span>Pakistan ({pakistanAirbases.length})</span>
            </button>
            <button
              onClick={() => setCountryFilter('CN')}
              className={`px-2.5 py-1 rounded-lg font-mono text-[11px] transition-all flex items-center gap-1.5 border ${
                countryFilter === 'CN'
                  ? 'bg-yellow-500/20 text-yellow-300 border-yellow-400/50'
                  : 'bg-white/5 text-slate-400 border-white/5 hover:text-yellow-300'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-400 inline-block" />
              <span>China ({chinaAirbases.length})</span>
            </button>
            <button
              onClick={() => setRulerActive(r => !r)}
              className={`px-2.5 py-1 rounded-lg font-mono text-[11px] transition-all flex items-center gap-1.5 ${
                rulerActive
                  ? 'bg-[#c8a96a]/20 text-[#d4bc89] border border-[#c8a96a]/45 shadow-sm'
                  : 'bg-white/5 text-slate-400 border border-white/5'
              }`}
            >
              <span>📏</span>
              <span>Ruler</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Map Viewport & Airbase Side Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
        <div
          className="xl:col-span-3 card p-0 overflow-hidden relative border border-white/10 rounded-2xl shadow-2xl"
          style={{ height: '780px' }}
        >
          {viewMode === 'leaflet' ? (
            <GodsEyeLeafletMap
              countryFilter={countryFilter}
              cameraPreset={cameraPreset}
              selectedEntity={selectedEntity}
              onSelectEntity={setSelectedEntity}
              tileProvider={tileProvider}
              onSetTileProvider={setTileProvider}
              sensorMode={sensorMode}
              rulerActive={rulerActive}
            />
          ) : viewMode === '3d-globe' ? (
            <StrategyMap3D
              countryFilter={countryFilter}
              cameraPreset={cameraPreset}
              selectedEntity={selectedEntity}
              onSelectEntity={setSelectedEntity}
              sensorMode={sensorMode}
            />
          ) : (
            <StrategyMap2D
              countryFilter={countryFilter}
              selectedEntity={selectedEntity}
              onSelectEntity={setSelectedEntity}
              rulerActive={rulerActive}
            />
          )}

          {/* Bottom Legend & Hint */}
          <div className="absolute bottom-4 left-4 pointer-events-none z-[1000] flex items-center gap-3">
            <div className="glass px-3 py-1.5 rounded-xl border border-white/10 text-[10px] font-mono text-zinc-200 flex items-center gap-3">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> India
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" /> Pakistan
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-400 inline-block" /> China
              </span>
              <span className="text-zinc-400">• Click any airbase for station &amp; air defence details</span>
            </div>
          </div>
        </div>

        {/* Right Panel: Airbase Inspector & Base Directory */}
        <div className="space-y-4">
          {/* Selected Airbase Inspector Card */}
          {selectedEntity && (
            <div className={`card p-5 border ${countryTheme.cardBorder} bg-[#121417]/95 backdrop-blur-xl shadow-2xl relative overflow-hidden`}>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] font-mono tracking-wider text-[#d4bc89] uppercase font-semibold">
                  Airbase Inspector
                </span>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${countryTheme.badge}`}>
                  {countryTheme.label}
                </span>
              </div>

              <h2 className="text-lg font-bold text-white tracking-tight">
                {selectedEntity.name}
              </h2>
              {selectedEntity.altName && (
                <p className="text-[11px] text-zinc-400 mt-0.5">{selectedEntity.altName}</p>
              )}

              <div className="mt-3 space-y-2.5 text-xs max-h-[450px] overflow-y-auto pr-1">
                {/* Status / Branch / Usage Badges */}
                <div className="flex flex-wrap gap-1.5">
                  {'branch' in selectedEntity && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-[#c8a96a]/15 text-[#d4bc89] border border-[#c8a96a]/30">
                      {selectedEntity.branch.replace('_', ' ')}
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    {selectedEntity.operationalStatus || 'Active'}
                  </span>
                  {selectedEntity.usage && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-slate-800 text-slate-300 border border-white/10">
                      {selectedEntity.usage}
                    </span>
                  )}
                </div>

                {/* Air Defence Systems Present at Selected Airbase */}
                {selectedEntity.airDefence && (
                  <div className={`p-3 rounded-xl border ${countryTheme.adBox} space-y-2`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-[10px] font-mono font-bold uppercase tracking-wider ${countryTheme.adHeading}`}>
                        🛡️ Air Defence at Base
                      </span>
                    </div>
                    <div className="text-[11px] font-semibold text-white">
                      {selectedEntity.airDefence.tier}
                    </div>

                    {selectedEntity.airDefence.systems?.length > 0 && (
                      <div>
                        <div className="text-[10px] text-slate-400 font-mono mb-1">SAM &amp; Point Defence Systems</div>
                        <div className="flex flex-wrap gap-1">
                          {selectedEntity.airDefence.systems.map((sys: string) => (
                            <span key={sys} className={`px-2 py-0.5 rounded text-[10px] border font-mono ${countryTheme.adPill}`}>
                              {sys}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {selectedEntity.airDefence.radars?.length > 0 && (
                      <div>
                        <div className="text-[10px] text-slate-400 font-mono mb-1">Radars &amp; Command Net</div>
                        <div className="flex flex-wrap gap-1">
                          {selectedEntity.airDefence.radars.map((rad: string) => (
                            <span key={rad} className="px-2 py-0.5 rounded bg-slate-900/80 text-slate-200 text-[10px] border border-white/10 font-mono">
                              {rad}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {selectedEntity.airDefence.units && selectedEntity.airDefence.units.length > 0 && (
                      <div>
                        <div className="text-[10px] text-slate-400 font-mono mb-1">Air Defence Units</div>
                        <div className="flex flex-wrap gap-1">
                          {selectedEntity.airDefence.units.map((u: string) => (
                            <span key={u} className="px-2 py-0.5 rounded bg-[#181a1f] text-[#e4cf9f] text-[10px] border border-[#c8a96a]/25">
                              {u}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <p className="text-[11px] leading-relaxed text-slate-300">
                      {selectedEntity.airDefence.notes}
                    </p>
                  </div>
                )}

                {/* Operator, Command & Location */}
                <div className="p-2.5 rounded-xl bg-slate-950/60 border border-white/5 space-y-1.5">
                  <div>
                    <div className="text-[10px] text-slate-400 font-mono">Operator &amp; Command</div>
                    <div className="text-white font-medium">{selectedEntity.operator}</div>
                    <div className="text-[11px] text-[#d4bc89]">
                      {selectedEntity.commandFull
                        ? `${selectedEntity.commandFull} (${selectedEntity.command})`
                        : selectedEntity.commandSector || selectedEntity.command}
                    </div>
                  </div>
                  <div className="pt-1 border-t border-white/5">
                    <div className="text-[10px] text-slate-400 font-mono">Location</div>
                    <div className="text-slate-200">{selectedEntity.location}</div>
                  </div>
                </div>

                {/* Coordinates, Elevation, ICAO/IATA, Year Built */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-xl bg-slate-950/60 border border-white/5">
                    <div className="text-[10px] text-slate-400 font-mono">Coordinates</div>
                    <div className="text-white font-mono text-[11px] font-semibold">
                      {selectedEntity.lat.toFixed(4)}°N, {selectedEntity.lng.toFixed(4)}°E
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-950/60 border border-white/5">
                    <div className="text-[10px] text-slate-400 font-mono">Elevation</div>
                    <div className="text-white font-semibold">
                      {selectedEntity.elevation.toLocaleString()} m
                      {selectedEntity.elevationFt ? ` (${selectedEntity.elevationFt.toLocaleString()} ft)` : ''}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-950/60 border border-white/5">
                    <div className="text-[10px] text-slate-400 font-mono">ICAO / IATA</div>
                    <div className="text-[#d4bc89] font-mono font-semibold">
                      {selectedEntity.icao || 'N/A'} / {selectedEntity.iata || 'N/A'}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-950/60 border border-white/5">
                    <div className="text-[10px] text-slate-400 font-mono">Year Built</div>
                    <div className="text-white font-semibold">{selectedEntity.yearBuilt ?? 'N/A'}</div>
                  </div>
                </div>

                {/* Runways */}
                <div className="p-2.5 rounded-xl bg-slate-950/60 border border-white/5 space-y-1">
                  <div className="text-[10px] text-slate-400 font-mono">Runways</div>
                  {selectedEntity.runwayList && selectedEntity.runwayList.length > 0 ? (
                    <div className="space-y-1">
                      {selectedEntity.runwayList.map((rwy: string, idx: number) => (
                        <div key={idx} className="text-white font-mono text-[11px] bg-slate-900/80 px-2 py-1 rounded border border-white/5">
                          {rwy}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-white font-mono text-[11px]">{selectedEntity.runways || 'N/A'}</div>
                  )}
                </div>

                {/* Flying Squadrons / Units */}
                <div className="p-2.5 rounded-xl bg-slate-950/60 border border-white/5 space-y-1.5">
                  <div className="text-[10px] text-slate-400 font-mono">Assigned Units &amp; Squadrons</div>
                  {selectedEntity.units && selectedEntity.units.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {selectedEntity.units.map((unit: string) => (
                        <span key={unit} className="px-2 py-0.5 rounded bg-[#c8a96a]/10 text-[#e4cf9f] text-[10px] border border-[#c8a96a]/25">
                          {unit}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="text-slate-300 font-medium">{selectedEntity.squadrons || 'Not specified'}</div>
                  )}
                </div>

                {/* Stationed Aircraft */}
                <div className="p-2.5 rounded-xl bg-slate-950/60 border border-white/5">
                  <div className="text-[10px] text-slate-400 font-mono">Stationed Aircraft &amp; Jets</div>
                  {selectedEntity.aircraft && selectedEntity.aircraft.length > 0 ? (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {selectedEntity.aircraft.map((ac: string) => (
                        <span key={ac} className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 text-[10px] border border-emerald-500/20 font-mono">
                          {ac}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="text-slate-400 text-[11px] mt-1">No permanent combat fleet listed</div>
                  )}
                </div>

                {selectedEntity.summary && (
                  <div className="p-2.5 rounded-xl bg-slate-950/60 border border-white/5 space-y-1">
                    <div className="text-[10px] text-slate-400 font-mono">Base Overview</div>
                    <p className="text-[11px] leading-relaxed text-slate-300">{selectedEntity.summary}</p>
                  </div>
                )}

                {selectedEntity.website && (
                  <a
                    href={selectedEntity.website.startsWith('http') ? selectedEntity.website : `https://${selectedEntity.website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full text-center py-1.5 px-3 rounded-lg bg-[#c8a96a]/10 hover:bg-[#c8a96a]/20 text-[#d4bc89] border border-[#c8a96a]/30 font-mono text-[11px] transition-colors"
                  >
                    Airport / Station Website
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Airbase Directory & Quick Jump */}
          <div className="card p-4 border border-white/10 bg-zinc-950/85 backdrop-blur-xl space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">
                Airbases Directory
              </h3>
              <span className="text-[10px] font-mono text-zinc-400">
                {directoryBases.length} shown
              </span>
            </div>

            <input
              type="text"
              value={baseSearch}
              onChange={(e) => setBaseSearch(e.target.value)}
              placeholder="Search base, city, ICAO..."
              className="w-full px-3 py-1.5 rounded-lg bg-black/70 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#c8a96a]"
            />

            <div className="space-y-1 max-h-[210px] overflow-y-auto pr-1">
              {directoryBases.map((b) => {
                const isSel = selectedEntity?.id === b.id;
                const dotColor =
                  b._countryCode === 'CN'
                    ? 'bg-yellow-400'
                    : b._countryCode === 'PK'
                    ? 'bg-red-500'
                    : 'bg-emerald-500';
                return (
                  <button
                    key={b.id}
                    onClick={() => setSelectedEntity(b)}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-left transition-all border ${
                      isSel
                        ? 'bg-white/15 border-white/30 text-white'
                        : 'bg-slate-950/40 border-white/5 text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${dotColor}`} />
                      <div className="min-w-0">
                        <div className="text-[11px] font-semibold truncate">{b.name}</div>
                        <div className="text-[10px] text-slate-400 truncate">{b.location}</div>
                      </div>
                    </div>
                    <span className="text-[9px] font-mono text-slate-400 shrink-0">
                      {b.icao || b._countryCode}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
