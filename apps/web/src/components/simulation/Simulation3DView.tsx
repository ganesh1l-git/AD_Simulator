'use client';

import { useRef, useState, Suspense, useEffect, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';
import { InspectorTarget } from './EquipmentInspector';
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

// -------------------------------------------------------------
// CALLSIGN FORMATTER: Shortens verbose names to sleek tactical callsigns
// -------------------------------------------------------------
export function formatCallsign(name: string): string {
  if (!name) return '';
  const cleaned = name
    // Multi-word military classification prefixes / suffixes
    .replace(/Long-Range Surface-to-Air Missile System/gi, '')
    .replace(/Medium-Range Surface-to-Air Missile System/gi, '')
    .replace(/Medium-Range Surface-to-Air Missile/gi, '')
    .replace(/Medium-Range SAM System/gi, '')
    .replace(/Medium-Range SAM/gi, '')
    .replace(/Surface-to-Air Missile Battery/gi, '')
    .replace(/Surface-to-Air Missile System/gi, '')
    .replace(/Surface-to-Air Missile/gi, '')
    .replace(/Surface-to-Air/gi, '')
    .replace(/Quick Reaction Surface-to-Air Missile/gi, '')
    .replace(/Quick Reaction SAM/gi, '')
    .replace(/Short\/Medium-Range SAM/gi, '')
    .replace(/Short-Range SAM/gi, '')
    .replace(/Very Short-Range Air Defence System/gi, '')
    .replace(/Very Short-Range Air Defense System/gi, '')
    .replace(/Air Defence System/gi, '')
    .replace(/Air Defense System/gi, '')
    .replace(/Air Defence/gi, '')
    .replace(/Air Defense/gi, '')
    .replace(/Gun-Missile System/gi, '')
    .replace(/Gun\/Missile System/gi, '')
    .replace(/Loitering Munition \/ Kamikaze Drone/gi, '')
    .replace(/Loitering Munition/gi, '')
    .replace(/Kamikaze Drone/gi, '')
    .replace(/Hypersonic Glide Vehicle/gi, 'HGV')
    .replace(/Air Superiority Fighter/gi, '')
    .replace(/Multirole Fighter/gi, '')
    .replace(/Stealth Fighter/gi, '')
    .replace(/Fighter Aircraft/gi, '')
    .replace(/Fighter Jet/gi, '')
    .replace(/Anti-Radiation Missile/gi, 'ARM')
    .replace(/Land-Attack Cruise Missile/gi, '')
    .replace(/Air-Launched Cruise Missile/gi, '')
    .replace(/Cruise Missile/gi, '')
    .replace(/Land-Attack/gi, '')
    .replace(/Air-Launched/gi, '')
    .replace(/Tactical Ballistic Missile/gi, 'TBM')
    .replace(/Ballistic Missile/gi, 'BM')
    .replace(/Long-Range Tracking Radar/gi, '')
    .replace(/Medium Power Radar/gi, '')
    .replace(/Low-Level Lightweight Radar/gi, '')
    .replace(/Battlefield Surveillance Radar/gi, '')
    .replace(/Surveillance Radar/gi, '')
    .replace(/Tracking Radar/gi, '')
    .replace(/Early Warning Radar/gi, '')
    .replace(/Active Electronically Scanned Array/gi, 'AESA')
    .replace(/HIMADS Regiment/gi, '')
    .replace(/HIMADS/gi, '')
    .replace(/SAM Battery/gi, '')
    .replace(/SAM System/gi, '')
    .replace(/Regiment/gi, '')
    .replace(/Battalion/gi, '')
    .replace(/Squadron/gi, '')
    .replace(/Battery/gi, '')
    .replace(/Tamir Interceptor/gi, '')
    .replace(/Interceptor/gi, '')
    .replace(/Transporter Erector Launcher/gi, '')
    .replace(/Supersonic Cruise/gi, '')
    .replace(/Supersonic/gi, '')
    .replace(/AESA Radar Station/gi, '')
    .replace(/Radar Station/gi, '')
    .replace(/Radar Base/gi, '')
    .replace(/Radar/gi, '')
    .replace(/Station/gi, '')
    .replace(/AESA/gi, '')
    .replace(/ER SAM/gi, 'ER')
    .replace(/SAM/gi, '')
    .replace(/Block\s+[IVX0-9]+/gi, '')
    .replace(/Block-[0-9]+/gi, '')
    .replace(/System/gi, '')
    // Parenthetical abbreviations and cleanup
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s*\[[^\]]*\]/g, '')
    .replace(/[-–—]\s*$/, '')
    .replace(/\s+/g, ' ')
    .trim();

  return cleaned.length > 0 ? cleaned : name;
}

// -------------------------------------------------------------
// DATA INTERFACES
// -------------------------------------------------------------
export interface VisualThreat3D {
  id: string;
  threat: {
    name: string;
    type: string;
    speed: number;
    altitude: number;
    rcs?: number;
    cost?: number;
    color?: string;
    country?: string;
  };
  x: number;
  y: number;
  currentAlt?: number; // Real-world computed physical altitude (meters)
  targetX?: number;
  targetY?: number;
  progress?: number;
  isDead?: boolean;
  isLeaked?: boolean;
  isReturning?: boolean;
}

export interface PlacedDefender3D {
  id: string;
  system: {
    name: string;
    category: string;
    country?: string;
    range: number;
    radarRange?: number;
    batteryCost: number;
    color?: string;
    missileName?: string;
  };
  x: number;
  y: number;
  isDestroyed?: boolean;
  missilesPurchased?: number;
  selectedMissile?: {
    name: string;
    range?: number;
  };
}

export interface Interceptor3DData {
  id: string;
  batteryId?: string;
  startX: number;
  startY: number;
  startAlt?: number;
  x: number;
  y: number;
  alt?: number; // Real-world computed physical altitude (meters)
  flightTime?: number;
  initialSlantDist?: number;
  targetId: string;
  speed: number;
  isDead?: boolean;
  color?: string;
}

export interface Explosion3DData {
  id?: string;
  x: number;
  y: number;
  alt?: number;
  progress: number;
}

// -------------------------------------------------------------
// PHYSICS ENGINE: Real-World Kinematics & Coordinate Mapping
// -------------------------------------------------------------
// Scale factor: 0.46 Three.js units per % coordinate (Corridor: -25 to +25 units across 200km)
// 1 Three.js unit = 5.435 km = 5,435 meters
const WORLD_SCALE = 0.46;

export function toWorldCoords(
  xPct: number,
  yPct: number,
  altMeters: number = 0
): [number, number, number] {
  const worldX = (xPct - 50) * WORLD_SCALE;
  const worldZ = (yPct - 50) * WORLD_SCALE;

  // Real physical altitude mapping:
  // 0.35 is ground level elevation for vehicles/launchers.
  // 1 Three.js unit = 5.435 km.
  // We use real physical altitude with clean tactical scaling:
  // 100m cruise missile sits just above ground (~0.38)
  // 3,000m drone loiters at ~1.1 units
  // 15,000m fighter operates at ~3.3 units
  // 35,000m hypersonic glide at ~5.7 units
  // 120,000m ballistic apogee soars at ~16.0 units
  const altKm = altMeters / 1000;
  const worldY = 0.35 + altKm * 0.12 + Math.min(1.2, (altMeters / 4000) * 0.5);

  return [worldX, worldY, worldZ];
}

// -------------------------------------------------------------
// 3D MODEL: 5th-Gen Stealth Fighter Jet (Forward +Z Orientation)
// -------------------------------------------------------------
function Jet3DModel({
  color,
  isReturning = false,
}: {
  color: string;
  isReturning?: boolean;
}) {
  return (
    <FighterJetModel
      color={isReturning ? '#475569' : color}
      isReturning={isReturning}
    />
  );
}

// -------------------------------------------------------------
// 3D MODEL: Authentic BrahMos Supersonic Cruise Missile
// Features the iconic nose-mounted ramjet air intake with central shock cone,
// slender supersonic fuselage, cruciform cropped delta wings, aft booster & steering fins.
// -------------------------------------------------------------
function BrahMos3DModel({ color }: { color: string }) {
  return <BrahMosMissileModel color={color} />;
}


// -------------------------------------------------------------
// 3D MODEL: Subsonic Cruise Missile (Babur, Nirbhay, Ra'ad, Tomahawk)
// Features rounded ogive radome, straight deployable glider wings,
// flush ventral turbofan air intake scoop, and cruciform tail fins.
// -------------------------------------------------------------
function SubsonicCruise3DModel({ color }: { color: string }) {
  const flameRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (flameRef.current) {
      flameRef.current.scale.z = 0.82 + Math.sin(state.clock.elapsedTime * 24) * 0.2;
    }
  });

  return (
    <group scale={0.58}>
      {/* Ogive Aerodynamic Nose Radome (+Z) */}
      <mesh position={[0, 0, 1.65]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.17, 0.7, 16]} />
        <meshStandardMaterial color="#f8fafc" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Cylindrical Main Fuselage */}
      <mesh position={[0, 0, 0.3]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.17, 0.17, 2.2, 16]} />
        <meshStandardMaterial color={color || '#ef4444'} metalness={0.7} roughness={0.3} />
      </mesh>

      {/* High-Aspect Ratio Deployable Glider Wings */}
      <mesh position={[0, 0.04, 0.4]}>
        <boxGeometry args={[2.3, 0.025, 0.28]} />
        <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.3} />
      </mesh>

      {/* Ventral Turbofan Scoop Air Intake (Underneath Fuselage) */}
      <mesh position={[0, -0.18, -0.3]} rotation={[-0.2, 0, 0]}>
        <boxGeometry args={[0.14, 0.12, 0.45]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} />
      </mesh>

      {/* Aft Inverted-V / Cruciform Tail Fins */}
      <mesh position={[0, 0, -1.1]}>
        <boxGeometry args={[0.85, 0.03, 0.28]} />
        <meshStandardMaterial color="#334155" metalness={0.7} />
      </mesh>
      <mesh position={[0, 0.22, -1.1]}>
        <boxGeometry args={[0.03, 0.45, 0.28]} />
        <meshStandardMaterial color="#334155" metalness={0.7} />
      </mesh>

      {/* Turbofan Exhaust Nozzle (-Z) */}
      <mesh position={[0, 0, -1.35]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.13, 0.17, 0.16, 14]} />
        <meshStandardMaterial color="#0f172a" metalness={0.9} />
      </mesh>

      {/* Thermal Jet Plume (-Z) */}
      <mesh ref={flameRef} position={[0, 0, -1.9]} rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.12, 1.1, 8]} />
        <meshBasicMaterial color="#f59e0b" transparent opacity={0.85} />
      </mesh>
    </group>
  );
}

// -------------------------------------------------------------
// 3D MODEL: Multi-Stage Ballistic Missile (Agni-P, Shaheen, Ghauri, DF-21)
// -------------------------------------------------------------
function Ballistic3DModel({
  color,
  speed = 10,
}: {
  color: string;
  speed?: number;
}) {
  return <BallisticMissileModel color={color} isHypersonic={speed >= 5.0} />;
}

// -------------------------------------------------------------
// 3D MODEL: Hypersonic Glide Vehicle / Waverider (DF-17, Avangard)
// -------------------------------------------------------------
function Hypersonic3DModel({ color }: { color: string; speed?: number }) {
  return <HypersonicGlideModel color={color} />;
}

// -------------------------------------------------------------
// 3D MODEL: Combat UAV / Loitering Munition
// -------------------------------------------------------------
function Drone3DModel({ color }: { color: string }) {
  return <CombatDroneModel color={color} />;
}


// -------------------------------------------------------------
// 3D MODEL: SAM Battery (8x8 Heavy TEL Vehicle + Articulating Launchers)
// -------------------------------------------------------------
function SAMBattery3D({
  battery,
  showRadarDomes = true,
  showTelemetry = true,
  tagDensity = 'compact',
  onSelect,
}: {
  battery: PlacedDefender3D;
  showRadarDomes?: boolean;
  showTelemetry?: boolean;
  tagDensity?: 'compact' | 'minimal' | 'off';
  onSelect: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const [worldX, , worldZ] = toWorldCoords(battery.x, battery.y, 0);
  const isDestroyed = battery.isDestroyed;
  const sysColor = battery.system.color || '#30d158';

  // Real physical engagement dome radius scaled to catalog range (1 km = 0.184 Three.js units)
  const activeRangeKm = battery.selectedMissile?.range || battery.system.range;
  const rangeRadius = Math.max(2.5, activeRangeKm * 0.184);

  return (
    <group
      position={[worldX, 0, worldZ]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default';
      }}
    >
      {/* Authentic Military TEL Heavy Launcher Model */}
      <S400LauncherModel color={sysColor} isDestroyed={isDestroyed} />


      {/* Volumetric 3D Intercept Dome (Semi-transparent hemispherical coverage) */}
      {!isDestroyed && showRadarDomes && (
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[rangeRadius, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial
            color={sysColor}
            transmission={0.92}
            roughness={0.2}
            metalness={0.1}
            transparent
            opacity={0.09}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Ground Engagement Ring */}
      {!isDestroyed && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <ringGeometry args={[rangeRadius - 0.05, rangeRadius + 0.05, 48]} />
          <meshBasicMaterial color={sysColor} transparent opacity={0.35} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* 3D Telemetry Micro-Badge for Battery */}
      {showTelemetry && tagDensity !== 'off' && !isDestroyed && (
        <Html position={[0, 0.72, 0]} center zIndexRange={[10, 0]}>
          <div
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            onPointerEnter={() => setHovered(true)}
            onPointerLeave={() => setHovered(false)}
            className={`pointer-events-auto cursor-pointer select-none inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-slate-950/80 backdrop-blur-md border border-white/12 shadow-[0_2px_8px_rgba(0,0,0,0.6)] whitespace-nowrap transition-all duration-150 active:scale-95 ${
              hovered
                ? 'border-emerald-400/80 bg-slate-900/95 scale-105 shadow-emerald-500/25'
                : 'hover:border-emerald-400/50 hover:bg-slate-900/90'
            }`}
          >
            <span className="w-1 h-1 rounded-full flex-shrink-0" style={{ backgroundColor: sysColor }} />
            <span className="text-[9px] font-sans font-medium text-slate-200 tracking-tight leading-none">
              {hovered ? battery.system.name : formatCallsign(battery.system.name)}
            </span>
            {tagDensity === 'compact' && (
              <span className="text-[8px] font-mono text-emerald-300/90 leading-none">{battery.missilesPurchased} rdy</span>
            )}
            {hovered && (
              <span className="text-[7.5px] font-mono text-slate-400 leading-none">({battery.system.range}km)</span>
            )}
          </div>
        </Html>
      )}
    </group>
  );
}

// -------------------------------------------------------------
// 3D MODEL: Phased Array Early Warning Radar Station & Volumetric Sweep
// -------------------------------------------------------------
function RadarTower3D({
  radar,
  showRadarDomes = true,
  showTelemetry = true,
  tagDensity = 'compact',
  onSelect,
}: {
  radar: PlacedDefender3D;
  showRadarDomes?: boolean;
  showTelemetry?: boolean;
  tagDensity?: 'compact' | 'minimal' | 'off';
  onSelect: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const [worldX, , worldZ] = toWorldCoords(radar.x, radar.y, 0);
  const dishRef = useRef<THREE.Group>(null);
  const sweepFanRef = useRef<THREE.Group>(null);
  const sysColor = radar.system.color || '#0a84ff';
  const isDestroyed = radar.isDestroyed;

  // Real physical radar dome radius scaled to instrumented range (1 km = 0.184 Three.js units)
  const activeRadarKm = radar.system.radarRange || radar.system.range;
  const radarRadius = Math.max(3.5, activeRadarKm * 0.184);

  useFrame((_, delta) => {
    if (!isDestroyed) {
      if (dishRef.current) dishRef.current.rotation.y += delta * 1.6;
      if (sweepFanRef.current) sweepFanRef.current.rotation.y += delta * 1.6;
    }
  });

  return (
    <group
      position={[worldX, 0, worldZ]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default';
      }}
    >
      {/* Authentic Phased Array Radar Vehicle & Rotating Antenna Model */}
      <PhasedArrayRadarModel color={sysColor} isDestroyed={isDestroyed} />


      {/* Rotating Volumetric AESA Radar Sweep Beam */}
      {!isDestroyed && (
        <group ref={sweepFanRef} position={[0, 1.2, 0]}>
          <mesh position={[0, 0, -radarRadius * 0.5]} rotation={[-Math.PI / 2, 0, 0]}>
            <coneGeometry args={[radarRadius * 0.4, radarRadius, 16, 1, true, 0, 0.8]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.15} side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}

      {/* Volumetric 3D Surveillance Radar Dome */}
      {!isDestroyed && showRadarDomes && (
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[radarRadius, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial
            color="#38bdf8"
            transmission={0.94}
            roughness={0.15}
            metalness={0.1}
            transparent
            opacity={0.10}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* 3D Telemetry Micro-Badge for Radar */}
      {showTelemetry && tagDensity !== 'off' && !isDestroyed && (
        <Html position={[0, 1.15, 0]} center zIndexRange={[10, 0]}>
          <div
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            onPointerEnter={() => setHovered(true)}
            onPointerLeave={() => setHovered(false)}
            className={`pointer-events-auto cursor-pointer select-none inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-slate-950/80 backdrop-blur-md border border-white/12 shadow-[0_2px_8px_rgba(0,0,0,0.6)] whitespace-nowrap transition-all duration-150 active:scale-95 ${
              hovered
                ? 'border-sky-400/80 bg-slate-900/95 scale-105 shadow-sky-500/25'
                : 'hover:border-sky-400/50 hover:bg-slate-900/90'
            }`}
          >
            <span className="w-1 h-1 rounded-full bg-sky-400 flex-shrink-0" />
            <span className="text-[9px] font-sans font-medium text-slate-200 tracking-tight leading-none">
              {hovered ? radar.system.name : formatCallsign(radar.system.name)}
            </span>
            {tagDensity === 'compact' && (
              <span className="text-[8px] font-mono text-sky-300/90 leading-none">{radar.system.range}km</span>
            )}
          </div>
        </Html>
      )}
    </group>
  );
}

// -------------------------------------------------------------
// 3D MODEL: Inbound Threat Munition with Real Physics Kinematics
// -------------------------------------------------------------
function Threat3D({
  threat,
  showTelemetry = true,
  tagDensity = 'compact',
  onSelect,
}: {
  threat: VisualThreat3D;
  showTelemetry?: boolean;
  tagDensity?: 'compact' | 'minimal' | 'off';
  onSelect: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!meshRef.current) return;
    if (threat.isDead || threat.isLeaked) {
      meshRef.current.visible = false;
      return;
    }
    meshRef.current.visible = true;

    const tType = threat.threat.type || 'CRUISE';
    const alt = threat.currentAlt ?? threat.threat.altitude ?? 1000;
    const [worldX, worldY, worldZ] = toWorldCoords(threat.x, threat.y, alt);
    
    // Smooth 60fps lerp interpolation
    meshRef.current.position.lerp(new THREE.Vector3(worldX, worldY, worldZ), 0.25);

    // Compute heading yaw angle towards target
    const targetX = threat.targetX ?? 50;
    const targetY = threat.targetY ?? 80;
    const dx = (targetX - 50) * WORLD_SCALE - worldX;
    const dz = (targetY - 50) * WORLD_SCALE - worldZ;
    const heading = Math.atan2(dx, dz);

    meshRef.current.rotation.y = heading;

    // For Ballistic Missiles: dynamic pitch angle (parabolic climb and steep terminal dive)
    if (tType === 'BALLISTIC' || tType === 'HYPERSONIC') {
      const progress = threat.progress ?? 0;
      const pitchFactor = (progress - 0.5) * 2; // -1 to +1
      meshRef.current.rotation.x = pitchFactor * (Math.PI / 2.8);
    } else {
      meshRef.current.rotation.x = 0;
    }
  });

  const tType = threat.threat.type || 'CRUISE';
  const name = (threat.threat.name || '').toLowerCase();
  const speed = threat.threat.speed || 1;

  const isBrahMos = name.includes('brahmos') || (tType === 'CRUISE' && speed >= 2.2);
  const isBallistic =
    tType === 'BALLISTIC' ||
    tType === 'TACTICAL_MISSILE' ||
    name.includes('agni') ||
    name.includes('shaheen') ||
    name.includes('ghauri') ||
    name.includes('df-21') ||
    name.includes('prithvi') ||
    name.includes('iskander') ||
    name.includes('scud') ||
    name.includes('atacms');
  const isHypersonic =
    (tType === 'HYPERSONIC' || name.includes('df-17') || name.includes('avangard') || name.includes('hgv')) &&
    !isBallistic;
  const isFighter = tType === 'FIGHTER' || tType === 'BOMBER';
  const isDrone = tType === 'UAV' || tType === 'SWARM' || tType === 'LOITERING_MUNITION';

  return (
    <group
      ref={meshRef}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default';
      }}
    >
      {isBrahMos && (
        <BrahMos3DModel color={threat.threat.color || '#00b4d8'} />
      )}
      {isFighter && (
        <Jet3DModel
          color={threat.threat.color || '#ef4444'}
          isReturning={threat.isReturning}
        />
      )}
      {isBallistic && (
        <Ballistic3DModel
          color={threat.threat.color || '#dc2626'}
          speed={threat.threat.speed}
        />
      )}
      {isHypersonic && (
        <Hypersonic3DModel
          color={threat.threat.color || '#0284c7'}
          speed={threat.threat.speed}
        />
      )}
      {isDrone && (
        <Drone3DModel color={threat.threat.color || '#f59e0b'} />
      )}
      {!isBrahMos && !isFighter && !isBallistic && !isHypersonic && !isDrone && (
        <SubsonicCruise3DModel color={threat.threat.color || '#ef4444'} />
      )}

      {/* 3D VisionOS Floating Telemetry Micro-Badge */}
      {showTelemetry && tagDensity !== 'off' && !threat.isDead && !threat.isLeaked && (() => {
        const idNum = parseInt(threat.id.replace(/\D/g, '').slice(-2) || '0', 10);
        const staggerY = (idNum % 3) * 0.12;
        const badgeY = 0.42 + staggerY;

        return (
          <Html position={[0, badgeY, 0]} center zIndexRange={[10, 0]}>
            <div
              onClick={(e) => {
                e.stopPropagation();
                onSelect();
              }}
              onPointerEnter={() => setHovered(true)}
              onPointerLeave={() => setHovered(false)}
              className={`pointer-events-auto cursor-pointer select-none inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-slate-950/80 backdrop-blur-md border border-white/12 shadow-[0_2px_8px_rgba(0,0,0,0.6)] whitespace-nowrap transition-all duration-150 active:scale-95 ${
                hovered
                  ? 'border-red-400/80 bg-slate-900/95 scale-105 shadow-red-500/25'
                  : 'hover:border-red-400/50 hover:bg-slate-900/90'
              }`}
            >
              <span
                className="w-1 h-1 rounded-full flex-shrink-0"
                style={{ backgroundColor: threat.threat.color || '#ef4444' }}
              />
              <span className="text-[9px] font-sans font-medium text-slate-200 tracking-tight leading-none">
                {hovered ? threat.threat.name : formatCallsign(threat.threat.name)}
              </span>
              {tagDensity === 'compact' && (
                <span className="text-[8px] font-mono text-sky-300/90 leading-none">M{threat.threat.speed}</span>
              )}
              {hovered && (
                <span className="text-[7.5px] font-mono text-slate-400 leading-none">
                  {Math.round(threat.currentAlt ?? threat.threat.altitude)}m
                </span>
              )}
            </div>
          </Html>
        );
      })()}
    </group>
  );
}

// -------------------------------------------------------------
// 3D MODEL: SAM Interceptor Rocket (Proportional Navigation)
// -------------------------------------------------------------
function Interceptor3D({
  interceptor,
  threats,
}: {
  interceptor: Interceptor3DData;
  threats: VisualThreat3D[];
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!groupRef.current) return;
    if (interceptor.isDead) {
      groupRef.current.visible = false;
      return;
    }
    groupRef.current.visible = true;

    // Find the threat target to compute 3D proportional climb trajectory
    const target = threats.find((t) => t.id === interceptor.targetId);
    const targetAlt = target ? (target.currentAlt ?? target.threat.altitude ?? 2000) : 2000;
    const [targetWorldX, targetWorldY, targetWorldZ] = target
      ? toWorldCoords(target.x, target.y, targetAlt)
      : [0, 2, 0];

    const intAlt = interceptor.alt ?? 50;
    const [currX, currY, currZ] = toWorldCoords(interceptor.x, interceptor.y, intAlt);

    // Smooth 60fps interpolation to current physical coordinates
    groupRef.current.position.lerp(new THREE.Vector3(currX, currY, currZ), 0.32);

    // 3D Lead-Pursuit Heading and Climb Pitch Orientation
    const dx = targetWorldX - currX;
    const dy = targetWorldY - currY;
    const dz = targetWorldZ - currZ;

    const yaw = Math.atan2(dx, dz);
    const pitch = Math.atan2(-dy, Math.hypot(dx, dz));

    groupRef.current.rotation.y = yaw;
    groupRef.current.rotation.x = pitch;
  });

  return (
    <group ref={groupRef} scale={0.78}>
      <SAMInterceptorModel color={interceptor.color || '#38bdf8'} />
    </group>
  );
}

// -------------------------------------------------------------
// 3D MODEL: Kinetic Intercept Detonation (Double-Shell Shockwave)
// -------------------------------------------------------------
function Explosion3D({
  x,
  y,
  alt = 2000,
  progress,
}: {
  x: number;
  y: number;
  alt?: number;
  progress: number;
}) {
  const [worldX, worldY, worldZ] = toWorldCoords(x, y, alt);
  const scale = 0.6 + progress * 6.5;
  const opacity = Math.max(0, 1 - progress);

  return (
    <group position={[worldX, worldY, worldZ]}>
      {/* Expanding Kinetic Shockwave Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} scale={scale}>
        <ringGeometry args={[0.8, 1.1, 32]} />
        <meshBasicMaterial
          color="#38bdf8"
          transparent
          opacity={opacity * 0.95}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Expanding Detonation Flash Sphere */}
      <mesh scale={scale * 0.75}>
        <sphereGeometry args={[0.9, 16, 16]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={opacity * 0.9} />
      </mesh>

      {/* Secondary Plasma Core */}
      <mesh scale={scale * 0.4}>
        <sphereGeometry args={[0.8, 16, 16]} />
        <meshBasicMaterial color="#f97316" transparent opacity={opacity} />
      </mesh>
    </group>
  );
}

// -------------------------------------------------------------
// 3D MODEL: Explosions Manager (Self-animates 3D detonations)
// -------------------------------------------------------------
function ExplosionsManager({ explosions }: { explosions: Explosion3DData[] }) {
  const [activeList, setActiveList] = useState<
    { id: string; x: number; y: number; alt?: number; startTime: number }[]
  >([]);

  useEffect(() => {
    const now = performance.now();
    setActiveList((prev) => {
      const existingIds = new Set(prev.map((e) => e.id));
      const newlyAdded: { id: string; x: number; y: number; alt?: number; startTime: number }[] = [];

      explosions.forEach((exp, idx) => {
        const id = exp.id || `exp-${exp.x}-${exp.y}-${idx}`;
        if (!existingIds.has(id)) {
          newlyAdded.push({
            id,
            x: exp.x,
            y: exp.y,
            alt: exp.alt,
            startTime: now,
          });
        }
      });

      return newlyAdded.length > 0 ? [...prev, ...newlyAdded] : prev;
    });
  }, [explosions]);

  const [renderedList, setRenderedList] = useState<
    { id: string; x: number; y: number; alt?: number; progress: number }[]
  >([]);

  useFrame(() => {
    const now = performance.now();
    const duration = 1200; // 1.2s explosion lifecycle
    const current: { id: string; x: number; y: number; alt?: number; progress: number }[] = [];

    activeList.forEach((exp) => {
      const elapsed = now - exp.startTime;
      const progress = elapsed / duration;
      if (progress < 1) {
        current.push({ id: exp.id, x: exp.x, y: exp.y, alt: exp.alt, progress });
      }
    });

    setRenderedList(current);
  });

  return (
    <>
      {renderedList.map((exp) => (
        <Explosion3D
          key={exp.id}
          x={exp.x}
          y={exp.y}
          alt={exp.alt}
          progress={exp.progress}
        />
      ))}
    </>
  );
}

// -------------------------------------------------------------
// 3D Command HQ Center (Geodesic Sanctuary Dome)
// -------------------------------------------------------------
function CommandHQ3D({
  showTelemetry = true,
  tagDensity = 'compact',
  onSelect,
}: {
  showTelemetry?: boolean;
  tagDensity?: 'compact' | 'minimal' | 'off';
  onSelect: () => void;
}) {
  const [hqX, , hqZ] = toWorldCoords(50, 80, 0);

  return (
    <group
      position={[hqX, 0, hqZ]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default';
      }}
    >
      {/* Outer Security Perimeter Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[2.2, 2.35, 48]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>

      {/* Kinetic Protection Shield Dome */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[4.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial
          color="#38bdf8"
          transmission={0.88}
          roughness={0.1}
          metalness={0.1}
          transparent
          opacity={0.18}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Geodesic HQ Bunker Core */}
      <mesh position={[0, 0.45, 0]}>
        <sphereGeometry args={[1.3, 20, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#0284c7" metalness={0.7} roughness={0.3} wireframe />
      </mesh>
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[1.0, 1.25, 0.44, 20]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.8, 0]}>
        <sphereGeometry args={[0.26, 16, 16]} />
        <meshBasicMaterial color="#38bdf8" />
      </mesh>

      {/* 3D Telemetry Micro-Badge for Command HQ */}
      {showTelemetry && tagDensity !== 'off' && (
        <Html position={[0, 1.15, 0]} center zIndexRange={[10, 0]}>
          <div
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            className="pointer-events-auto cursor-pointer select-none inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-slate-950/80 backdrop-blur-md border border-white/12 shadow-[0_2px_8px_rgba(0,0,0,0.6)] whitespace-nowrap active:scale-95 hover:border-emerald-400/60 hover:bg-slate-900/90 transition-all duration-150"
          >
            <span className="w-1 h-1 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)] animate-pulse flex-shrink-0" />
            <span className="text-[9px] font-sans font-medium text-slate-200 tracking-tight leading-none">Command HQ</span>
            {tagDensity === 'compact' && (
              <span className="text-[8px] font-mono text-emerald-300/90 leading-none">Defended</span>
            )}
          </div>
        </Html>
      )}
    </group>
  );
}

// -------------------------------------------------------------
// Tactical Ground Grid & Concentric Range Arcs
// -------------------------------------------------------------
function GroundGrid({ showRangeRings = true }: { showRangeRings?: boolean }) {
  const rangeRings = [4.6, 9.2, 13.8, 18.4, 23.0]; // 50km, 100km, 150km, 200km, 250km

  return (
    <group position={[0, 0, 0]}>
      {/* Concentric Defense Range Rings */}
      {showRangeRings &&
        rangeRings.map((radius, idx) => (
          <mesh key={idx} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
            <ringGeometry args={[radius - 0.04, radius + 0.04, 64]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.25} side={THREE.DoubleSide} />
          </mesh>
        ))}

      {/* Holographic Tactical Disc Base Plate */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <circleGeometry args={[28, 64]} />
        <meshStandardMaterial color="#060a14" roughness={0.75} metalness={0.35} />
      </mesh>

      {/* Aerospace Subtle Dark Grid */}
      <gridHelper args={[54, 28, 0x0284c7, 0x0f1d36]} position={[0, 0.002, 0]} />
    </group>
  );
}

// -------------------------------------------------------------
// CAMERA DIRECTOR CONTROLLER
// -------------------------------------------------------------
export type CameraMode = 'orbit' | 'topdown' | 'hq' | 'threat';

function CameraDirector({
  cameraMode,
  threats,
  controlsRef,
  navMode,
}: {
  cameraMode: CameraMode;
  threats: VisualThreat3D[];
  controlsRef: any;
  navMode: 'orbit' | 'pan';
}) {
  const { camera } = useThree();
  const prevMode = useRef(cameraMode);
  const isTransitioning = useRef(true);

  useEffect(() => {
    isTransitioning.current = true;
    prevMode.current = cameraMode;
  }, [cameraMode]);

  useFrame(() => {
    if (!controlsRef.current) return;

    if (cameraMode === 'topdown') {
      if (!isTransitioning.current) return;
      const targetPos = new THREE.Vector3(0, 34, 5.0);
      const lookAtPos = new THREE.Vector3(0, 0, -2.0);
      camera.position.lerp(targetPos, 0.08);
      controlsRef.current.target.lerp(lookAtPos, 0.08);
      controlsRef.current.update();
      if (camera.position.distanceTo(targetPos) < 0.1) {
        isTransitioning.current = false;
      }
    } else if (cameraMode === 'hq') {
      if (!isTransitioning.current) return;
      const [hqX, , hqZ] = toWorldCoords(50, 80, 0);
      const targetPos = new THREE.Vector3(hqX, 3.2, hqZ + 11);
      const lookAtPos = new THREE.Vector3(hqX, 5.5, hqZ - 18);
      camera.position.lerp(targetPos, 0.06);
      controlsRef.current.target.lerp(lookAtPos, 0.06);
      controlsRef.current.update();
      if (camera.position.distanceTo(targetPos) < 0.1) {
        isTransitioning.current = false;
      }
    } else if (cameraMode === 'threat') {
      // Follow the Lead Active Threat
      const activeThreat = threats.find((t) => !t.isDead && !t.isLeaked);
      if (activeThreat) {
        const [tx, ty, tz] = toWorldCoords(
          activeThreat.x,
          activeThreat.y,
          activeThreat.currentAlt ?? activeThreat.threat.altitude
        );
        camera.position.lerp(new THREE.Vector3(tx, ty + 2.5, tz + 7.0), 0.08);
        controlsRef.current.target.lerp(new THREE.Vector3(tx, ty, tz - 3.5), 0.08);
        controlsRef.current.update();
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      target={[0, 1.2, 0]}
      enableDamping
      dampingFactor={0.08}
      maxPolarAngle={Math.PI / 2 - 0.04}
      minDistance={3}
      maxDistance={75}
      screenSpacePanning={true}
      zoomToCursor={true}
      mouseButtons={{
        LEFT: navMode === 'pan' ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.PAN,
      }}
    />
  );
}

// -------------------------------------------------------------
// Keyboard 60fps Free-Flight Gliding Controller
// -------------------------------------------------------------
function KeyboardCameraGlider({ controlsRef }: { controlsRef: any }) {
  const { camera } = useThree();
  const keysPressed = useRef<{ [key: string]: boolean }>({});

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT' || (e.target as HTMLElement)?.tagName === 'TEXTAREA') return;
      keysPressed.current[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.code] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useFrame((_, delta) => {
    if (!controlsRef.current) return;
    const keys = keysPressed.current;
    const hasKey = keys['KeyW'] || keys['KeyS'] || keys['KeyA'] || keys['KeyD'] ||
                   keys['ArrowUp'] || keys['ArrowDown'] || keys['ArrowLeft'] || keys['ArrowRight'] ||
                   keys['KeyQ'] || keys['KeyE'];
    if (!hasKey) return;

    // Camera forward projected on ground plane
    const forward = new THREE.Vector3();
    camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();

    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
    const speed = delta * 16.0 * Math.max(0.6, camera.position.y * 0.08);
    const moveDelta = new THREE.Vector3();

    if (keys['KeyW'] || keys['ArrowUp']) moveDelta.addScaledVector(forward, speed);
    if (keys['KeyS'] || keys['ArrowDown']) moveDelta.addScaledVector(forward, -speed);
    if (keys['KeyD'] || keys['ArrowRight']) moveDelta.addScaledVector(right, speed);
    if (keys['KeyA'] || keys['ArrowLeft']) moveDelta.addScaledVector(right, -speed);
    if (keys['KeyE']) moveDelta.y += speed * 0.7;
    if (keys['KeyQ']) moveDelta.y -= speed * 0.7;

    camera.position.add(moveDelta);
    controlsRef.current.target.add(moveDelta);
    controlsRef.current.update();
  });

  return null;
}

function SceneReadyNotifier({ onReady }: { onReady?: () => void }) {
  const notified = useRef(false);
  useEffect(() => {
    const t = setTimeout(() => {
      if (!notified.current) {
        notified.current = true;
        onReady?.();
      }
    }, 150);
    return () => clearTimeout(t);
  }, [onReady]);

  useFrame(() => {
    if (!notified.current) {
      notified.current = true;
      onReady?.();
    }
  });
  return null;
}

// -------------------------------------------------------------
// MAIN EXPORT: Simulation3DView
// -------------------------------------------------------------
export interface Simulation3DViewProps {
  threats: VisualThreat3D[];
  defenders: PlacedDefender3D[];
  interceptors: Interceptor3DData[];
  explosions?: Explosion3DData[];
  onSelectTarget: (target: InspectorTarget) => void;
  onSceneReady?: () => void;
}

export default function Simulation3DView({
  threats,
  defenders,
  interceptors,
  explosions = [],
  onSelectTarget,
  onSceneReady,
}: Simulation3DViewProps) {
  // VisionOS UI Director State
  const [cameraMode, setCameraMode] = useState<CameraMode>('orbit');
  const [navMode, setNavMode] = useState<'orbit' | 'pan'>('orbit');
  const [showRadarDomes, setShowRadarDomes] = useState(true);
  const [showTelemetry, setShowTelemetry] = useState(true);
  const [tagDensity, setTagDensity] = useState<'compact' | 'minimal' | 'off'>('compact');
  const [showRangeRings, setShowRangeRings] = useState(true);

  const controlsRef = useRef<any>(null);

  // Free movement nudge handlers
  const handleNudge = useCallback((dir: 'up' | 'down' | 'left' | 'right') => {
    if (!controlsRef.current) return;
    const step = 2.0;
    if (dir === 'up') {
      controlsRef.current.target.z -= step;
      controlsRef.current.object.position.z -= step;
    } else if (dir === 'down') {
      controlsRef.current.target.z += step;
      controlsRef.current.object.position.z += step;
    } else if (dir === 'left') {
      controlsRef.current.target.x -= step;
      controlsRef.current.object.position.x -= step;
    } else if (dir === 'right') {
      controlsRef.current.target.x += step;
      controlsRef.current.object.position.x += step;
    }
    controlsRef.current.update();
  }, []);

  const handleZoom = useCallback((zoomIn: boolean) => {
    if (!controlsRef.current) return;
    const factor = zoomIn ? 0.8 : 1.25;
    const cam = controlsRef.current.object;
    const target = controlsRef.current.target;
    cam.position.lerp(target, 1 - factor);
    controlsRef.current.update();
  }, []);

  const handleReset = useCallback(() => {
    if (!controlsRef.current) return;
    controlsRef.current.target.set(0, 1.2, 0);
    controlsRef.current.object.position.set(0, 24, 28);
    controlsRef.current.update();
  }, []);

  return (
    <div className="w-full h-[560px] rounded-3xl overflow-hidden relative bg-[#050811] border border-white/10 shadow-[0_24px_54px_rgba(0,0,0,0.7)] select-none">
      {/* Top Left: VisionOS Tactical Status */}
      <div className="absolute top-3.5 left-3.5 z-10 flex items-center gap-2 pointer-events-none">
        <span className="text-[11px] font-sans font-medium px-3.5 py-1.5 rounded-full bg-white/[0.08] backdrop-blur-2xl border border-white/15 text-sky-300 flex items-center gap-2 shadow-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.8)] animate-pulse" />
          Holographic Aerospace Battlespace
        </span>
      </div>

      {/* Top Right: Apple VisionOS Camera Director & Layer Toggles */}
      <div className="absolute top-3.5 right-3.5 z-10 flex items-center gap-2">
        {/* Camera Preset Segmented Control */}
        <div className="flex items-center gap-1 p-1 rounded-full bg-black/60 backdrop-blur-2xl border border-white/15 shadow-lg">
          {(
            [
              { key: 'orbit', label: 'Orbit' },
              { key: 'topdown', label: 'Top-Down' },
              { key: 'hq', label: 'HQ Cam' },
              { key: 'threat', label: 'Threat Cam' },
            ] as const
          ).map((mode) => (
            <button
              key={mode.key}
              type="button"
              onClick={() => setCameraMode(mode.key)}
              className={`px-2.5 py-1 rounded-full text-[10px] font-sans font-medium transition-all duration-150 cursor-pointer active:scale-95 ${
                cameraMode === mode.key
                  ? 'bg-sky-500 text-white shadow-sm font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        {/* Tag Density Toggle */}
        <div className="flex items-center gap-1 p-1 rounded-full bg-black/60 backdrop-blur-2xl border border-white/15 shadow-lg">
          <button
            type="button"
            title="Cycle Tag Density: Compact -> Minimal -> Off"
            onClick={() => {
              if (tagDensity === 'compact') setTagDensity('minimal');
              else if (tagDensity === 'minimal') { setTagDensity('off'); setShowTelemetry(false); }
              else { setTagDensity('compact'); setShowTelemetry(true); }
            }}
            className={`px-2.5 py-1 rounded-full text-[10px] font-sans font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
              tagDensity === 'compact'
                ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                : tagDensity === 'minimal'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-400/40'
                : 'text-slate-500'
            }`}
          >
            <span>🏷️</span>
            <span>{tagDensity === 'compact' ? 'Tags: Compact' : tagDensity === 'minimal' ? 'Tags: Mini' : 'Tags: Off'}</span>
          </button>
        </div>

        {/* Layer Visibility Toggles */}
        <div className="flex items-center gap-1 p-1 rounded-full bg-black/60 backdrop-blur-2xl border border-white/15 shadow-lg">
          <button
            type="button"
            title="Toggle 3D Radar Domes"
            onClick={() => setShowRadarDomes((v) => !v)}
            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs transition-all cursor-pointer ${
              showRadarDomes ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40' : 'text-slate-500'
            }`}
          >
            📡
          </button>
          <button
            type="button"
            title="Toggle Defense Rings"
            onClick={() => setShowRangeRings((v) => !v)}
            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs transition-all cursor-pointer ${
              showRangeRings ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40' : 'text-slate-500'
            }`}
          >
            🎯
          </button>
        </div>
      </div>

      {/* Floating Apple VisionOS Glass Navigation Capsule (Bottom Right) */}
      <div className="absolute bottom-3.5 right-3.5 z-10 flex flex-col items-end gap-2">
        <div className="p-1.5 rounded-2xl bg-slate-950/80 backdrop-blur-2xl border border-white/15 shadow-2xl flex items-center gap-2">
          {/* Mode Switcher */}
          <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setNavMode('orbit')}
              title="Rotate / Orbit Camera"
              className={`px-2 py-1 rounded-lg text-xs font-medium transition-all ${
                navMode === 'orbit'
                  ? 'bg-sky-500 text-white shadow-sm font-semibold'
                  : 'text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              🔄 Rotate
            </button>
            <button
              type="button"
              onClick={() => setNavMode('pan')}
              title="Pan / Move Freely"
              className={`px-2 py-1 rounded-lg text-xs font-medium transition-all ${
                navMode === 'pan'
                  ? 'bg-sky-500 text-white shadow-sm font-semibold'
                  : 'text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              ✋ Pan
            </button>
          </div>

          <div className="w-px h-6 bg-white/10" />

          {/* D-Pad Nudge Buttons */}
          <div className="grid grid-cols-3 gap-0.5 w-[66px]">
            <span />
            <button
              type="button"
              onClick={() => handleNudge('up')}
              title="Fly Forward / North"
              className="w-5 h-5 rounded flex items-center justify-center text-[10px] text-slate-300 hover:text-white hover:bg-white/20 active:scale-90 transition-all"
            >
              ▲
            </button>
            <span />
            <button
              type="button"
              onClick={() => handleNudge('left')}
              title="Fly Left / West"
              className="w-5 h-5 rounded flex items-center justify-center text-[10px] text-slate-300 hover:text-white hover:bg-white/20 active:scale-90 transition-all"
            >
              ◀
            </button>
            <button
              type="button"
              onClick={() => handleNudge('down')}
              title="Fly Backward / South"
              className="w-5 h-5 rounded flex items-center justify-center text-[10px] text-slate-300 hover:text-white hover:bg-white/20 active:scale-90 transition-all"
            >
              ▼
            </button>
            <button
              type="button"
              onClick={() => handleNudge('right')}
              title="Fly Right / East"
              className="w-5 h-5 rounded flex items-center justify-center text-[10px] text-slate-300 hover:text-white hover:bg-white/20 active:scale-90 transition-all"
            >
              ▶
            </button>
          </div>

          <div className="w-px h-6 bg-white/10" />

          {/* Zoom & Recenter */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleZoom(true)}
              title="Zoom In (+)"
              className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/15 text-slate-200 text-sm font-semibold flex items-center justify-center active:scale-90 transition-all"
            >
              +
            </button>
            <button
              type="button"
              onClick={() => handleZoom(false)}
              title="Zoom Out (-)"
              className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/15 text-slate-200 text-sm font-semibold flex items-center justify-center active:scale-90 transition-all"
            >
              -
            </button>
            <button
              type="button"
              onClick={handleReset}
              title="Reset View"
              className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white text-[10px] font-mono active:scale-90 transition-all"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Free Navigation Hint */}
        <div className="px-3 py-1 rounded-full bg-slate-950/70 backdrop-blur-md border border-white/10 text-[10px] font-mono text-slate-400 shadow-sm pointer-events-none">
          WASD / Arrows to glide • Mouse wheel to zoom • Drag to move
        </div>
      </div>

      <Canvas
        camera={{ position: [0, 24, 28], fov: 44 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={() => {
          onSceneReady?.();
        }}
      >
        <Suspense fallback={null}>
          <SceneReadyNotifier onReady={onSceneReady} />
          <color attach="background" args={['#050811']} />
          <fog attach="fog" args={['#050811', 55, 130]} />

          {/* Cinematic VisionOS Lighting */}
          <ambientLight intensity={0.9} />
          <directionalLight position={[18, 32, 22]} intensity={2.2} />
          <directionalLight position={[-20, 16, -20]} intensity={1.2} color="#38bdf8" />
          <pointLight position={[0, 8, 0]} intensity={1.4} color="#38bdf8" distance={36} />

          {/* Camera Director Controller */}
          <CameraDirector
            cameraMode={cameraMode}
            threats={threats}
            controlsRef={controlsRef}
            navMode={navMode}
          />

          {/* 60fps Free-Flight Gliding Controller */}
          <KeyboardCameraGlider controlsRef={controlsRef} />

          {/* Ground Grid & Defense Base */}
          <GroundGrid showRangeRings={showRangeRings} />

          {/* Command Sector HQ */}
          <CommandHQ3D
            showTelemetry={showTelemetry}
            tagDensity={tagDensity}
            onSelect={() =>
              onSelectTarget({
                id: 'command-hq',
                name: 'Command HQ Sector',
                type: 'DEFENDER',
                category: 'STRATEGIC_ASSET',
                status: 'DEFENDED PERIMETER',
                description: 'Integrated Air Defense Command Center and Strategic Defense Sector.',
              })
            }
          />

          {/* Defensive Systems (Radars & SAM Batteries) */}
          {defenders.map((battery) =>
            battery.system.category === 'RADAR' ? (
              <RadarTower3D
                key={battery.id}
                radar={battery}
                showRadarDomes={showRadarDomes}
                showTelemetry={showTelemetry}
                tagDensity={tagDensity}
                onSelect={() =>
                  onSelectTarget({
                    id: battery.id,
                    name: battery.system.name,
                    type: 'DEFENDER',
                    category: battery.system.category,
                    country: battery.system.country,
                    range: battery.system.range,
                    cost: battery.system.batteryCost,
                    status: battery.isDestroyed ? 'DESTROYED' : 'ACTIVE SCAN',
                    description: 'Primary Phased-Array Early Warning and Missile Tracking Station.',
                  })
                }
              />
            ) : (
              <SAMBattery3D
                key={battery.id}
                battery={battery}
                showRadarDomes={showRadarDomes}
                showTelemetry={showTelemetry}
                tagDensity={tagDensity}
                onSelect={() =>
                  onSelectTarget({
                    id: battery.id,
                    name: battery.system.name,
                    type: 'DEFENDER',
                    category: battery.system.category,
                    country: battery.system.country,
                    range: battery.system.range,
                    cost: battery.system.batteryCost,
                    ammo: battery.missilesPurchased,
                    missileName: battery.selectedMissile?.name || battery.system.missileName,
                    status: battery.isDestroyed
                      ? 'DESTROYED'
                      : `${battery.missilesPurchased} Interceptors Ready`,
                    description: 'Surface-to-Air Missile Transporter Erector Launcher Battery.',
                  })
                }
              />
            )
          )}

          {/* Inbound Threats with Real-World Kinematics */}
          {threats.map((threat) => (
            <Threat3D
              key={threat.id}
              threat={threat}
              showTelemetry={showTelemetry}
              tagDensity={tagDensity}
              onSelect={() =>
                onSelectTarget({
                  id: threat.id,
                  name: threat.threat.name,
                  type: 'THREAT',
                  category: threat.threat.type,
                  country: threat.threat.country,
                  speed: threat.threat.speed,
                  altitude: threat.threat.altitude,
                  rcs: threat.threat.rcs,
                  cost: threat.threat.cost,
                  status: threat.isReturning ? 'RETREATING (RTB)' : 'INBOUND PENETRATION',
                  description: 'High-threat airborne delivery vehicle locked onto Command Sector.',
                })
              }
            />
          ))}

          {/* SAM Interceptors in Flight */}
          {interceptors.map((interceptor) => (
            <Interceptor3D
              key={interceptor.id}
              interceptor={interceptor}
              threats={threats}
            />
          ))}

          {/* Kinetic Intercept Detonations */}
          <ExplosionsManager explosions={explosions} />
        </Suspense>
      </Canvas>
    </div>
  );
}
