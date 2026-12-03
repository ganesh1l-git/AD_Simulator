'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { TacticalAircraft, TacticalSatellite } from './OpenSourceTacticalFeed';
import {
  FighterJetModel,
  CombatDroneModel,
  BrahMosMissileModel,
  BallisticMissileModel,
  SAMInterceptorModel,
} from '../simulation/MilitaryModels3D';


// ==========================================
// 1. FIGHTER JET 3D MODEL (Su-30 / Rafale / J-20)
// ==========================================
export interface FighterJet3DProps {
  aircraft: TacticalAircraft;
  position: [number, number, number];
  rotationY: number; // heading in radians
  pitch?: number;
  roll?: number;
  isSelected?: boolean;
  onSelect?: () => void;
  sensorMode?: 'normal' | 'nvg' | 'flir' | 'crt';
  hideLabels?: boolean;
}

export function FighterJet3D({
  aircraft,
  position,
  rotationY,
  pitch = 0,
  roll = 0,
  isSelected = false,
  onSelect,
  sensorMode = 'normal',
  hideLabels = false
}: FighterJet3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const afterburnerRef = useRef<THREE.Mesh>(null);

  // Dynamic colors based on sensor mode
  const { bodyColor, canopyColor, flameColor, accentColor } = useMemo(() => {
    if (sensorMode === 'flir') {
      return {
        bodyColor: '#312e81',
        canopyColor: '#6366f1',
        flameColor: '#ffffff',
        accentColor: '#f97316'
      };
    }
    if (sensorMode === 'nvg') {
      return {
        bodyColor: '#14532d',
        canopyColor: '#22c55e',
        flameColor: '#4ade80',
        accentColor: '#10b981'
      };
    }
    if (sensorMode === 'crt') {
      return {
        bodyColor: '#1c1917',
        canopyColor: '#f59e0b',
        flameColor: '#fbbf24',
        accentColor: '#f59e0b'
      };
    }
    const isHostile = aircraft.country === 'PK' || aircraft.country === 'CN' || aircraft.type === 'BOGEY';
    return {
      bodyColor: isHostile ? '#3f3f46' : '#71717a',
      canopyColor: '#f59e0b',
      flameColor: isHostile ? '#ea580c' : '#f59e0b',
      accentColor: isHostile ? '#ef4444' : '#22c55e'
    };
  }, [sensorMode, aircraft.country, aircraft.type]);

  // Pulsing afterburner animation
  useFrame((state) => {
    if (afterburnerRef.current) {
      const pulse = 0.85 + Math.sin(state.clock.elapsedTime * 24) * 0.15;
      afterburnerRef.current.scale.set(1, pulse, 1);
    }
  });

  const scale = 0.16;

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={[pitch, rotationY, roll]}
      scale={[scale, scale, scale]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
    >
      {/* Authentic Military 5th/4.5th-Gen Fighter Jet Model */}
      <FighterJetModel color={bodyColor} />


      {/* Tactical HUD Badge & Selection Reticle */}
      {!hideLabels && (
        isSelected ? (
          <group position={[0, 1.2, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[1.5, 1.65, 32]} />
              <meshBasicMaterial color="#f59e0b" side={THREE.DoubleSide} />
            </mesh>
            <Html center distanceFactor={14} zIndexRange={[50, 0]}>
              <div className="px-2 py-0.5 rounded-lg bg-zinc-950/90 border border-amber-400 text-amber-300 text-[10px] font-mono whitespace-nowrap shadow-[0_0_15px_#f59e0b] backdrop-blur-md flex items-center gap-1.5 pointer-events-none">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                <span className="font-bold">{aircraft.callsign}</span>
                <span className="text-zinc-400">| M{aircraft.mach}</span>
                <span className="text-emerald-400">{Math.round(aircraft.altitudeM)}m</span>
              </div>
            </Html>
          </group>
        ) : (
          <Html position={[0, 0.8, 0]} center distanceFactor={16} zIndexRange={[30, 0]}>
            <div
              onClick={(e) => {
                e.stopPropagation();
                onSelect?.();
              }}
              className={`px-1.5 py-0.5 rounded cursor-pointer border text-[9px] font-mono whitespace-nowrap transition-all duration-150 ${
                aircraft.country === 'IN'
                  ? 'bg-emerald-950/85 border-emerald-500/45 text-emerald-300 hover:border-emerald-400'
                  : 'bg-red-950/85 border-red-500/45 text-red-300 hover:border-red-400'
              }`}
            >
              {aircraft.callsign}
            </div>
          </Html>
        )
      )}
    </group>
  );
}

// ==========================================
// 2. SURVEILLANCE DRONE / UAV 3D MODEL (MQ-9B / Heron)
// ==========================================
export interface DroneUAV3DProps {
  aircraft: TacticalAircraft;
  position: [number, number, number];
  rotationY: number;
  isSelected?: boolean;
  onSelect?: () => void;
  sensorMode?: 'normal' | 'nvg' | 'flir' | 'crt';
  hideLabels?: boolean;
}

export function DroneUAV3D({
  aircraft,
  position,
  rotationY,
  isSelected = false,
  onSelect,
  sensorMode = 'normal',
  hideLabels = false
}: DroneUAV3DProps) {
  const propRef = useRef<THREE.Mesh>(null);
  const sweepRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (propRef.current) {
      propRef.current.rotation.z += 0.4;
    }
    if (sweepRef.current) {
      sweepRef.current.rotation.y += 0.03;
    }
  });

  const droneColor = sensorMode === 'flir' ? '#3b0764' : sensorMode === 'nvg' ? '#064e3b' : '#94a3b8';
  const scale = 0.15;

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      scale={[scale, scale, scale]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
    >
      {/* Authentic Military MALE Combat UAV Model */}
      <CombatDroneModel color={droneColor} />


      <group position={[0, -1.6, 0]}>
        <mesh ref={sweepRef}>
          <coneGeometry args={[2.5, 3.2, 16, 1, true]} />
          <meshBasicMaterial
            color="#f59e0b"
            wireframe
            transparent
            opacity={0.18}
          />
        </mesh>
      </group>

      {!hideLabels && (
        <Html position={[0, 0.8, 0]} center distanceFactor={16} zIndexRange={[30, 0]}>
          <div
            onClick={(e) => {
              e.stopPropagation();
              onSelect?.();
            }}
            className="px-2 py-0.5 rounded bg-slate-900/90 border border-teal-500/40 text-teal-300 text-[9px] font-mono whitespace-nowrap cursor-pointer hover:border-teal-400"
          >
            <span>🛰️ {aircraft.callsign}</span>
          </div>
        </Html>
      )}
    </group>
  );
}

// ==========================================
// 3. COMMERCIAL AIRLINER / TRANSPORT 3D MODEL
// ==========================================
export interface TransportAirliner3DProps {
  aircraft: TacticalAircraft;
  position: [number, number, number];
  rotationY: number;
  isSelected?: boolean;
  onSelect?: () => void;
  sensorMode?: 'normal' | 'nvg' | 'flir' | 'crt';
  hideLabels?: boolean;
}

export function TransportAirliner3D({
  aircraft,
  position,
  rotationY,
  isSelected = false,
  onSelect,
  sensorMode = 'normal',
  hideLabels = false
}: TransportAirliner3DProps) {
  const scale = 0.18;

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      scale={[scale, scale, scale]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
    >
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.35, 0.35, 4.0, 16]} />
        <meshStandardMaterial
          color={sensorMode === 'flir' ? '#1e1b4b' : '#f8fafc'}
          metalness={0.3}
          roughness={0.4}
        />
      </mesh>

      <mesh position={[0, 0, 2.1]} scale={[1, 0.8, 1.2]}>
        <sphereGeometry args={[0.35, 16, 12]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>

      <mesh position={[0, -0.1, -0.2]}>
        <boxGeometry args={[4.8, 0.08, 0.8]} />
        <meshStandardMaterial color="#e2e8f0" />
      </mesh>

      <group position={[0, -0.25, -0.2]}>
        <mesh position={[-1.2, 0, 0]}>
          <cylinderGeometry args={[0.18, 0.18, 0.7, 12]} />
          <meshStandardMaterial
            color="#334155"
            emissive={sensorMode === 'flir' ? '#f97316' : '#000000'}
            emissiveIntensity={sensorMode === 'flir' ? 0.8 : 0}
          />
        </mesh>
        <mesh position={[1.2, 0, 0]}>
          <cylinderGeometry args={[0.18, 0.18, 0.7, 12]} />
          <meshStandardMaterial
            color="#334155"
            emissive={sensorMode === 'flir' ? '#f97316' : '#000000'}
            emissiveIntensity={sensorMode === 'flir' ? 0.8 : 0}
          />
        </mesh>
      </group>

      <mesh position={[0, 0.6, -1.8]}>
        <boxGeometry args={[0.06, 1.2, 0.8]} />
        <meshStandardMaterial color="#e11d48" />
      </mesh>

      {!hideLabels && (
        <Html position={[0, 0.9, 0]} center distanceFactor={16} zIndexRange={[30, 0]}>
          <div
            onClick={(e) => {
              e.stopPropagation();
              onSelect?.();
            }}
            className="px-2 py-0.5 rounded bg-slate-900/90 border border-slate-600 text-slate-300 text-[9px] font-mono whitespace-nowrap cursor-pointer hover:border-slate-400"
          >
            <span>✈️ {aircraft.callsign}</span>
            <span className="text-slate-500 ml-1">M{aircraft.mach}</span>
          </div>
        </Html>
      )}
    </group>
  );
}

// ==========================================
// 4. ORBITAL RECONNAISSANCE SATELLITE 3D MODEL
// ==========================================
export interface OrbitalSatellite3DProps {
  satellite: TacticalSatellite;
  position: [number, number, number];
  isSelected?: boolean;
  onSelect?: () => void;
  sensorMode?: 'normal' | 'nvg' | 'flir' | 'crt';
  hideLabels?: boolean;
}

export function OrbitalSatellite3D({
  satellite,
  position,
  isSelected = false,
  onSelect,
  sensorMode = 'normal',
  hideLabels = false
}: OrbitalSatellite3DProps) {
  const satRef = useRef<THREE.Group>(null);
  const dishRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    if (satRef.current) {
      satRef.current.rotation.y += 0.008;
    }
  });

  const scale = 0.22;

  return (
    <group
      ref={satRef}
      position={position}
      scale={[scale, scale, scale]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
    >
      <mesh>
        <boxGeometry args={[0.8, 1.2, 0.8]} />
        <meshStandardMaterial
          color={sensorMode === 'flir' ? '#fbbf24' : '#eab308'}
          metalness={0.9}
          roughness={0.2}
          emissive="#ca8a04"
          emissiveIntensity={0.2}
        />
      </mesh>

      <group position={[-1.8, 0, 0]}>
        <mesh>
          <boxGeometry args={[2.2, 0.04, 0.9]} />
          <meshStandardMaterial
            color="#1e3a8a"
            metalness={0.8}
            roughness={0.1}
            emissive="#1d4ed8"
            emissiveIntensity={0.3}
          />
        </mesh>
      </group>
      <group position={[1.8, 0, 0]}>
        <mesh>
          <boxGeometry args={[2.2, 0.04, 0.9]} />
          <meshStandardMaterial
            color="#1e3a8a"
            metalness={0.8}
            roughness={0.1}
            emissive="#1d4ed8"
            emissiveIntensity={0.3}
          />
        </mesh>
      </group>

      <mesh ref={dishRef} position={[0, -0.7, 0]} rotation={[Math.PI, 0, 0]}>
        <cylinderGeometry args={[0.5, 0.05, 0.25, 16]} />
        <meshStandardMaterial color="#f1f5f9" metalness={0.8} />
      </mesh>

      {!hideLabels && (
        <Html position={[0, 1.2, 0]} center distanceFactor={18} zIndexRange={[40, 0]}>
          <div
            onClick={(e) => {
              e.stopPropagation();
              onSelect?.();
            }}
            className="px-2 py-0.5 rounded bg-slate-950/90 border border-purple-500/50 text-purple-300 text-[9px] font-mono whitespace-nowrap cursor-pointer shadow-[0_0_10px_#a855f7]"
          >
            <span>🛰️ {satellite.name.split(' ')[0]}</span>
            <span className="text-slate-400 ml-1">[{satellite.altitudeKm}km]</span>
          </div>
        </Html>
      )}
    </group>
  );
}

// ==========================================
// 5. BALLISTIC & CRUISE MISSILE 3D MODELS
// ==========================================
export interface TacticalMissile3DProps {
  position: [number, number, number];
  rotation: [number, number, number];
  type: 'BALLISTIC' | 'CRUISE' | 'SAM_INTERCEPTOR';
  callsign: string;
  sensorMode?: 'normal' | 'nvg' | 'flir' | 'crt';
  hideLabels?: boolean;
}

export function TacticalMissile3D({
  position,
  rotation,
  type,
  callsign,
  sensorMode = 'normal',
  hideLabels = false
}: TacticalMissile3DProps) {
  const scale = type === 'BALLISTIC' ? 0.22 : 0.15;
  const isHostile = type !== 'SAM_INTERCEPTOR';

  return (
    <group position={position} rotation={rotation} scale={[scale, scale, scale]}>
      {/* Authentic Military Missile Model */}
      {type === 'BALLISTIC' ? (
        <BallisticMissileModel color={isHostile ? '#71717a' : '#d4d4d8'} />
      ) : type === 'SAM_INTERCEPTOR' ? (
        <SAMInterceptorModel color="#22c55e" />
      ) : (
        <BrahMosMissileModel color={isHostile ? '#ef4444' : '#f59e0b'} />
      )}


      {!hideLabels && (
        <Html position={[0, 0.8, 0]} center distanceFactor={14} zIndexRange={[40, 0]}>
          <div className="px-2 py-0.5 rounded-full bg-red-950/95 border border-red-500 text-red-300 text-[9px] font-mono whitespace-nowrap shadow-[0_0_12px_#ef4444] flex items-center gap-1.5 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
            <span>{callsign}</span>
          </div>
        </Html>
      )}
    </group>
  );
}

// ==========================================
// 6. KINETIC INTERCEPTION DETONATION 3D
// ==========================================
export interface KineticExplosion3DProps {
  position: [number, number, number];
  onComplete?: () => void;
}

export function KineticExplosion3D({ position }: KineticExplosion3DProps) {
  const shockwaveRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (shockwaveRef.current) {
      shockwaveRef.current.scale.addScalar(delta * 4.5);
      const mat = shockwaveRef.current.material as THREE.MeshBasicMaterial;
      if (mat.opacity > 0) {
        mat.opacity = Math.max(0, mat.opacity - delta * 0.9);
      }
    }
    if (coreRef.current) {
      coreRef.current.scale.addScalar(delta * 2.0);
      const mat = coreRef.current.material as THREE.MeshBasicMaterial;
      if (mat.opacity > 0) {
        mat.opacity = Math.max(0, mat.opacity - delta * 1.2);
      }
    }
  });

  return (
    <group position={position}>
      <mesh ref={shockwaveRef} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.2, 0.35, 32]} />
        <meshBasicMaterial color="#f59e0b" side={THREE.DoubleSide} transparent opacity={0.9} />
      </mesh>

      <mesh ref={coreRef}>
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={0.95} />
      </mesh>
    </group>
  );
}
