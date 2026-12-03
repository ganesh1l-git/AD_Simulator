'use client';

import { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';
import {
  INDIA_COAST_AND_BORDER,
  STRATEGIC_AIRBASES,
  StrategicAirbase,
  latLngTo3D,
  getTerrainElevation
} from './IndiaGeoData';
import {
  ForeignAirbase,
  FOREIGN_FORWARD_AIRBASES,
  latLngToSpherePosition
} from './OpenSourceTacticalFeed';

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

  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, '#111113');
  oceanGrad.addColorStop(0.5, '#18181b');
  oceanGrad.addColorStop(1, '#09090b');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  const toX = (lng: number) => ((lng + 180) / 360) * width;
  const toY = (lat: number) => ((90 - lat) / 180) * height;

  ctx.fillStyle = '#1e382b';
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.25)';
  ctx.lineWidth = 1.5;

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

  // India Outline (Untouched)
  ctx.fillStyle = '#065f46';
  ctx.strokeStyle = '#f59e0b';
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

  ctx.strokeStyle = 'rgba(245, 158, 11, 0.14)';
  ctx.lineWidth = 1;
  for (let lat = -80; lat <= 80; lat += 20) {
    const y = toY(lat);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  for (let lng = -180; lng <= 180; lng += 30) {
    const x = toX(lng);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, toY(0));
  ctx.lineTo(width, toY(0));
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  cachedEarthGlobeTexture = texture;
  return texture;
}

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

  const oceanGrad = ctx.createRadialGradient(width * 0.5, height * 0.5, width * 0.1, width * 0.5, height * 0.5, width * 0.7);
  oceanGrad.addColorStop(0, '#141413');
  oceanGrad.addColorStop(0.5, '#0d0d0d');
  oceanGrad.addColorStop(1, '#09090b');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.28)';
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

  const desertX = toCanvasX(71.5);
  const desertY = toCanvasY(26.5);
  const desertGrad = ctx.createRadialGradient(desertX, desertY, 8, desertX, desertY, 120);
  desertGrad.addColorStop(0, '#c29b68');
  desertGrad.addColorStop(0.6, '#9c7c50');
  desertGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = desertGrad;
  ctx.fillRect(0, 0, width, height);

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
// 2. Globe Airbase Marker (India=Blue, Pakistan=Red, China=Yellow)
// ==========================================
function GlobeAirbasePin({
  lat,
  lng,
  color,
  highlightColor,
  label,
  countryCode,
  isSelected,
  onSelect
}: {
  lat: number;
  lng: number;
  color: string;
  highlightColor: string;
  label: string;
  countryCode: 'IN' | 'PK' | 'CN';
  isSelected: boolean;
  onSelect: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const pos = useMemo(() => latLngToSpherePosition(lat, lng, 12.12), [lat, lng]);
  const badgeStyle =
    countryCode === 'CN'
      ? 'bg-yellow-950/95 border-yellow-400 text-yellow-200'
      : countryCode === 'PK'
      ? 'bg-red-950/95 border-red-400 text-red-200'
      : 'bg-emerald-950/95 border-emerald-400 text-emerald-200';

  return (
    <group
      position={pos}
      onClick={(e) => { e.stopPropagation(); onSelect(); }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { setHovered(false); document.body.style.cursor = 'auto'; }}
    >
      <mesh>
        <sphereGeometry args={[isSelected ? 0.16 : hovered ? 0.14 : 0.10, 12, 12]} />
        <meshBasicMaterial color={isSelected ? '#ffffff' : hovered ? highlightColor : color} />
      </mesh>
      {(isSelected || hovered) && (
        <Html position={[0, 0.35, 0]} center distanceFactor={22} zIndexRange={[30, 0]}>
          <div
            onClick={(e) => { e.stopPropagation(); onSelect(); }}
            className={`px-2 py-0.5 rounded cursor-pointer border text-[9px] font-mono whitespace-nowrap backdrop-blur-sm shadow-lg ${badgeStyle}`}
          >
            ✈️ {label} ({countryCode})
          </div>
        </Html>
      )}
    </group>
  );
}

// ==========================================
// 3. 3D Earth Globe Component (Airbases Only)
// ==========================================
function EarthGlobe3D({
  countryFilter,
  selectedEntity,
  onSelectEntity,
  sensorMode
}: {
  countryFilter: 'ALL' | 'IN' | 'PK' | 'CN';
  selectedEntity: any;
  onSelectEntity: (entity: any) => void;
  sensorMode: 'normal' | 'nvg' | 'flir' | 'crt';
}) {
  const earthRadius = 12.0;
  const texture = useMemo(() => createProceduralEarthTexture(), []);

  return (
    <group position={[0, 0, 0]}>
      <mesh receiveShadow castShadow>
        <sphereGeometry args={[earthRadius, 64, 64]} />
        <meshStandardMaterial
          map={texture}
          roughness={0.7}
          metalness={0.2}
          emissive={sensorMode === 'flir' ? '#1c1917' : '#09090b'}
          emissiveIntensity={0.2}
        />
      </mesh>

      <mesh>
        <sphereGeometry args={[earthRadius * 1.025, 48, 48]} />
        <meshBasicMaterial
          color={sensorMode === 'nvg' ? '#22c55e' : '#f59e0b'}
          transparent
          opacity={0.12}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Indian Airbases (Emerald Green) */}
      {(countryFilter === 'ALL' || countryFilter === 'IN') &&
        STRATEGIC_AIRBASES.map((ab) => (
          <GlobeAirbasePin
            key={`globe-in-${ab.id}`}
            lat={ab.lat}
            lng={ab.lng}
            color="#22c55e"
            highlightColor="#4ade80"
            label={ab.name}
            countryCode="IN"
            isSelected={selectedEntity?.id === ab.id}
            onSelect={() => onSelectEntity(ab)}
          />
        ))}

      {/* Pakistan (Red) & China (Yellow) Airbases */}
      {FOREIGN_FORWARD_AIRBASES.filter(b => countryFilter === 'ALL' || countryFilter === b.country).map((base) => (
        <GlobeAirbasePin
          key={`globe-fg-${base.id}`}
          lat={base.lat}
          lng={base.lng}
          color={base.country === 'CN' ? '#eab308' : '#ef4444'}
          highlightColor={base.country === 'CN' ? '#fde047' : '#f87171'}
          label={base.name}
          countryCode={base.country}
          isSelected={selectedEntity?.id === base.id}
          onSelect={() => onSelectEntity(base)}
        />
      ))}
    </group>
  );
}

// ==========================================
// 4. Subcontinent 3D Regional Terrain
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
      <meshStandardMaterial map={texture} roughness={0.7} metalness={0.15} />
    </mesh>
  );
}

// ==========================================
// 5. Terrain Airbase Markers (India=Blue, Pakistan=Red, China=Yellow)
// ==========================================
function Airbase3D({ airbase, isSelected, onSelect }: { airbase: StrategicAirbase; isSelected: boolean; onSelect: () => void }) {
  const [hovered, setHovered] = useState(false);
  const pos = latLngTo3D(airbase.lat, airbase.lng);

  return (
    <group
      position={[pos[0], 0.08, pos[2]]}
      onClick={(e) => { e.stopPropagation(); onSelect(); }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { setHovered(false); document.body.style.cursor = 'auto'; }}
    >
      <mesh>
        <cylinderGeometry args={[isSelected || hovered ? 0.08 : 0.06, isSelected || hovered ? 0.08 : 0.06, 0.04, 12]} />
        <meshBasicMaterial color={isSelected ? '#ffffff' : hovered ? '#4ade80' : '#16a34a'} />
      </mesh>
      {(isSelected || hovered) && (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.14, 0.20, 24]} />
          <meshBasicMaterial color="#4ade80" side={THREE.DoubleSide} />
        </mesh>
      )}
      {(isSelected || hovered) && (
        <Html position={[0, 0.25, 0]} center distanceFactor={14} zIndexRange={[30, 0]}>
          <div
            onClick={(e) => { e.stopPropagation(); onSelect(); }}
            className="px-2 py-0.5 rounded cursor-pointer border bg-emerald-950/95 border-emerald-400 text-emerald-200 text-[9px] font-mono whitespace-nowrap backdrop-blur-sm shadow-lg"
          >
            {airbase.name} (IN)
          </div>
        </Html>
      )}
    </group>
  );
}

function ForeignAirbase3D({ base, isSelected, onSelect }: { base: ForeignAirbase; isSelected: boolean; onSelect: () => void }) {
  const [hovered, setHovered] = useState(false);
  const pos = latLngTo3D(base.lat, base.lng);
  const isChina = base.country === 'CN';
  const baseColor = isChina ? '#eab308' : '#dc2626';
  const hoverColor = isChina ? '#fde047' : '#f87171';

  return (
    <group
      position={[pos[0], 0.08, pos[2]]}
      onClick={(e) => { e.stopPropagation(); onSelect(); }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { setHovered(false); document.body.style.cursor = 'auto'; }}
    >
      <mesh>
        <cylinderGeometry args={[isSelected || hovered ? 0.08 : 0.06, isSelected || hovered ? 0.08 : 0.06, 0.04, 12]} />
        <meshBasicMaterial color={isSelected ? '#ffffff' : hovered ? hoverColor : baseColor} />
      </mesh>
      {(isSelected || hovered) && (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.14, 0.20, 24]} />
          <meshBasicMaterial color={hoverColor} side={THREE.DoubleSide} />
        </mesh>
      )}
      {(isSelected || hovered) && (
        <Html position={[0, 0.25, 0]} center distanceFactor={14} zIndexRange={[30, 0]}>
          <div
            onClick={(e) => { e.stopPropagation(); onSelect(); }}
            className={`px-2 py-0.5 rounded cursor-pointer border text-[9px] font-mono whitespace-nowrap backdrop-blur-sm shadow-lg ${
              isChina
                ? 'border-yellow-400 bg-yellow-950/95 text-yellow-200'
                : 'border-red-400 bg-red-950/95 text-red-200'
            }`}
          >
            ✈️ {base.name} ({base.country})
          </div>
        </Html>
      )}
    </group>
  );
}

// ==========================================
// 6. Camera Director (Oriented to India)
// ==========================================
function CameraDirector({
  cameraPreset,
  controlsRef,
  mapViewType
}: {
  cameraPreset: string;
  controlsRef: React.MutableRefObject<any>;
  mapViewType: 'theater' | 'globe';
}) {
  const { camera } = useThree();
  const initializedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!controlsRef.current) return;
    if (mapViewType === 'globe') {
      const indiaCam = latLngToSpherePosition(26.0, 77.5, 22.5);
      camera.position.set(indiaCam[0], indiaCam[1], indiaCam[2]);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
      initializedRef.current = 'globe';
      return;
    }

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

    camera.position.copy(targetPos);
    controlsRef.current.target.copy(lookTarget);
    controlsRef.current.update();
  }, [cameraPreset, mapViewType, camera, controlsRef]);

  return null;
}

// ==========================================
// 7. MAIN COMPONENT: StrategyMap3D
// ==========================================
export interface StrategyMap3DProps {
  countryFilter?: 'ALL' | 'IN' | 'PK' | 'CN';
  cameraPreset: 'national' | 'western' | 'northern' | 'eastern' | 'peninsular' | 'topdown';
  selectedEntity: any;
  onSelectEntity: (entity: any) => void;
  mapViewType?: 'theater' | 'globe';
  sensorMode?: 'normal' | 'nvg' | 'flir' | 'crt';
}

export default function StrategyMap3D({
  countryFilter = 'ALL',
  cameraPreset,
  selectedEntity,
  onSelectEntity,
  mapViewType: initialMapViewType = 'globe',
  sensorMode = 'normal'
}: StrategyMap3DProps) {
  const controlsRef = useRef<any>(null);
  const [mapViewType, setMapViewType] = useState<'theater' | 'globe'>(initialMapViewType);

  const visibleForeignAirbases = useMemo(
    () => FOREIGN_FORWARD_AIRBASES.filter(b => countryFilter === 'ALL' || countryFilter === b.country),
    [countryFilter]
  );

  return (
    <div className="w-full h-full relative bg-[#09090b] overflow-hidden select-none">
      {/* Top Floating Status & 3D Mode Switcher */}
      <div className="absolute top-3.5 left-3.5 z-10 pointer-events-auto flex items-center gap-2">
        <span className="text-[11px] font-sans font-medium px-3 py-1.5 rounded-full bg-zinc-950/90 backdrop-blur-2xl border border-amber-500/25 text-amber-300 flex items-center gap-2 shadow-lg">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#22c55e]" />
          {mapViewType === 'globe' ? '3D Orbital Earth • Airbases' : '3D Subcontinent Map • Airbases'}
        </span>

        <div className="bg-zinc-950/90 backdrop-blur-2xl border border-white/15 p-1 rounded-full flex items-center gap-1 shadow-xl">
          <button
            onClick={() => setMapViewType('globe')}
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono transition-all cursor-pointer ${
              mapViewType === 'globe' ? 'bg-amber-500 text-zinc-950 font-bold shadow-md' : 'text-zinc-400 hover:text-white'
            }`}
          >
            3D Globe
          </button>
          <button
            onClick={() => setMapViewType('theater')}
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono transition-all cursor-pointer ${
              mapViewType === 'theater' ? 'bg-amber-500 text-zinc-950 font-bold shadow-md' : 'text-zinc-400 hover:text-white'
            }`}
          >
            3D Terrain
          </button>
        </div>
      </div>

      <Canvas
        camera={{ position: [4.0, 9.8, -19.8], fov: 45 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={[sensorMode === 'flir' ? '#120b09' : '#09090b']} />
        <ambientLight intensity={sensorMode === 'flir' ? 0.45 : 0.75} />
        <directionalLight position={[10, 20, -20]} intensity={1.2} color="#fffbeb" />
        <pointLight position={[0, 8, 0]} intensity={0.7} color="#f59e0b" distance={30} />

        <CameraDirector
          cameraPreset={cameraPreset}
          controlsRef={controlsRef}
          mapViewType={mapViewType}
        />

        {mapViewType === 'globe' ? (
          <EarthGlobe3D
            countryFilter={countryFilter}
            selectedEntity={selectedEntity}
            onSelectEntity={onSelectEntity}
            sensorMode={sensorMode}
          />
        ) : (
          <>
            <gridHelper args={[32, 32, '#f59e0b', '#27272a']} position={[0, -0.01, 0]} />
            <Realistic3DIndiaTerrain />

            {(countryFilter === 'ALL' || countryFilter === 'IN') &&
              STRATEGIC_AIRBASES.map((ab) => (
                <Airbase3D
                  key={ab.id}
                  airbase={ab}
                  isSelected={selectedEntity?.id === ab.id}
                  onSelect={() => onSelectEntity(ab)}
                />
              ))}

            {visibleForeignAirbases.map((base) => (
              <ForeignAirbase3D
                key={base.id}
                base={base}
                isSelected={selectedEntity?.id === base.id}
                onSelect={() => onSelectEntity(base)}
              />
            ))}
          </>
        )}

        <OrbitControls
          ref={controlsRef}
          enableDamping
          dampingFactor={0.08}
          maxPolarAngle={mapViewType === 'globe' ? Math.PI : Math.PI / 2.05}
          minDistance={1.8}
          maxDistance={50}
          screenSpacePanning={true}
          zoomToCursor={true}
        />
      </Canvas>
    </div>
  );
}
