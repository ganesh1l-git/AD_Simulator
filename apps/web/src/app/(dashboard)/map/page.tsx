'use client';

import { useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import StrategyMap2D from '@/components/map/StrategyMap2D';
import {
  STRATEGIC_AIRBASES,
  STRATEGIC_ARMY_BASES,
  STRATEGIC_DEFENCE_SYSTEMS,
  STRATEGIC_METROS,
  IAF_COMMANDS
} from '@/components/map/IndiaGeoData';
import {
  INITIAL_AIRCRAFT_ROSTER,
  TACTICAL_SATELLITES,
  FOREIGN_FORWARD_AIRBASES,
  TacticalAircraft
} from '@/components/map/OpenSourceTacticalFeed';

const GodsEyeLeafletMap = dynamic(() => import('@/components/map/GodsEyeLeafletMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[#02060f] text-cyan-400 font-mono text-xs gap-3">
      <div className="w-8 h-8 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin shadow-[0_0_12px_#00f0ff]" />
      <span className="tracking-widest uppercase">Initializing God's Eye View Geospatial Battlespace...</span>
    </div>
  )
});

const StrategyMap3D = dynamic(() => import('@/components/map/StrategyMap3D'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[#02060f] text-cyan-400 font-mono text-xs gap-3">
      <div className="w-8 h-8 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin shadow-[0_0_12px_#00f0ff]" />
      <span className="tracking-widest uppercase">Initializing 3D Orbital Earth...</span>
    </div>
  )
});

export default function MapPage() {
  // View Modes: Leaflet God's Eye View vs 3D Earth Globe vs 2D Tactical Vector C2
  const [viewMode, setViewMode] = useState<'leaflet' | '3d-globe' | '2d'>('leaflet');

  // Tile Provider for Leaflet Map
  const [tileProvider, setTileProvider] = useState<'satellite' | 'dark' | 'street'>('satellite');

  // Sensor Optics Mode: Normal, NVG (Night Vision), FLIR (Thermal Ironbow), CRT (Vector Wireframe)
  const [sensorMode, setSensorMode] = useState<'normal' | 'nvg' | 'flir' | 'crt'>('normal');

  // Active Chase Aircraft ID for Cockpit Mode
  const [chaseAircraftId, setChaseAircraftId] = useState<string | null>(null);

  // Layer Toggles
  const [showDomes, setShowDomes] = useState(true);
  const [domeMode, setDomeMode] = useState<'focus' | 'all' | 'off'>('focus');
  const [showAirbases, setShowAirbases] = useState(true);
  const [showArmyBases, setShowArmyBases] = useState(true);
  const [showSystems, setShowSystems] = useState(true);
  const [showMetros, setShowMetros] = useState(true);
  const [showCommands, setShowCommands] = useState(true);
  const [rulerActive, setRulerActive] = useState(false);

  // Filter Category for SAM & Radar Systems
  const [filterCategory, setFilterCategory] = useState<string>('ALL');

  // Camera Presets for Quick Jump
  const [cameraPreset, setCameraPreset] = useState<
    'national' | 'western' | 'northern' | 'eastern' | 'peninsular' | 'topdown'
  >('national');

  // Simulated Incursion Vector
  const [simIncursion, setSimIncursion] = useState(false);

  // Selected Entity for Inspection Card
  const [selectedEntity, setSelectedEntity] = useState<any>(STRATEGIC_DEFENCE_SYSTEMS[0]);

  // Handle Scramble Sortie
  const handleScrambleSortie = () => {
    const fighter = INITIAL_AIRCRAFT_ROSTER.find(a => a.callsign === 'GOLDEN-01') || INITIAL_AIRCRAFT_ROSTER[0];
    setChaseAircraftId(fighter.id);
    setSelectedEntity(fighter);
  };

  return (
    <div className="space-y-4 relative">
      {/* Top Header & VisionOS Control Bar */}
      <div className="card p-6 border border-white/10 bg-slate-900/60 backdrop-blur-xl shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
              <span className="text-[11px] font-mono tracking-widest text-emerald-400 uppercase font-semibold">
                GOD'S EYE VIEW • Strategic Air Defense Battlespace
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20 font-mono">
                DEFCON 2
              </span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-bold text-white tracking-tight">
              Integrated Strategic Aerospace Defense Map
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Interactive high-resolution Google Maps & Leaflet battlespace modeling real-time fighter sorties, surveillance drones, and multi-layered air defense umbrellas across the World and Subcontinent.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* 3-Way Geospatial Perspective Control */}
            <div className="p-1 rounded-xl bg-slate-950/80 border border-white/10 flex items-center gap-1 shadow-inner">
              <button
                onClick={() => setViewMode('leaflet')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                  viewMode === 'leaflet'
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>🗺️</span>
                <span>God's Eye Map</span>
              </button>
              <button
                onClick={() => setViewMode('3d-globe')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                  viewMode === '3d-globe'
                    ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-lg shadow-purple-500/25'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>🌍</span>
                <span>3D Earth Globe</span>
              </button>
              <button
                onClick={() => setViewMode('2d')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                  viewMode === '2d'
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>📋</span>
                <span>2D Vector</span>
              </button>
            </div>

            {/* Scramble IAF Sortie Button */}
            <button
              onClick={handleScrambleSortie}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-cyan-500/40 bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 hover:text-white transition-all duration-200 shadow-lg shadow-cyan-500/20 flex items-center gap-2"
            >
              <span>⚡</span>
              <span>Scramble Sortie</span>
            </button>

            {/* Incursion Simulation Button */}
            <button
              onClick={() => setSimIncursion(s => !s)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all duration-200 flex items-center gap-2 ${
                simIncursion
                  ? 'bg-red-500/20 text-red-300 border-red-500/40 shadow-lg shadow-red-500/20 animate-pulse'
                  : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${simIncursion ? 'bg-red-400' : 'bg-slate-400'}`} />
              <span>{simIncursion ? 'Incursion Active' : 'Simulate Incursion'}</span>
            </button>
          </div>
        </div>

        {/* Sensor Optics Selector Bar & Sector Controls */}
        <div className="mt-5 pt-4 border-t border-white/5 flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Sensor Optics Selector */}
          <div className="flex items-center gap-1.5 bg-slate-950/60 p-1 rounded-xl border border-white/5">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider px-2">
              Sensor Optics:
            </span>
            {[
              { id: 'normal', label: 'Optical', icon: '👁️' },
              { id: 'nvg', label: 'NVG Night', icon: '🟢' },
              { id: 'flir', label: 'FLIR Thermal', icon: '🔥' },
              { id: 'crt', label: 'CRT Vector', icon: '💻' }
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => setSensorMode(opt.id as any)}
                className={`px-2.5 py-1 rounded-lg font-medium text-[11px] transition-all flex items-center gap-1.5 ${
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

          {/* Sector Buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
            <span className="text-[11px] font-mono text-slate-500 uppercase tracking-wider mr-1">
              Sectors:
            </span>
            {[
              { id: 'national', label: 'All India' },
              { id: 'western', label: 'Western Front (WAC/SWAC)' },
              { id: 'northern', label: 'Northern LAC (Ladakh)' },
              { id: 'eastern', label: 'Eastern Front (EAC)' },
              { id: 'peninsular', label: 'Peninsular / SAC' }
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

          {/* Quick Visibility Layer Toggles */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (domeMode === 'focus') setDomeMode('all');
                else if (domeMode === 'all') { setDomeMode('off'); setShowDomes(false); }
                else { setDomeMode('focus'); setShowDomes(true); }
              }}
              className={`px-2.5 py-1 rounded-lg font-mono text-[11px] transition-all flex items-center gap-1.5 ${
                domeMode === 'focus'
                  ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30'
                  : domeMode === 'all'
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-sm'
                  : 'bg-white/5 text-slate-500 border border-white/5'
              }`}
              title="Click to cycle: Clean (Focus) → All Domes → Off"
            >
              <span>📡</span>
              <span>{domeMode === 'focus' ? 'Domes: Focus' : domeMode === 'all' ? 'Domes: All' : 'Domes: Off'}</span>
            </button>
            <button
              onClick={() => setShowAirbases(a => !a)}
              className={`px-2.5 py-1 rounded-lg font-mono text-[11px] transition-all flex items-center gap-1.5 ${
                showAirbases
                  ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30'
                  : 'bg-white/5 text-slate-500 border border-white/5'
              }`}
            >
              <span>✈️</span>
              <span>Airbases</span>
            </button>
            <button
              onClick={() => setShowArmyBases(b => !b)}
              className={`px-2.5 py-1 rounded-lg font-mono text-[11px] transition-all flex items-center gap-1.5 ${
                showArmyBases
                  ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                  : 'bg-white/5 text-slate-500 border border-white/5'
              }`}
            >
              <span>🎖️</span>
              <span>Army Bases</span>
            </button>
            <button
              onClick={() => setShowSystems(s => !s)}
              className={`px-2.5 py-1 rounded-lg font-mono text-[11px] transition-all flex items-center gap-1.5 ${
                showSystems
                  ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30'
                  : 'bg-white/5 text-slate-500 border border-white/5'
              }`}
            >
              <span>🛡️</span>
              <span>Batteries</span>
            </button>
            <button
              onClick={() => setRulerActive(r => !r)}
              className={`px-2.5 py-1 rounded-lg font-mono text-[11px] transition-all flex items-center gap-1.5 ${
                rulerActive
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                  : 'bg-white/5 text-slate-500 border border-white/5'
              }`}
            >
              <span>📏</span>
              <span>Ruler</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Map Viewport and Tactical Side Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
        {/* Map Viewport - Expansive and Google Maps Style */}
        <div
          className="xl:col-span-3 card p-0 overflow-hidden relative border border-white/10 rounded-2xl shadow-2xl"
          style={{ height: '780px' }}
        >
          {viewMode === 'leaflet' ? (
            <GodsEyeLeafletMap
              showDomes={showDomes}
              domeMode={domeMode}
              showAirbases={showAirbases}
              showArmyBases={showArmyBases}
              showSystems={showSystems}
              showMetros={showMetros}
              filterCategory={filterCategory}
              cameraPreset={cameraPreset}
              simIncursion={simIncursion}
              selectedEntity={selectedEntity}
              onSelectEntity={setSelectedEntity}
              tileProvider={tileProvider}
              onSetTileProvider={setTileProvider}
              sensorMode={sensorMode}
              onSetSensorMode={setSensorMode}
              chaseAircraftId={chaseAircraftId}
              onSetChaseAircraftId={setChaseAircraftId}
              rulerActive={rulerActive}
            />
          ) : viewMode === '3d-globe' ? (
            <StrategyMap3D
              showDomes={showDomes}
              domeMode={domeMode}
              showAirbases={showAirbases}
              showArmyBases={showArmyBases}
              showSystems={showSystems}
              showMetros={showMetros}
              filterCategory={filterCategory}
              cameraPreset={cameraPreset}
              simIncursion={simIncursion}
              selectedEntity={selectedEntity}
              onSelectEntity={setSelectedEntity}
              mapViewType="globe"
              sensorMode={sensorMode}
              onSetSensorMode={setSensorMode}
              chaseAircraftId={chaseAircraftId}
              onSetChaseAircraftId={setChaseAircraftId}
            />
          ) : (
            <StrategyMap2D
              showDomes={showDomes}
              showAirbases={showAirbases}
              showArmyBases={showArmyBases}
              showSystems={showSystems}
              showMetros={showMetros}
              showCommands={showCommands}
              filterCategory={filterCategory}
              selectedEntity={selectedEntity}
              onSelectEntity={setSelectedEntity}
              rulerActive={rulerActive}
            />
          )}

          {/* Bottom HUD Hint */}
          <div className="absolute bottom-4 left-4 pointer-events-none z-[1000] flex items-center gap-3">
            <div className="glass px-3 py-1.5 rounded-xl border border-white/10 text-[10px] font-mono text-slate-300">
              Drag: Free Pan • Scroll: Infinite Zoom • Click marker: Inspect & Cockpit Track
            </div>
          </div>
        </div>

        {/* Side Panel: Entity Inspector & Air Situation Roster */}
        <div className="space-y-4">
          {/* Selected Entity Glassmorphism Inspector Card */}
          {selectedEntity && (
            <div className="card p-5 border border-cyan-500/30 bg-slate-900/80 backdrop-blur-xl shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none" />

              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono tracking-wider text-cyan-400 uppercase font-semibold">
                  Tactical Asset Inspector
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                  {selectedEntity.country || selectedEntity.command || 'NATIONAL'}
                </span>
              </div>

              <h2 className="text-lg font-bold text-white tracking-tight">
                {selectedEntity.callsign || selectedEntity.name}
              </h2>

              {/* Aircraft Details */}
              {'modelName' in selectedEntity && (
                <div className="mt-3 space-y-2.5 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-950/60 border border-cyan-500/20 space-y-1">
                    <div className="text-[10px] text-cyan-400 font-mono font-semibold">Model & Operator</div>
                    <div className="text-white font-medium">{selectedEntity.modelName}</div>
                    <div className="text-[10px] text-slate-400">{selectedEntity.operator}</div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2.5 rounded-xl bg-slate-950/60 border border-white/5">
                      <div className="text-[10px] text-slate-400 font-mono">Airspeed</div>
                      <div className="text-emerald-400 font-bold text-sm">
                        {selectedEntity.speedKts} kts (M{selectedEntity.mach})
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-950/60 border border-white/5">
                      <div className="text-[10px] text-slate-400 font-mono">Altitude</div>
                      <div className="text-cyan-400 font-bold text-sm">
                        {Math.round(selectedEntity.altitudeM).toLocaleString()} m
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => setChaseAircraftId(selectedEntity.id)}
                    className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold text-xs transition-all shadow-lg shadow-cyan-500/25 flex items-center justify-center gap-2"
                  >
                    <span>🎯</span>
                    <span>Board Cockpit / Track Flight</span>
                  </button>
                </div>
              )}

              {/* Airbase Details */}
              {'squadrons' in selectedEntity && (
                <div className="mt-3 space-y-2.5 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-950/60 border border-white/5 space-y-1">
                    <div className="text-[10px] text-slate-400 font-mono">Assigned Fighter Squadrons</div>
                    <div className="text-slate-200 font-medium">{selectedEntity.squadrons}</div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2.5 rounded-xl bg-slate-950/60 border border-white/5">
                      <div className="text-[10px] text-slate-400 font-mono">Runway Strip</div>
                      <div className="text-white font-semibold">{selectedEntity.runways}</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-950/60 border border-white/5">
                      <div className="text-[10px] text-slate-400 font-mono">Base Elevation</div>
                      <div className="text-white font-semibold">{selectedEntity.elevation} m</div>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-950/60 border border-white/5">
                    <div className="text-[10px] text-slate-400 font-mono">Stationed Combat Aircraft</div>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {selectedEntity.aircraft.map((ac: string) => (
                        <span key={ac} className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 text-[10px] border border-cyan-500/20 font-mono">
                          {ac}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* SAM Battery / Radar Details */}
              {'rangeKm' in selectedEntity && (
                <div className="mt-3 space-y-2.5 text-xs">
                  {selectedEntity.coLocatedBase && (
                    <div className="p-2.5 rounded-xl bg-slate-950/60 border border-cyan-500/20 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-cyan-400 font-mono font-semibold">Co-located Base</span>
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                          {selectedEntity.operatorBranch} AD
                        </span>
                      </div>
                      <div className="text-white font-medium text-xs">{selectedEntity.coLocatedBase}</div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2.5 rounded-xl bg-slate-950/60 border border-white/5">
                      <div className="text-[10px] text-slate-400 font-mono">Kinetic Range</div>
                      <div className="text-emerald-400 font-bold text-base">{selectedEntity.rangeKm} km</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-950/60 border border-white/5">
                      <div className="text-[10px] text-slate-400 font-mono">Altitude Ceiling</div>
                      <div className="text-cyan-400 font-bold text-base">{selectedEntity.maxAltM / 1000} km</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Live Air Situation Contact Roster (God's Eye View) */}
          <div className="card p-4 border border-white/10 bg-slate-900/60 backdrop-blur-xl">
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Air Situation Roster (ADS-B)
              </h3>
              <span className="text-[10px] font-mono text-slate-500">
                {INITIAL_AIRCRAFT_ROSTER.length} Contacts
              </span>
            </div>
            <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-1">
              {INITIAL_AIRCRAFT_ROSTER.map((ac) => (
                <div
                  key={ac.id}
                  onClick={() => {
                    setSelectedEntity(ac);
                    setChaseAircraftId(ac.id);
                  }}
                  className={`flex items-center justify-between p-2 rounded-xl text-left transition-all border cursor-pointer ${
                    chaseAircraftId === ac.id
                      ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-md'
                      : 'bg-slate-950/40 border-white/5 text-slate-300 hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-sm">
                      {ac.type === 'FIGHTER' ? '✈️' : ac.type === 'DRONE' ? '🛰️' : '🛫'}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate flex items-center gap-1.5">
                        <span>{ac.callsign}</span>
                        <span className={`text-[9px] px-1 rounded font-mono ${
                          ac.country === 'IN' ? 'bg-sky-500/20 text-sky-300' : 'bg-red-500/20 text-red-300'
                        }`}>
                          {ac.country}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono truncate">
                        {ac.modelName} • M{ac.mach}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                    Track
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Defense Umbrella Tiers */}
          <div className="card p-4 border border-white/10 bg-slate-900/60 backdrop-blur-xl">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5">
              Defense Umbrella Tiers
            </h3>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'ALL', label: 'All Systems', color: '#38bdf8', count: STRATEGIC_DEFENCE_SYSTEMS.length },
                { id: 'LONG_RANGE', label: 'S-400 (400km)', color: '#ef4444', count: 4 },
                { id: 'MEDIUM_RANGE', label: 'Barak-8 (100km)', color: '#f59e0b', count: 6 },
                { id: 'SHORT_RANGE', label: 'Akash (80km)', color: '#10b981', count: 8 }
              ].map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setFilterCategory(cat.id)}
                  className={`px-3 py-2 rounded-xl text-left text-xs transition-all border ${
                    filterCategory === cat.id
                      ? 'bg-white/10 text-white border-white/20 shadow-md'
                      : 'bg-slate-950/40 text-slate-400 border-white/5 hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
                      <span className="font-medium">{cat.label}</span>
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">{cat.count}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
