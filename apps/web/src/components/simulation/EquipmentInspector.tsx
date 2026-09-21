'use client';

import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Center } from '@react-three/drei';
import { COUNTRY_FLAGS } from './EquipmentRenderer2D';
import {
  S400LauncherModel,
  PhasedArrayRadarModel,
  FighterJetModel,
  BrahMosMissileModel,
  CombatDroneModel,
  SAMInterceptorModel,
  BallisticMissileModel,
  HypersonicGlideModel,
} from './MilitaryModels3D';

export interface InspectorTarget {
  id: string;
  name: string;
  type: 'THREAT' | 'DEFENDER' | 'INTERCEPTOR';
  category?: string;
  country?: string;
  speed?: number; // Mach
  altitude?: number; // meters
  rcs?: number; // m²
  range?: number; // km
  cost?: number; // USD M
  status?: string;
  ammo?: number;
  missileName?: string;
  description?: string;
}

interface EquipmentInspectorProps {
  target: InspectorTarget | null;
  onClose: () => void;
}

// ---------------------------------------------------------------------------
// 3D MODEL SELECTOR COMPONENT
// ---------------------------------------------------------------------------
function Inspector3DPreview({
  target,
  viewStyle = 'solid',
}: {
  target: InspectorTarget;
  viewStyle: 'solid' | 'wireframe';
}) {
  const cat = (target.category || '').toUpperCase();
  const name = (target.name || '').toUpperCase();
  const isThreat = target.type === 'THREAT';

  let ModelComponent: React.ReactNode = null;

  if (cat === 'RADAR' || name.includes('RADAR')) {
    ModelComponent = <PhasedArrayRadarModel color="#fbbf24" />;
  } else if (cat === 'FIGHTER' || name.includes('SU-') || name.includes('RAFALE') || name.includes('J-20') || name.includes('JF-17') || name.includes('TEJAS')) {
    ModelComponent = <FighterJetModel color={isThreat ? '#ef4444' : '#38bdf8'} />;
  } else if (cat === 'HYPERSONIC' || name.includes('DF-17') || name.includes('AVANGARD') || name.includes('HGV')) {
    ModelComponent = <HypersonicGlideModel color={isThreat ? '#f43f5e' : '#0284c7'} />;
  } else if (cat === 'BALLISTIC' || name.includes('AGNI') || name.includes('SHAHEEN') || name.includes('GHAURI') || name.includes('DF-21') || name.includes('DF-26')) {
    ModelComponent = <BallisticMissileModel color={isThreat ? '#94a3b8' : '#cbd5e1'} isHypersonic={name.includes('AGNI-P')} />;
  } else if (cat === 'UAV' || cat === 'DRONE' || name.includes('DRONE') || name.includes('LOONG') || name.includes('PREDATOR')) {
    ModelComponent = <CombatDroneModel color={isThreat ? '#f43f5e' : '#94a3b8'} />;
  } else if (cat === 'CRUISE' || name.includes('BRAHMOS') || name.includes('BABUR') || name.includes('RA\'AD')) {
    ModelComponent = <BrahMosMissileModel color={isThreat ? '#ef4444' : '#0284c7'} />;
  } else if (target.type === 'INTERCEPTOR' || name.includes('INTERCEPTOR') || name.includes('40N6')) {
    ModelComponent = <SAMInterceptorModel color="#38bdf8" />;
  } else {
    // Default SAM Launcher TEL
    ModelComponent = <S400LauncherModel color={isThreat ? '#f43f5e' : '#10b981'} />;
  }

  return (
    <Center>
      <group scale={1.15}>
        {ModelComponent}
      </group>
    </Center>
  );
}

export default function EquipmentInspector({ target, onClose }: EquipmentInspectorProps) {
  const [viewStyle, setViewStyle] = useState<'solid' | 'wireframe'>('solid');
  const [isAutoRotating, setIsAutoRotating] = useState(true);

  if (!target) return null;

  const flag = target.country ? (COUNTRY_FLAGS[target.country.toLowerCase()] || '🌐') : '🌐';
  const isThreat = target.type === 'THREAT';

  return (
    <div className="absolute top-4 right-4 z-40 w-96 rounded-3xl bg-[#080d1a]/95 backdrop-blur-3xl border border-white/20 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2),0_24px_54px_rgba(0,0,0,0.95)] p-4 text-slate-100 animate-in fade-in slide-in-from-right-3 duration-200 flex flex-col gap-3 select-none">
      {/* HEADER WITH COUNTRY & DISMISS BUTTON */}
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
        <div className="flex items-center gap-2.5">
          <span className="text-2xl" title={target.country}>{flag}</span>
          <div>
            <div className="text-sm font-extrabold tracking-tight text-white flex items-center gap-1.5">
              {target.name}
            </div>
            <div className="text-[11px] text-slate-400 font-mono tracking-tight">
              {target.category || (isThreat ? 'Air Threat Weapon' : 'Defensive Battery')}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-7 h-7 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/10 flex items-center justify-center text-slate-300 hover:text-white active:scale-95 transition-all cursor-pointer"
          aria-label="Close Inspector"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* ---------------- INTERACTIVE 3D EQUIPMENT TURNTABLE ---------------- */}
      <div className="relative w-full h-44 rounded-2xl overflow-hidden bg-slate-950/80 border border-white/10 shadow-inner">
        {/* Hologram Grid Lines Background */}
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:12px_12px] opacity-40" />

        {/* 3D Canvas */}
        <Canvas camera={{ position: [2.8, 1.8, 3.2], fov: 42 }}>
          <ambientLight intensity={0.7} />
          <directionalLight position={[5, 8, 5]} intensity={1.5} castShadow />
          <directionalLight position={[-5, -4, -5]} intensity={0.5} />
          <pointLight position={[0, 4, 0]} intensity={1.2} color="#38bdf8" />

          <Suspense fallback={null}>
            <Inspector3DPreview target={target} viewStyle={viewStyle} />
          </Suspense>

          <OrbitControls
            enablePan={false}
            enableZoom={true}
            minDistance={2.0}
            maxDistance={6.0}
            autoRotate={isAutoRotating}
            autoRotateSpeed={1.8}
          />
        </Canvas>

        {/* 3D Turntable Top Controls Bar */}
        <div className="absolute top-2 inset-x-2 flex justify-between items-center pointer-events-none">
          <div className="px-2 py-0.5 rounded-full bg-slate-900/80 border border-white/10 text-[9px] font-mono text-sky-400 font-bold flex items-center gap-1.5 shadow">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
            <span>3D TACTICAL MODEL</span>
          </div>

          <div className="flex items-center gap-1 pointer-events-auto">
            <button
              type="button"
              onClick={() => setIsAutoRotating(!isAutoRotating)}
              className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold transition-all cursor-pointer ${
                isAutoRotating
                  ? 'bg-sky-500/20 text-sky-400 border border-sky-500/40'
                  : 'bg-white/5 text-slate-400 hover:text-white border border-white/10'
              }`}
              title="Toggle Auto Rotation"
            >
              {isAutoRotating ? 'ROTATING' : 'PAUSED'}
            </button>
          </div>
        </div>

        {/* 3D Turntable Bottom Helper */}
        <div className="absolute bottom-1.5 inset-x-2 flex justify-center pointer-events-none">
          <span className="text-[9px] font-mono text-slate-500 bg-slate-950/60 px-2 py-0.5 rounded-full border border-white/5">
            DRAG TO ORBIT • PINCH/SCROLL TO ZOOM
          </span>
        </div>
      </div>

      {/* ROLE BADGES */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span
            className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${
              isThreat
                ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
            }`}
          >
            {isThreat ? 'Hostile Target' : 'Defensive Battery'}
          </span>
          {target.status && (
            <span className="text-[10px] font-mono text-slate-300 px-2 py-0.5 rounded-full bg-white/[0.05] border border-white/10">
              {target.status}
            </span>
          )}
        </div>
      </div>

      {/* TECHNICAL SPECIFICATIONS GRID */}
      <div className="grid grid-cols-2 gap-1.5 text-xs">
        {target.speed !== undefined && (
          <div className="bg-white/[0.04] p-2 rounded-xl border border-white/[0.06]">
            <span className="text-[10px] font-sans text-neutral-400 block mb-0.5 font-medium">Velocity</span>
            <span className="text-white font-mono font-bold">Mach {target.speed}</span>
          </div>
        )}

        {target.altitude !== undefined && (
          <div className="bg-white/[0.04] p-2 rounded-xl border border-white/[0.06]">
            <span className="text-[10px] font-sans text-neutral-400 block mb-0.5 font-medium">Flight Ceiling</span>
            <span className="text-white font-mono font-bold">
              {target.altitude >= 1000 ? `${(target.altitude / 1000).toFixed(1)} km` : `${target.altitude} m`}
            </span>
          </div>
        )}

        {target.range !== undefined && (
          <div className="bg-white/[0.04] p-2 rounded-xl border border-white/[0.06]">
            <span className="text-[10px] font-sans text-neutral-400 block mb-0.5 font-medium">Engagement Range</span>
            <span className="text-sky-400 font-mono font-bold">{target.range} km</span>
          </div>
        )}

        {target.rcs !== undefined && (
          <div className="bg-white/[0.04] p-2 rounded-xl border border-white/[0.06]">
            <span className="text-[10px] font-sans text-neutral-400 block mb-0.5 font-medium">Radar Cross-Section</span>
            <span className="text-white font-mono font-bold">{target.rcs} m²</span>
          </div>
        )}

        {target.ammo !== undefined && (
          <div className="bg-white/[0.04] p-2 rounded-xl border border-white/[0.06]">
            <span className="text-[10px] font-sans text-neutral-400 block mb-0.5 font-medium">Missile Load</span>
            <span className="text-emerald-400 font-mono font-bold">{target.ammo} Ready</span>
          </div>
        )}

        {target.cost !== undefined && (
          <div className="bg-white/[0.04] p-2 rounded-xl border border-white/[0.06]">
            <span className="text-[10px] font-sans text-neutral-400 block mb-0.5 font-medium">Unit Capital Cost</span>
            <span className="text-amber-300 font-mono font-bold">${target.cost}M</span>
          </div>
        )}
      </div>

      {/* LOADED MISSILE NOTE */}
      {target.missileName && (
        <div className="text-[11px] text-slate-200 bg-sky-500/10 border border-sky-500/20 rounded-xl p-2 leading-relaxed">
          <span className="text-sky-400 font-semibold block mb-0.5">Armed Interceptor:</span>
          <span className="font-mono text-white">{target.missileName}</span>
        </div>
      )}

      {/* DESCRIPTION */}
      {target.description && (
        <div className="text-[11px] text-slate-400 leading-relaxed font-sans bg-black/20 p-2 rounded-xl border border-white/5">
          {target.description}
        </div>
      )}
    </div>
  );
}
