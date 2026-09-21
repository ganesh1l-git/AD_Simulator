'use client';

import { useRef, useMemo, useState, useEffect, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';
import {
  INDIA_COAST_AND_BORDER,
  ANDAMAN_ISLANDS,
  NICOBAR_ISLANDS,
  LAKSHADWEEP_ISLANDS,
  STRATEGIC_AIRBASES,
  STRATEGIC_ARMY_BASES,
  STRATEGIC_DEFENCE_SYSTEMS,
  STRATEGIC_METROS,
  StrategicAirbase,
  StrategicArmyBase,
  StrategicDefenceSystem,
  StrategicMetro,
  latLngTo3D,
  getTerrainElevation,
  haversineDistanceKm
} from './IndiaGeoData';
import {
  TacticalAircraft,
  TacticalSatellite,
  ForeignAirbase,
  INITIAL_AIRCRAFT_ROSTER,
  TACTICAL_SATELLITES,
  FOREIGN_FORWARD_AIRBASES,
  INCURSION_SCENARIOS,
  latLngToSpherePosition
} from './OpenSourceTacticalFeed';
import {
  FighterJet3D,
  DroneUAV3D,
  TransportAirliner3D,
  OrbitalSatellite3D,
  TacticalMissile3D,
  KineticExplosion3D
} from './TacticalModels3D';
import CockpitHUD from './CockpitHUD';

// ==========================================
// 1. Procedural 3D Earth Globe Texture Generator
// ==========================================
let cachedEarthGlobeTexture: THREE.CanvasTexture | null = null;

function createProceduralEarthTexture(): THREE.CanvasTexture {
  if (cachedEarthGlobeTexture) return cachedEarthGlobeTexture;

  const width = 2048;
  const height = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // 1. Deep Ocean Base
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, '#040d1a');
  oceanGrad.addColorStop(0.5, '#07172c');
  oceanGrad.addColorStop(1, '#02060f');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  // Coordinate helper: Lng [-180, 180] -> [0, width], Lat [90, -90] -> [0, height]
  const toX = (lng: number) => ((lng + 180) / 360) * width;
  const toY = (lat: number) => ((90 - lat) / 180) * height;

  // 2. Simplified Continental Landmass Polygons for Global Context
  ctx.fillStyle = '#1e382b'; // Deep tactical vegetation green
  ctx.strokeStyle = '#00f0ff33';
  ctx.lineWidth = 1.5;

  // Eurasia & Africa Continent Outline (Approximate High-Res Geo Bounds)
  const drawPoly = (coords: [number, number][]) => {
    ctx.beginPath();
    coords.forEach(([lng, lat], i) => {
      const cx = toX(lng);
      const cy = toY(lat);
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };

  // Eurasia
  drawPoly([
    [-10, 36], [-8, 44], [0, 50], [5, 62], [28, 71], [60, 70], [100, 76], [140, 72], [170, 66],
    [142, 50], [130, 42], [120, 32], [108, 20], [100, 10], [92, 22], [80, 12], [70, 24],
    [60, 25], [50, 28], [44, 12], [35, 30], [26, 36], [14, 38], [-5, 36]
  ]);

  // Africa
  drawPoly([
    [-17, 15], [-5, 36], [12, 37], [32, 31], [43, 12], [51, 11], [40, -10],
    [32, -28], [20, -34], [12, -18], [9, 4], [-15, 10], [-17, 15]
  ]);

  // North America
  drawPoly([
    [-168, 65], [-140, 70], [-95, 72], [-60, 50], [-75, 35], [-80, 25],
    [-97, 26], [-105, 20], [-118, 32], [-124, 48], [-140, 60], [-168, 65]
  ]);

  // South America
  drawPoly([
    [-76, 12], [-50, -2], [-35, -7], [-40, -22], [-54, -34], [-68, -54],
    [-75, -45], [-72, -20], [-80, -4], [-76, 12]
  ]);

  // Australia
  drawPoly([
    [114, -22], [124, -14], [136, -12], [142, -10], [152, -24], [150, -37],
    [138, -35], [116, -34], [114, -22]
  ]);

  // Highlight India with Distinct Emerald / Gold Tactical Shading
  ctx.fillStyle = '#065f46';
  ctx.strokeStyle = '#00f0ff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  INDIA_COAST_AND_BORDER.forEach(([lng, lat], i) => {
    const cx = toX(lng);
    const cy = toY(lat);
    if (i === 0) ctx.moveTo(cx, cy);
    else ctx.lineTo(cx, cy);
  });
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 3. Latitude / Longitude Tactical Graticule Lines
  ctx.strokeStyle = '#00f0ff15';
  ctx.lineWidth = 1;
  // Parallels (Latitudes)
  for (let lat = -80; lat <= 80; lat += 20) {
    const y = toY(lat);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  // Meridians (Longitudes)
  for (let lng = -180; lng <= 180; lng += 30) {
    const x = toX(lng);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  // Major Tropics & Equator Accent
  ctx.strokeStyle = '#38bdf840';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, toY(0)); // Equator
  ctx.lineTo(width, toY(0));
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  cachedEarthGlobeTexture = texture;
  return texture;
}

// Module-level texture cache for Subcontinent regional terrain
let cachedIndiaTexture: THREE.CanvasTexture | null = null;

function createRealisticIndiaTexture(): THREE.CanvasTexture {
  if (cachedIndiaTexture) return cachedIndiaTexture;

  const width = 1024;
  const height = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const minLng = 66.0, maxLng = 98.0;
  const minLat = 6.5, maxLat = 38.0;

  const toCanvasX = (lng: number) => ((lng - minLng) / (maxLng - minLng)) * width;
  const toCanvasY = (lat: number) => (1 - (lat - minLat) / (maxLat - minLat)) * height;

  // Deep Ocean Background
  const oceanGrad = ctx.createRadialGradient(width * 0.5, height * 0.5, width * 0.1, width * 0.5, height * 0.5, width * 0.7);
  oceanGrad.addColorStop(0, '#07152b');
  oceanGrad.addColorStop(0.5, '#040d1a');
  oceanGrad.addColorStop(1, '#02060f');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  // Coastal Shelf Luminous Glow
  ctx.save();
  ctx.strokeStyle = '#00f0ff33';
  ctx.lineWidth = 8;
  ctx.beginPath();
  INDIA_COAST_AND_BORDER.forEach(([lng, lat], i) => {
    const cx = toCanvasX(lng);
    const cy = toCanvasY(lat);
    if (i === 0) ctx.moveTo(cx, cy);
    else ctx.lineTo(cx, cy);
  });
  ctx.closePath();
  ctx.fillStyle = '#0b233a';
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Subcontinent Landmass Biomes
  ctx.save();
  ctx.beginPath();
  INDIA_COAST_AND_BORDER.forEach(([lng, lat], i) => {
    const cx = toCanvasX(lng);
    const cy = toCanvasY(lat);
    if (i === 0) ctx.moveTo(cx, cy);
    else ctx.lineTo(cx, cy);
  });
  ctx.closePath();
  ctx.clip();

  const landGrad = ctx.createLinearGradient(0, height * 0.1, 0, height * 0.9);
  landGrad.addColorStop(0, '#1a3026');
  landGrad.addColorStop(0.25, '#1e3d29');
  landGrad.addColorStop(0.55, '#283824');
  landGrad.addColorStop(0.85, '#1b3323');
  landGrad.addColorStop(1.0, '#15291d');
  ctx.fillStyle = landGrad;
  ctx.fillRect(0, 0, width, height);

  // Thar Desert
  const desertX = toCanvasX(71.5);
  const desertY = toCanvasY(26.5);
  const desertGrad = ctx.createRadialGradient(desertX, desertY, 8, desertX, desertY, 120);
  desertGrad.addColorStop(0, '#c29b68');
  desertGrad.addColorStop(0.6, '#9c7c50');
  desertGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = desertGrad;
  ctx.fillRect(0, 0, width, height);

  // Snowcapped Himalayas
  const himalayaGrad = ctx.createLinearGradient(0, toCanvasY(36), 0, toCanvasY(27));
  himalayaGrad.addColorStop(0, '#f1f5f9');
  himalayaGrad.addColorStop(0.3, '#cbd5e1');
  himalayaGrad.addColorStop(0.65, '#64748b');
  himalayaGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = himalayaGrad;
  ctx.fillRect(0, 0, width, height);

  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  cachedIndiaTexture = texture;
  return texture;
}

// ==========================================
// 2. 3D Earth Globe Component (God's Eye View)
// ==========================================
interface EarthGlobe3DProps {
  satellites: TacticalSatellite[];
  selectedEntity: any;
  onSelectEntity: (entity: any) => void;
  sensorMode: 'normal' | 'nvg' | 'flir' | 'crt';
}

function EarthGlobe3D({
  satellites,
  selectedEntity,
  onSelectEntity,
  sensorMode
}: EarthGlobe3DProps) {
  const globeRef = useRef<THREE.Group>(null);
  const earthRadius = 12.0;

  const texture = useMemo(() => createProceduralEarthTexture(), []);

  // Earth slow axial rotation
  useFrame((state, delta) => {
    if (globeRef.current) {
      globeRef.current.rotation.y += delta * 0.015;
    }
  });

  return (
    <group ref={globeRef} position={[0, 0, 0]}>
      {/* Central Spherical Earth */}
      <mesh receiveShadow castShadow>
        <sphereGeometry args={[earthRadius, 64, 64]} />
        <meshStandardMaterial
          map={texture}
          roughness={0.7}
          metalness={0.2}
          emissive={sensorMode === 'flir' ? '#0f172a' : '#02060f'}
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* Atmospheric Luminous Limb Glow */}
      <mesh>
        <sphereGeometry args={[earthRadius * 1.025, 48, 48]} />
        <meshBasicMaterial
          color={sensorMode === 'nvg' ? '#22c55e' : '#00f0ff'}
          transparent
          opacity={0.12}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Orbital Reconnaissance Satellites Circling the Globe */}
      {satellites.map((sat) => {
        const satRadius = earthRadius + (sat.altitudeKm / 6371) * earthRadius * 1.2;
        const pos = latLngToSpherePosition(sat.lat, sat.lng, satRadius);
        return (
          <OrbitalSatellite3D
            key={sat.id}
            satellite={sat}
            position={pos}
            isSelected={selectedEntity?.id === sat.id}
            onSelect={() => onSelectEntity(sat)}
            sensorMode={sensorMode}
          />
        );
      })}
    </group>
  );
}

// ==========================================
// 3. Subcontinent 3D Regional Terrain
// ==========================================
function Realistic3DIndiaTerrain() {
  const meshRef = useRef<THREE.Mesh>(null);
  const texture = useMemo(() => createRealisticIndiaTexture(), []);

  const { geometry } = useMemo(() => {
    const segsX = 90;
    const segsZ = 90;
    const geo = new THREE.PlaneGeometry(14, 15, segsX, segsZ);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);

      // Inverse map x, z to lng, lat
      const lng = 79.0 + x / 0.38;
      const lat = 22.0 - z / (0.38 * 1.08);

      const elev = getTerrainElevation(lat, lng);
      pos.setY(i, elev * 1.2);
    }
    geo.computeVertexNormals();
    return { geometry: geo };
  }, []);

  return (
    <mesh ref={meshRef} geometry={geometry} receiveShadow position={[0, 0, 0]}>
      <meshStandardMaterial
        map={texture}
        roughness={0.7}
        metalness={0.15}
      />
    </mesh>
  );
}

// ==========================================
// 4. Airbases, Army Cantts, and SAM Batteries
// ==========================================
function Airbase3D({ airbase, isSelected, onSelect, hideLabels }: { airbase: StrategicAirbase; isSelected: boolean; onSelect: () => void; hideLabels?: boolean }) {
  const pos = latLngTo3D(airbase.lat, airbase.lng);
  return (
    <group position={[pos[0], 0.08, pos[2]]} onClick={(e) => { e.stopPropagation(); onSelect(); }}>
      <mesh>
        <cylinderGeometry args={[0.08, 0.08, 0.04, 12]} />
        <meshBasicMaterial color="#00f0ff" />
      </mesh>
      {isSelected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.18, 0.24, 24]} />
          <meshBasicMaterial color="#00f0ff" side={THREE.DoubleSide} />
        </mesh>
      )}
      {!hideLabels && (
        <Html position={[0, 0.25, 0]} center distanceFactor={14} zIndexRange={[30, 0]}>
          <div
            onClick={(e) => { e.stopPropagation(); onSelect(); }}
            className={`px-1.5 py-0.5 rounded cursor-pointer border text-[8px] font-mono whitespace-nowrap backdrop-blur-sm ${
              isSelected ? 'bg-cyan-950 border-cyan-400 text-cyan-200' : 'bg-slate-950/80 border-sky-500/30 text-sky-300'
            }`}
          >
            ✈️ {airbase.name.split(' ')[0]}
          </div>
        </Html>
      )}
    </group>
  );
}

function ForeignAirbase3D({ base, isSelected, onSelect, hideLabels }: { base: ForeignAirbase; isSelected: boolean; onSelect: () => void; hideLabels?: boolean }) {
  const pos = latLngTo3D(base.lat, base.lng);
  return (
    <group position={[pos[0], 0.08, pos[2]]} onClick={(e) => { e.stopPropagation(); onSelect(); }}>
      <mesh>
        <cylinderGeometry args={[0.08, 0.08, 0.04, 12]} />
        <meshBasicMaterial color="#ef4444" />
      </mesh>
      {!hideLabels && (
        <Html position={[0, 0.25, 0]} center distanceFactor={14} zIndexRange={[30, 0]}>
          <div
            onClick={(e) => { e.stopPropagation(); onSelect(); }}
            className="px-1.5 py-0.5 rounded cursor-pointer border border-red-500/40 bg-red-950/80 text-red-300 text-[8px] font-mono whitespace-nowrap"
          >
            ⚠️ {base.name.split(' ')[0]} ({base.country})
          </div>
        </Html>
      )}
    </group>
  );
}

function ArmyBase3D({ armyBase, isSelected, onSelect, hideLabels }: { armyBase: StrategicArmyBase; isSelected: boolean; onSelect: () => void; hideLabels?: boolean }) {
  const pos = latLngTo3D(armyBase.lat, armyBase.lng);
  return (
    <group position={[pos[0], 0.08, pos[2]]} onClick={(e) => { e.stopPropagation(); onSelect(); }}>
      <mesh>
        <boxGeometry args={[0.12, 0.04, 0.12]} />
        <meshBasicMaterial color="#f59e0b" />
      </mesh>
      {!hideLabels && (
        <Html position={[0, 0.25, 0]} center distanceFactor={14} zIndexRange={[30, 0]}>
          <div
            onClick={(e) => { e.stopPropagation(); onSelect(); }}
            className="px-1.5 py-0.5 rounded cursor-pointer border border-amber-500/30 bg-slate-950/80 text-amber-300 text-[8px] font-mono whitespace-nowrap"
          >
            🎖️ {armyBase.corps.split(' ')[0]}
          </div>
        </Html>
      )}
    </group>
  );
}

function SAMBattery3D({
  system,
  showDomes,
  showAllDomes,
  isSelected,
  onSelect,
  hideLabels
}: {
  system: StrategicDefenceSystem;
  showDomes: boolean;
  showAllDomes: boolean;
  isSelected: boolean;
  onSelect: () => void;
  hideLabels?: boolean;
}) {
  const pos = latLngTo3D(system.lat, system.lng);
  const domeRadius = (system.rangeKm / 400) * 2.8;

  return (
    <group position={[pos[0], 0.08, pos[2]]} onClick={(e) => { e.stopPropagation(); onSelect(); }}>
      <mesh>
        <cylinderGeometry args={[0.1, 0.12, 0.06, 16]} />
        <meshBasicMaterial color={system.color} />
      </mesh>

      {showDomes && (isSelected || showAllDomes) && (
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[domeRadius, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshBasicMaterial
            color={system.color}
            wireframe
            transparent
            opacity={isSelected ? 0.35 : 0.12}
          />
        </mesh>
      )}

      {isSelected && !hideLabels && (
        <Html position={[0, 0.35, 0]} center distanceFactor={14} zIndexRange={[30, 0]}>
          <div className="px-2 py-0.5 rounded bg-slate-950 border border-cyan-400 text-cyan-300 text-[9px] font-mono whitespace-nowrap shadow-lg pointer-events-none">
            🛡️ {system.name} ({system.rangeKm}km)
          </div>
        </Html>
      )}
    </group>
  );
}

// ==========================================
// 5. Dynamic Camera Chase Controller
// ==========================================
function CameraDirectorAndChase({
  chaseAircraft,
  cameraPreset,
  controlsRef,
  mapViewType
}: {
  chaseAircraft: TacticalAircraft | null;
  cameraPreset: string;
  controlsRef: React.MutableRefObject<any>;
  mapViewType: 'theater' | 'globe';
}) {
  const { camera } = useThree();

  useFrame((state, delta) => {
    if (!controlsRef.current) return;

    // 1. Chase Mode: Locks camera to active aircraft
    if (chaseAircraft) {
      const pos = latLngTo3D(chaseAircraft.lat, chaseAircraft.lng);
      const headingRad = (chaseAircraft.headingDeg * Math.PI) / 180;

      // Position camera behind and above the aircraft
      const camDist = 1.4;
      const camHeight = 0.55;
      const targetCamX = pos[0] - Math.sin(headingRad) * camDist;
      const targetCamZ = pos[2] + Math.cos(headingRad) * camDist;
      const targetCamY = 0.4 + camHeight;

      // Smooth interpolation for cinematic flight feel
      camera.position.lerp(new THREE.Vector3(targetCamX, targetCamY, targetCamZ), delta * 5.0);
      controlsRef.current.target.lerp(new THREE.Vector3(pos[0], 0.3, pos[2]), delta * 6.0);
      controlsRef.current.update();
      return;
    }

    // 2. Globe vs Subcontinent Presets
    if (mapViewType === 'globe') {
      const globeTarget = new THREE.Vector3(0, 0, 0);
      controlsRef.current.target.lerp(globeTarget, delta * 2.0);
      if (camera.position.length() < 24) {
        camera.position.lerp(new THREE.Vector3(0, 8, 28), delta * 2.0);
      }
      controlsRef.current.update();
      return;
    }

    // 3. Sector Transitions
    let targetPos = new THREE.Vector3(0, 12.5, 9.5);
    let lookTarget = new THREE.Vector3(0, 0, 0);

    if (cameraPreset === 'western') {
      targetPos = new THREE.Vector3(-2.8, 6.5, 2.2);
      lookTarget = new THREE.Vector3(-2.0, 0, -1.0);
    } else if (cameraPreset === 'northern') {
      targetPos = new THREE.Vector3(-0.5, 6.0, -4.5);
      lookTarget = new THREE.Vector3(-0.5, 0, -4.8);
    } else if (cameraPreset === 'eastern') {
      targetPos = new THREE.Vector3(4.2, 6.5, -0.5);
      lookTarget = new THREE.Vector3(3.8, 0, -1.2);
    } else if (cameraPreset === 'peninsular') {
      targetPos = new THREE.Vector3(0, 7.5, 4.8);
      lookTarget = new THREE.Vector3(0, 0, 3.2);
    } else if (cameraPreset === 'topdown') {
      targetPos = new THREE.Vector3(0, 15.0, 0.1);
      lookTarget = new THREE.Vector3(0, 0, 0);
    }

    // Only apply if user is not manually interacting
    if (!controlsRef.current.state || controlsRef.current.state === -1) {
      controlsRef.current.target.lerp(lookTarget, delta * 2.5);
      camera.position.lerp(targetPos, delta * 2.5);
      controlsRef.current.update();
    }
  });

  return null;
}

// ==========================================
// 6. MAIN COMPONENT: StrategyMap3D
// ==========================================
export interface StrategyMap3DProps {
  showDomes: boolean;
  domeMode?: 'focus' | 'all' | 'off';
  showAirbases: boolean;
  showArmyBases: boolean;
  showSystems: boolean;
  showMetros: boolean;
  filterCategory: string;
  cameraPreset: 'national' | 'western' | 'northern' | 'eastern' | 'peninsular' | 'topdown';
  simIncursion: boolean;
  selectedEntity: any;
  onSelectEntity: (entity: any) => void;
  // Extended God's Eye View props
  mapViewType?: 'theater' | 'globe';
  onSetMapViewType?: (type: 'theater' | 'globe') => void;
  sensorMode?: 'normal' | 'nvg' | 'flir' | 'crt';
  onSetSensorMode?: (mode: 'normal' | 'nvg' | 'flir' | 'crt') => void;
  chaseAircraftId?: string | null;
  onSetChaseAircraftId?: (id: string | null) => void;
}

export default function StrategyMap3D({
  showDomes,
  domeMode = 'focus',
  showAirbases,
  showArmyBases,
  showSystems,
  showMetros,
  filterCategory,
  cameraPreset,
  simIncursion,
  selectedEntity,
  onSelectEntity,
  mapViewType = 'theater',
  onSetMapViewType,
  sensorMode = 'normal',
  onSetSensorMode,
  chaseAircraftId = null,
  onSetChaseAircraftId
}: StrategyMap3DProps) {
  const controlsRef = useRef<any>(null);

  // Tactical Aircraft Fleet State
  const [aircraftList, setAircraftList] = useState<TacticalAircraft[]>(INITIAL_AIRCRAFT_ROSTER);
  const [satellites, setSatellites] = useState<TacticalSatellite[]>(TACTICAL_SATELLITES);

  // Incursion & Interception State
  const [incursionMissile, setIncursionMissile] = useState<{
    lat: number;
    lng: number;
    altitudeM: number;
    heading: number;
    active: boolean;
    destroyed: boolean;
  } | null>(null);

  const [samInterceptor, setSamInterceptor] = useState<{
    lat: number;
    lng: number;
    altitudeM: number;
    active: boolean;
  } | null>(null);

  const [explosionPos, setExplosionPos] = useState<[number, number, number] | null>(null);

  // Continuous Flight & Orbit Loop
  useEffect(() => {
    const interval = setInterval(() => {
      // 1. Update Aircraft Flight Positions
      setAircraftList((prev) =>
        prev.map((ac) => {
          if (!ac.flightPath || ac.flightPath.length < 2) return ac;
          const currentWaypoint = ac.flightPath[ac.pathIndex];
          const nextIndex = (ac.pathIndex + 1) % ac.flightPath.length;
          const nextWaypoint = ac.flightPath[nextIndex];

          const dLng = nextWaypoint[0] - ac.lng;
          const dLat = nextWaypoint[1] - ac.lat;
          const dist = Math.sqrt(dLng * dLng + dLat * dLat);

          if (dist < 0.15) {
            return { ...ac, pathIndex: nextIndex };
          }

          const step = (ac.speedKts / 3600) * 0.08;
          const newLng = ac.lng + (dLng / dist) * step;
          const newLat = ac.lat + (dLat / dist) * step;
          const headingDeg = (Math.atan2(dLng, dLat) * 180) / Math.PI;

          return {
            ...ac,
            lng: newLng,
            lat: newLat,
            headingDeg: (headingDeg + 360) % 360
          };
        })
      );

      // 2. Update Satellites
      setSatellites((prev) =>
        prev.map((sat) => {
          const nextT = (sat.currentT + 0.002) % 1.0;
          const numPts = sat.orbitPath.length;
          const idx = Math.floor(nextT * numPts) % numPts;
          const pt = sat.orbitPath[idx];
          return {
            ...sat,
            currentT: nextT,
            lng: pt[0],
            lat: pt[1]
          };
        })
      );
    }, 50);

    return () => clearInterval(interval);
  }, []);

  // Handle Dynamic Tactical Incursion & SAM Interception
  useEffect(() => {
    if (!simIncursion) {
      setIncursionMissile(null);
      setSamInterceptor(null);
      setExplosionPos(null);
      return;
    }

    // Launch Incursion Missile from Sargodha border towards Adampur S-400
    const originLat = 32.0;
    const originLng = 73.0;
    const targetLat = 31.43;
    const targetLng = 75.76;

    let progress = 0;
    let destroyed = false;

    setIncursionMissile({
      lat: originLat,
      lng: originLng,
      altitudeM: 8000,
      heading: 105,
      active: true,
      destroyed: false
    });

    const incursionInterval = setInterval(() => {
      progress += 0.015;

      if (progress >= 0.55 && !destroyed) {
        // Trigger S-400 SAM Interception Launch!
        setSamInterceptor((prev) => {
          if (!prev) {
            return {
              lat: targetLat,
              lng: targetLng,
              altitudeM: 200,
              active: true
            };
          }
          return prev;
        });
      }

      if (progress >= 0.72 && !destroyed) {
        // Kinetic Mid-Air Detonation!
        destroyed = true;
        const hitLat = originLat + (targetLat - originLat) * 0.72;
        const hitLng = originLng + (targetLng - originLng) * 0.72;
        const hitPos = latLngTo3D(hitLat, hitLng);
        setExplosionPos([hitPos[0], 0.65, hitPos[2]]);

        setIncursionMissile((prev) => prev ? { ...prev, active: false, destroyed: true } : null);
        setSamInterceptor(null);
      }

      if (progress < 0.72 && !destroyed) {
        const curLat = originLat + (targetLat - originLat) * progress;
        const curLng = originLng + (targetLng - originLng) * progress;
        setIncursionMissile({
          lat: curLat,
          lng: curLng,
          altitudeM: 8000 * Math.sin(progress * Math.PI),
          heading: 105,
          active: true,
          destroyed: false
        });

        // Interceptor flies outward towards threat
        setSamInterceptor((prev) => {
          if (!prev) return null;
          const iProgress = (progress - 0.55) / (0.72 - 0.55);
          return {
            lat: targetLat + (curLat - targetLat) * iProgress,
            lng: targetLng + (curLng - targetLng) * iProgress,
            altitudeM: 200 + 7800 * iProgress,
            active: true
          };
        });
      }

      if (progress >= 1.0) {
        clearInterval(incursionInterval);
      }
    }, 60);

    return () => clearInterval(incursionInterval);
  }, [simIncursion]);

  // Selected Chase Aircraft
  const chaseAircraft = useMemo(() => {
    if (!chaseAircraftId) return null;
    return aircraftList.find((ac) => ac.id === chaseAircraftId) || null;
  }, [chaseAircraftId, aircraftList]);

  const filteredSystems = useMemo(() => {
    if (filterCategory === 'ALL') return STRATEGIC_DEFENCE_SYSTEMS;
    return STRATEGIC_DEFENCE_SYSTEMS.filter((s) => s.category === filterCategory);
  }, [filterCategory]);

  return (
    <div className="w-full h-full relative bg-[#02060f] overflow-hidden select-none">
      {/* Cockpit HUD Overlay when Tracking an Aircraft */}
      {chaseAircraft && (
        <CockpitHUD
          aircraft={chaseAircraft}
          onExit={() => onSetChaseAircraftId?.(null)}
          sensorMode={sensorMode}
          onSetSensorMode={(m) => onSetSensorMode?.(m)}
          nearestTarget={{
            name: incursionMissile?.active ? 'HOSTILE MISSILE M2.8' : 'PAF FALCON-09',
            distanceKm: 42,
            bearingDeg: 285
          }}
        />
      )}

      {/* Top Floating VisionOS Status Pill */}
      <div className="absolute top-3.5 left-3.5 z-10 pointer-events-none flex items-center gap-2">
        <span className="text-[11px] font-sans font-medium px-3 py-1.5 rounded-full bg-slate-950/80 backdrop-blur-2xl border border-white/15 text-cyan-300 flex items-center gap-2 shadow-lg">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#00f0ff] animate-pulse" />
          {mapViewType === 'globe' ? '🌍 God\'s Eye View • 3D Orbital Earth' : '🇮🇳 Subcontinent Tactical Theater • Defense Grid'}
        </span>
      </div>

      <Canvas
        camera={{ position: [0, 12.5, 9.5], fov: 45 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={[sensorMode === 'flir' ? '#08051a' : '#02060f']} />
        <ambientLight intensity={sensorMode === 'flir' ? 0.4 : 0.65} />
        <directionalLight position={[10, 20, 12]} intensity={1.1} color="#f8fafc" />
        <pointLight position={[0, 8, 0]} intensity={0.7} color="#00f0ff" distance={30} />

        {/* Camera Director and Smooth Chase Mode */}
        <CameraDirectorAndChase
          chaseAircraft={chaseAircraft}
          cameraPreset={cameraPreset}
          controlsRef={controlsRef}
          mapViewType={mapViewType}
        />

        {mapViewType === 'globe' ? (
          /* 3D Global Earth View (God's Eye View) */
          <EarthGlobe3D
            satellites={satellites}
            selectedEntity={selectedEntity}
            onSelectEntity={onSelectEntity}
            sensorMode={sensorMode}
          />
        ) : (
          /* Subcontinent Regional Tactical Theater */
          <>
            {/* Tactical Defense Graticule Grid */}
            <gridHelper args={[32, 32, '#00f0ff', '#1e293b']} position={[0, -0.01, 0]} />

            {/* 3D Topographic Terrain of India */}
            <Realistic3DIndiaTerrain />

            {/* Forward IAF Airbases */}
            {showAirbases &&
              STRATEGIC_AIRBASES.map((ab) => (
                <Airbase3D
                  key={ab.id}
                  airbase={ab}
                  isSelected={selectedEntity?.id === ab.id}
                  onSelect={() => onSelectEntity(ab)}
                  hideLabels={!!chaseAircraft}
                />
              ))}

            {/* Neighboring Foreign Forward Airbases (OSINT) */}
            {showAirbases &&
              FOREIGN_FORWARD_AIRBASES.map((base) => (
                <ForeignAirbase3D
                  key={base.id}
                  base={base}
                  isSelected={selectedEntity?.id === base.id}
                  onSelect={() => onSelectEntity(base)}
                  hideLabels={!!chaseAircraft}
                />
              ))}

            {/* Indian Army Corps HQs & Operational Cantts */}
            {showArmyBases &&
              STRATEGIC_ARMY_BASES.map((army) => (
                <ArmyBase3D
                  key={army.id}
                  armyBase={army}
                  isSelected={selectedEntity?.id === army.id}
                  onSelect={() => onSelectEntity(army)}
                  hideLabels={!!chaseAircraft}
                />
              ))}

            {/* Co-located Air Defense Systems & Domes */}
            {showSystems &&
              filteredSystems.map((sys) => (
                <SAMBattery3D
                  key={sys.id}
                  system={sys}
                  showDomes={showDomes && domeMode !== 'off'}
                  showAllDomes={domeMode === 'all'}
                  isSelected={selectedEntity?.id === sys.id}
                  onSelect={() => onSelectEntity(sys)}
                  hideLabels={!!chaseAircraft}
                />
              ))}

            {/* Active 3D Aircraft Fleet (Jets, Drones, Airliners) */}
            {aircraftList.map((ac) => {
              const pos = latLngTo3D(ac.lat, ac.lng);
              const altitudeHeight = (ac.altitudeM / 15000) * 0.75;
              const headingRad = (ac.headingDeg * Math.PI) / 180;

              if (ac.type === 'FIGHTER') {
                return (
                  <FighterJet3D
                    key={ac.id}
                    aircraft={ac}
                    position={[pos[0], altitudeHeight, pos[2]]}
                    rotationY={headingRad}
                    isSelected={selectedEntity?.id === ac.id || chaseAircraftId === ac.id}
                    onSelect={() => {
                      onSelectEntity(ac);
                      onSetChaseAircraftId?.(ac.id);
                    }}
                    sensorMode={sensorMode}
                    hideLabels={!!chaseAircraft}
                  />
                );
              }

              if (ac.type === 'DRONE') {
                return (
                  <DroneUAV3D
                    key={ac.id}
                    aircraft={ac}
                    position={[pos[0], altitudeHeight, pos[2]]}
                    rotationY={headingRad}
                    isSelected={selectedEntity?.id === ac.id || chaseAircraftId === ac.id}
                    onSelect={() => {
                      onSelectEntity(ac);
                      onSetChaseAircraftId?.(ac.id);
                    }}
                    sensorMode={sensorMode}
                    hideLabels={!!chaseAircraft}
                  />
                );
              }

              return (
                <TransportAirliner3D
                  key={ac.id}
                  aircraft={ac}
                  position={[pos[0], altitudeHeight, pos[2]]}
                  rotationY={headingRad}
                  isSelected={selectedEntity?.id === ac.id || chaseAircraftId === ac.id}
                  onSelect={() => {
                    onSelectEntity(ac);
                    onSetChaseAircraftId?.(ac.id);
                  }}
                  sensorMode={sensorMode}
                  hideLabels={!!chaseAircraft}
                />
              );
            })}

            {/* Simulated Tactical Incursion Missile */}
            {incursionMissile?.active && (
              <TacticalMissile3D
                position={[
                  latLngTo3D(incursionMissile.lat, incursionMissile.lng)[0],
                  (incursionMissile.altitudeM / 10000) * 0.8,
                  latLngTo3D(incursionMissile.lat, incursionMissile.lng)[2]
                ]}
                rotation={[0, (incursionMissile.heading * Math.PI) / 180, 0]}
                type="CRUISE"
                callsign="HOSTILE M2.8 INBOUND"
                sensorMode={sensorMode}
                hideLabels={!!chaseAircraft}
              />
            )}

            {/* S-400 Interceptor Missile in Flight */}
            {samInterceptor?.active && (
              <TacticalMissile3D
                position={[
                  latLngTo3D(samInterceptor.lat, samInterceptor.lng)[0],
                  (samInterceptor.altitudeM / 10000) * 0.8,
                  latLngTo3D(samInterceptor.lat, samInterceptor.lng)[2]
                ]}
                rotation={[0, (-75 * Math.PI) / 180, 0]}
                type="SAM_INTERCEPTOR"
                callsign="S-400 48N6DM INTERCEPTOR"
                sensorMode={sensorMode}
                hideLabels={!!chaseAircraft}
              />
            )}

            {/* Kinetic Detonation Flash & Shockwave */}
            {explosionPos && <KineticExplosion3D position={explosionPos} />}
          </>
        )}

        <OrbitControls
          ref={controlsRef}
          enableDamping
          dampingFactor={0.08}
          maxPolarAngle={Math.PI / 2.05}
          minDistance={1.8}
          maxDistance={50}
          screenSpacePanning={true}
          zoomToCursor={true}
        />
      </Canvas>
    </div>
  );
}
