'use client';

import { useMemo } from 'react';
import { TacticalAircraft } from './OpenSourceTacticalFeed';

export interface CockpitHUDProps {
  aircraft: TacticalAircraft;
  onExit: () => void;
  sensorMode: 'normal' | 'nvg' | 'flir' | 'crt';
  onSetSensorMode: (mode: 'normal' | 'nvg' | 'flir' | 'crt') => void;
  nearestTarget?: {
    name: string;
    distanceKm: number;
    bearingDeg: number;
  };
}

export default function CockpitHUD({
  aircraft,
  onExit,
  sensorMode,
  onSetSensorMode,
  nearestTarget
}: CockpitHUDProps) {
  // HUD theme colors based on sensor mode
  const { hudColor, hudGlow, hudBorder, isNightVision, isFlir, isCrt } = useMemo(() => {
    if (sensorMode === 'nvg') {
      return {
        hudColor: 'text-emerald-400',
        hudGlow: 'drop-shadow-[0_0_8px_#34d399]',
        hudBorder: 'border-emerald-500/50',
        isNightVision: true,
        isFlir: false,
        isCrt: false
      };
    }
    if (sensorMode === 'flir') {
      return {
        hudColor: 'text-amber-400',
        hudGlow: 'drop-shadow-[0_0_8px_#fbbf24]',
        hudBorder: 'border-amber-500/50',
        isNightVision: false,
        isFlir: true,
        isCrt: false
      };
    }
    if (sensorMode === 'crt') {
      return {
        hudColor: 'text-amber-300',
        hudGlow: 'drop-shadow-[0_0_8px_#f59e0b]',
        hudBorder: 'border-amber-500/50',
        isNightVision: false,
        isFlir: false,
        isCrt: true
      };
    }
    return {
      hudColor: 'text-emerald-400',
      hudGlow: 'drop-shadow-[0_0_6px_#10b981]',
      hudBorder: 'border-emerald-500/40',
      isNightVision: false,
      isFlir: false,
      isCrt: false
    };
  }, [sensorMode]);

  const altitudeFeet = Math.round(aircraft.altitudeM * 3.28084);
  const heading = Math.round(aircraft.headingDeg);

  return (
    <div className={`absolute inset-0 pointer-events-none select-none z-50 font-mono ${hudColor} ${hudGlow}`}>
      {/* Sensor Optics Fullscreen Shader Overlays */}
      {isNightVision && (
        <div className="absolute inset-0 bg-emerald-950/20 mix-blend-color pointer-events-none border-[12px] border-black/40 rounded-3xl" />
      )}
      {isFlir && (
        <div className="absolute inset-0 bg-amber-950/25 mix-blend-color pointer-events-none border-[12px] border-black/50 rounded-3xl" />
      )}
      {isCrt && (
        <div
          className="absolute inset-0 pointer-events-none opacity-20"
          style={{
            backgroundImage: 'repeating-linear-gradient(0deg, #000, #000 2px, transparent 2px, transparent 4px)'
          }}
        />
      )}

      {/* Top Banner: Callsign, Operator, and Mode Switcher */}
      <div className="absolute top-4 left-6 right-6 flex items-center justify-between pointer-events-auto">
        <div className="flex items-center gap-3 bg-slate-950/80 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/15">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-bold tracking-widest uppercase">
              CHASE CAM • {aircraft.callsign}
            </span>
          </div>
          <span className="text-[10px] text-slate-400 border-l border-white/15 pl-3">
            {aircraft.modelName} ({aircraft.operator})
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded bg-white/10 text-slate-300">
            SQUAWK {aircraft.squawk || '7000'}
          </span>
        </div>

        {/* Optics Sensor Mode Switcher Bar */}
        <div className="flex items-center gap-1.5 bg-slate-950/80 backdrop-blur-md p-1 rounded-2xl border border-white/15">
          <span className="text-[10px] uppercase text-slate-400 px-2 font-semibold">Sensor Optics:</span>
          {[
            { id: 'normal', label: 'Optical (Normal)' },
            { id: 'nvg', label: 'NVG Night Vision' },
            { id: 'flir', label: 'FLIR Thermal' },
            { id: 'crt', label: 'CRT Vector' }
          ].map((mode) => (
            <button
              key={mode.id}
              onClick={() => onSetSensorMode(mode.id as any)}
              className={`px-3 py-1 rounded-xl text-[11px] font-semibold transition-all ${
                sensorMode === mode.id
                  ? 'bg-white/20 text-white shadow-md border border-white/30'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {mode.label}
            </button>
          ))}

          {/* Exit Cockpit Button */}
          <button
            onClick={onExit}
            className="ml-2 px-3.5 py-1 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/40 text-xs font-bold transition-all shadow-lg flex items-center gap-1.5"
          >
            <span>✕</span>
            <span>EXIT COCKPIT</span>
          </button>
        </div>
      </div>

      {/* Top Heading Tape (Compass) */}
      <div className="absolute top-16 left-1/2 -translate-x-1/2 flex flex-col items-center">
        <div className="w-64 h-7 border-b-2 border-current flex items-center justify-around text-xs tracking-wider font-bold">
          <span>{((heading - 30 + 360) % 360).toString().padStart(3, '0')}</span>
          <span>{((heading - 15 + 360) % 360).toString().padStart(3, '0')}</span>
          <span className="text-sm px-1.5 py-0.5 rounded bg-current/20 font-black">
            {heading.toString().padStart(3, '0')}°
          </span>
          <span>{((heading + 15) % 360).toString().padStart(3, '0')}</span>
          <span>{((heading + 30) % 360).toString().padStart(3, '0')}</span>
        </div>
        <div className="w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-current" />
      </div>

      {/* Left Vertical Airspeed Tape (Knots & Mach) */}
      <div className="absolute left-8 top-1/2 -translate-y-1/2 flex flex-col items-start gap-1 p-3 border-l-2 border-current bg-slate-950/40 backdrop-blur-sm rounded-r-xl">
        <div className="text-[10px] text-slate-400 tracking-wider">AIRSPEED</div>
        <div className="text-2xl font-black">{Math.round(aircraft.speedKts)} <span className="text-xs">KTS</span></div>
        <div className="text-sm font-bold text-amber-400">MACH {aircraft.mach.toFixed(2)}</div>
        <div className="w-20 h-1.5 bg-slate-800 rounded-full mt-1 overflow-hidden">
          <div
            className="h-full bg-current rounded-full"
            style={{ width: `${Math.min(100, (aircraft.speedKts / 750) * 100)}%` }}
          />
        </div>
      </div>

      {/* Right Vertical Altitude Tape (Feet & Meters) */}
      <div className="absolute right-8 top-1/2 -translate-y-1/2 flex flex-col items-end gap-1 p-3 border-r-2 border-current bg-slate-950/40 backdrop-blur-sm rounded-l-xl">
        <div className="text-[10px] text-slate-400 tracking-wider">BARO ALT</div>
        <div className="text-2xl font-black">{altitudeFeet.toLocaleString()} <span className="text-xs">FT</span></div>
        <div className="text-sm font-bold text-amber-400">{Math.round(aircraft.altitudeM).toLocaleString()} M</div>
        <div className="text-[10px] text-emerald-400 mt-1">RATE: +120 FPM</div>
      </div>

      {/* Center Tactical Reticle & Pitch Ladder */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none flex flex-col items-center justify-center">
        {/* Pitch Ladder Bars */}
        <div className="space-y-8 w-44 flex flex-col items-center opacity-60">
          <div className="w-24 h-0.5 border-t border-dashed border-current flex justify-between text-[9px]">
            <span>+10</span>
            <span>+10</span>
          </div>
          <div className="w-32 h-0.5 border-t-2 border-current flex justify-between text-[10px] font-bold">
            <span>0°</span>
            <span>0°</span>
          </div>
          <div className="w-24 h-0.5 border-t border-dashed border-current flex justify-between text-[9px]">
            <span>-10</span>
            <span>-10</span>
          </div>
        </div>

        {/* Flight Path Marker (Center Circle & Wings) */}
        <div className="absolute flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border border-current flex items-center justify-center">
            <div className="w-1.5 h-1.5 rounded-full bg-current" />
          </div>
          <div className="absolute -left-4 w-4 h-0.5 bg-current" />
          <div className="absolute -right-4 w-4 h-0.5 bg-current" />
          <div className="absolute -top-3 w-0.5 h-3 bg-current" />
        </div>
      </div>

      {/* Target Acquisition / Radar Lock Reticle */}
      {nearestTarget && (
        <div className="absolute bottom-24 right-16 p-3 rounded-xl border border-red-500/60 bg-red-950/70 backdrop-blur-md text-red-300 text-xs">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-red-400 animate-ping" />
            <span className="font-bold tracking-wider">RADAR LOCK • {nearestTarget.name}</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-slate-300">
            <div>RANGE: <span className="text-white font-bold">{nearestTarget.distanceKm} km</span></div>
            <div>BRG: <span className="text-white font-bold">{nearestTarget.bearingDeg}°</span></div>
          </div>
        </div>
      )}

      {/* Bottom Status Bar: Weapon Envelopes, G-Force & Autopilot */}
      <div className="absolute bottom-4 left-6 right-6 flex items-center justify-between text-xs font-semibold bg-slate-950/80 backdrop-blur-md px-6 py-2.5 rounded-2xl border border-white/10">
        <div className="flex items-center gap-6">
          <div>
            <span className="text-slate-500 text-[10px] block">G-METER</span>
            <span className="text-sm font-bold text-emerald-400">+1.2 G</span>
          </div>
          <div>
            <span className="text-slate-500 text-[10px] block">AOA</span>
            <span className="text-sm font-bold text-white">4.2°</span>
          </div>
          <div>
            <span className="text-slate-500 text-[10px] block">MASTER ARM</span>
            <span className="text-sm font-bold text-amber-400">HOT • ASTRA-MK1 (4)</span>
          </div>
          <div>
            <span className="text-zinc-500 text-[10px] block">RADAR</span>
            <span className="text-sm font-bold text-emerald-400">UTTAM AESA (TWS)</span>
          </div>
        </div>

        <div className="flex items-center gap-4 text-[11px]">
          <span className="text-zinc-400">IFF: <span className="text-emerald-400">FRIENDLY MODE 5</span></span>
          <span className="text-zinc-400">DATA-LINK: <span className="text-amber-400">IACCS SECURE</span></span>
        </div>
      </div>
    </div>
  );
}
