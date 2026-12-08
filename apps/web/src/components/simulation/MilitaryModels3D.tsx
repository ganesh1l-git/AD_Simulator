'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createLoftedFuselageGeometry,
  createSweptWingGeometry,
  createSweptFinGeometry,
  createFlushCanopyGeometry,
  createIntakeLoftGeometry,
  getAircraftSkinTexture,
  getAesaArrayTexture,
  type FuselageStation,
  type WingSpanStation,
  type FinHeightStation,
} from './AircraftMeshBuilders';

export type FighterVariant = 'rafale' | 'su30' | 'tejas' | 'j20' | 'f16';

// ============================================================================
// SHARED PROCEDURAL SUB-ASSEMBLIES (Cached once globally for 0ms switches)
// ============================================================================
const COMPRESSOR_BLADE_ANGLES = Array.from({ length: 14 }, (_, i) => (i / 14) * Math.PI * 2);
const NOZZLE_PETAL_ANGLES = Array.from({ length: 16 }, (_, i) => (i / 16) * Math.PI * 2);

function CompressorFanDisc({ radius }: { radius: number }) {
  return (
    <group>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.96, radius * 0.96, 0.02, 20]} />
        <meshStandardMaterial color="#0b0c0e" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0, 0.018]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[radius * 0.24, radius * 0.45, 12]} />
        <meshStandardMaterial color="#71717a" metalness={0.9} roughness={0.22} />
      </mesh>
      {COMPRESSOR_BLADE_ANGLES.map((ang, i) => (
        <mesh
          key={i}
          position={[Math.cos(ang) * radius * 0.52, Math.sin(ang) * radius * 0.52, 0.01]}
          rotation={[0.25, 0, ang]}
        >
          <boxGeometry args={[radius * 0.65, radius * 0.14, 0.008]} />
          <meshStandardMaterial color="#52525b" metalness={0.88} roughness={0.26} />
        </mesh>
      ))}
    </group>
  );
}

function SculptedIrisNozzle({
  radius,
  serrated = false,
  afterburner = false,
  flameRef,
}: {
  radius: number;
  serrated?: boolean;
  afterburner?: boolean;
  flameRef?: (el: THREE.Mesh | null) => void;
}) {
  return (
    <group>
      {/* Titanium Aft Heat Shroud Collar */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 1.14, radius * 1.02, 0.2, 24]} />
        <meshStandardMaterial color="#3f3f46" metalness={0.88} roughness={0.3} />
      </mesh>
      {/* Sculpted Convergent-Divergent Turkey-Feather Petals */}
      {NOZZLE_PETAL_ANGLES.map((ang, i) => {
        if (serrated && i % 2 === 1) return null;
        return (
          <group key={i} rotation={[0, 0, ang]}>
            <mesh position={[0, radius * 0.92, -0.14]} rotation={[-0.14, 0, 0]}>
              <boxGeometry args={[serrated ? radius * 0.56 : radius * 0.34, 0.016, 0.18]} />
              <meshStandardMaterial
                color={i % 2 === 0 ? '#27272a' : '#3a3430'}
                metalness={0.92}
                roughness={0.28}
              />
            </mesh>
          </group>
        );
      })}
      {/* Dark Recessed Flameholder & Turbine Stator Cone */}
      <mesh position={[0, 0, -0.08]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.82, radius * 0.72, 0.14, 20]} />
        <meshBasicMaterial color="#090a0c" />
      </mesh>
      <mesh position={[0, 0, -0.09]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius * 0.52, radius * 0.04, 8, 18]} />
        <meshStandardMaterial
          color="#451a03"
          emissive={afterburner ? '#d97706' : '#271206'}
          emissiveIntensity={afterburner ? 1.8 : 0.25}
          metalness={0.8}
        />
      </mesh>

      {/* Soft Additive Mach-Diamond Afterburner Plume ONLY when airborne or throttled */}
      {afterburner && (
        <group position={[0, 0, -0.34]}>
          <mesh ref={flameRef} position={[0, 0, -0.22]} rotation={[-Math.PI / 2, 0, 0]}>
            <coneGeometry args={[radius * 0.68, 0.72, 24, 1, true]} />
            <meshBasicMaterial
              color="#ea580c"
              transparent
              opacity={0.32}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          {/* Continuous Supersonic Shock Diamond Core Nodes */}
          {[-0.02, -0.14, -0.26].map((dz, di) => {
            const sc = 1 - di * 0.22;
            return (
              <mesh key={di} position={[0, 0, dz]} scale={[0.38 * sc, 0.38 * sc, 1.15 * sc]}>
                <sphereGeometry args={[radius, 14, 10]} />
                <meshBasicMaterial
                  color={di === 0 ? '#fef3c7' : '#f59e0b'}
                  transparent
                  opacity={0.78 - di * 0.16}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
}

function TricycleLandingGear({
  noseZ,
  mainZ,
  mainSpanX,
  bodyHex = '#7d8187',
  wheelGroundY = -0.46,
}: {
  noseZ: number;
  mainZ: number;
  mainSpanX: number;
  bodyHex?: string;
  wheelGroundY?: number;
}) {
  const noseStrutLen = Math.abs(wheelGroundY + 0.1);
  const mainStrutLen = Math.abs(wheelGroundY + 0.08);
  return (
    <group>
      {/* ---------------- NOSE UNDERCARRIAGE (Steerable Twin Wheel + Bay) ---------------- */}
      <group position={[0, 0, noseZ]}>
        {/* Recessed Dark Wheel Well Opening */}
        <mesh position={[0, -0.14, -0.02]}>
          <boxGeometry args={[0.14, 0.04, 0.36]} />
          <meshBasicMaterial color="#090a0d" />
        </mesh>
        {/* Sleek Chamfered Nose Bay Door (matching fuselage paint + red trim) */}
        <mesh position={[-0.085, -0.21, -0.02]} rotation={[0, 0, 0.14]}>
          <boxGeometry args={[0.012, 0.15, 0.28]} />
          <meshStandardMaterial color={bodyHex} metalness={0.55} roughness={0.38} />
        </mesh>
        <mesh position={[-0.085, -0.285, -0.02]}>
          <boxGeometry args={[0.014, 0.008, 0.28]} />
          <meshBasicMaterial color="#991b1b" />
        </mesh>
        {/* Main Oleo Strut & Torque Link Scissors */}
        <mesh position={[0, wheelGroundY + noseStrutLen * 0.5, 0]}>
          <cylinderGeometry args={[0.021, 0.025, noseStrutLen, 14]} />
          <meshStandardMaterial color="#d4d4d8" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[0, wheelGroundY + 0.16, -0.032]} rotation={[0.45, 0, 0]}>
          <boxGeometry args={[0.014, 0.09, 0.014]} />
          <meshStandardMaterial color="#a1a1aa" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0, wheelGroundY + 0.11, -0.032]} rotation={[-0.45, 0, 0]}>
          <boxGeometry args={[0.014, 0.09, 0.014]} />
          <meshStandardMaterial color="#a1a1aa" metalness={0.85} roughness={0.2} />
        </mesh>
        {/* Chrome Shock Piston */}
        <mesh position={[0, wheelGroundY + 0.13, 0]}>
          <cylinderGeometry args={[0.016, 0.016, 0.14, 12]} />
          <meshStandardMaterial color="#fafafa" metalness={0.96} roughness={0.08} />
        </mesh>
        {/* Taxi & Landing Dual Lamps */}
        <mesh position={[0, wheelGroundY + 0.24, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.018, 12]} />
          <meshBasicMaterial color="#fef9c3" />
        </mesh>
        {/* Dual Nose Rubber Tires + Alloy Hubs */}
        {[-0.036, 0.036].map((wx, idx) => (
          <group key={idx} position={[wx, wheelGroundY + 0.068, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.068, 0.068, 0.032, 22]} />
              <meshStandardMaterial color="#141416" roughness={0.88} metalness={0.05} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.036, 0.036, 0.036, 16]} />
              <meshStandardMaterial color="#d4d4d8" metalness={0.78} roughness={0.28} />
            </mesh>
          </group>
        ))}
        {/* Airfield Nose Wheel Chock Pair */}
        <mesh position={[0, wheelGroundY + 0.018, 0.092]}>
          <boxGeometry args={[0.13, 0.032, 0.04]} />
          <meshStandardMaterial color="#b48a3e" roughness={0.7} />
        </mesh>
      </group>

      {/* ---------------- PORT & STARBOARD MAIN LANDING GEAR ---------------- */}
      {[-1, 1].map((side, idx) => (
        <group key={idx} position={[side * mainSpanX, 0, mainZ]}>
          {/* Dark Recessed Wing-Root Wheel Well Cavity */}
          <mesh position={[-side * 0.02, -0.09, 0]}>
            <boxGeometry args={[0.16, 0.04, 0.36]} />
            <meshBasicMaterial color="#090a0d" />
          </mesh>
          {/* Low-Profile Articulated Bay Door (Matching Hull) */}
          <mesh position={[side * 0.095, -0.17, -0.02]} rotation={[0, 0, side * -0.16]}>
            <boxGeometry args={[0.012, 0.16, 0.32]} />
            <meshStandardMaterial color={bodyHex} metalness={0.55} roughness={0.38} />
          </mesh>
          <mesh position={[side * 0.095, -0.25, -0.02]} rotation={[0, 0, side * -0.16]}>
            <boxGeometry args={[0.014, 0.008, 0.32]} />
            <meshBasicMaterial color="#991b1b" />
          </mesh>
          {/* Heavy Slanted Main Gear Strut + Drag Brace + Chrome Piston */}
          <mesh position={[0, wheelGroundY + mainStrutLen * 0.52, 0]} rotation={[0.08, 0, side * 0.1]}>
            <cylinderGeometry args={[0.028, 0.024, mainStrutLen, 14]} />
            <meshStandardMaterial color="#d4d4d8" metalness={0.86} roughness={0.22} />
          </mesh>
          <mesh position={[-side * 0.04, wheelGroundY + 0.22, -0.08]} rotation={[-0.42, 0, side * -0.18]}>
            <cylinderGeometry args={[0.014, 0.014, 0.28, 10]} />
            <meshStandardMaterial color="#a1a1aa" metalness={0.85} roughness={0.25} />
          </mesh>
          {/* Main Heavy Tire, Alloy Brake Hub & Red Brake Caliper */}
          <group position={[side * 0.032, wheelGroundY + 0.1, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.105, 0.105, 0.066, 26]} />
              <meshStandardMaterial color="#141416" roughness={0.9} metalness={0.05} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.056, 0.056, 0.07, 16]} />
              <meshStandardMaterial color="#d4d4d8" metalness={0.78} roughness={0.28} />
            </mesh>
            <mesh position={[0, -0.015, -0.035]}>
              <boxGeometry args={[0.072, 0.028, 0.028]} />
              <meshStandardMaterial color="#991b1b" metalness={0.5} roughness={0.4} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

// ============================================================================
// 1. S-400 TRIUMF / AKASH HEAVY TEL (8x8 Transporter Erector Launcher)
// ============================================================================
export function S400LauncherModel({
  color = '#4a5538',
  isDestroyed = false,
  elevationAngle = -0.78,
}: {
  color?: string;
  isDestroyed?: boolean;
  elevationAngle?: number;
}) {
  const launcherAssemblyRef = useRef<THREE.Group>(null);
  const bodyHex = isDestroyed
    ? '#27272a'
    : color === '#3b82f6' || color === '#0ea5e9'
      ? '#4a5538'
      : color;

  const cabGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.7, 0);
    shape.lineTo(0.65, 0);
    shape.lineTo(0.72, 0.42);
    shape.lineTo(0.45, 0.85);
    shape.lineTo(-0.62, 0.85);
    shape.lineTo(-0.7, 0.52);
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: 1.18,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 2,
    });
    g.center();
    g.rotateY(-Math.PI / 2);
    return g;
  }, []);

  return (
    <group>
      {/* Heavy Chassis Main Frame Rails & Armored Skirts */}
      <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.18, 0.24, 4.35]} />
        <meshStandardMaterial color="#18181b" metalness={0.82} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.5, -0.35]} castShadow>
        <boxGeometry args={[1.28, 0.14, 3.15]} />
        <meshStandardMaterial color={bodyHex} metalness={0.62} roughness={0.44} />
      </mesh>

      {/* Sloped Forward Split-Armor Cab Facing +Z */}
      <group position={[0, 0.88, 1.56]}>
        <mesh geometry={cabGeo} castShadow>
          <meshStandardMaterial color={bodyHex} metalness={0.62} roughness={0.42} />
        </mesh>
        {[-0.28, 0.28].map((wx, idx) => (
          <mesh key={idx} position={[wx, 0.19, 0.67]} rotation={[-0.48, 0, 0]}>
            <boxGeometry args={[0.42, 0.24, 0.035]} />
            <meshPhysicalMaterial
              color="#141416"
              metalness={0.85}
              roughness={0.1}
              clearcoat={1}
              emissive="#2d2010"
              emissiveIntensity={0.08}
            />
          </mesh>
        ))}
        {/* Auxiliary Power & Shelter Box */}
        <mesh position={[0, 0.05, -0.95]} castShadow>
          <boxGeometry args={[1.18, 0.82, 0.68]} />
          <meshStandardMaterial color={bodyHex} metalness={0.62} roughness={0.44} />
        </mesh>
        {[-0.45, 0.45].map((lx, idx) => (
          <mesh key={idx} position={[lx, -0.22, 0.69]}>
            <boxGeometry args={[0.16, 0.07, 0.05]} />
            <meshBasicMaterial color={isDestroyed ? '#3f3f46' : '#d4bc89'} />
          </mesh>
        ))}
        <mesh position={[-0.36, 0.48, 0.25]}>
          <cylinderGeometry args={[0.045, 0.055, 0.09, 12]} />
          <meshStandardMaterial
            color="#c8a96a"
            emissive="#9a7d44"
            emissiveIntensity={isDestroyed ? 0 : 0.8}
          />
        </mesh>
      </group>

      {/* 8 Heavy Off-Road Lugged Tires */}
      {[-1.55, -0.58, 0.42, 1.48].map((zPos, i) => (
        <group key={`axle-${i}`} position={[0, 0.29, zPos]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.06, 0.06, 1.38, 10]} />
            <meshStandardMaterial color="#27272a" metalness={0.88} roughness={0.3} />
          </mesh>
          {[-0.68, 0.68].map((xPos, j) => (
            <group key={`wheel-${i}-${j}`} position={[xPos, 0, 0]}>
              <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[0.29, 0.29, 0.23, 24]} />
                <meshStandardMaterial color="#0b0c0e" roughness={0.88} metalness={0.1} />
              </mesh>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.15, 0.15, 0.25, 16]} />
                <meshStandardMaterial color={bodyHex} metalness={0.65} roughness={0.35} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* Stabilizer Outriggers Flush on Tarmac */}
      {[-1.18, 0.85].map((zPos, i) =>
        [-0.78, 0.78].map((xPos, j) => (
          <group key={`jack-${i}-${j}`} position={[xPos, 0.18, zPos]}>
            <mesh>
              <boxGeometry args={[0.14, 0.34, 0.14]} />
              <meshStandardMaterial color="#3f3f46" metalness={0.75} roughness={0.32} />
            </mesh>
            <mesh position={[0, -0.17, 0]}>
              <cylinderGeometry args={[0.14, 0.16, 0.04, 14]} />
              <meshStandardMaterial color="#18181b" metalness={0.85} />
            </mesh>
          </group>
        ))
      )}

      {/* Articulating Erector Truss + 4 Ribbed Launch Tubes */}
      {!isDestroyed && (
        <group ref={launcherAssemblyRef} position={[0, 0.58, -1.78]} rotation={[elevationAngle, 0, 0]}>
          <mesh position={[0, 0.06, 1.25]} castShadow>
            <boxGeometry args={[1.04, 0.16, 2.7]} />
            <meshStandardMaterial color="#18181b" metalness={0.82} roughness={0.32} />
          </mesh>
          {[-0.32, 0.32].map((hx, idx) => (
            <mesh key={idx} position={[hx, -0.1, 0.72]} rotation={[-0.32, 0, 0]}>
              <cylinderGeometry args={[0.05, 0.05, 0.85, 12]} />
              <meshStandardMaterial color="#d4d4d8" metalness={0.94} roughness={0.1} />
            </mesh>
          ))}
          {[-0.31, 0.31].map((cx, ci) =>
            [0, 0.3].map((cy, yi) => (
              <group key={`${ci}-${yi}`} position={[cx, 0.24 + cy, 1.32]}>
                <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                  <cylinderGeometry args={[0.165, 0.165, 2.85, 24]} />
                  <meshStandardMaterial color={bodyHex} metalness={0.68} roughness={0.32} />
                </mesh>
                {[-1.1, -0.55, 0, 0.55, 1.1].map((rz, ri) => (
                  <mesh key={ri} position={[0, 0, rz]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.175, 0.175, 0.04, 20]} />
                    <meshStandardMaterial color="#18181b" metalness={0.88} roughness={0.28} />
                  </mesh>
                ))}
                <mesh position={[0, 0, 1.43]} rotation={[Math.PI / 2, 0, 0]}>
                  <sphereGeometry args={[0.165, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
                  <meshStandardMaterial color="#52525b" metalness={0.78} roughness={0.25} />
                </mesh>
                <mesh position={[0, 0, -1.43]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.178, 0.155, 0.1, 20]} />
                  <meshStandardMaterial color="#09090b" metalness={0.9} />
                </mesh>
              </group>
            ))
          )}
        </group>
      )}
    </group>
  );
}

// ============================================================================
// 2. PHASED ARRAY RADAR STATION
// ============================================================================
export function PhasedArrayRadarModel({
  color = '#c8a96a',
  isDestroyed = false,
}: {
  color?: string;
  isDestroyed?: boolean;
}) {
  const turretRef = useRef<THREE.Group>(null);
  const accentHex =
    color === '#38bdf8' || color === '#00f0ff' || color === '#0ea5e9' ? '#c8a96a' : color;
  const aesaTex = useMemo(() => getAesaArrayTexture(), []);

  useFrame((_, delta) => {
    if (!isDestroyed && turretRef.current) {
      turretRef.current.rotation.y += delta * 1.15;
    }
  });

  return (
    <group>
      <mesh position={[0, 0.34, 0]} castShadow>
        <boxGeometry args={[1.55, 0.32, 2.75]} />
        <meshStandardMaterial color="#27272a" metalness={0.78} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.62, -0.78]} castShadow>
        <boxGeometry args={[1.38, 0.42, 0.95]} />
        <meshStandardMaterial color="#3f4a38" metalness={0.58} roughness={0.44} />
      </mesh>
      {[-1.12, 1.12].map((rz, i) =>
        [-0.86, 0.86].map((rx, j) => (
          <mesh key={`rpad-${i}-${j}`} position={[rx, 0.12, rz]}>
            <cylinderGeometry args={[0.12, 0.16, 0.24, 12]} />
            <meshStandardMaterial color="#18181b" metalness={0.85} />
          </mesh>
        ))
      )}
      <mesh position={[0, 0.58, 0.25]}>
        <cylinderGeometry args={[0.62, 0.72, 0.22, 24]} />
        <meshStandardMaterial color="#3f3f46" metalness={0.8} roughness={0.28} />
      </mesh>

      {!isDestroyed && (
        <group ref={turretRef} position={[0, 0.72, 0.25]}>
          <mesh position={[0, 0.24, 0]}>
            <boxGeometry args={[1.05, 0.32, 0.56]} />
            <meshStandardMaterial color="#4a5538" metalness={0.62} roughness={0.4} />
          </mesh>
          {[-0.48, 0.48].map((ax, i) => (
            <mesh key={i} position={[ax, 0.74, 0]} rotation={[0.12, 0, 0]}>
              <boxGeometry args={[0.14, 1.0, 0.34]} />
              <meshStandardMaterial color="#27272a" metalness={0.82} roughness={0.3} />
            </mesh>
          ))}
          <group position={[0, 1.32, 0.08]} rotation={[-0.26, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[2.15, 1.24, 0.24]} />
              <meshStandardMaterial color="#3f4a38" metalness={0.64} roughness={0.38} />
            </mesh>
            <mesh position={[0, 0, 0.13]}>
              <planeGeometry args={[1.95, 1.08]} />
              <meshStandardMaterial
                map={aesaTex ?? undefined}
                color="#d4bc89"
                emissive={accentHex}
                emissiveIntensity={0.22}
                metalness={0.72}
                roughness={0.28}
              />
            </mesh>
            <mesh position={[0, 0.72, 0.04]}>
              <boxGeometry args={[1.65, 0.12, 0.14]} />
              <meshStandardMaterial color="#18181b" metalness={0.88} />
            </mesh>
            <mesh position={[0, 0, 0.122]}>
              <boxGeometry args={[2.06, 0.04, 0.02]} />
              <meshBasicMaterial color={accentHex} />
            </mesh>
          </group>
        </group>
      )}
    </group>
  );
}

// ============================================================================
// 3. HIGH-FIDELITY MULTI-AIRFRAME FIGHTER JET (Spline-Lofted CAD Proportions)
// ============================================================================
interface VariantSpec {
  fuselage: FuselageStation[];
  wingRight: WingSpanStation[];
  canardRight?: WingSpanStation[];
  taileronRight?: WingSpanStation[];
  twinFins?: { xOffset: number; yBase: number; cantRad: number; stations: FinHeightStation[] };
  centerFin?: { yBase: number; stations: FinHeightStation[] };
  ventralFins?: boolean;
  intakes: {
    xOffset: number;
    yOffset: number;
    zOffset: number;
    width: number;
    height: number;
    length: number;
    caretSweep: number;
    isVentralChin?: boolean;
  };
  nozzles: { count: 1 | 2; xOffset: number; zPos: number; radius: number; serrated?: boolean };
  canopy: { zStart: number; zEnd: number; maxWidth: number; maxHeight: number; baseY: number; twoSeat?: boolean };
  gear: { noseZ: number; mainZ: number; mainSpanX: number };
  splitEnginePods?: boolean;
  refuelProbe?: boolean;
  tailStinger?: boolean;
  irstBall?: boolean;
  externalRails?: boolean;
  underwingPylons?: boolean;
  defaultBaseHex: string;
  defaultAccentHex: string;
  camoStyle: 'gunship' | 'splinter' | 'flanker' | 'stealth';
}

const RAFALE_SPEC: VariantSpec = {
  fuselage: [
    { z: -1.92, yCenter: -0.01, rx: 0.22, ryTop: 0.14, ryBot: 0.12, superExp: 2.3, twinHump: 0.1 },
    { z: -1.45, yCenter: 0.0, rx: 0.27, ryTop: 0.18, ryBot: 0.15, superExp: 2.3, twinHump: 0.09 },
    { z: -0.7, yCenter: 0.02, rx: 0.31, ryTop: 0.23, ryBot: 0.16, superExp: 2.4, chineSharpness: 0.4, twinHump: 0.05 },
    { z: 0.08, yCenter: 0.03, rx: 0.3, ryTop: 0.24, ryBot: 0.16, superExp: 2.3, chineSharpness: 0.48 },
    { z: 0.72, yCenter: 0.015, rx: 0.25, ryTop: 0.21, ryBot: 0.15, superExp: 2.15, chineSharpness: 0.4 },
    { z: 1.34, yCenter: -0.02, rx: 0.19, ryTop: 0.16, ryBot: 0.13, superExp: 2.0 },
    { z: 1.82, yCenter: -0.055, rx: 0.115, ryTop: 0.1, ryBot: 0.09, superExp: 2.0 },
    { z: 2.16, yCenter: -0.088, rx: 0.045, ryTop: 0.042, ryBot: 0.04, superExp: 2.0 },
    { z: 2.36, yCenter: -0.105, rx: 0.008, ryTop: 0.008, ryBot: 0.008, superExp: 2.0 },
  ],
  // 7-station sculpted French ogee crescent leading edge + compound trailing sweep
  wingRight: [
    { x: 0.22, y: -0.02, zFront: 0.78, zBack: -1.56, thicknessRatio: 0.056, camber: 0.015 },
    { x: 0.36, y: -0.015, zFront: 0.56, zBack: -1.54, thicknessRatio: 0.052, camber: 0.015 },
    { x: 0.54, y: -0.01, zFront: 0.28, zBack: -1.5, thicknessRatio: 0.048, camber: 0.014 },
    { x: 0.82, y: -0.012, zFront: -0.08, zBack: -1.45, thicknessRatio: 0.045, camber: 0.012 },
    { x: 1.15, y: -0.015, zFront: -0.5, zBack: -1.4, thicknessRatio: 0.042, camber: 0.01 },
    { x: 1.44, y: -0.018, zFront: -0.84, zBack: -1.36, thicknessRatio: 0.038, camber: 0.008 },
    { x: 1.66, y: -0.02, zFront: -1.06, zBack: -1.38, thicknessRatio: 0.035, camber: 0.006 },
  ],
  canardRight: [
    { x: 0.22, y: 0.085, zFront: 0.86, zBack: 0.38, thicknessRatio: 0.048, camber: 0.005 },
    { x: 0.48, y: 0.115, zFront: 0.7, zBack: 0.35, thicknessRatio: 0.042, camber: 0.004 },
    { x: 0.72, y: 0.14, zFront: 0.54, zBack: 0.33, thicknessRatio: 0.036, camber: 0.002 },
  ],
  centerFin: {
    yBase: 0.14,
    stations: [
      { y: 0.08, zFront: -0.32, zBack: -1.88, thicknessRatio: 0.05 },
      { y: 0.32, zFront: -0.84, zBack: -1.84, thicknessRatio: 0.046 },
      { y: 0.72, zFront: -1.32, zBack: -1.81, thicknessRatio: 0.04 },
      { y: 0.96, zFront: -1.52, zBack: -1.85, thicknessRatio: 0.034 },
    ],
  },
  intakes: { xOffset: 0.25, yOffset: -0.075, zOffset: 0.36, width: 0.2, height: 0.19, length: 0.94, caretSweep: 0.12 },
  nozzles: { count: 2, xOffset: 0.128, zPos: -1.94, radius: 0.106 },
  canopy: { zStart: 1.48, zEnd: 0.24, maxWidth: 0.165, maxHeight: 0.22, baseY: 0.14 },
  gear: { noseZ: 1.18, mainZ: -0.45, mainSpanX: 0.44 },
  refuelProbe: true,
  externalRails: true,
  underwingPylons: true,
  defaultBaseHex: '#82868c',
  defaultAccentHex: '#63676d',
  camoStyle: 'gunship',
};

const SU30_SPEC: VariantSpec = {
  fuselage: [
    { z: -2.02, yCenter: 0.0, rx: 0.44, ryTop: 0.16, ryBot: 0.14, superExp: 2.4, twinHump: 0.15 },
    { z: -1.42, yCenter: 0.02, rx: 0.49, ryTop: 0.21, ryBot: 0.15, superExp: 2.4, twinHump: 0.13 },
    { z: -0.58, yCenter: 0.04, rx: 0.52, ryTop: 0.27, ryBot: 0.14, superExp: 2.4, chineSharpness: 0.65, twinHump: 0.06 },
    { z: 0.25, yCenter: 0.04, rx: 0.46, ryTop: 0.28, ryBot: 0.14, superExp: 2.3, chineSharpness: 0.75 },
    { z: 0.95, yCenter: 0.015, rx: 0.31, ryTop: 0.23, ryBot: 0.14, superExp: 2.15, chineSharpness: 0.4 },
    { z: 1.55, yCenter: -0.045, rx: 0.21, ryTop: 0.165, ryBot: 0.13, superExp: 2.0 },
    { z: 2.08, yCenter: -0.105, rx: 0.115, ryTop: 0.105, ryBot: 0.095, superExp: 2.0 },
    { z: 2.44, yCenter: -0.15, rx: 0.042, ryTop: 0.04, ryBot: 0.04, superExp: 2.0 },
    { z: 2.6, yCenter: -0.17, rx: 0.008, ryTop: 0.008, ryBot: 0.008, superExp: 2.0 },
  ],
  wingRight: [
    { x: 0.42, y: 0.01, zFront: 0.92, zBack: -1.32, thicknessRatio: 0.054, camber: 0.016 },
    { x: 0.72, y: 0.01, zFront: 0.24, zBack: -1.28, thicknessRatio: 0.048, camber: 0.014 },
    { x: 1.1, y: 0.005, zFront: -0.18, zBack: -1.26, thicknessRatio: 0.045, camber: 0.012 },
    { x: 1.48, y: 0.0, zFront: -0.58, zBack: -1.26, thicknessRatio: 0.042, camber: 0.01 },
    { x: 1.94, y: -0.01, zFront: -0.98, zBack: -1.34, thicknessRatio: 0.036, camber: 0.008 },
  ],
  canardRight: [
    { x: 0.36, y: 0.06, zFront: 1.05, zBack: 0.68, thicknessRatio: 0.046 },
    { x: 0.75, y: 0.075, zFront: 0.82, zBack: 0.58, thicknessRatio: 0.038 },
  ],
  taileronRight: [
    { x: 0.48, y: 0.0, zFront: -1.36, zBack: -2.08, thicknessRatio: 0.044 },
    { x: 1.14, y: -0.02, zFront: -1.82, zBack: -2.2, thicknessRatio: 0.036 },
  ],
  twinFins: {
    xOffset: 0.43,
    yBase: 0.13,
    cantRad: 0.035,
    stations: [
      { y: 0.08, zFront: -1.16, zBack: -2.08, thicknessRatio: 0.05 },
      { y: 0.56, zFront: -1.54, zBack: -2.1, thicknessRatio: 0.044 },
      { y: 0.96, zFront: -1.82, zBack: -2.14, thicknessRatio: 0.038 },
    ],
  },
  intakes: { xOffset: 0.34, yOffset: -0.11, zOffset: 0.14, width: 0.24, height: 0.19, length: 1.15, caretSweep: 0.14 },
  nozzles: { count: 2, xOffset: 0.32, zPos: -2.1, radius: 0.122 },
  canopy: { zStart: 1.68, zEnd: 0.18, maxWidth: 0.175, maxHeight: 0.24, baseY: 0.155, twoSeat: true },
  gear: { noseZ: 1.38, mainZ: -0.5, mainSpanX: 0.52 },
  splitEnginePods: true,
  tailStinger: true,
  irstBall: true,
  externalRails: true,
  underwingPylons: true,
  defaultBaseHex: '#737974',
  defaultAccentHex: '#545a55',
  camoStyle: 'flanker',
};

const J20_SPEC: VariantSpec = {
  fuselage: [
    { z: -2.04, yCenter: 0.0, rx: 0.38, ryTop: 0.16, ryBot: 0.14, superExp: 2.8, twinHump: 0.11 },
    { z: -1.36, yCenter: 0.02, rx: 0.44, ryTop: 0.2, ryBot: 0.15, superExp: 2.9, chineSharpness: 1.15, twinHump: 0.08 },
    { z: -0.45, yCenter: 0.02, rx: 0.46, ryTop: 0.23, ryBot: 0.16, superExp: 3.1, chineSharpness: 1.3 },
    { z: 0.45, yCenter: 0.02, rx: 0.4, ryTop: 0.24, ryBot: 0.15, superExp: 3.0, chineSharpness: 1.35 },
    { z: 1.25, yCenter: -0.01, rx: 0.26, ryTop: 0.18, ryBot: 0.13, superExp: 2.6, chineSharpness: 1.2 },
    { z: 1.9, yCenter: -0.05, rx: 0.135, ryTop: 0.105, ryBot: 0.088, superExp: 2.4, chineSharpness: 1.1 },
    { z: 2.4, yCenter: -0.08, rx: 0.01, ryTop: 0.01, ryBot: 0.01, superExp: 2.2 },
  ],
  wingRight: [
    { x: 0.36, y: 0.0, zFront: 0.38, zBack: -1.52, thicknessRatio: 0.046, camber: 0.01 },
    { x: 0.95, y: 0.0, zFront: -0.22, zBack: -1.42, thicknessRatio: 0.04, camber: 0.008 },
    { x: 1.65, y: -0.01, zFront: -0.92, zBack: -1.36, thicknessRatio: 0.034, camber: 0.006 },
  ],
  canardRight: [
    { x: 0.32, y: 0.06, zFront: 1.15, zBack: 0.62, thicknessRatio: 0.042 },
    { x: 0.78, y: 0.15, zFront: 0.85, zBack: 0.56, thicknessRatio: 0.034 },
  ],
  twinFins: {
    xOffset: 0.34,
    yBase: 0.12,
    cantRad: 0.56,
    stations: [
      { y: 0.05, zFront: -1.28, zBack: -2.02, thicknessRatio: 0.042 },
      { y: 0.72, zFront: -1.66, zBack: -2.08, thicknessRatio: 0.036 },
    ],
  },
  ventralFins: true,
  intakes: { xOffset: 0.33, yOffset: -0.02, zOffset: 0.58, width: 0.2, height: 0.2, length: 0.88, caretSweep: 0.22 },
  nozzles: { count: 2, xOffset: 0.19, zPos: -2.06, radius: 0.112, serrated: true },
  canopy: { zStart: 1.56, zEnd: 0.42, maxWidth: 0.165, maxHeight: 0.215, baseY: 0.15 },
  gear: { noseZ: 1.32, mainZ: -0.48, mainSpanX: 0.48 },
  externalRails: false,
  underwingPylons: false,
  defaultBaseHex: '#3b3c42',
  defaultAccentHex: '#27282d',
  camoStyle: 'stealth',
};

const TEJAS_SPEC: VariantSpec = {
  fuselage: [
    { z: -1.64, yCenter: 0.0, rx: 0.18, ryTop: 0.15, ryBot: 0.14, superExp: 2.1 },
    { z: -1.0, yCenter: 0.02, rx: 0.25, ryTop: 0.21, ryBot: 0.18, superExp: 2.2 },
    { z: -0.25, yCenter: 0.03, rx: 0.29, ryTop: 0.23, ryBot: 0.18, superExp: 2.2, chineSharpness: 0.3 },
    { z: 0.55, yCenter: 0.02, rx: 0.25, ryTop: 0.21, ryBot: 0.16, superExp: 2.1 },
    { z: 1.18, yCenter: -0.015, rx: 0.185, ryTop: 0.155, ryBot: 0.135, superExp: 2.0 },
    { z: 1.65, yCenter: -0.05, rx: 0.098, ryTop: 0.088, ryBot: 0.082, superExp: 2.0 },
    { z: 2.0, yCenter: -0.08, rx: 0.008, ryTop: 0.008, ryBot: 0.008, superExp: 2.0 },
  ],
  wingRight: [
    { x: 0.2, y: -0.04, zFront: 0.74, zBack: -1.4, thicknessRatio: 0.054, camber: 0.014 },
    { x: 0.56, y: -0.04, zFront: 0.2, zBack: -1.36, thicknessRatio: 0.048, camber: 0.012 },
    { x: 0.98, y: -0.042, zFront: -0.34, zBack: -1.34, thicknessRatio: 0.044, camber: 0.01 },
    { x: 1.4, y: -0.045, zFront: -0.84, zBack: -1.32, thicknessRatio: 0.038, camber: 0.008 },
  ],
  centerFin: {
    yBase: 0.14,
    stations: [
      { y: 0.08, zFront: -0.46, zBack: -1.62, thicknessRatio: 0.052 },
      { y: 0.42, zFront: -0.95, zBack: -1.6, thicknessRatio: 0.045 },
      { y: 0.94, zFront: -1.36, zBack: -1.64, thicknessRatio: 0.038 },
    ],
  },
  intakes: { xOffset: 0.23, yOffset: -0.05, zOffset: 0.35, width: 0.155, height: 0.175, length: 0.75, caretSweep: 0.06 },
  nozzles: { count: 1, xOffset: 0, zPos: -1.66, radius: 0.132 },
  canopy: { zStart: 1.32, zEnd: 0.24, maxWidth: 0.16, maxHeight: 0.22, baseY: 0.145 },
  gear: { noseZ: 1.1, mainZ: -0.42, mainSpanX: 0.4 },
  refuelProbe: true,
  externalRails: true,
  underwingPylons: true,
  defaultBaseHex: '#7d8187',
  defaultAccentHex: '#5e6268',
  camoStyle: 'gunship',
};

const F16_SPEC: VariantSpec = {
  fuselage: [
    { z: -1.78, yCenter: 0.0, rx: 0.19, ryTop: 0.15, ryBot: 0.14, superExp: 2.1 },
    { z: -1.1, yCenter: 0.02, rx: 0.31, ryTop: 0.2, ryBot: 0.16, superExp: 2.3, chineSharpness: 0.5 },
    { z: -0.15, yCenter: 0.025, rx: 0.35, ryTop: 0.22, ryBot: 0.18, superExp: 2.3, chineSharpness: 0.6 },
    { z: 0.72, yCenter: 0.01, rx: 0.26, ryTop: 0.19, ryBot: 0.17, superExp: 2.15, chineSharpness: 0.45 },
    { z: 1.38, yCenter: -0.025, rx: 0.175, ryTop: 0.145, ryBot: 0.125, superExp: 2.0 },
    { z: 1.92, yCenter: -0.065, rx: 0.082, ryTop: 0.078, ryBot: 0.072, superExp: 2.0 },
    { z: 2.2, yCenter: -0.09, rx: 0.008, ryTop: 0.008, ryBot: 0.008, superExp: 2.0 },
  ],
  wingRight: [
    { x: 0.24, y: 0.01, zFront: 0.62, zBack: -1.04, thicknessRatio: 0.052, camber: 0.014 },
    { x: 0.56, y: 0.01, zFront: 0.16, zBack: -1.02, thicknessRatio: 0.048, camber: 0.012 },
    { x: 1.44, y: 0.0, zFront: -0.62, zBack: -1.0, thicknessRatio: 0.038, camber: 0.008 },
  ],
  taileronRight: [
    { x: 0.22, y: -0.01, zFront: -1.18, zBack: -1.78, thicknessRatio: 0.044 },
    { x: 0.86, y: -0.02, zFront: -1.55, zBack: -1.85, thicknessRatio: 0.036 },
  ],
  centerFin: {
    yBase: 0.14,
    stations: [
      { y: 0.08, zFront: -0.66, zBack: -1.76, thicknessRatio: 0.05 },
      { y: 0.48, zFront: -1.12, zBack: -1.76, thicknessRatio: 0.044 },
      { y: 1.0, zFront: -1.5, zBack: -1.82, thicknessRatio: 0.036 },
    ],
  },
  intakes: {
    xOffset: 0,
    yOffset: -0.175,
    zOffset: 0.45,
    width: 0.34,
    height: 0.18,
    length: 1.05,
    caretSweep: 0.1,
    isVentralChin: true,
  },
  nozzles: { count: 1, xOffset: 0, zPos: -1.82, radius: 0.135 },
  canopy: { zStart: 1.54, zEnd: 0.35, maxWidth: 0.17, maxHeight: 0.238, baseY: 0.14 },
  gear: { noseZ: 1.15, mainZ: -0.4, mainSpanX: 0.42 },
  externalRails: true,
  underwingPylons: true,
  defaultBaseHex: '#6c6862',
  defaultAccentHex: '#4f4c48',
  camoStyle: 'splinter',
};

const VARIANT_MAP: Record<FighterVariant, VariantSpec> = {
  rafale: RAFALE_SPEC,
  su30: SU30_SPEC,
  j20: J20_SPEC,
  tejas: TEJAS_SPEC,
  f16: F16_SPEC,
};

interface CachedVariantGeos {
  fuselage: THREE.BufferGeometry;
  wingR: THREE.BufferGeometry;
  wingL: THREE.BufferGeometry;
  canardR: THREE.BufferGeometry | null;
  canardL: THREE.BufferGeometry | null;
  taileronR: THREE.BufferGeometry | null;
  taileronL: THREE.BufferGeometry | null;
  centerFin: THREE.BufferGeometry | null;
  twinFin: THREE.BufferGeometry | null;
  canopy: THREE.BufferGeometry;
  intakeR: THREE.BufferGeometry;
  intakeL: THREE.BufferGeometry | null;
}

// Persistent Geometry Cache: eliminates frame hitches when cycling units in Hangar
const variantGeoCache = new Map<FighterVariant, CachedVariantGeos>();

function getOrCreateVariantGeos(variant: FighterVariant): CachedVariantGeos {
  const hit = variantGeoCache.get(variant);
  if (hit) return hit;

  const spec = VARIANT_MAP[variant] ?? RAFALE_SPEC;
  const built: CachedVariantGeos = {
    fuselage: createLoftedFuselageGeometry(spec.fuselage, 48, 3),
    wingR: createSweptWingGeometry(spec.wingRight, false, 22),
    wingL: createSweptWingGeometry(spec.wingRight, true, 22),
    canardR: spec.canardRight ? createSweptWingGeometry(spec.canardRight, false, 16) : null,
    canardL: spec.canardRight ? createSweptWingGeometry(spec.canardRight, true, 16) : null,
    taileronR: spec.taileronRight ? createSweptWingGeometry(spec.taileronRight, false, 16) : null,
    taileronL: spec.taileronRight ? createSweptWingGeometry(spec.taileronRight, true, 16) : null,
    centerFin: spec.centerFin ? createSweptFinGeometry(spec.centerFin.stations, 16) : null,
    twinFin: spec.twinFins ? createSweptFinGeometry(spec.twinFins.stations, 16) : null,
    canopy: createFlushCanopyGeometry(spec.canopy),
    intakeR: createIntakeLoftGeometry({
      sideSign: 1,
      width: spec.intakes.width,
      height: spec.intakes.height,
      length: spec.intakes.length,
      caretSweep: spec.intakes.caretSweep,
    }),
    intakeL: spec.intakes.isVentralChin
      ? null
      : createIntakeLoftGeometry({
        sideSign: -1,
        width: spec.intakes.width,
        height: spec.intakes.height,
        length: spec.intakes.length,
        caretSweep: spec.intakes.caretSweep,
      }),
  };

  variantGeoCache.set(variant, built);
  return built;
}

export function FighterJetModel({
  color,
  isReturning = false,
  variant = 'rafale',
  parkedGear = false,
  engineRunning = false,
}: {
  color?: string;
  isReturning?: boolean;
  variant?: FighterVariant;
  parkedGear?: boolean;
  engineRunning?: boolean;
}) {
  const afterburnerRefs = useRef<(THREE.Mesh | null)[]>([]);
  const spec = VARIANT_MAP[variant] ?? RAFALE_SPEC;
  const geos = useMemo(() => getOrCreateVariantGeos(variant), [variant]);

  const cleanColor =
    color &&
      !/^(#38bdf8|#3b82f6|#0a84ff|#0284c7|#00f0ff|#60a5fa|#94a3b8|#71717a)$/i.test(color)
      ? color
      : spec.defaultBaseHex;
  const bodyHex = isReturning ? '#3f3f46' : cleanColor;

  const skinTex = useMemo(
    () => getAircraftSkinTexture(bodyHex, spec.defaultAccentHex, spec.camoStyle),
    [bodyHex, spec.defaultAccentHex, spec.camoStyle]
  );

  const showAfterburner = !isReturning && (!parkedGear || engineRunning);

  useFrame((state) => {
    if (!showAfterburner) return;
    const pulse = 0.9 + Math.sin(state.clock.elapsedTime * 34) * 0.12;
    for (const m of afterburnerRefs.current) {
      if (m) m.scale.set(1, 1, pulse);
    }
  });

  const tipX = spec.wingRight[spec.wingRight.length - 1].x;
  const tipMidZ =
    (spec.wingRight[spec.wingRight.length - 1].zFront +
      spec.wingRight[spec.wingRight.length - 1].zBack) *
    0.5;
  const tipY = spec.wingRight[spec.wingRight.length - 1].y;

  const nozzleXs =
    spec.nozzles.count === 2 ? [-spec.nozzles.xOffset, spec.nozzles.xOffset] : [0];

  const canopyMidZ = (spec.canopy.zStart + spec.canopy.zEnd) * 0.5;

  return (
    <group>
      {/* ---------------- 1. SPLINE-LOFTED SUPERSONIC AIRFRAME ---------------- */}
      <mesh geometry={geos.fuselage} castShadow receiveShadow>
        <meshStandardMaterial
          map={skinTex ?? undefined}
          color="#d4d6d9"
          metalness={0.62}
          roughness={0.34}
          envMapIntensity={1.2}
        />
      </mesh>

      {/* Stepped Nose Radome Pitot Probe & Dielectric Joint Collar */}
      <mesh
        position={[
          0,
          spec.fuselage[spec.fuselage.length - 1].yCenter,
          spec.fuselage[spec.fuselage.length - 1].z + 0.11,
        ]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <cylinderGeometry args={[0.0035, 0.01, 0.23, 10]} />
        <meshStandardMaterial color="#d4d4d8" metalness={0.95} roughness={0.16} />
      </mesh>
      <mesh
        position={[
          0,
          spec.fuselage[spec.fuselage.length - 2].yCenter,
          spec.fuselage[spec.fuselage.length - 3].z - 0.1,
        ]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[spec.fuselage[spec.fuselage.length - 3].rx * 0.94, 0.007, 8, 32]} />
        <meshStandardMaterial color="#1f2024" metalness={0.8} roughness={0.35} />
      </mesh>

      {/* ---------------- 2. FRAMED TRANSPARENT CANOPY & COCKPIT DETAILS ---------------- */}
      <mesh geometry={geos.canopy}>
        <meshPhysicalMaterial
          color={variant === 'j20' ? '#634a20' : '#252629'}
          metalness={variant === 'j20' ? 0.55 : 0.25}
          roughness={0.04}
          clearcoat={1.0}
          clearcoatRoughness={0.025}
          envMapIntensity={2.2}
          transparent
          opacity={variant === 'j20' ? 0.68 : 0.58}
        />
      </mesh>
      {/* Forward Windscreen Titanium Bow Frame */}
      <mesh
        position={[0, spec.canopy.baseY + 0.085, spec.canopy.zStart - 0.34]}
        rotation={[-0.22, 0, 0]}
      >
        <torusGeometry args={[spec.canopy.maxWidth * 0.88, 0.011, 8, 20, Math.PI]} />
        <meshStandardMaterial color="#27272a" metalness={0.88} roughness={0.25} />
      </mesh>
      {/* Internal Ejection Seat(s), Headrest Rails & Pilot MFD Glare-Shield */}
      <group position={[0, spec.canopy.baseY + 0.03, canopyMidZ]}>
        <mesh position={[0, 0.04, spec.canopy.twoSeat ? 0.18 : 0]}>
          <boxGeometry args={[0.1, 0.13, 0.11]} />
          <meshStandardMaterial color="#18181b" roughness={0.85} />
        </mesh>
        {/* Top Ejection Seat Yellow-Black Warning Handles */}
        <mesh position={[0, 0.115, spec.canopy.twoSeat ? 0.19 : 0.01]}>
          <torusGeometry args={[0.022, 0.005, 6, 12, Math.PI]} />
          <meshBasicMaterial color="#ca8a04" />
        </mesh>
        {spec.canopy.twoSeat && (
          <mesh position={[0, 0.045, -0.22]}>
            <boxGeometry args={[0.1, 0.13, 0.11]} />
            <meshStandardMaterial color="#18181b" roughness={0.85} />
          </mesh>
        )}
        {/* Illuminated MFD Dashboard & Holographic HUD Glass Combiner */}
        <mesh position={[0, 0.025, spec.canopy.twoSeat ? 0.42 : 0.25]}>
          <boxGeometry args={[0.12, 0.04, 0.05]} />
          <meshStandardMaterial color="#09090b" />
        </mesh>
        <mesh
          position={[0, 0.072, spec.canopy.twoSeat ? 0.41 : 0.24]}
          rotation={[-0.55, 0, 0]}
        >
          <boxGeometry args={[0.075, 0.06, 0.006]} />
          <meshBasicMaterial color="#4ade80" transparent opacity={0.48} />
        </mesh>
      </group>

      {/* Aerial Refueling Probe / OLS-30 IRST Ball */}
      {spec.refuelProbe && (
        <group position={[0.092, spec.canopy.baseY - 0.022, spec.canopy.zStart - 0.02]}>
          <mesh rotation={[Math.PI / 2 - 0.08, -0.06, 0]}>
            <cylinderGeometry args={[0.01, 0.016, 0.25, 10]} />
            <meshStandardMaterial color="#52525b" metalness={0.85} roughness={0.24} />
          </mesh>
        </group>
      )}
      {spec.irstBall && (
        <group position={[0.045, spec.canopy.baseY - 0.032, spec.canopy.zStart - 0.05]}>
          <mesh>
            <cylinderGeometry args={[0.022, 0.03, 0.045, 12]} />
            <meshStandardMaterial color="#3f3f46" metalness={0.8} />
          </mesh>
          <mesh position={[0, 0.02, 0.012]}>
            <sphereGeometry args={[0.028, 16, 12]} />
            <meshPhysicalMaterial color="#141416" metalness={0.96} roughness={0.04} clearcoat={1} />
          </mesh>
        </group>
      )}

      {/* ---------------- 3. SCULPTED INTAKES + TITANIUM COMPRESSOR FANS ---------------- */}
      {spec.intakes.isVentralChin ? (
        <group position={[0, spec.intakes.yOffset, spec.intakes.zOffset]}>
          <mesh geometry={geos.intakeR} castShadow>
            <meshStandardMaterial
              map={skinTex ?? undefined}
              color="#d4d6d9"
              metalness={0.62}
              roughness={0.34}
            />
          </mesh>
          <mesh position={[0, 0.01, spec.intakes.length * 0.49]}>
            <boxGeometry args={[spec.intakes.width * 0.74, spec.intakes.height * 0.66, 0.03]} />
            <meshBasicMaterial color="#09090b" />
          </mesh>
          <group position={[0, 0.01, spec.intakes.length * 0.44]}>
            <CompressorFanDisc radius={spec.intakes.height * 0.34} />
          </group>
        </group>
      ) : (
        <>
          {[-1, 1].map((side, idx) => (
            <group
              key={`intake-${idx}`}
              position={[side * spec.intakes.xOffset, spec.intakes.yOffset, spec.intakes.zOffset]}
            >
              <mesh geometry={side === 1 ? geos.intakeR : geos.intakeL!} castShadow>
                <meshStandardMaterial
                  map={skinTex ?? undefined}
                  color="#d4d6d9"
                  metalness={0.62}
                  roughness={0.34}
                />
              </mesh>
              <mesh position={[0, 0.01, spec.intakes.length * 0.485]} rotation={[0, side * 0.08, 0]}>
                <boxGeometry args={[spec.intakes.width * 0.74, spec.intakes.height * 0.7, 0.025]} />
                <meshBasicMaterial color="#09090b" />
              </mesh>
              <group position={[0, 0.01, spec.intakes.length * 0.45]}>
                <CompressorFanDisc radius={Math.min(spec.intakes.width, spec.intakes.height) * 0.36} />
              </group>
            </group>
          ))}
        </>
      )}

      {/* ---------------- 4. NACA WINGS, CANARDS & STABILATORS ---------------- */}
      <mesh geometry={geos.wingR} castShadow receiveShadow>
        <meshStandardMaterial map={skinTex ?? undefined} color="#d4d6d9" metalness={0.62} roughness={0.34} envMapIntensity={1.2} />
      </mesh>
      <mesh geometry={geos.wingL} castShadow receiveShadow>
        <meshStandardMaterial map={skinTex ?? undefined} color="#d4d6d9" metalness={0.62} roughness={0.34} envMapIntensity={1.2} />
      </mesh>

      {geos.canardR && geos.canardL && (
        <>
          <mesh geometry={geos.canardR} castShadow>
            <meshStandardMaterial map={skinTex ?? undefined} color="#d4d6d9" metalness={0.62} roughness={0.32} />
          </mesh>
          <mesh geometry={geos.canardL} castShadow>
            <meshStandardMaterial map={skinTex ?? undefined} color="#d4d6d9" metalness={0.62} roughness={0.32} />
          </mesh>
        </>
      )}

      {geos.taileronR && geos.taileronL && (
        <>
          <mesh geometry={geos.taileronR} castShadow>
            <meshStandardMaterial map={skinTex ?? undefined} color="#c4c7cc" metalness={0.68} roughness={0.32} />
          </mesh>
          <mesh geometry={geos.taileronL} castShadow>
            <meshStandardMaterial map={skinTex ?? undefined} color="#c4c7cc" metalness={0.68} roughness={0.32} />
          </mesh>
        </>
      )}

      {/* ---------------- 5. SPLIT NACELLES (SU-30), TAIL EMPENNAGE & STINGER ---------------- */}
      {spec.splitEnginePods &&
        [-spec.nozzles.xOffset, spec.nozzles.xOffset].map((px, idx) => (
          <mesh key={`pod-${idx}`} position={[px, -0.01, -1.45]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[spec.nozzles.radius * 1.15, spec.nozzles.radius * 1.25, 1.25, 24]} />
            <meshStandardMaterial color="#52525b" metalness={0.8} roughness={0.28} />
          </mesh>
        ))}

      {spec.centerFin && geos.centerFin && (
        <mesh position={[0, spec.centerFin.yBase, 0]} geometry={geos.centerFin} castShadow>
          <meshStandardMaterial map={skinTex ?? undefined} color="#d4d6d9" metalness={0.62} roughness={0.34} envMapIntensity={1.2} />
        </mesh>
      )}
      {spec.twinFins && geos.twinFin && (
        <>
          {[-1, 1].map((side, idx) => (
            <group
              key={`vfin-${idx}`}
              position={[side * spec.twinFins!.xOffset, spec.twinFins!.yBase, 0]}
              rotation={[0, 0, -side * spec.twinFins!.cantRad]}
            >
              <mesh geometry={geos.twinFin!} castShadow>
                <meshStandardMaterial map={skinTex ?? undefined} color="#d4d6d9" metalness={0.62} roughness={0.34} envMapIntensity={1.2} />
              </mesh>
            </group>
          ))}
        </>
      )}

      {spec.tailStinger && (
        <mesh position={[0, 0.015, -2.02]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.036, 0.1, 0.72, 18]} />
          <meshStandardMaterial color="#3f3f46" metalness={0.82} roughness={0.3} />
        </mesh>
      )}
      {spec.ventralFins &&
        [-0.3, 0.3].map((vx, i) => (
          <mesh key={i} position={[vx, -0.22, -1.58]} rotation={[0.15, 0, vx < 0 ? -0.35 : 0.35]}>
            <boxGeometry args={[0.025, 0.24, 0.56]} />
            <meshStandardMaterial color="#18181b" metalness={0.8} roughness={0.32} />
          </mesh>
        ))}

      {/* ---------------- 6. WINGTIP RAILS + UNDERWING METEOR/ASTRA PYLONS ---------------- */}
      {(spec.externalRails ?? true) &&
        [-1, 1].map((side, rIdx) => (
          <group key={`rail-${rIdx}`} position={[side * (tipX + 0.018), tipY, tipMidZ]}>
            <mesh>
              <boxGeometry args={[0.026, 0.038, 0.48]} />
              <meshStandardMaterial color="#27272a" metalness={0.84} roughness={0.3} />
            </mesh>
            <mesh position={[side * 0.016, 0.01, 0.22]}>
              <sphereGeometry args={[0.012, 8, 8]} />
              <meshBasicMaterial color={side < 0 ? '#dc2626' : '#22c55e'} />
            </mesh>
            <mesh position={[0, -0.024, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.016, 0.016, 0.52, 12]} />
              <meshStandardMaterial color="#e4e4e7" metalness={0.55} roughness={0.28} />
            </mesh>
            <mesh position={[0, -0.024, 0.32]} rotation={[Math.PI / 2, 0, 0]}>
              <coneGeometry args={[0.016, 0.065, 12]} />
              <meshStandardMaterial color="#27272a" metalness={0.9} roughness={0.18} />
            </mesh>
          </group>
        ))}

      {spec.underwingPylons && (
        <>
          {/* Underwing Meteor / Astra BVR Missiles on Streamlined Pylons */}
          {[-0.86, 0.86].map((px, pIdx) => (
            <group key={`pylon-${pIdx}`} position={[px, -0.065, -0.52]}>
              <mesh>
                <boxGeometry args={[0.028, 0.085, 0.46]} />
                <meshStandardMaterial color="#52525b" metalness={0.75} roughness={0.35} />
              </mesh>
              <mesh position={[0, -0.055, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.024, 0.024, 0.85, 14]} />
                <meshStandardMaterial color="#d4d4d8" metalness={0.55} roughness={0.3} />
              </mesh>
              <mesh position={[0, -0.055, 0.52]} rotation={[Math.PI / 2, 0, 0]}>
                <coneGeometry args={[0.024, 0.09, 12]} />
                <meshStandardMaterial color="#18181b" metalness={0.9} roughness={0.18} />
              </mesh>
              <mesh position={[0, -0.055, -0.32]} rotation={[0, 0, Math.PI / 4]}>
                <boxGeometry args={[0.095, 0.01, 0.08]} />
                <meshStandardMaterial color="#27272a" metalness={0.8} />
              </mesh>
            </group>
          ))}
          {/* Centerline Belly Supersonic Fuel Drop Tank (When Parked in Hangar) */}
          {parkedGear && (
            <group position={[0, -0.22, -0.25]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                <capsuleGeometry args={[0.075, 1.05, 8, 18]} />
                <meshStandardMaterial map={skinTex ?? undefined} color="#b4b6ba" metalness={0.55} roughness={0.36} />
              </mesh>
              <mesh position={[0, 0.075, 0]}>
                <boxGeometry args={[0.032, 0.09, 0.42]} />
                <meshStandardMaterial color="#3f3f46" metalness={0.75} />
              </mesh>
            </group>
          )}
        </>
      )}

      {/* ---------------- 7. SCULPTED IRIS EXHAUST NOZZLES ---------------- */}
      {nozzleXs.map((nx, idx) => (
        <group key={`noz-${idx}`} position={[nx, -0.01, spec.nozzles.zPos]}>
          <SculptedIrisNozzle
            radius={spec.nozzles.radius}
            serrated={spec.nozzles.serrated}
            afterburner={showAfterburner}
            flameRef={(el) => {
              afterburnerRefs.current[idx] = el;
            }}
          />
        </group>
      ))}

      {/* ---------------- 8. TRICYCLE LANDING GEAR & WHEEL CHOCKS WHEN PARKED ---------------- */}
      {parkedGear && (
        <TricycleLandingGear
          noseZ={spec.gear.noseZ}
          mainZ={spec.gear.mainZ}
          mainSpanX={spec.gear.mainSpanX}
          bodyHex={bodyHex}
          wheelGroundY={-0.46}
        />
      )}
    </group>
  );
}

// ============================================================================
// 4. BRAHMOS SUPERSONIC CRUISE MISSILE
// ============================================================================
export function BrahMosMissileModel({ color = '#8b734b' }: { color?: string }) {
  const pulseRef = useRef<THREE.Mesh>(null);
  const missileColor = color === '#3b82f6' || color === '#38bdf8' ? '#8b734b' : color;

  useFrame((state) => {
    if (pulseRef.current) {
      const s = 0.9 + Math.sin(state.clock.elapsedTime * 32) * 0.14;
      pulseRef.current.scale.set(1, s, 1);
    }
  });

  return (
    <group>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.17, 0.17, 2.35, 24]} />
        <meshStandardMaterial color="#a1a1aa" metalness={0.82} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0, 1.18]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.145, 0.175, 0.2, 24]} />
        <meshStandardMaterial color="#18181b" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0, 1.38]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.09, 0.48, 24]} />
        <meshStandardMaterial color={missileColor} metalness={0.78} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0, 0.72]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.174, 0.174, 0.08, 24]} />
        <meshBasicMaterial color="#c8a96a" />
      </mesh>
      <mesh position={[0, 0, 0.56]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.174, 0.174, 0.05, 24]} />
        <meshBasicMaterial color="#b91c1c" />
      </mesh>
      {[Math.PI / 4, (3 * Math.PI) / 4].map((rot, idx) => (
        <mesh key={`w-${idx}`} position={[0, 0, -0.05]} rotation={[0, 0, rot]}>
          <boxGeometry args={[0.92, 0.024, 0.42]} />
          <meshStandardMaterial color="#52525b" metalness={0.85} roughness={0.28} />
        </mesh>
      ))}
      {[0, Math.PI / 2].map((rot, idx) => (
        <mesh key={`t-${idx}`} position={[0, 0, -0.96]} rotation={[0, 0, rot]}>
          <boxGeometry args={[0.76, 0.022, 0.28]} />
          <meshStandardMaterial color="#27272a" metalness={0.88} roughness={0.28} />
        </mesh>
      ))}
      <mesh position={[0, 0, -1.24]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.15, 0.11, 0.18, 20]} />
        <meshStandardMaterial color="#27272a" metalness={0.92} />
      </mesh>
      <mesh ref={pulseRef} position={[0, 0, -1.56]} rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.11, 0.58, 16, 1, true]} />
        <meshBasicMaterial color="#d97706" transparent opacity={0.55} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

// ============================================================================
// 5. STEALTH COMBAT UCAV / DELTA KAMIKAZE DRONE
// ============================================================================
export function CombatDroneModel({
  color = '#47494e',
  variant = 'ucav',
}: {
  color?: string;
  variant?: 'ucav' | 'kamikaze';
}) {
  const propRef = useRef<THREE.Group>(null);
  const bodyHex = color === '#38bdf8' || color === '#3b82f6' ? '#47494e' : color;

  const geos = useMemo(() => {
    const isDelta = variant === 'kamikaze';
    const fuselage = createLoftedFuselageGeometry(
      isDelta
        ? [
          { z: -0.78, yCenter: 0.0, rx: 0.16, ryTop: 0.085, ryBot: 0.055, superExp: 2.1 },
          { z: -0.1, yCenter: 0.01, rx: 0.22, ryTop: 0.11, ryBot: 0.06, superExp: 2.0, chineSharpness: 1.3 },
          { z: 0.55, yCenter: 0.0, rx: 0.11, ryTop: 0.07, ryBot: 0.04, superExp: 1.9 },
          { z: 0.98, yCenter: -0.01, rx: 0.025, ryTop: 0.025, ryBot: 0.025, superExp: 1.8 },
        ]
        : [
          { z: -0.92, yCenter: 0.02, rx: 0.11, ryTop: 0.08, ryBot: 0.06, superExp: 2.3 },
          { z: -0.25, yCenter: 0.03, rx: 0.24, ryTop: 0.13, ryBot: 0.08, superExp: 2.4, chineSharpness: 0.7 },
          { z: 0.42, yCenter: 0.04, rx: 0.2, ryTop: 0.14, ryBot: 0.08, superExp: 2.2, chineSharpness: 0.5 },
          { z: 0.92, yCenter: -0.02, rx: 0.04, ryTop: 0.04, ryBot: 0.04, superExp: 2.0 },
        ],
      32,
      2
    );
    const wingR = createSweptWingGeometry(
      isDelta
        ? [
          { x: 0.14, y: 0.0, zFront: 0.65, zBack: -0.76, thicknessRatio: 0.045, camber: 0.01 },
          { x: 0.96, y: 0.01, zFront: -0.35, zBack: -0.76, thicknessRatio: 0.035, camber: 0.005 },
        ]
        : [
          { x: 0.18, y: 0.02, zFront: 0.28, zBack: -0.42, thicknessRatio: 0.06, camber: 0.015 },
          { x: 1.38, y: 0.04, zFront: -0.35, zBack: -0.62, thicknessRatio: 0.045, camber: 0.01 },
        ],
      false,
      16
    );
    const wingL = createSweptWingGeometry(
      isDelta
        ? [
          { x: 0.14, y: 0.0, zFront: 0.65, zBack: -0.76, thicknessRatio: 0.045, camber: 0.01 },
          { x: 0.96, y: 0.01, zFront: -0.35, zBack: -0.76, thicknessRatio: 0.035, camber: 0.005 },
        ]
        : [
          { x: 0.18, y: 0.02, zFront: 0.28, zBack: -0.42, thicknessRatio: 0.06, camber: 0.015 },
          { x: 1.38, y: 0.04, zFront: -0.35, zBack: -0.62, thicknessRatio: 0.045, camber: 0.01 },
        ],
      true,
      16
    );
    return { fuselage, wingR, wingL };
  }, [variant]);

  useFrame((_, delta) => {
    if (propRef.current) propRef.current.rotation.z += delta * 24;
  });

  return (
    <group>
      <mesh geometry={geos.fuselage} castShadow>
        <meshStandardMaterial color={bodyHex} metalness={0.55} roughness={0.42} />
      </mesh>
      <mesh geometry={geos.wingR} castShadow>
        <meshStandardMaterial color={bodyHex} metalness={0.58} roughness={0.38} />
      </mesh>
      <mesh geometry={geos.wingL} castShadow>
        <meshStandardMaterial color={bodyHex} metalness={0.58} roughness={0.38} />
      </mesh>

      {variant === 'kamikaze' ? (
        <>
          {/* Shahed / Harop wingtip vertical stabilizer plates + warhead collar */}
          {[-0.95, 0.95].map((wx, idx) => (
            <mesh key={idx} position={[wx, 0.06, -0.56]}>
              <boxGeometry args={[0.022, 0.24, 0.36]} />
              <meshStandardMaterial color="#18181b" metalness={0.7} roughness={0.35} />
            </mesh>
          ))}
          <mesh position={[0, -0.005, 0.78]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.075, 0.09, 0.1, 16]} />
            <meshBasicMaterial color="#dc2626" />
          </mesh>
        </>
      ) : (
        <>
          {[-0.18, 0.18].map((vx, idx) => (
            <mesh key={idx} position={[vx, 0.15, -0.78]} rotation={[0, 0, idx === 0 ? 0.56 : -0.56]}>
              <boxGeometry args={[0.024, 0.34, 0.26]} />
              <meshStandardMaterial color="#18181b" metalness={0.75} roughness={0.3} />
            </mesh>
          ))}

          <group position={[0, -0.09, 0.54]}>
            <mesh>
              <sphereGeometry args={[0.065, 16, 12]} />
              <meshStandardMaterial color="#18181b" metalness={0.85} roughness={0.22} />
            </mesh>
            <mesh position={[0, -0.015, 0.055]}>
              <sphereGeometry args={[0.024, 12, 10]} />
              <meshBasicMaterial color="#c8a96a" />
            </mesh>
          </group>
        </>
      )}

      <group ref={propRef} position={[0, 0.01, variant === 'kamikaze' ? -0.82 : -0.98]}>
        <mesh rotation={[0, 0, Math.PI / 6]}>
          <boxGeometry args={[0.48, 0.032, 0.015]} />
          <meshStandardMaterial color="#18181b" metalness={0.8} />
        </mesh>
        <mesh rotation={[0, 0, -Math.PI / 3]}>
          <boxGeometry args={[0.48, 0.032, 0.015]} />
          <meshStandardMaterial color="#18181b" metalness={0.8} />
        </mesh>
      </group>
    </group>
  );
}

// ============================================================================
// 6. HIGH-G SAM INTERCEPTOR MISSILE
// ============================================================================
export function SAMInterceptorModel({ color = '#22c55e' }: { color?: string }) {
  const accentHex =
    color === '#38bdf8' || color === '#00f0ff' || color === '#0ea5e9' ? '#22c55e' : color;
  return (
    <group>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.08, 0.09, 1.55, 16]} />
        <meshStandardMaterial color="#e4e4e7" metalness={0.72} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0, 0.92]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.08, 0.36, 16]} />
        <meshStandardMaterial color="#18181b" metalness={0.9} roughness={0.14} />
      </mesh>
      <mesh position={[0, 0, 0.55]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.084, 0.084, 0.06, 16]} />
        <meshBasicMaterial color={accentHex} />
      </mesh>
      {[0, Math.PI / 2].map((rot, i) => (
        <mesh key={i} position={[0, 0, -0.62]} rotation={[0, 0, rot]}>
          <boxGeometry args={[0.38, 0.018, 0.22]} />
          <meshStandardMaterial color="#3f3f46" metalness={0.82} />
        </mesh>
      ))}
      <mesh position={[0, 0, -0.96]} rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.085, 0.45, 12]} />
        <meshBasicMaterial color="#d4bc89" transparent opacity={0.72} />
      </mesh>
    </group>
  );
}

// ============================================================================
// 7. BALLISTIC MISSILE / ICBM RE-ENTRY SYSTEM
// ============================================================================
export function BallisticMissileModel({
  color = '#52525b',
  isHypersonic = false,
}: {
  color?: string;
  isHypersonic?: boolean;
}) {
  const plumeColor = isHypersonic ? '#d4bc89' : '#d97706';
  const bodyHex = color === '#38bdf8' || color === '#3b82f6' ? '#52525b' : color;
  return (
    <group>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.27, 2.85, 24]} />
        <meshStandardMaterial color={bodyHex} metalness={0.68} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0, 0.55]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.26, 0.26, 0.06, 24]} />
        <meshBasicMaterial color="#b91c1c" />
      </mesh>
      <mesh position={[0, 0, 1.88]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.25, 0.96, 24]} />
        <meshStandardMaterial color="#18181b" metalness={0.88} roughness={0.22} />
      </mesh>
      {[Math.PI / 4, (3 * Math.PI) / 4].map((rot, idx) => (
        <mesh key={idx} position={[0, 0, -1.2]} rotation={[0, 0, rot]}>
          <boxGeometry args={[0.92, 0.032, 0.45]} />
          <meshStandardMaterial color="#27272a" metalness={0.85} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, 0, -1.5]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.21, 0.14, 0.22, 20]} />
        <meshStandardMaterial color="#18181b" metalness={0.92} />
      </mesh>
      <mesh position={[0, 0, -1.96]} rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.18, 0.78, 16, 1, true]} />
        <meshBasicMaterial color={plumeColor} transparent opacity={0.65} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

// ============================================================================
// 8. HYPERSONIC WAVERIDER GLIDE VEHICLE
// ============================================================================
export function HypersonicGlideModel({ color = '#8b734b' }: { color?: string }) {
  const glowColor = color === '#38bdf8' || color === '#00f0ff' ? '#c8a96a' : color;
  const bodyGeo = useMemo(
    () =>
      createLoftedFuselageGeometry(
        [
          { z: -0.95, yCenter: 0.0, rx: 0.46, ryTop: 0.11, ryBot: 0.04, superExp: 1.5, chineSharpness: 1.6 },
          { z: -0.2, yCenter: 0.0, rx: 0.34, ryTop: 0.1, ryBot: 0.035, superExp: 1.45, chineSharpness: 1.5 },
          { z: 0.55, yCenter: -0.01, rx: 0.16, ryTop: 0.07, ryBot: 0.025, superExp: 1.4, chineSharpness: 1.4 },
          { z: 1.15, yCenter: -0.02, rx: 0.012, ryTop: 0.012, ryBot: 0.01, superExp: 1.4 },
        ],
        24,
        2
      ),
    []
  );

  return (
    <group>
      <mesh geometry={bodyGeo} castShadow>
        <meshStandardMaterial
          color="#27272a"
          metalness={0.86}
          roughness={0.22}
          emissive={glowColor}
          emissiveIntensity={0.14}
        />
      </mesh>
      <mesh position={[0, -0.018, 1.12]}>
        <sphereGeometry args={[0.042, 12, 10]} />
        <meshBasicMaterial color="#fde68a" />
      </mesh>
      {[-0.24, 0.24].map((fx, i) => (
        <mesh key={i} position={[fx, 0.12, -0.72]} rotation={[0, 0, i === 0 ? 0.5 : -0.5]}>
          <boxGeometry args={[0.022, 0.28, 0.36]} />
          <meshStandardMaterial color="#18181b" metalness={0.9} emissive="#9a7d44" emissiveIntensity={0.12} />
        </mesh>
      ))}
      <mesh position={[0, 0, -0.98]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.16, 0.22, 0.22, 18]} />
        <meshStandardMaterial color="#18181b" metalness={0.88} roughness={0.24} />
      </mesh>
    </group>
  );
}

// ============================================================================
// 9. SUBSONIC STEALTH / LAND-ATTACK CRUISE MISSILE (Nirbhay, Babur, SCALP)
// ============================================================================
export function SubsonicCruiseMissileModel({ color = '#ef4444' }: { color?: string }) {
  const flameRef = useRef<THREE.Mesh>(null);
  const bodyHex = color === '#38bdf8' || color === '#3b82f6' ? '#64748b' : color;

  const geos = useMemo(() => {
    const fuselage = createLoftedFuselageGeometry(
      [
        { z: -1.32, yCenter: 0, rx: 0.11, ryTop: 0.11, ryBot: 0.11, superExp: 2.0 },
        { z: -0.95, yCenter: 0, rx: 0.155, ryTop: 0.155, ryBot: 0.155, superExp: 2.0 },
        { z: 0.85, yCenter: 0, rx: 0.16, ryTop: 0.16, ryBot: 0.15, superExp: 2.0 },
        { z: 1.48, yCenter: -0.01, rx: 0.085, ryTop: 0.085, ryBot: 0.075, superExp: 2.0 },
        { z: 1.72, yCenter: -0.015, rx: 0.012, ryTop: 0.012, ryBot: 0.012, superExp: 1.9 },
      ],
      28,
      2
    );
    const wingR = createSweptWingGeometry(
      [
        { x: 0.14, y: 0.02, zFront: 0.36, zBack: 0.06, thicknessRatio: 0.08, camber: 0.012 },
        { x: 1.24, y: 0.03, zFront: -0.14, zBack: -0.34, thicknessRatio: 0.06, camber: 0.008 },
      ],
      false,
      16
    );
    const wingL = createSweptWingGeometry(
      [
        { x: 0.14, y: 0.02, zFront: 0.36, zBack: 0.06, thicknessRatio: 0.08, camber: 0.012 },
        { x: 1.24, y: 0.03, zFront: -0.14, zBack: -0.34, thicknessRatio: 0.06, camber: 0.008 },
      ],
      true,
      16
    );
    const tailR = createSweptWingGeometry(
      [
        { x: 0.12, y: -0.02, zFront: -0.88, zBack: -1.12, thicknessRatio: 0.08, camber: 0 },
        { x: 0.46, y: -0.12, zFront: -1.04, zBack: -1.24, thicknessRatio: 0.06, camber: 0 },
      ],
      false,
      10
    );
    const tailL = createSweptWingGeometry(
      [
        { x: 0.12, y: -0.02, zFront: -0.88, zBack: -1.12, thicknessRatio: 0.08, camber: 0 },
        { x: 0.46, y: -0.12, zFront: -1.04, zBack: -1.24, thicknessRatio: 0.06, camber: 0 },
      ],
      true,
      10
    );
    const fin = createSweptFinGeometry(
      [
        { y: 0.12, zFront: -0.85, zBack: -1.18, thicknessRatio: 0.08 },
        { y: 0.46, zFront: -1.05, zBack: -1.26, thicknessRatio: 0.06 },
      ],
      10
    );
    return { fuselage, wingR, wingL, tailR, tailL, fin };
  }, []);

  useFrame((state) => {
    if (flameRef.current) {
      flameRef.current.scale.z = 0.85 + Math.sin(state.clock.elapsedTime * 24) * 0.2;
    }
  });

  return (
    <group scale={0.78}>
      <mesh geometry={geos.fuselage} castShadow>
        <meshStandardMaterial color="#d4d4d8" metalness={0.74} roughness={0.26} />
      </mesh>
      {/* Tactical Warhead & Telemetry Bands */}
      <mesh position={[0, 0, 0.92]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.163, 0.163, 0.07, 24]} />
        <meshBasicMaterial color={bodyHex} />
      </mesh>
      <mesh position={[0, 0, 0.78]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.163, 0.163, 0.04, 24]} />
        <meshBasicMaterial color="#c8a96a" />
      </mesh>
      {/* Dorsal Spine Raceway + Ventral Turbofan Scoop */}
      <mesh position={[0, 0.16, -0.05]}>
        <boxGeometry args={[0.065, 0.045, 1.55]} />
        <meshStandardMaterial color="#3f3f46" metalness={0.75} roughness={0.32} />
      </mesh>
      <mesh position={[0, -0.17, -0.35]}>
        <boxGeometry args={[0.15, 0.12, 0.48]} />
        <meshStandardMaterial color="#18181b" metalness={0.85} roughness={0.28} />
      </mesh>
      {/* Swept Wings & Inverted-Y Empennage */}
      <mesh geometry={geos.wingR} castShadow>
        <meshStandardMaterial color="#52525b" metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh geometry={geos.wingL} castShadow>
        <meshStandardMaterial color="#52525b" metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh geometry={geos.tailR}>
        <meshStandardMaterial color="#27272a" metalness={0.84} roughness={0.3} />
      </mesh>
      <mesh geometry={geos.tailL}>
        <meshStandardMaterial color="#27272a" metalness={0.84} roughness={0.3} />
      </mesh>
      <mesh geometry={geos.fin}>
        <meshStandardMaterial color="#27272a" metalness={0.84} roughness={0.3} />
      </mesh>
      {/* Exhaust Nozzle & Turbofan Plume */}
      <mesh position={[0, 0, -1.36]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.105, 0.125, 0.16, 16]} />
        <meshStandardMaterial color="#18181b" metalness={0.92} roughness={0.2} />
      </mesh>
      <mesh ref={flameRef} position={[0, 0, -1.78]} rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.095, 0.72, 14, 1, true]} />
        <meshBasicMaterial color="#f59e0b" transparent opacity={0.76} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

// ============================================================================
// 10. REAL-WORLD MULTI-CLASS AIR DEFENCE LAUNCHERS (Akash / Barak-8 / SHORAD)
// ============================================================================
export function AirDefenceLauncherModel({
  name = '',
  category = '',
  color = '#4a5538',
  isDestroyed = false,
}: {
  name?: string;
  category?: string;
  color?: string;
  isDestroyed?: boolean;
}) {
  const n = `${name} ${category}`.toUpperCase();
  const hullHex = isDestroyed ? '#3f2222' : '#4a5538';
  const darkSteel = isDestroyed ? '#1c1917' : '#27272a';
  const tubeAccent = isDestroyed ? '#7f1d1d' : color === '#38bdf8' || color === '#0ea5e9' ? '#22c55e' : color;

  // 1) Akash (Legacy Triple-Rail) / SA-6 / Buk / 9M317 Tracked SAM Launcher
  if ((n.includes('AKASH') && !n.includes('AKASH-NG')) || n.includes('TRISHUL') || n.includes('KUB') || n.includes('BUK') || n.includes('9M317')) {
    return (
      <group>
        {/* Tracked Armored Carrier Hull */}
        <mesh position={[0, 0.56, 0]} castShadow>
          <boxGeometry args={[1.45, 0.52, 3.05]} />
          <meshStandardMaterial color={hullHex} metalness={0.5} roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.86, 0.85]} rotation={[0.42, 0, 0]} castShadow>
          <boxGeometry args={[1.28, 0.18, 0.88]} />
          <meshStandardMaterial color={hullHex} metalness={0.52} roughness={0.5} />
        </mesh>
        {/* Left & Right Caterpillar Tracks + 6 Roadwheels Each */}
        {[-0.68, 0.68].map((tx, sideIdx) => (
          <group key={sideIdx} position={[tx, 0.28, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.3, 0.42, 3.15]} />
              <meshStandardMaterial color="#18181b" roughness={0.88} />
            </mesh>
            {[-1.2, -0.72, -0.24, 0.24, 0.72, 1.2].map((wz, wIdx) => (
              <mesh key={wIdx} position={[tx > 0 ? 0.14 : -0.14, -0.02, wz]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.17, 0.17, 0.08, 14]} />
                <meshStandardMaterial color="#3f3f46" metalness={0.75} roughness={0.45} />
              </mesh>
            ))}
          </group>
        ))}
        {/* Slewing Turntable Ring */}
        <mesh position={[0, 0.9, -0.15]}>
          <cylinderGeometry args={[0.58, 0.64, 0.22, 20]} />
          <meshStandardMaterial color={darkSteel} metalness={0.75} roughness={0.35} />
        </mesh>
        {/* Triple-Rail Elevated Cradle + 3 Akash Missiles */}
        <group position={[0, 1.38, -0.15]} rotation={[-0.48, 0, 0]}>
          <mesh>
            <boxGeometry args={[1.15, 0.12, 1.85]} />
            <meshStandardMaterial color={darkSteel} metalness={0.8} roughness={0.32} />
          </mesh>
          {[-0.42, 0, 0.42].map((rx, idx) => (
            <group key={idx} position={[rx, 0.22, 0.12]}>
              {/* Rail Beam */}
              <mesh position={[0, -0.1, 0]}>
                <boxGeometry args={[0.1, 0.14, 1.95]} />
                <meshStandardMaterial color="#52525b" metalness={0.85} />
              </mesh>
              {/* Akash Ramjet Interceptor Body */}
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.09, 0.095, 1.95, 16]} />
                <meshStandardMaterial color="#d4d4d8" metalness={0.62} roughness={0.28} />
              </mesh>
              <mesh position={[0, 0, 1.16]} rotation={[Math.PI / 2, 0, 0]}>
                <coneGeometry args={[0.09, 0.38, 16]} />
                <meshStandardMaterial color="#18181b" metalness={0.85} roughness={0.2} />
              </mesh>
              <mesh position={[0, 0, 0.65]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.093, 0.093, 0.06, 16]} />
                <meshBasicMaterial color={tubeAccent} />
              </mesh>
              {/* 4 Ramjet Side Intake Strakes */}
              {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((ang, sIdx) => (
                <mesh
                  key={sIdx}
                  position={[Math.cos(ang) * 0.095, Math.sin(ang) * 0.095, -0.25]}
                  rotation={[0, 0, ang]}
                >
                  <boxGeometry args={[0.035, 0.12, 0.72]} />
                  <meshStandardMaterial color="#3f3f46" metalness={0.8} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      </group>
    );
  }

  // 2) Pantsir / L-70 / Tunguska / PGZ / FK-2000/3000/4000 / Skynex / Biho SPAAG Gun-Missile Turret & VSHORAD Teams
  if (
    n.includes('PANTSIR') ||
    n.includes('SHORAD') ||
    n.includes('L-70') ||
    n.includes('ZSU') ||
    n.includes('PGZ') ||
    n.includes('FK-2000') ||
    n.includes('FK-3000') ||
    n.includes('FK-4000') ||
    n.includes('SKYNEX') ||
    n.includes('BIHO') ||
    n.includes('SKYRANGER') ||
    n.includes('TUNGUSKA') ||
    n.includes('IGLA') ||
    n.includes('ANZA') ||
    n.includes('STINGER') ||
    n.includes('MISTRAL') ||
    n.includes('RBS-70') ||
    n.includes('VSHORAD')
  ) {
    return (
      <group>
        {/* 8x8 Armored Vehicle Hull */}
        <mesh position={[0, 0.65, 0]} castShadow>
          <boxGeometry args={[1.42, 0.62, 3.1]} />
          <meshStandardMaterial color={hullHex} metalness={0.5} roughness={0.55} />
        </mesh>
        <mesh position={[0, 1.05, 1.05]} castShadow>
          <boxGeometry args={[1.3, 0.45, 0.85]} />
          <meshStandardMaterial color={hullHex} metalness={0.52} roughness={0.5} />
        </mesh>
        {[-0.65, 0.65].map((wx, si) =>
          [-1.15, -0.4, 0.35, 1.1].map((wz, wi) => (
            <group key={`gw-${si}-${wi}`} position={[wx, 0.3, wz]} rotation={[0, 0, Math.PI / 2]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.3, 0.3, 0.22, 16]} />
                <meshStandardMaterial color="#18181b" roughness={0.85} />
              </mesh>
              <mesh>
                <cylinderGeometry args={[0.15, 0.15, 0.24, 14]} />
                <meshStandardMaterial color="#52525b" metalness={0.8} />
              </mesh>
            </group>
          ))
        )}
        {/* Combat Gun-Missile Turret */}
        <group position={[0, 1.38, -0.35]}>
          <mesh castShadow>
            <boxGeometry args={[1.08, 0.62, 1.25]} />
            <meshStandardMaterial color={darkSteel} metalness={0.65} roughness={0.42} />
          </mesh>
          {/* Twin 30mm Autocannons */}
          {[-0.22, 0.22].map((bx, i) => (
            <group key={i} position={[bx, 0.06, 0.95]} rotation={[-0.36, 0, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.04, 0.055, 1.45, 12]} />
                <meshStandardMaterial color="#18181b" metalness={0.92} roughness={0.22} />
              </mesh>
            </group>
          ))}
          {/* Side Hexagonal Missile Pods (2 x 6 tubes) */}
          {[-0.78, 0.78].map((px, pi) => (
            <group key={pi} position={[px, 0.08, 0]} rotation={[-0.28, 0, 0]}>
              {[-0.14, 0.14].map((rx) =>
                [-0.14, 0.14].map((ry) => (
                  <mesh key={`${rx}-${ry}`} position={[rx, ry, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.08, 0.08, 1.35, 12]} />
                    <meshStandardMaterial color={hullHex} metalness={0.55} />
                  </mesh>
                ))
              )}
            </group>
          ))}
          {/* Overhead Millimeter-Wave Fire Control Radar */}
          <mesh position={[0, 0.56, -0.25]} rotation={[0.15, 0, 0]}>
            <boxGeometry args={[0.68, 0.44, 0.14]} />
            <meshStandardMaterial color="#52525b" metalness={0.82} />
          </mesh>
          <mesh position={[0, 0.56, -0.17]} rotation={[0.15, 0, 0]}>
            <planeGeometry args={[0.56, 0.32]} />
            <meshBasicMaterial color={tubeAccent} />
          </mesh>
        </group>
      </group>
    );
  }

  // 3) Modern Chamfered Rectangular VLS / Canister Bank Launchers (Barak-8, Akash-NG, Patriot, THAAD, Aster 30, Sea Viper, David's Sling, Arrow 2, HQ-16, FK-3)
  if (
    n.includes('BARAK') ||
    n.includes('MRSAM') ||
    n.includes('QRSAM') ||
    n.includes('AKASH-NG') ||
    n.includes('IRON DOME') ||
    n.includes('DAVID') ||
    n.includes('STUNNER') ||
    n.includes('ARROW 2') ||
    n.includes('ASTER') ||
    n.includes('SAMP') ||
    n.includes('SEA VIPER') ||
    n.includes('PATRIOT') ||
    n.includes('THAAD') ||
    n.includes('HQ-16') ||
    n.includes('FK-3') ||
    n.includes('FM-90') ||
    n.includes('LY-80') ||
    n.includes('SPADA') ||
    n.includes('IRIS') ||
    n.includes('NASAMS') ||
    n.includes('SPYDER') ||
    n.includes('SAMAR')
  ) {
    return (
      <group>
        <mesh position={[0, 0.56, 0]} castShadow>
          <boxGeometry args={[1.38, 0.34, 3.6]} />
          <meshStandardMaterial color="#18181b" metalness={0.82} roughness={0.42} />
        </mesh>
        <mesh position={[0, 1.06, 1.28]} castShadow>
          <boxGeometry args={[1.34, 0.78, 0.96]} />
          <meshStandardMaterial color={hullHex} metalness={0.5} roughness={0.52} />
        </mesh>
        <mesh position={[0, 1.18, 1.77]} rotation={[-0.08, 0, 0]}>
          <planeGeometry args={[1.08, 0.28]} />
          <meshStandardMaterial color="#09090b" metalness={0.9} roughness={0.12} />
        </mesh>
        {[-0.65, 0.65].map((wx, si) =>
          [-1.35, -0.45, 0.45, 1.35].map((wz, wi) => (
            <group key={`bw-${si}-${wi}`} position={[wx, 0.32, wz]} rotation={[0, 0, Math.PI / 2]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.32, 0.32, 0.24, 16]} />
                <meshStandardMaterial color="#18181b" roughness={0.85} />
              </mesh>
              <mesh>
                <cylinderGeometry args={[0.16, 0.16, 0.26, 14]} />
                <meshStandardMaterial color="#52525b" metalness={0.8} />
              </mesh>
            </group>
          ))
        )}
        {/* 8-Cell Rectangular Chamfered VLS Pod Array */}
        <group position={[0, 0.92, -0.58]} rotation={[-Math.PI / 2.22, 0, 0]}>
          <mesh position={[0, 0, 0.95]} castShadow>
            <boxGeometry args={[1.28, 0.72, 1.92]} />
            <meshStandardMaterial color={hullHex} metalness={0.54} roughness={0.45} />
          </mesh>
          {[-0.42, -0.14, 0.14, 0.42].map((cx, i) =>
            [-0.17, 0.17].map((cy, j) => (
              <mesh key={`cell-${i}-${j}`} position={[cx, cy, 1.92]}>
                <boxGeometry args={[0.22, 0.24, 0.04]} />
                <meshStandardMaterial color={darkSteel} metalness={0.85} />
              </mesh>
            ))
          )}
          <mesh position={[0, 0.37, 1.72]}>
            <boxGeometry args={[1.29, 0.02, 0.08]} />
            <meshBasicMaterial color={tubeAccent} />
          </mesh>
        </group>
      </group>
    );
  }

  // 4) Default: S-400 / S-300 / HQ-9 / LR-SAM Heavy Quad-Canister TEL
  return <S400LauncherModel color={tubeAccent} isDestroyed={isDestroyed} />;
}
