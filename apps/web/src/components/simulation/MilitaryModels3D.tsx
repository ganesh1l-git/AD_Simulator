'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// ============================================================================
// 1. S-400 TRIUMF / HEAVY TEL LAUNCHER (8x8 MZKT/BAZ Armored Platform)
// Authentic military proportions: heavy armored cab, 8 run-flat military tires,
// 4 hydraulic outriggers, dual heavy hydraulic lift pistons, quad tubular canisters
// (40N6/48N6DM) with ribbed reinforcement bands, frangible blast caps, and cables.
// ============================================================================
export function S400LauncherModel({
  color = '#10b981',
  isDestroyed = false,
  elevationAngle = Math.PI / 3.2, // ~56 degrees firing elevation
}: {
  color?: string;
  isDestroyed?: boolean;
  elevationAngle?: number;
}) {
  const launcherAssemblyRef = useRef<THREE.Group>(null);
  const primaryColor = isDestroyed ? '#334155' : '#1e293b'; // NATO/Camo slate
  const camoAccent = isDestroyed ? '#1e293b' : color;

  return (
    <group scale={0.75}>
      {/* ---------------- 8x8 ARMORED CHASSIS ---------------- */}
      {/* Lower Chassis Frame Beam */}
      <mesh position={[0, 0.22, 0]}>
        <boxGeometry args={[1.25, 0.35, 4.2]} />
        <meshStandardMaterial color={primaryColor} metalness={0.75} roughness={0.35} />
      </mesh>

      {/* Front Bullbar / Skid Plate */}
      <mesh position={[0, 0.28, 2.15]} rotation={[-0.3, 0, 0]}>
        <boxGeometry args={[1.22, 0.45, 0.18]} />
        <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Front Radiator Grill & Winch */}
      <mesh position={[0, 0.22, 2.24]}>
        <boxGeometry args={[0.7, 0.18, 0.08]} />
        <meshStandardMaterial color="#020617" roughness={0.9} />
      </mesh>

      {/* Armored Crew / Command Cab (Sloped Ballistic Armor) */}
      <group position={[0, 0.65, 1.45]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1.22, 0.62, 1.25]} />
          <meshStandardMaterial color={camoAccent} metalness={0.65} roughness={0.35} />
        </mesh>
        {/* Sloped Ballistic Windscreen */}
        <mesh position={[0, 0.12, 0.63]} rotation={[-0.22, 0, 0]}>
          <boxGeometry args={[1.05, 0.32, 0.04]} />
          <meshPhysicalMaterial
            color="#38bdf8"
            roughness={0.1}
            metalness={0.9}
            transmission={0.3}
            transparent
            opacity={0.8}
          />
        </mesh>
        {/* Side Windows */}
        {[-0.62, 0.62].map((sx, sIdx) => (
          <mesh key={sIdx} position={[sx, 0.12, 0.1]}>
            <boxGeometry args={[0.04, 0.28, 0.55]} />
            <meshPhysicalMaterial color="#38bdf8" roughness={0.1} metalness={0.9} />
          </mesh>
        ))}
        {/* Roof Communications Antennas */}
        <mesh position={[-0.45, 0.45, -0.3]}>
          <cylinderGeometry args={[0.015, 0.015, 0.6, 6]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
        </mesh>
        <mesh position={[0.45, 0.45, -0.3]}>
          <cylinderGeometry args={[0.015, 0.015, 0.6, 6]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
        </mesh>
        {/* Roof Emergency Flasher */}
        {!isDestroyed && (
          <mesh position={[0, 0.34, 0.2]}>
            <cylinderGeometry args={[0.05, 0.05, 0.08, 12]} />
            <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.5} />
          </mesh>
        )}
      </group>

      {/* Auxiliary Power Unit (APU) & Hydraulics Compartment */}
      <mesh position={[0, 0.55, 0.45]}>
        <boxGeometry args={[1.15, 0.52, 0.7]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.3} />
      </mesh>
      {/* APU Cooling Vents */}
      <mesh position={[0.59, 0.55, 0.45]}>
        <boxGeometry args={[0.03, 0.35, 0.45]} />
        <meshStandardMaterial color="#020617" roughness={0.9} />
      </mesh>

      {/* ---------------- 8 RUN-FLAT HEAVY TIRES ---------------- */}
      {[-0.68, 0.68].map((wx, wIdx) =>
        [-1.4, -0.7, 0.35, 1.45].map((wz, zIdx) => (
          <group key={`${wIdx}-${zIdx}`} position={[wx, 0.22, wz]}>
            {/* Tire Tread Ring */}
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.26, 0.26, 0.22, 18]} />
              <meshStandardMaterial color="#090d16" roughness={0.9} />
            </mesh>
            {/* Armored Wheel Hub & Lug Nuts */}
            <mesh position={[wIdx === 0 ? -0.12 : 0.12, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.14, 0.14, 0.05, 12]} />
              <meshStandardMaterial color={primaryColor} metalness={0.8} />
            </mesh>
          </group>
        ))
      )}

      {/* ---------------- 4 HYDRAULIC OUTRIGGER STABILIZERS ---------------- */}
      {[
        [-0.85, -1.2],
        [0.85, -1.2],
        [-0.85, 0.9],
        [0.85, 0.9],
      ].map(([ox, oz], oIdx) => (
        <group key={oIdx} position={[ox, 0.1, oz]}>
          {/* Outrigger Extension Beam */}
          <mesh position={[ox > 0 ? -0.12 : 0.12, 0.05, 0]} rotation={[0, 0, ox > 0 ? -0.2 : 0.2]}>
            <boxGeometry args={[0.28, 0.08, 0.12]} />
            <meshStandardMaterial color="#0f172a" metalness={0.8} />
          </mesh>
          {/* Vertical Hydraulic Jack Piston */}
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.22, 10]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.1} />
          </mesh>
          {/* Circular Ground Footpad */}
          <mesh position={[0, -0.09, 0]}>
            <cylinderGeometry args={[0.16, 0.16, 0.04, 14]} />
            <meshStandardMaterial color="#020617" roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* ---------------- ARTICULATING MISSILE CANISTER ASSEMBLY ---------------- */}
      {!isDestroyed && (
        <group
          ref={launcherAssemblyRef}
          position={[0, 0.52, -0.3]}
          rotation={[elevationAngle, 0, 0]}
        >
          {/* Launcher Base Cradle Support Frame */}
          <mesh position={[0, 0, -0.8]}>
            <boxGeometry args={[1.05, 0.18, 2.6]} />
            <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.25} />
          </mesh>

          {/* Dual Chrome Hydraulic Elevation Cylinders */}
          {[-0.32, 0.32].map((hx, hIdx) => (
            <mesh key={hIdx} position={[hx, -0.22, 0.2]} rotation={[-0.4, 0, 0]}>
              <cylinderGeometry args={[0.06, 0.06, 0.65, 12]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.08} />
            </mesh>
          ))}

          {/* 4 Heavy Tubular Launch Canisters (2x2 Matrix) */}
          {[-0.32, 0.32].map((cx, cIdx) =>
            [-0.14, 0.14].map((cy, yIdx) => (
              <group key={`${cIdx}-${yIdx}`} position={[cx, cy + 0.18, -0.8]}>
                {/* Main Cylindrical Container Tube */}
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.18, 0.18, 2.8, 20]} />
                  <meshStandardMaterial color={camoAccent} metalness={0.7} roughness={0.3} />
                </mesh>

                {/* Reinforcement Ribbed Rings along Tube */}
                {[-1.0, -0.4, 0.2, 0.8].map((rz, rIdx) => (
                  <mesh key={rIdx} position={[0, 0, rz]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.19, 0.19, 0.04, 20]} />
                    <meshStandardMaterial color="#0f172a" metalness={0.9} />
                  </mesh>
                ))}

                {/* Front Frangible Blast Blow-Out Cap (Hemispherical Cap) */}
                <mesh position={[0, 0, -1.4]} rotation={[Math.PI / 2, 0, 0]}>
                  <sphereGeometry args={[0.18, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
                  <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.2} />
                </mesh>

                {/* Aft Cold-Launch Gas Generator Base Ring */}
                <mesh position={[0, 0, 1.4]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.19, 0.17, 0.1, 20]} />
                  <meshStandardMaterial color="#0f172a" metalness={0.9} />
                </mesh>
              </group>
            ))
          )}

          {/* Central Missile Umbilical Power & Data Trunking */}
          <mesh position={[0, 0.18, -0.8]}>
            <boxGeometry args={[0.14, 0.08, 2.5]} />
            <meshStandardMaterial color="#090d16" roughness={0.7} />
          </mesh>
        </group>
      )}
    </group>
  );
}

// ============================================================================
// 2. PHASED ARRAY RADAR STATION (AESA / PESA Multirole Radar)
// Features heavy support vehicle, leveling outriggers, articulating hydraulic mast,
// large planar phased array antenna with individual T/R module textures, cooling ducts,
// and rotating 360° radar sweep.
// ============================================================================
export function PhasedArrayRadarModel({
  color = '#fbbf24',
  isDestroyed = false,
}: {
  color?: string;
  isDestroyed?: boolean;
}) {
  const radarArrayRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (radarArrayRef.current && !isDestroyed) {
      radarArrayRef.current.rotation.y = state.clock.elapsedTime * 0.8;
    }
  });

  return (
    <group scale={0.75}>
      {/* Heavy Base Support Vehicle */}
      <mesh position={[0, 0.25, 0]}>
        <boxGeometry args={[1.3, 0.45, 2.6]} />
        <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.4} />
      </mesh>

      {/* 4 Heavy Leveling Outriggers */}
      {[
        [-0.8, -1.0],
        [0.8, -1.0],
        [-0.8, 1.0],
        [0.8, 1.0],
      ].map(([ox, oz], oIdx) => (
        <group key={oIdx} position={[ox, 0.12, oz]}>
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.24, 10]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} />
          </mesh>
          <mesh position={[0, -0.1, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 0.05, 12]} />
            <meshStandardMaterial color="#020617" roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* Transmitter & Processing Shelter Container */}
      <mesh position={[0, 0.72, -0.4]}>
        <boxGeometry args={[1.15, 0.55, 1.2]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* Air Conditioning & Cooling Duct Grill */}
      <mesh position={[0.59, 0.72, -0.4]}>
        <boxGeometry args={[0.04, 0.32, 0.6]} />
        <meshStandardMaterial color="#020617" roughness={0.8} />
      </mesh>

      {/* Rotating Pedestal Ring */}
      <mesh position={[0, 0.52, 0.5]}>
        <cylinderGeometry args={[0.38, 0.42, 0.18, 24]} />
        <meshStandardMaterial color="#334155" metalness={0.9} />
      </mesh>

      {/* ROTATING 360° AESA RADAR ARRAY */}
      <group ref={radarArrayRef} position={[0, 0.62, 0.5]}>
        {/* Center Turntable Pivot Base */}
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.28, 0.28, 0.3, 20]} />
          <meshStandardMaterial color="#0f172a" metalness={0.9} />
        </mesh>

        {/* Canted Hydraulic Support Boom */}
        <mesh position={[0, 0.6, 0.08]} rotation={[-0.28, 0, 0]}>
          <boxGeometry args={[0.35, 0.75, 0.25]} />
          <meshStandardMaterial color="#1e293b" metalness={0.8} />
        </mesh>

        {/* Large Planar AESA Antenna Backplate (Elevated ~55°) */}
        <group position={[0, 1.15, 0.15]} rotation={[-0.32, 0, 0]}>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[1.75, 1.45, 0.18]} />
            <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.2} />
          </mesh>

          {/* Active Phased Array Antenna Face with T/R Module Shading */}
          <mesh position={[0, 0, 0.1]}>
            <planeGeometry args={[1.65, 1.35]} />
            <meshStandardMaterial
              color={color}
              metalness={0.85}
              roughness={0.15}
              emissive={color}
              emissiveIntensity={isDestroyed ? 0 : 0.25}
            />
          </mesh>

          {/* IFF Interrogator Antenna Bar Across Top */}
          <mesh position={[0, 0.8, 0.05]}>
            <boxGeometry args={[1.75, 0.14, 0.12]} />
            <meshStandardMaterial color="#090d16" metalness={0.9} />
          </mesh>

          {/* Dual Microwave Waveguide Horns */}
          {[-0.5, 0.5].map((wx, wIdx) => (
            <mesh key={wIdx} position={[wx, 0, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.05, 0.03, 0.14, 10]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.95} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}

// ============================================================================
// 3. 5TH-GEN / 4.5-GEN AIR DEFENSE FIGHTER JET (Su-30MKI / Rafale / J-20)
// Features chined stealth fuselage, canards, bubble canopy, compound delta wings,
// wingtip AAM launch rails, twin canted rudders, twin divergent afterburner nozzles.
// ============================================================================
export function FighterJetModel({
  color = '#38bdf8',
  isReturning = false,
}: {
  color?: string;
  isReturning?: boolean;
}) {
  const afterburnerRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (afterburnerRef.current && !isReturning) {
      const pulse = 0.85 + Math.sin(state.clock.elapsedTime * 30) * 0.18 + Math.random() * 0.12;
      afterburnerRef.current.scale.set(1, 1, pulse);
    }
  });

  return (
    <group scale={0.75}>
      {/* Chined Forward Stealth Fuselage (+Z Forward) */}
      <mesh position={[0, 0, 0.6]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.28, 0.42, 2.2, 16]} />
        <meshStandardMaterial color={isReturning ? '#475569' : color} metalness={0.75} roughness={0.25} />
      </mesh>

      {/* Aerodynamic Radome Nose Cone (+Z) */}
      <mesh position={[0, 0, 2.1]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.28, 1.2, 16]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.2} />
      </mesh>

      {/* Needle Pitot Probe */}
      <mesh position={[0, 0, 2.8]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.4, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.95} />
      </mesh>

      {/* Gold-Indium Polycarbonate Cockpit Canopy */}
      <mesh position={[0, 0.3, 0.8]} rotation={[-0.18, 0, 0]}>
        <capsuleGeometry args={[0.18, 0.8, 8, 16]} />
        <meshPhysicalMaterial
          color="#38bdf8"
          transmission={0.45}
          roughness={0.08}
          metalness={0.85}
          reflectivity={0.9}
        />
      </mesh>

      {/* Forward Close-Coupled Aerodynamic Canards */}
      <mesh position={[0, 0.08, 1.1]}>
        <boxGeometry args={[1.5, 0.03, 0.35]} />
        <meshStandardMaterial color={color} metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Main Compound Swept Delta Wings */}
      <mesh position={[0, 0, -0.1]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[2.8, 2.2, 3]} />
        <meshStandardMaterial color={color} metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Wingtip Air-to-Air Missile Launch Rails */}
      {[-1.5, 1.5].map((rx, rIdx) => (
        <group key={rIdx} position={[rx, 0, -0.3]}>
          <mesh>
            <boxGeometry args={[0.04, 0.04, 1.1]} />
            <meshStandardMaterial color="#64748b" metalness={0.8} />
          </mesh>
          {/* Wingtip Missile Body */}
          <mesh position={[0, -0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 1.0, 8]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.6} />
          </mesh>
        </group>
      ))}

      {/* Canted Twin Vertical Stabilizers */}
      {[-0.48, 0.48].map((vx, vIdx) => (
        <mesh
          key={vIdx}
          position={[vx, 0.52, -1.0]}
          rotation={[0, 0, vIdx === 0 ? 0.28 : -0.28]}
        >
          <boxGeometry args={[0.05, 0.85, 0.7]} />
          <meshStandardMaterial color={color} metalness={0.7} roughness={0.3} />
        </mesh>
      ))}

      {/* Twin Supersonic Engine Nacelles & Afterburners (-Z) */}
      {[-0.22, 0.22].map((ex, eIdx) => (
        <group key={eIdx} position={[ex, -0.05, -1.4]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.18, 0.2, 0.6, 16]} />
            <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Supersonic Shock-Diamond Afterburner Plumes */}
      {!isReturning && (
        <group ref={afterburnerRef} position={[0, -0.05, -1.75]}>
          {[-0.22, 0.22].map((px, pIdx) => (
            <group key={pIdx} position={[px, 0, 0]}>
              <mesh position={[0, 0, -0.5]} rotation={[-Math.PI / 2, 0, 0]}>
                <coneGeometry args={[0.16, 1.4, 12]} />
                <meshBasicMaterial color="#f97316" transparent opacity={0.85} />
              </mesh>
              <mesh position={[0, 0, -0.25]} rotation={[-Math.PI / 2, 0, 0]}>
                <coneGeometry args={[0.08, 0.8, 10]} />
                <meshBasicMaterial color="#fef08a" />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  );
}

// ============================================================================
// 4. BRAHMOS SUPERSONIC CRUISE MISSILE
// Features central conical shock-spike ramjet intake, slender cylindrical body,
// 4 mid-body folding delta wings, 4 aft cross steering fins, booster nozzle.
// ============================================================================
export function BrahMosMissileModel({ color = '#ef4444' }: { color?: string }) {
  const flameRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (flameRef.current) {
      const pulse = 0.88 + Math.sin(state.clock.elapsedTime * 32) * 0.16 + Math.random() * 0.12;
      flameRef.current.scale.set(1, 1, pulse);
    }
  });

  return (
    <group scale={0.75}>
      {/* Central Axisymmetric Supersonic Shock-Cone Spike (+Z Forward) */}
      <mesh position={[0, 0, 2.0]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.08, 0.45, 16]} />
        <meshStandardMaterial color="#020617" metalness={0.95} roughness={0.1} />
      </mesh>

      {/* Annular Ramjet Air Intake Cowling Ring (+Z) */}
      <mesh position={[0, 0, 1.7]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.18, 0.19, 0.28, 20]} />
        <meshStandardMaterial color="#1e293b" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Main Slender Supersonic Fuselage */}
      <mesh position={[0, 0, 0.4]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.19, 0.19, 2.4, 20]} />
        <meshStandardMaterial color={color} metalness={0.75} roughness={0.25} />
      </mesh>

      {/* High-Visibility Optical Roll-Rate Tracking Bands */}
      <mesh position={[0, 0, 1.1]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.192, 0.192, 0.1, 20]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, 0, 0.95]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.192, 0.192, 0.08, 20]} />
        <meshStandardMaterial color="#ea580c" emissive="#ea580c" emissiveIntensity={0.3} />
      </mesh>

      {/* 4 Mid-Body Planar Delta Wings in Cruciform Configuration */}
      <mesh position={[0, 0, 0.35]}>
        <boxGeometry args={[1.35, 0.025, 0.45]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} />
      </mesh>
      <mesh position={[0, 0, 0.35]}>
        <boxGeometry args={[0.025, 1.35, 0.45]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} />
      </mesh>

      {/* 4 Aft Aerodynamic Steering Fins */}
      <mesh position={[0, 0, -0.65]}>
        <boxGeometry args={[0.95, 0.02, 0.32]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} />
      </mesh>
      <mesh position={[0, 0, -0.65]}>
        <boxGeometry args={[0.02, 0.95, 0.32]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} />
      </mesh>

      {/* Solid Rocket Booster Nozzle (-Z Aft) */}
      <mesh position={[0, 0, -0.88]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.14, 0.18, 0.22, 16]} />
        <meshStandardMaterial color="#090d16" metalness={0.95} />
      </mesh>

      {/* Supersonic Rocket Exhaust Flame (-Z) */}
      <group ref={flameRef} position={[0, 0, -1.0]}>
        <mesh position={[0, 0, -0.6]} rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.14, 1.4, 12]} />
          <meshBasicMaterial color="#f97316" transparent opacity={0.85} />
        </mesh>
        <mesh position={[0, 0, -0.3]} rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.07, 0.8, 10]} />
          <meshBasicMaterial color="#fef08a" />
        </mesh>
      </group>
    </group>
  );
}

// ============================================================================
// 5. COMBAT SURVEILLANCE DRONE / UAV (MQ-9B / Wing Loong II)
// Features bulbous dorsal SATCOM radome, underslung EO/IR optical turret ball,
// slender high-aspect glider wings with winglets, inverted V-tail, pusher propeller.
// ============================================================================
export function CombatDroneModel({ color = '#94a3b8' }: { color?: string }) {
  const propRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (propRef.current) {
      propRef.current.rotation.z = state.clock.elapsedTime * 45;
    }
  });

  return (
    <group scale={0.75}>
      {/* Slender Glider Fuselage */}
      <mesh position={[0, 0, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.16, 0.14, 2.2, 14]} />
        <meshStandardMaterial color={color} metalness={0.65} roughness={0.35} />
      </mesh>

      {/* Bulbous Dorsal SATCOM Radome Bulge (+Z Forward) */}
      <mesh position={[0, 0.16, 0.7]} rotation={[Math.PI / 2, 0, 0]}>
        <sphereGeometry args={[0.22, 16, 12]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.2} metalness={0.7} />
      </mesh>

      {/* Underslung Multi-Sensor Gyro-Stabilized Optical Turret Ball (FLIR) */}
      <group position={[0, -0.16, 1.1]}>
        <mesh>
          <sphereGeometry args={[0.12, 16, 14]} />
          <meshStandardMaterial color="#020617" roughness={0.2} metalness={0.9} />
        </mesh>
        {/* Optical Sensor Aperture Lens */}
        <mesh position={[0, -0.04, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.02, 12]} />
          <meshPhysicalMaterial color="#38bdf8" roughness={0.05} metalness={0.95} />
        </mesh>
      </group>

      {/* High-Aspect Ratio Glider Wings (Wide Span) */}
      <mesh position={[0, 0.04, 0.3]}>
        <boxGeometry args={[4.6, 0.03, 0.4]} />
        <meshStandardMaterial color={color} metalness={0.65} roughness={0.35} />
      </mesh>

      {/* Upswept Wingtip Winglets */}
      {[-2.3, 2.3].map((wx, wIdx) => (
        <mesh key={wIdx} position={[wx, 0.14, 0.3]} rotation={[0, 0, wIdx === 0 ? 0.35 : -0.35]}>
          <boxGeometry args={[0.03, 0.24, 0.32]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
      ))}

      {/* Underwing Weapon Hardpoints with Precision Missiles */}
      {[-0.9, 0.9].map((px, pIdx) => (
        <group key={pIdx} position={[px, -0.08, 0.3]}>
          <mesh>
            <boxGeometry args={[0.04, 0.06, 0.5]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[0, -0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.6, 8]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Inverted V-Tail Empennage with Ventral Stabilizer (-Z Aft) */}
      <group position={[0, 0.12, -0.9]}>
        <mesh position={[-0.32, 0.25, 0]} rotation={[0, 0, 0.55]}>
          <boxGeometry args={[0.03, 0.65, 0.35]} />
          <meshStandardMaterial color={color} />
        </mesh>
        <mesh position={[0.32, 0.25, 0]} rotation={[0, 0, -0.55]}>
          <boxGeometry args={[0.03, 0.65, 0.35]} />
          <meshStandardMaterial color={color} />
        </mesh>
        {/* Lower Ventral Fin */}
        <mesh position={[0, -0.22, 0]}>
          <boxGeometry args={[0.03, 0.35, 0.28]} />
          <meshStandardMaterial color={color} />
        </mesh>
      </group>

      {/* 4-Blade Spinning Rear Pusher Propeller */}
      <group ref={propRef} position={[0, 0.02, -1.05]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.08, 12]} />
          <meshStandardMaterial color="#020617" />
        </mesh>
        {/* Blades */}
        <mesh>
          <boxGeometry args={[0.7, 0.03, 0.015]} />
          <meshStandardMaterial color="#e2e8f0" />
        </mesh>
        <mesh>
          <boxGeometry args={[0.03, 0.7, 0.015]} />
          <meshStandardMaterial color="#e2e8f0" />
        </mesh>
      </group>
    </group>
  );
}

// ============================================================================
// 6. SURFACE-TO-AIR INTERCEPTOR MISSILE (40N6 / Barak-8 / Aster-30)
// Features ogival biconic radome, RCS turnover thruster collar, mid-body strakes,
// aft steering control fins, supersonic rocket nozzle with plume.
// ============================================================================
export function SAMInterceptorModel({ color = '#38bdf8' }: { color?: string }) {
  const flameRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (flameRef.current) {
      const pulse = 0.85 + Math.sin(state.clock.elapsedTime * 36) * 0.18 + Math.random() * 0.12;
      flameRef.current.scale.set(1, 1, pulse);
    }
  });

  return (
    <group scale={0.7}>
      {/* Biconic Active Radar Seeker Nose Cone (+Z Forward) */}
      <mesh position={[0, 0, 1.5]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.12, 0.7, 16]} />
        <meshStandardMaterial color="#f8fafc" metalness={0.7} roughness={0.2} />
      </mesh>

      {/* Attitude Control RCS Thruster Ring for Rapid Turnover */}
      <mesh position={[0, 0, 1.1]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.125, 0.125, 0.08, 16]} />
        <meshStandardMaterial color="#0f172a" metalness={0.9} />
      </mesh>

      {/* Main Solid Propellant Sustainer Casing */}
      <mesh position={[0, 0, 0.3]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 1.6, 16]} />
        <meshStandardMaterial color={color} metalness={0.75} roughness={0.25} />
      </mesh>

      {/* 4 Mid-Body Aerodynamic Strakes */}
      <mesh position={[0, 0, 0.35]}>
        <boxGeometry args={[0.65, 0.018, 0.9]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} />
      </mesh>
      <mesh position={[0, 0, 0.35]}>
        <boxGeometry args={[0.018, 0.65, 0.9]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} />
      </mesh>

      {/* 4 High-Response Cruciform Tail Control Fins */}
      <mesh position={[0, 0, -0.45]}>
        <boxGeometry args={[0.75, 0.018, 0.28]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} />
      </mesh>
      <mesh position={[0, 0, -0.45]}>
        <boxGeometry args={[0.018, 0.75, 0.28]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} />
      </mesh>

      {/* Converging-Diverging de Laval Rocket Nozzle (-Z Aft) */}
      <mesh position={[0, 0, -0.6]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.09, 0.12, 0.18, 14]} />
        <meshStandardMaterial color="#020617" metalness={0.95} />
      </mesh>

      {/* Supersonic Thrust Flame & Exhaust Plume */}
      <group ref={flameRef} position={[0, 0, -0.7]}>
        <mesh position={[0, 0, -0.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.12, 1.3, 10]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.85} />
        </mesh>
        <mesh position={[0, 0, -0.22]} rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.06, 0.65, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
    </group>
  );
}

// ============================================================================
// 7. MULTI-STAGE STRATEGIC BALLISTIC MISSILE (Agni-P / DF-21 / Shaheen-III)
// Features biconic RV warhead with carbon-carbon heatshield, cold-gas RCS thrusters,
// composite interstage separation lattice, dual longitudinal cable raceways,
// base grid control fins, heavy tungsten bell nozzle with shock diamonds.
// ============================================================================
export function BallisticMissileModel({
  color = '#cbd5e1',
  isHypersonic = false,
}: {
  color?: string;
  isHypersonic?: boolean;
}) {
  const flameRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (flameRef.current) {
      const pulse = 0.88 + Math.sin(state.clock.elapsedTime * 32) * 0.16 + Math.random() * 0.12;
      flameRef.current.scale.set(1, 1, pulse);
    }
  });

  return (
    <group scale={0.48}>
      {/* 1. RE-ENTRY VEHICLE (RV) MANEUVERABLE WARHEAD (+Z Forward) */}
      <mesh position={[0, 0, 2.1]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.32, 1.7, 24]} />
        <meshStandardMaterial color={color} metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Carbon-Carbon Ablative Nose Tip */}
      <mesh position={[0, 0, 2.95]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.09, 0.35, 16]} />
        <meshStandardMaterial color="#090d16" roughness={0.3} metalness={0.9} />
      </mesh>

      {/* RV Base Flare & Guidance Ring */}
      <mesh position={[0, 0, 1.3]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.32, 0.33, 0.22, 24]} />
        <meshStandardMaterial color="#0f172a" metalness={0.9} />
      </mesh>

      {/* 2. SECOND STAGE SOLID ROCKET MOTOR CASING */}
      <mesh position={[0, 0, 0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.32, 0.32, 1.3, 24]} />
        <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Stage 2 Identification Ring */}
      <mesh position={[0, 0, 0.72]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.322, 0.322, 0.06, 24]} />
        <meshStandardMaterial color="#ea580c" metalness={0.6} emissive="#ea580c" emissiveIntensity={0.25} />
      </mesh>

      {/* Interstage Separation Truss Ring */}
      <mesh position={[0, 0, -0.25]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.335, 0.335, 0.16, 24]} />
        <meshStandardMaterial color="#0f172a" metalness={0.9} />
      </mesh>

      {/* 3. FIRST STAGE HEAVY SOLID BOOSTER CASING */}
      <mesh position={[0, 0, -1.15]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.33, 0.33, 1.7, 24]} />
        <meshStandardMaterial color={color} metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Stage 1 Band */}
      <mesh position={[0, 0, -0.6]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.332, 0.332, 0.07, 24]} />
        <meshStandardMaterial color="#0284c7" metalness={0.6} />
      </mesh>

      {/* Dual Longitudinal Conduits */}
      <mesh position={[0, 0.345, -0.35]}>
        <boxGeometry args={[0.05, 0.04, 3.2]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} />
      </mesh>
      <mesh position={[0, -0.345, -0.35]}>
        <boxGeometry args={[0.05, 0.04, 3.2]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} />
      </mesh>

      {/* 4. BASE ROCKET MOTOR SKIRT & GRID CONTROL FINS (-Z) */}
      <mesh position={[0, 0, -2.05]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.33, 0.39, 0.3, 24]} />
        <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.2} />
      </mesh>

      {/* 4 Steerable Grid Control Fins */}
      {[-1, 1].map((dir) => (
        <mesh key={`bf-h-${dir}`} position={[dir * 0.58, 0, -2.05]}>
          <boxGeometry args={[0.38, 0.03, 0.46]} />
          <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.25} />
        </mesh>
      ))}
      {[-1, 1].map((dir) => (
        <mesh key={`bf-v-${dir}`} position={[0, dir * 0.58, -2.05]}>
          <boxGeometry args={[0.03, 0.38, 0.46]} />
          <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.25} />
        </mesh>
      ))}

      {/* Heavy Bell Nozzle */}
      <mesh position={[0, 0, -2.35]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.22, 0.36, 0.35, 20]} />
        <meshStandardMaterial color="#090d16" metalness={0.95} roughness={0.15} />
      </mesh>

      {/* 5. SUPERSONIC SOLID ROCKET EXHAUST PLUME */}
      <group ref={flameRef} position={[0, 0, -2.5]}>
        <mesh position={[0, 0, -1.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.32, 3.0, 16]} />
          <meshBasicMaterial
            color={isHypersonic ? '#38bdf8' : '#f97316'}
            transparent
            opacity={0.85}
          />
        </mesh>
        <mesh position={[0, 0, -0.7]} rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.16, 1.4, 12]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.98} />
        </mesh>
        <mesh position={[0, 0, -0.6]}>
          <ringGeometry args={[0.07, 0.22, 16]} />
          <meshBasicMaterial
            color={isHypersonic ? '#7dd3fc' : '#fed7aa'}
            transparent
            opacity={0.7}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  );
}

// ============================================================================
// 8. HYPERSONIC GLIDE VEHICLE / WAVERIDER (DF-17 / HGV / Avangard)
// Faceted lifting body wedge with sharp compression edges, carbon-carbon
// heatshield tiles, canted twin winglets, and plasma wake.
// ============================================================================
export function HypersonicGlideModel({ color = '#0284c7' }: { color?: string }) {
  const wakeRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (wakeRef.current) {
      const flicker = 0.9 + Math.sin(state.clock.elapsedTime * 28) * 0.15 + Math.random() * 0.1;
      wakeRef.current.scale.set(1, 1, flicker);
    }
  });

  return (
    <group scale={0.55}>
      {/* Aerodynamic Waverider Wedge Body (+Z Forward) */}
      <mesh position={[0, 0, 0.4]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[1.0, 2.7, 3]} />
        <meshStandardMaterial color={color} metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Carbon-Carbon Heatshield Underbelly */}
      <mesh position={[0, -0.05, 0.4]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.98, 2.66, 3]} />
        <meshStandardMaterial color="#090d16" roughness={0.15} metalness={0.9} />
      </mesh>

      {/* Centerline Dorsal Ridge */}
      <mesh position={[0, 0.12, 0.15]}>
        <boxGeometry args={[0.22, 0.14, 2.0]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.2} />
      </mesh>

      {/* Leading Edge Pitot Probe (+Z) */}
      <mesh position={[0, 0, 1.85]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.08, 0.5, 12]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.1} />
      </mesh>

      {/* Twin Canted Vertical Stabilizers (-Z) */}
      <mesh position={[0.65, 0.28, -0.8]} rotation={[0, 0, -0.28]}>
        <boxGeometry args={[0.04, 0.48, 0.42]} />
        <meshStandardMaterial color="#1e293b" metalness={0.85} />
      </mesh>
      <mesh position={[-0.65, 0.28, -0.8]} rotation={[0, 0, 0.28]}>
        <boxGeometry args={[0.04, 0.48, 0.42]} />
        <meshStandardMaterial color="#1e293b" metalness={0.85} />
      </mesh>

      {/* Scramjet Plasma Wake (-Z) */}
      <group ref={wakeRef} position={[0, 0, -0.95]}>
        <mesh position={[0, 0, -0.9]} rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.18, 1.8, 12]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.85} />
        </mesh>
        <mesh position={[0, 0, -0.4]} rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.09, 0.8, 10]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.96} />
        </mesh>
      </group>
    </group>
  );
}

