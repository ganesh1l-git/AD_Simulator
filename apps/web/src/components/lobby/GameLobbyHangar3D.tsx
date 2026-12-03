'use client';

import { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import {
  S400LauncherModel,
  PhasedArrayRadarModel,
  FighterJetModel,
  BrahMosMissileModel,
  CombatDroneModel,
  BallisticMissileModel,
  HypersonicGlideModel,
} from '@/components/simulation/MilitaryModels3D';
import { HangarUnitSpec } from './CombatLobbyData';

export type HangarCameraAngle = 'iso' | 'front' | 'profile' | 'top';

// ============================================================================
// 1. REALISTIC HANGAR CYCLORAMA TEXTURE (Mapped above v=0.36 wall-floor line)
// ============================================================================
function HangarPhotorealisticEnvironment() {
  const { gl, scene } = useThree();
  const [wallTex, setWallTex] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();

    loader.load(
      '/images/hangar/modern_hangar_bay.jpg',
      (loaded) => {
        if (!active) {
          loaded.dispose();
          return;
        }
        // Sample strictly the upper 64% (v = 0.36..1.00) so mechanics' boots,
        // carts, and open bay doors stand directly ON the y=0 3D bay floor
        loaded.colorSpace = THREE.SRGBColorSpace;
        loaded.wrapS = THREE.MirroredRepeatWrapping;
        loaded.wrapT = THREE.ClampToEdgeWrapping;
        loaded.repeat.set(3, 0.64);
        loaded.offset.set(0, 0.36);
        loaded.anisotropy = 8;
        loaded.needsUpdate = true;
        setWallTex(loaded);

        const pmrem = new THREE.PMREMGenerator(gl);
        pmrem.compileEquirectangularShader();
        const envTex = loaded.clone();
        envTex.mapping = THREE.EquirectangularReflectionMapping;
        envTex.repeat.set(1, 1);
        envTex.offset.set(0, 0);
        envTex.needsUpdate = true;
        const envRT = pmrem.fromEquirectangular(envTex);
        scene.environment = envRT.texture;
        scene.environmentIntensity = 1.05;
        envTex.dispose();
        pmrem.dispose();
      },
      undefined,
      () => {
        const pmrem = new THREE.PMREMGenerator(gl);
        const envScene = new THREE.Scene();
        envScene.background = new THREE.Color('#9ca4ae');
        const rt = pmrem.fromScene(envScene, 0.04);
        if (active) {
          scene.environment = rt.texture;
          scene.environmentIntensity = 0.95;
        }
        pmrem.dispose();
      }
    );

    return () => {
      active = false;
      scene.environment = null;
    };
  }, [gl, scene]);

  return (
    <group>
      {/* 360° Hangar Bay Walls: Bottom rim rests right at y=0 under engineers' boots */}
      <mesh position={[0, 6.4, 0]} rotation={[0, -Math.PI * 0.55, 0]}>
        <cylinderGeometry args={[24, 24, 12.8, 64, 1, true]} />
        <meshBasicMaterial
          key={wallTex ? 'hangar-photo-cropped' : 'hangar-photo-init'}
          map={wallTex ?? undefined}
          color={wallTex ? '#ffffff' : '#8d96a1'}
          side={THREE.BackSide}
          toneMapped={true}
        />
      </mesh>

      {/* Dark Steel Wall-to-Floor Baseboard Trim Seam (Grounds back bay into 3D deck) */}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[23.75, 24.15, 64]} />
        <meshBasicMaterial color="#3c424a" />
      </mesh>

      {/* Spacious Daylight Steel-Truss Ceiling Canopy (Overhead View) */}
      <mesh position={[0, 12.75, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[24.5, 48]} />
        <meshStandardMaterial color="#bcc4cd" roughness={0.78} metalness={0.18} />
      </mesh>
      {[-11, -5.5, 0, 5.5, 11].map((zOff, idx) => (
        <group key={`truss-${idx}`} position={[0, 12.15, zOff]}>
          <mesh>
            <boxGeometry args={[44, 0.35, 0.28]} />
            <meshStandardMaterial color="#8f98a3" metalness={0.62} roughness={0.38} />
          </mesh>
          {[-9, -3, 3, 9].map((xOff, lIdx) => (
            <mesh key={lIdx} position={[xOff, -0.2, 0]}>
              <boxGeometry args={[2.8, 0.06, 0.55]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

// ============================================================================
// 2. SILKY ZERO-RESISTANCE CAMERA RIG (Instant user pointerdown override)
// ============================================================================
function HangarCameraRig({
  cameraAngle,
  controlsRef,
}: {
  cameraAngle: HangarCameraAngle;
  controlsRef: React.MutableRefObject<any>;
}) {
  const { camera, gl } = useThree();
  const goalPosRef = useRef<THREE.Vector3 | null>(null);
  const goalTarget = useMemo(() => new THREE.Vector3(0, 0.72, 0.15), []);

  useEffect(() => {
    let targetPos = new THREE.Vector3(5.85, 1.95, 6.45);
    if (cameraAngle === 'front') {
      targetPos = new THREE.Vector3(0.45, 1.45, 7.15);
    } else if (cameraAngle === 'profile') {
      targetPos = new THREE.Vector3(7.65, 1.5, 0.2);
    } else if (cameraAngle === 'top') {
      targetPos = new THREE.Vector3(0.05, 10.2, 1.6);
    }
    goalPosRef.current = targetPos;
  }, [cameraAngle]);

  useEffect(() => {
    const dom = gl.domElement;
    const cancelGlide = () => {
      goalPosRef.current = null;
    };
    dom.addEventListener('pointerdown', cancelGlide, { passive: true });
    dom.addEventListener('wheel', cancelGlide, { passive: true });
    return () => {
      dom.removeEventListener('pointerdown', cancelGlide);
      dom.removeEventListener('wheel', cancelGlide);
    };
  }, [gl]);

  useFrame((_, delta) => {
    if (!goalPosRef.current || !controlsRef.current) return;
    const dt = Math.min(0.05, delta);
    const alpha = 1 - Math.exp(-12 * dt);
    camera.position.lerp(goalPosRef.current, alpha);
    controlsRef.current.target.lerp(goalTarget, alpha);
    if (camera.position.distanceTo(goalPosRef.current) < 0.04) {
      camera.position.copy(goalPosRef.current);
      goalPosRef.current = null;
    }
  });

  return null;
}

// ============================================================================
// 3. COLOR-MATCHED CONCRETE HANGAR BAY FLOOR (Toned to match photo base slab)
// ============================================================================
function createEpoxyBayDeckTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Radial shaded concrete tone matching modern_hangar_bay.jpg floor slabs
  const grad = ctx.createRadialGradient(size / 2, size / 2, 40, size / 2, size / 2, size * 0.52);
  grad.addColorStop(0, '#9ba3ad'); // Bright sunlit bay doorway reflection center
  grad.addColorStop(0.55, '#868e97'); // Mid poured concrete slab
  grad.addColorStop(1, '#68707a'); // Cooler outer perimeter under wall overhangs
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle industrial concrete slab expansion joints
  ctx.strokeStyle = 'rgba(38, 44, 52, 0.22)';
  ctx.lineWidth = 2;
  const step = 128;
  for (let i = step; i < size; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  // Soft muted amber nosewheel taxi guide with dark tarmac border
  ctx.fillStyle = 'rgba(26, 30, 36, 0.55)';
  ctx.fillRect(size / 2 - 7, 40, 14, size - 80);
  ctx.fillStyle = 'rgba(202, 165, 92, 0.85)';
  ctx.fillRect(size / 2 - 4, 40, 8, size - 80);

  // Nosewheel stop T-line beneath aircraft front gear
  ctx.fillStyle = 'rgba(26, 30, 36, 0.55)';
  ctx.fillRect(size / 2 - 42, size / 2 + 56, 84, 10);
  ctx.fillStyle = 'rgba(202, 165, 92, 0.88)';
  ctx.fillRect(size / 2 - 39, size / 2 + 58, 78, 6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoftContactShadowTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, 118);
  grad.addColorStop(0, 'rgba(10,12,16,0.58)');
  grad.addColorStop(0.5, 'rgba(10,12,16,0.24)');
  grad.addColorStop(1, 'rgba(10,12,16,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  return new THREE.CanvasTexture(canvas);
}

function SpaciousHangarDeck() {
  const bayFloorTex = useMemo(() => createEpoxyBayDeckTexture(), []);
  const shadowTex = useMemo(() => createSoftContactShadowTexture(), []);

  return (
    <group>
      {/* Solid 3D Concrete Floor Reaching Cleanly to Hangar Wall Perimeter (r=24) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <circleGeometry args={[24.2, 64]} />
        <meshStandardMaterial
          map={bayFloorTex ?? undefined}
          color="#a8b0b8"
          roughness={0.34}
          metalness={0.18}
          envMapIntensity={0.85}
        />
      </mesh>

      {/* Soft Contact Ambient Occlusion Beneath Parked Aircraft */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <planeGeometry args={[6.4, 7.2]} />
        <meshBasicMaterial map={shadowTex ?? undefined} transparent opacity={0.8} depthWrite={false} />
      </mesh>
    </group>
  );
}

// ============================================================================
// 4. GROUNDED AIRCRAFT / WEAPON PLATFORM RIG (Wheels flush on y=0)
// ============================================================================
function ShowcaseUnitModel({
  unit,
  engineRunning,
}: {
  unit: HangarUnitSpec;
  engineRunning: boolean;
}) {
  const isFighter = unit.category === 'FIGHTER';
  const fighterScale = 1.48;
  const fighterGroundY = 0.46 * fighterScale;

  return (
    <group>
      {isFighter && (
        <group
          position={[0, fighterGroundY, 0]}
          scale={fighterScale}
          rotation={[0, -Math.PI * 0.28, 0]}
        >
          <FighterJetModel
            color={unit.modelColor}
            variant={unit.fighterVariant ?? 'rafale'}
            parkedGear={true}
            engineRunning={engineRunning}
          />
        </group>
      )}
      {unit.category === 'SAM' && (
        <group position={[0, 0, 0]} scale={1.12} rotation={[0, -Math.PI * 0.25, 0]}>
          <S400LauncherModel color={unit.modelColor} />
        </group>
      )}
      {unit.category === 'RADAR' && (
        <group position={[0, 0, 0]} scale={1.42} rotation={[0, -Math.PI * 0.3, 0]}>
          <PhasedArrayRadarModel color={unit.accentHex} />
        </group>
      )}
      {unit.category === 'CRUISE' && (
        <group position={[0, 0.92, 0]} scale={1.85} rotation={[-0.04, -Math.PI * 0.32, 0.04]}>
          <BrahMosMissileModel color={unit.modelColor} />
        </group>
      )}
      {unit.category === 'UAV' && (
        <group position={[0, 0.85, 0]} scale={1.65} rotation={[0.03, -Math.PI * 0.3, -0.03]}>
          <CombatDroneModel color={unit.modelColor} />
        </group>
      )}
      {unit.category === 'BALLISTIC' && (
        <group position={[0, 0.95, 0]} scale={1.12} rotation={[Math.PI * 0.14, -Math.PI * 0.25, 0.05]}>
          <BallisticMissileModel color={unit.modelColor} />
        </group>
      )}
      {unit.category === 'HYPERSONIC' && (
        <group position={[0, 0.92, 0]} scale={1.85} rotation={[-0.06, -Math.PI * 0.32, 0.05]}>
          <HypersonicGlideModel color={unit.modelColor} />
        </group>
      )}
    </group>
  );
}

export default function GameLobbyHangar3D({
  unit,
  cameraAngle,
  autoRotate,
  engineRunning = false,
}: {
  unit: HangarUnitSpec;
  cameraAngle: HangarCameraAngle;
  autoRotate: boolean;
  engineRunning?: boolean;
}) {
  const controlsRef = useRef<any>(null);

  return (
    <div className="w-full h-full relative bg-[#121417]">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [5.85, 1.95, 6.45], fov: 39 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 0.98,
        }}
      >
        <color attach="background" args={['#949ca6']} />

        <HangarPhotorealisticEnvironment />

        {/* Balanced Hangar Skylight Lighting (Matches natural concrete values) */}
        <hemisphereLight args={['#f1f5f9', '#646c76', 0.95]} />
        <ambientLight intensity={0.45} />
        <directionalLight position={[8, 15, 10]} intensity={1.55} color="#fffcf5" />
        <directionalLight position={[-10, 8, -10]} intensity={0.95} color="#cbd5e1" />
        <directionalLight position={[0, 4, -14]} intensity={0.8} color="#ffffff" />

        <HangarCameraRig cameraAngle={cameraAngle} controlsRef={controlsRef} />

        <SpaciousHangarDeck />
        <ShowcaseUnitModel unit={unit} engineRunning={engineRunning} />

        <OrbitControls
          ref={controlsRef}
          makeDefault
          enableDamping
          dampingFactor={0.14}
          rotateSpeed={1.3}
          zoomSpeed={1.3}
          autoRotate={autoRotate}
          autoRotateSpeed={0.85}
          enablePan={false}
          minDistance={3.3}
          maxDistance={11.5}
          maxPolarAngle={Math.PI / 2 - 0.06}
          minPolarAngle={0.14}
        />
      </Canvas>
    </div>
  );
}
