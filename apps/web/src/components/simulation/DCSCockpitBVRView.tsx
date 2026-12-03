'use client';

import React, { useState, useEffect } from 'react';
import { ThreatData, DefenderData, InterceptorData } from './DCSSimulationMapView';

export interface DCSCockpitBVRViewProps {
  threats: ThreatData[];
  defenders: DefenderData[];
  interceptors: InterceptorData[];
  simTime: number;
  isPlaying: boolean;
}

export default function DCSCockpitBVRView({
  threats,
  defenders,
  interceptors,
  simTime,
  isPlaying,
}: DCSCockpitBVRViewProps) {
  // MFD Avionics State
  const [mfdMode, setMfdMode] = useState<'RWR' | 'RADAR' | 'WEAPONS'>('RADAR');
  const [radarRangeKm, setRadarRangeKm] = useState<number>(160);
  const [chaffCount, setChaffCount] = useState<number>(60);
  const [flareCount, setFlareCount] = useState<number>(30);
  const [countermeasureDeployed, setCountermeasureDeployed] = useState<string | null>(null);

  // Deploy Countermeasures
  const handleDispenseCM = (type: 'CHAFF' | 'FLARE') => {
    if (type === 'CHAFF' && chaffCount > 0) {
      setChaffCount(prev => prev - 2);
      setCountermeasureDeployed('CHAFF DISPENSED • RADAR BLOOM ACTIVE');
      setTimeout(() => setCountermeasureDeployed(null), 2000);
    } else if (type === 'FLARE' && flareCount > 0) {
      setFlareCount(prev => prev - 2);
      setCountermeasureDeployed('FLARES RELEASED • IR DECOY CLUSTER');
      setTimeout(() => setCountermeasureDeployed(null), 2000);
    }
  };

  // Active radar contacts within range
  const activeContacts = threats.filter(t => !t.isDead && !t.isLeaked);
  const isThreatLocked = threats.some(t => t.detected && !t.isDead);
  const isMissileInbound = interceptors.some(i => !i.isDead);

  return (
    <div className="relative w-full h-[560px] rounded-3xl overflow-hidden border border-emerald-500/30 bg-[#020907] p-4 flex flex-col justify-between shadow-[0_24px_54px_rgba(0,0,0,0.85)] select-none font-mono">
      {/* CRT SCANLINE SHADER OVERLAY */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(#052e16_1px,transparent_1px)] [background-size:16px_16px] opacity-30" />
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(16,185,129,0.03)_50%,rgba(0,0,0,0.4)_50%)] [background-size:100%_4px]" />

      {/* TOP HUD STATUS BANNER */}
      <div className="relative z-10 flex items-center justify-between border-b border-emerald-500/30 pb-2.5 text-xs text-emerald-400">
        <div className="flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-extrabold tracking-widest uppercase">DCS F1 COCKPIT BVR AVIONICS</span>
          <span className="text-slate-400">|</span>
          <span className="text-slate-300">IFF: AUTO INTERROGATION</span>
        </div>

        {/* Master Caution & Missile Warning */}
        <div className="flex items-center gap-2">
          {isMissileInbound && (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded bg-rose-500/20 border border-rose-500 text-rose-400 font-extrabold text-[11px] animate-pulse">
              <span>⚠️</span>
              <span>MISSILE LAUNCH ACTIVE</span>
            </div>
          )}
          {isThreatLocked && !isMissileInbound && (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded bg-amber-500/20 border border-amber-500 text-amber-400 font-extrabold text-[11px]">
              <span>RADAR LOCK SPIKE</span>
            </div>
          )}
          <div className="text-[11px] text-emerald-400 font-bold px-2.5 py-1 bg-emerald-950/40 border border-emerald-500/40 rounded">
            T+{simTime}s
          </div>
        </div>
      </div>

      {/* MAIN COCKPIT MFD INSTRUMENTS */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-4 flex-1 my-3">
        {/* LEFT: BVR B-Scope Radar Display */}
        <div className="md:col-span-2 relative rounded-2xl border border-emerald-500/40 bg-slate-950/70 p-3 flex flex-col justify-between overflow-hidden shadow-inner">
          {/* Radar Header */}
          <div className="flex items-center justify-between text-[11px] text-emerald-300 border-b border-emerald-500/20 pb-1.5">
            <span className="font-bold">AESA B-SCOPE • SCAN ±60° • 4-BAR</span>
            <div className="flex items-center gap-2">
              <span className="text-slate-400">SCALE:</span>
              {([80, 160, 240, 320] as const).map(rng => (
                <button
                  key={rng}
                  type="button"
                  onClick={() => setRadarRangeKm(rng)}
                  className={`px-1.5 py-0.5 rounded text-[10px] cursor-pointer ${
                    radarRangeKm === rng
                      ? 'bg-emerald-500 text-slate-950 font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {rng}km
                </button>
              ))}
            </div>
          </div>

          {/* Radar Scope Coordinate Grid */}
          <div className="relative flex-1 my-2 flex items-center justify-center">
            {/* Range Lines */}
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-25">
              <div className="w-full border-b border-dashed border-emerald-400" />
              <div className="w-full border-b border-dashed border-emerald-400" />
              <div className="w-full border-b border-dashed border-emerald-400" />
              <div className="w-full border-b border-emerald-400" />
            </div>
            {/* Azimuth Lines */}
            <div className="absolute inset-0 flex justify-between pointer-events-none opacity-25">
              <div className="h-full border-r border-dashed border-emerald-400" />
              <div className="h-full border-r border-emerald-400" />
              <div className="h-full border-r border-dashed border-emerald-400" />
            </div>

            {/* Moving Radar Antenna Sweep Line */}
            <div
              className="absolute inset-y-0 w-0.5 bg-emerald-400 opacity-60 pointer-events-none"
              style={{
                left: `${50 + Math.sin(simTime * 1.5) * 45}%`,
                boxShadow: '0 0 12px #34d399',
              }}
            />

            {/* Radar Contacts */}
            {activeContacts.map(t => {
              // Map simulation (x, y) to B-Scope screen coordinates
              const normX = Math.max(10, Math.min(90, t.x));
              const normY = Math.max(10, Math.min(90, t.y));
              const isLocked = t.detected;

              return (
                <div
                  key={t.id}
                  className="absolute transition-all duration-300 flex flex-col items-center"
                  style={{ left: `${normX}%`, top: `${normY}%`, transform: 'translate(-50%, -50%)' }}
                >
                  <div
                    className={`w-4 h-4 rounded-sm flex items-center justify-center text-[9px] font-bold ${
                      isLocked
                        ? 'border-2 border-rose-500 bg-rose-500/30 text-rose-300 animate-pulse'
                        : 'border border-amber-400 bg-amber-400/20 text-amber-300'
                    }`}
                  >
                    ▲
                  </div>
                  <span className="text-[8px] text-emerald-300 bg-slate-950/80 px-1 rounded mt-0.5">
                    {t.threat.name.split(' ')[0]} M{t.threat.speed.toFixed(1)}
                  </span>
                </div>
              );
            })}

            {/* Command Sector Friendly Defenses */}
            {defenders.map(d => (
              <div
                key={d.id}
                className="absolute flex flex-col items-center pointer-events-none"
                style={{ left: `${d.x}%`, top: `${d.y}%`, transform: 'translate(-50%, -50%)' }}
              >
                <div className="w-3 h-3 border border-amber-400 bg-amber-400/20 transform rotate-45" />
                <span className="text-[8px] text-amber-400 mt-1">{d.system.name.split(' ')[0]}</span>
              </div>
            ))}
          </div>

          {/* Radar Bottom Readouts */}
          <div className="flex items-center justify-between text-[10px] text-emerald-400/70 border-t border-emerald-500/20 pt-1.5">
            <span>ANT EL: +4.5°</span>
            <span>PRF: INTERLEAVED</span>
            <span>CONTACTS: {activeContacts.length} ACTIVE</span>
            <span>WEZ STATUS: ENERGIZED</span>
          </div>
        </div>

        {/* RIGHT: 360° RWR (Radar Warning Receiver) & Countermeasure Panel */}
        <div className="relative rounded-2xl border border-emerald-500/40 bg-slate-950/70 p-3 flex flex-col justify-between shadow-inner">
          <div className="text-[11px] font-bold text-emerald-300 border-b border-emerald-500/20 pb-1.5 flex justify-between">
            <span>RWR AZIMUTH 360°</span>
            <span className={isThreatLocked ? 'text-rose-400 animate-pulse' : 'text-emerald-400'}>
              {isThreatLocked ? 'SPIKE DETECTED' : 'CLEAR'}
            </span>
          </div>

          {/* Circular RWR Display */}
          <div className="relative flex-1 my-2 flex items-center justify-center">
            {/* Outer Ring */}
            <div className="w-36 h-36 rounded-full border border-emerald-500/40 relative flex items-center justify-center">
              {/* Inner Lethal Ring */}
              <div className="w-24 h-24 rounded-full border border-dashed border-emerald-500/30 flex items-center justify-center">
                {/* Center Aircraft Cross */}
                <div className="w-3 h-3 border border-emerald-400 flex items-center justify-center text-[8px] text-emerald-400">
                  +
                </div>
              </div>

              {/* RWR Cardinal Markers */}
              <span className="absolute top-1 text-[9px] text-emerald-400/60 font-bold">12</span>
              <span className="absolute bottom-1 text-[9px] text-emerald-400/60 font-bold">06</span>
              <span className="absolute left-1 text-[9px] text-emerald-400/60 font-bold">09</span>
              <span className="absolute right-1 text-[9px] text-emerald-400/60 font-bold">03</span>

              {/* RWR Emitters */}
              {threats
                .filter(t => !t.isDead && t.detected)
                .map((t, idx) => {
                  const angle = (idx * (360 / Math.max(1, activeContacts.length)) - 90) * (Math.PI / 180);
                  const r = 48; // radius on RWR
                  const ex = Math.cos(angle) * r;
                  const ey = Math.sin(angle) * r;

                  return (
                    <div
                      key={t.id}
                      className="absolute flex items-center justify-center"
                      style={{
                        transform: `translate(${ex}px, ${ey}px)`,
                      }}
                    >
                      <div className="px-1 py-0.5 rounded bg-rose-500/30 border border-rose-500 text-rose-300 text-[9px] font-extrabold animate-bounce">
                        21
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Defensive Countermeasures Panel */}
          <div className="border-t border-emerald-500/20 pt-2 space-y-2">
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-slate-400">CHAFF POD:</span>
              <span className="text-emerald-400 font-bold">{chaffCount} RDS</span>
              <button
                type="button"
                onClick={() => handleDispenseCM('CHAFF')}
                className="px-2 py-1 bg-emerald-500/20 border border-emerald-500 text-emerald-300 text-[10px] font-bold rounded cursor-pointer hover:bg-emerald-500/30 active:scale-95 transition-all"
              >
                PULL CHAFF
              </button>
            </div>
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-slate-400">FLARE POD:</span>
              <span className="text-amber-400 font-bold">{flareCount} RDS</span>
              <button
                type="button"
                onClick={() => handleDispenseCM('FLARE')}
                className="px-2 py-1 bg-amber-500/20 border border-amber-500 text-amber-300 text-[10px] font-bold rounded cursor-pointer hover:bg-amber-500/30 active:scale-95 transition-all"
              >
                DROP FLARE
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER NOTICE / COUNTERMEASURE STATUS */}
      <div className="relative z-10 flex items-center justify-between text-[11px] text-emerald-400/80 border-t border-emerald-500/30 pt-2">
        <span>MODE: COMBAT AIR PATROL [CAP]</span>
        {countermeasureDeployed ? (
          <span className="text-amber-300 font-extrabold animate-pulse">{countermeasureDeployed}</span>
        ) : (
          <span>DEFENSIVE SUITE: ARMED & AUTOMATIC</span>
        )}
        <span>COMM: SECURE ENCRYPTED TACTICAL LINK</span>
      </div>
    </div>
  );
}
