'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { api } from '@/lib/api';
import { getMissileThreatMultiplier, SYSTEM_THREAT_MULTIPLIERS, findSystemKey } from '@iades/shared';
import mergedDefenceCatalog from './merged_defence_catalog.json';
import mergedThreatCatalog from './merged_threat_catalog.json';
import {
  drawFighterJet,
  drawCruiseMissile,
  drawBallisticMissile,
  drawDroneUAV,
  drawSAMBattery,
  drawRadarStation,
  drawInterceptorMissile,
  drawExplosion,
  drawCommandHQ2D,
  drawTargetReticle,
  drawMicroTag,
} from '@/components/simulation/EquipmentRenderer2D';
import EquipmentInspector, { InspectorTarget } from '@/components/simulation/EquipmentInspector';
import { STRATEGIC_AIRBASES, StrategicAirbase } from '@/components/map/IndiaGeoData';
import { getThreatRealRangeKm } from '@/app/(dashboard)/encyclopedia/threatCatalogData';
import {
  TheaterNation,
  TheaterAirbase,
  NATION_META,
  getAirbasesForNation,
  findTheaterAirbaseById,
  haversineKm,
  interpolateLatLng,
  latLngToLocalSim,
} from '@/components/simulation/TheaterGeoUtils';

const isABMCapableSystem = (name: string): boolean => {
  const n = (name || '').toUpperCase();
  return (
    n.includes('S-400') || n.includes('S-500') || n.includes('S-300') ||
    n.includes('THAAD') || n.includes('PATRIOT') || n.includes('PAC-3') ||
    n.includes('ARROW') || n.includes('DAVID') || n.includes('SLING') ||
    n.includes('ASTER') || n.includes('SAMP') || n.includes('SEA VIPER') ||
    n.includes('HQ-9') || n.includes('HQ-19') || n.includes('FD-2000') || n.includes('FK-3') ||
    n.includes('SM-3') || n.includes('SM-6') || n.includes('ASEV') || n.includes('L-SAM') ||
    n.includes('PRITHVI') || n.includes('BMD') ||
    n.includes('BARAK 8') || n.includes('BARAK-8') || n.includes('CHEONGUNG') || n.includes('KM-SAM')
  );
};

const isModernIntegratedSAM = (name: string): boolean => {
  const n = (name || '').toUpperCase();
  return (
    isABMCapableSystem(n) ||
    n.includes('AKASH-NG') || n.includes('QRSAM') || n.includes('SPYDER') ||
    n.includes('NASAMS') || n.includes('IRIS-T') || n.includes('SKY SABRE') ||
    n.includes('HQ-16') || n.includes('MRSAM') || n.includes('SAMAR') ||
    n.includes('BUK') || n.includes('9M317') || n.includes('IRON DOME') ||
    n.includes('FK-2000') || n.includes('FK-3000') || n.includes('FK-4000') ||
    n.includes('SKYNEX') || n.includes('BIHO')
  );
};

const computeCourseBearingDeg = (fromLat: number, fromLng: number, toLat: number, toLng: number): number => {
  const lat1 = (fromLat * Math.PI) / 180;
  const lat2 = (toLat * Math.PI) / 180;
  const dLng = ((toLng - fromLng) * Math.PI) / 180;
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
};

const TheaterMapPlanner = dynamic(
  () => import('@/components/simulation/TheaterMapPlanner'),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[460px] rounded-2xl bg-[#0b0c0e] border border-white/10 flex flex-col items-center justify-center gap-3 text-slate-400">
        <div className="w-9 h-9 rounded-full border-2 border-[#c8a96a]/20 border-t-[#c8a96a] animate-spin" />
        <span className="text-xs font-mono font-bold text-[#d4bc89] tracking-wider">
          LOADING GEOPOLITICAL THEATER MAP PLANNER...
        </span>
      </div>
    ),
  }
);

// Geodesic coordinate conversion mirroring DCSSimulationMapView theater bounds
function latLngToSim(lat: number, lng: number): { x: number; y: number } {
  // Primary operational theater bounds (Punjab / Western Front: minLat: 30.0, maxLat: 33.2, minLng: 73.2, maxLng: 77.5)
  const minLat = 30.0;
  const maxLat = 33.2;
  const minLng = 73.2;
  const maxLng = 77.5;
  const simX = ((lng - minLng) / (maxLng - minLng)) * 100;
  const simY = ((maxLat - lat) / (maxLat - minLat)) * 100;
  return {
    x: Math.max(15, Math.min(85, Math.round(simX * 10) / 10)),
    y: Math.max(45, Math.min(88, Math.round(simY * 10) / 10)),
  };
}


const Simulation3DView = dynamic(
  () => import('@/components/simulation/Simulation3DView'),
  {
    ssr: false,
    loading: () => (
      <div className="w-full max-w-[800px] aspect-[8/5] bg-[#0b0c0e] rounded-3xl border border-white/10 flex flex-col items-center justify-center gap-4 text-slate-400">
        <div className="relative flex items-center justify-center">
          <div className="w-12 h-12 rounded-full border-2 border-[#c8a96a]/20 border-t-[#c8a96a] animate-spin" />
          <div className="absolute w-2 h-2 rounded-full bg-[#c8a96a] animate-ping" />
        </div>
        <div className="text-center space-y-1">
          <div className="text-xs font-mono font-semibold tracking-wider text-slate-300">
            COMPILING 3D SPATIAL TACTICAL BATTLEFIELD
          </div>
          <div className="text-[10px] text-slate-500 font-mono">
            Initializing WebGL • Calibrating AESA Radar Grids
          </div>
        </div>
      </div>
    ),
  }
);

const DCSSimulationMapView = dynamic(
  () => import('@/components/simulation/DCSSimulationMapView'),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[560px] bg-[#050811] rounded-3xl border border-white/10 flex flex-col items-center justify-center gap-4 text-slate-400">
        <div className="w-10 h-10 rounded-full border-2 border-emerald-500/20 border-t-emerald-400 animate-spin" />
        <span className="text-xs font-mono font-bold text-emerald-400 tracking-wider">
          INITIALIZING DCS F10 TACTICAL SATELLITE BATTLESPACE...
        </span>
      </div>
    ),
  }
);

const DCSCockpitBVRView = dynamic(
  () => import('@/components/simulation/DCSCockpitBVRView'),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[560px] bg-[#020907] rounded-3xl border border-emerald-500/20 flex flex-col items-center justify-center gap-4 text-slate-400">
        <div className="w-10 h-10 rounded-full border-2 border-emerald-500/20 border-t-emerald-400 animate-spin" />
        <span className="text-xs font-mono font-bold text-emerald-400 tracking-wider">
          BOOTING DCS F1 COCKPIT BVR AVIONICS...
        </span>
      </div>
    ),
  }
);

// ---- Data Catalogs ----
interface WeaponItem {
  name: string;
  type: 'CRUISE' | 'GLIDE_BOMB' | 'ROCKET';
  speed: number; // Mach
  range: number; // km
  rcs: number; // m²
  altitude: number; // meters
  cost: number; // USD Millions
  maxQty: number;
  weightSlots: number;
  set?: 1 | 2;
  accuracy?: number;
}

interface ThreatItem {
  id: string;
  name: string;
  type: 'BALLISTIC' | 'CRUISE' | 'FIGHTER' | 'UAV' | 'SWARM' | 'HYPERSONIC' | 'GLIDE_BOMB' | 'ROCKET' | 'LOITERING_MUNITION' | 'TACTICAL_MISSILE';
  speed: number; // Mach
  altitude: number; // meters
  rcs: number; // m²
  threatScore: number;
  cost: number; // in USD Millions (base price without weapons)
  color: string;
  maxSlots?: number;
  weaponsCatalog?: WeaponItem[];
  country?: string;
}

const THREAT_CATALOG: ThreatItem[] = mergedThreatCatalog as ThreatItem[];

interface MissileOption {
  name: string;
  range: number; // km
  speed: number; // Mach
  cost: number; // USD Millions
  accuracy: number; // 0-1
  minAlt: number; // meters
  maxAlt: number; // meters
  description: string;
}

interface DefenceItem {
  id: string;
  name: string;
  category: 'LONG_RANGE' | 'MEDIUM_RANGE' | 'SHORT_RANGE' | 'VERY_SHORT_RANGE' | 'RADAR';
  country?: string;
  batteryCost: number; // USD Millions
  missileCost: number; // USD Millions per interceptor
  missileName: string;
  range: number; // km
  radarRange?: number; // km (max radar detection range)
  defaultAmmo?: number; // default missiles loaded on deployment
  minAlt: number; // meters
  maxAlt: number; // meters
  accuracy: number; // base 0-1
  color: string;
  speed: number; // Mach speed
  missileOptions?: MissileOption[];
  composition?: { name: string; type: string; qty: number }[];
}

const mapLocalThreatToShared = (type: string): string => {
  switch (type) {
    case 'BALLISTIC': return 'BALLISTIC_MISSILE';
    case 'CRUISE': return 'CRUISE_MISSILE';
    case 'FIGHTER': return 'FIGHTER_AIRCRAFT';
    case 'SWARM': return 'DRONE_SWARM';
    case 'UAV': return 'UAV';
    case 'HYPERSONIC': return 'HYPERSONIC';
    case 'LOITERING_MUNITION': return 'LOITERING_MUNITION';
    case 'TACTICAL_MISSILE': return 'TACTICAL_MISSILE';
    default: return type;
  }
};


const isAirSuperiorityJet = (name: string): boolean => {
  const n = name.toLowerCase();
  return (
    n.includes('f-22') ||
    n.includes('f-15ex') ||
    n.includes('j-20') ||
    n.includes('su-35') ||
    n.includes('su-57') ||
    n.includes('j-16') ||
    n.includes('typhoon') ||
    n.includes('rafale') ||
    n.includes('kf-21') ||
    n.includes('su-30') ||
    n.includes('mig-31') ||
    n.includes('f-15c') ||
    n.includes('f-15k') ||
    n.includes('j-10') ||
    n.includes('f-16')
  );
};


const getA2AMissile = (loadoutStatus: any, type: 'BVR' | 'SR') => {
  if (!loadoutStatus) return null;
  for (const [wName, status] of Object.entries(loadoutStatus) as any) {
    if (status.fired < status.total) {
      const isA2A = status.weapon.set === 2;
      if (!isA2A) continue; // Skip non-A2A weapons

      const isBVR = status.weapon.range > 30;
      const isSR = status.weapon.range <= 30;

      if (type === 'BVR' && isBVR) {
        return { name: wName, status };
      }
      if (type === 'SR' && isSR) {
        return { name: wName, status };
      }
    }
  }
  return null;
};


const DEFENCE_CATALOG: DefenceItem[] = mergedDefenceCatalog as DefenceItem[];

type SimPhase = 'config' | 'procure_attacker' | 'procure_defender' | 'simulate' | 'report';

interface SelectedThreat {
  id: string;
  threat: ThreatItem;
  count: number;
  loadout: { [weaponName: string]: number };
  maxRangeKm: number;
  launchLat: number;
  launchLng: number;
  launchLabel: string;
  targetBaseId: string;
  targetBaseName: string;
  targetLat: number;
  targetLng: number;
}

interface SelectedDefence {
  id: string; // unique instance id
  system: DefenceItem;
  selectedMissile: MissileOption;
  missilesPurchased: number;
  x: number; // location coordinates 0-100 on map
  y: number;
  lat?: number;
  lng?: number;
  stationedBaseId?: string;
  stationedBaseName?: string;
  isDestroyed?: boolean;
  initialMissilesPurchased?: number;
  ballisticFiredCount?: number;
}

const getBatteryDefaultMissile = (system: DefenceItem): MissileOption => {
  if (system.missileOptions && system.missileOptions.length > 0) {
    return system.missileOptions[0];
  }
  return {
    name: system.missileName,
    range: system.range,
    speed: system.speed,
    cost: system.missileCost,
    accuracy: system.accuracy,
    minAlt: system.minAlt,
    maxAlt: system.maxAlt,
    description: `Standard interceptor for ${system.name}`
  };
};

// Real-World Aerospace Physics: True Altitude Mapping
export function calculatePhysicalAltitude(threat: ThreatItem, progress: number, isReturning: boolean = false): number {
  const p = Math.max(0, Math.min(1, progress));
  const catalogAlt = threat.altitude || 2000;
  const tType = threat.type;

  if (isReturning) {
    // Aircraft returning to base maintains cruise combat altitude
    return catalogAlt;
  }

  if (tType === 'BALLISTIC') {
    // Parabolic Sub-Orbital Keplerian Trajectory
    // Launch: ground level (~100m)
    // Apogee: reaches catalog altitude (e.g. 120,000m for Ghauri-II, 150,000m for Shaheen-III) at mid-flight (p = 0.5)
    // Terminal descent: plunging back into atmosphere down to target impact (p = 1.0)
    const arc = Math.sin(p * Math.PI);
    return Math.max(50, catalogAlt * Math.pow(arc, 0.85));
  } else if (tType === 'HYPERSONIC') {
    // Boost-Glide Trajectory:
    // Boost to high stratosphere (30km - 50km) in first 15%
    // Wave-skipping aerodynamic glide during midcourse
    // Steep hypersonic terminal dive during final 15%
    if (p < 0.15) {
      return Math.max(50, catalogAlt * (p / 0.15));
    } else if (p < 0.82) {
      const skip = Math.sin((p - 0.15) * 6 * Math.PI) * 0.06;
      return catalogAlt * (0.94 + skip);
    } else {
      const diveP = (p - 0.82) / 0.18;
      return Math.max(50, catalogAlt * Math.max(0, 1 - diveP));
    }
  } else if (tType === 'CRUISE' || tType === 'TACTICAL_MISSILE') {
    // Terrain-following low altitude flight envelope (e.g. 80m - 1,000m)
    // Sub-kilometer altitude with realistic terrain following undulations
    const terrainUndulation = Math.sin(p * 20) * Math.min(25, catalogAlt * 0.1);
    if (p < 0.05) {
      return Math.max(40, catalogAlt * (p / 0.05));
    } else if (p > 0.96) {
      return Math.max(0, catalogAlt * (1 - (p - 0.96) / 0.04));
    }
    return Math.max(40, catalogAlt + terrainUndulation);
  } else if (tType === 'FIGHTER') {
    // High-altitude combat cruise envelope
    return catalogAlt;
  } else if (tType === 'UAV' || tType === 'SWARM' || tType === 'LOITERING_MUNITION') {
    // Medium-altitude loiter; loitering munition dives in final 15%
    if (tType === 'LOITERING_MUNITION' && p > 0.85) {
      const diveP = (p - 0.85) / 0.15;
      return Math.max(0, catalogAlt * (1 - diveP));
    }
    return catalogAlt;
  } else if (tType === 'GLIDE_BOMB' || tType === 'ROCKET') {
    const arc = Math.sin(p * Math.PI);
    return Math.max(40, catalogAlt * Math.pow(arc, 0.7));
  }

  return catalogAlt;
}

// Visual engine interfaces
interface VisualThreat {
  id: string;
  threat: ThreatItem;
  startX: number;
  startY: number;
  x: number;
  y: number;
  startLat?: number;
  startLng?: number;
  lat?: number;
  lng?: number;
  targetLat?: number;
  targetLng?: number;
  targetBaseId?: string;
  targetBaseName?: string;
  maxRangeKm?: number;
  flownKm?: number;
  fellShort?: boolean;
  fellShortAtKm?: number;
  currentAlt?: number; // True 3D vertical profile in meters
  targetX?: number;
  targetY?: number;
  targetBatteryId?: string;
  initialDistance?: number;
  progress: number; // 0 to 1
  isDead: boolean;
  isLeaked: boolean;
  detected: boolean;
  isReturning?: boolean;
  isPatrolling?: boolean;
  retreated?: boolean;
  loadoutStatus?: {
    [wName: string]: {
      fired: number;
      total: number;
      weapon: WeaponItem;
    }
  };
  distanceToTarget?: number; // km
}

interface VisualInterceptor {
  id: string;
  batteryId?: string;
  missileName?: string;
  maxRangeKm?: number;
  startX: number;
  startY: number;
  startAlt?: number;
  x: number;
  y: number;
  lat?: number;
  lng?: number;
  startLat?: number;
  startLng?: number;
  alt?: number; // Current 3D altitude in meters
  initialSlantDist?: number; // Initial 3D distance in km
  flightTime?: number; // Flight time in seconds
  flownKm?: number;
  prevDist3DKm?: number;
  minDist3DKm?: number;
  headingDeg?: number;
  targetId: string;
  progress: number;
  accuracy: number;
  isDead: boolean;
  color: string;
  speed: number;
  isA2A?: boolean;
}

interface VisualLog {
  time: number;
  message: string;
  type: 'LAUNCH' | 'DETECTION' | 'INTERCEPT_SUCCESS' | 'INTERCEPT_FAIL' | 'BREACH' | 'INFO';
}


const COUNTRY_META = {
  "india": {
    "label": "India",
    "flag": "🇮🇳",
    "color": "#00b4d8",
    "defColor": "#00b4d8"
  },
  "pakistan": {
    "label": "Pakistan",
    "flag": "🇵🇰",
    "color": "#ef4444",
    "defColor": "#ef4444"
  },
  "usa": {
    "label": "USA",
    "flag": "🇺🇸",
    "color": "#f59e0b",
    "defColor": "#f59e0b"
  },
  "china": {
    "label": "China",
    "flag": "🇨🇳",
    "color": "#ef4444",
    "defColor": "#ef4444"
  },
  "russia": {
    "label": "Russia",
    "flag": "🇷🇺",
    "color": "#dc2626",
    "defColor": "#dc2626"
  },
  "japan": {
    "label": "Japan",
    "flag": "🇯🇵",
    "color": "#f97316",
    "defColor": "#f97316"
  },
  "south_korea": {
    "label": "South Korea",
    "flag": "🇰🇷",
    "color": "#22d3ee",
    "defColor": "#22d3ee"
  },
  "uk": {
    "label": "UK",
    "flag": "🇬🇧",
    "color": "#6366f1",
    "defColor": "#6366f1"
  },
  "france": {
    "label": "France",
    "flag": "🇫🇷",
    "color": "#a78bfa",
    "defColor": "#a78bfa"
  },
  "germany": {
    "label": "Germany",
    "flag": "🇩🇪",
    "color": "#facc15",
    "defColor": "#facc15"
  },
  "israel": {
    "label": "Israel",
    "flag": "🇮🇱",
    "color": "#38bdf8",
    "defColor": "#38bdf8"
  },
  "generic": {
    "label": "Generic",
    "flag": "🌐",
    "color": "#10b981",
    "defColor": "#10b981"
  }
};

const renderEquipmentSilhouette = (type: string, color: string = '#f59e0b') => {
  const t = type.toUpperCase();
  if (t.includes('FIGHTER')) {
    return (
      <svg width="32" height="32" viewBox="0 0 36 36" fill="none" className="shrink-0 drop-shadow-sm">
        <path d="M18 2L20.5 12L31 20L29 23L19.5 19L19.5 28L23 31L23 33L18 31.5L13 33L13 31L16.5 28L16.5 19L7 23L5 20L15.5 12L18 2Z" fill={color} fillOpacity="0.9" />
      </svg>
    );
  }
  if (t.includes('CRUISE')) {
    return (
      <svg width="32" height="32" viewBox="0 0 36 36" fill="none" className="shrink-0 drop-shadow-sm">
        <path d="M18 3C18 3 19.5 6 19.5 14L28 17L28 19L19.5 18.5L19.5 28L23 31L21.5 32.5L18 30.5L14.5 32.5L13 31L16.5 28L16.5 18.5L8 19L8 17L16.5 14C16.5 6 18 3 18 3Z" fill={color} fillOpacity="0.9" />
      </svg>
    );
  }
  if (t.includes('BALLISTIC') || t.includes('HYPERSONIC')) {
    return (
      <svg width="32" height="32" viewBox="0 0 36 36" fill="none" className="shrink-0 drop-shadow-sm">
        <path d="M18 2L22.5 24L25 30L22 32L18 30L14 32L11 30L13.5 24L18 2Z" fill={color} fillOpacity="0.9" />
      </svg>
    );
  }
  if (t.includes('UAV') || t.includes('SWARM') || t.includes('LOITERING')) {
    return (
      <svg width="32" height="32" viewBox="0 0 36 36" fill="none" className="shrink-0 drop-shadow-sm">
        <path d="M18 8L32 24L26 27L18 23L10 27L4 24L18 8Z" fill={color} fillOpacity="0.9" />
      </svg>
    );
  }
  if (t.includes('RADAR')) {
    return (
      <svg width="32" height="32" viewBox="0 0 36 36" fill="none" className="shrink-0 drop-shadow-sm">
        <rect x="14" y="24" width="8" height="8" rx="2" fill={color} fillOpacity="0.6" />
        <line x1="18" y1="18" x2="18" y2="24" stroke={color} strokeWidth="2.5" />
        <path d="M8 12C8 12 12 18 28 18C28 18 24 6 14 6" stroke={color} strokeWidth="2" strokeLinecap="round" />
        <circle cx="18" cy="12" r="2.5" fill={color} />
      </svg>
    );
  }
  return (
    <svg width="32" height="32" viewBox="0 0 36 36" fill="none" className="shrink-0 drop-shadow-sm">
      <rect x="6" y="22" width="24" height="9" rx="3" fill={color} fillOpacity="0.5" />
      <rect x="11" y="7" width="4" height="17" rx="1.5" transform="rotate(22 13 15)" fill={color} />
      <rect x="18" y="7" width="4" height="17" rx="1.5" transform="rotate(22 20 15)" fill={color} />
      <circle cx="10" cy="27" r="2.5" fill="#f8fafc" />
      <circle cx="18" cy="27" r="2.5" fill="#f8fafc" />
      <circle cx="26" cy="27" r="2.5" fill="#f8fafc" />
    </svg>
  );
};

export default function SimulationPage() {
  const [phase, setPhase] = useState<SimPhase>('config');
  const [attackerNation, setAttackerNation] = useState<TheaterNation>('pakistan');
  const [defenderNation, setDefenderNation] = useState<TheaterNation>('india');
  const [defCountryTab, setDefCountryTab] = useState<string>('india');
  const [attCountryTab, setAttCountryTab] = useState<string>('pakistan');
  const [collapsedThreats, setCollapsedThreats] = useState<Record<string, boolean>>({});
  const [collapsedDefenders, setCollapsedDefenders] = useState<Record<string, boolean>>({});

  const toggleThreatCollapse = (id: string) => {
    setCollapsedThreats(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleDefenderCollapse = (id: string) => {
    setCollapsedDefenders(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const [attackerBudget, setAttackerBudget] = useState(500); // USD Millions
  const defenderBudget = attackerBudget * 4; // Auto-scaling 4x

  // Weather/ECMs
  const [weather, setWeather] = useState<'CLEAR' | 'CLOUDY' | 'STORMY'>('CLEAR');
  const [ecm, setEcm] = useState<'NONE' | 'LOW' | 'HIGH'>('NONE');

  // Attacker list of selected weapons (with Pakistan launch coords & target Indian base)
  const [attackerProcured, setAttackerProcured] = useState<SelectedThreat[]>([]);
  // Defender list of placed defense units (stationed on Indian airbases)
  const [defenderProcured, setDefenderProcured] = useState<SelectedDefence[]>([]);

  // Interactive Map Planner state (active selection + cursor default pins)
  const [selectedAttackerInstanceId, setSelectedAttackerInstanceId] = useState<string | null>(null);
  const [selectedDefenderInstanceId, setSelectedDefenderInstanceId] = useState<string | null>(null);
  const [pendingLaunchCoord, setPendingLaunchCoord] = useState<{ lat: number; lng: number; label: string }>(() => {
    const base = getAirbasesForNation('pakistan')[0] || { lat: 32.048, lng: 72.665, name: 'PAF Base Mushaf (Sargodha)' };
    return { lat: base.lat, lng: base.lng, label: base.name };
  });
  const [pendingTargetBase, setPendingTargetBase] = useState<TheaterAirbase>(() => {
    return getAirbasesForNation('india')[0];
  });

  // Validation warning state
  const [warning, setWarning] = useState<string | null>(null);
  
  // Track group battery counts as editable values (including empty string/0 during typing)
  const [groupQuantities, setGroupQuantities] = useState<Record<string, number | string>>({});

  // Interception engagements details for post-action report
  interface EngagementRecord {
    systemId: string;
    systemName: string;
    threatType: string;
    success: boolean;
  }
  const [engagements, setEngagements] = useState<EngagementRecord[]>([]);

  // Simulation controls
  const [isPlaying, setIsPlaying] = useState(false);
  const [simLoadStage, setSimLoadStage] = useState<'loading' | 'countdown' | 'active'>('loading');
  const [countdownSec, setCountdownSec] = useState<number | null>(null);
  const [countdownMessage, setCountdownMessage] = useState<string>('');
  const [simTime, setSimTime] = useState(0);
  const [simSpeed, setSimSpeed] = useState<1 | 2 | 3 | 5 | 10>(1);
  const [simLogs, setSimLogs] = useState<VisualLog[]>([]);
  const [leakerCount, setLeakerCount] = useState(0);
  const [hitCount, setHitCount] = useState(0);
  const [fellShortCount, setFellShortCount] = useState(0);
  const [threatCountTotal, setThreatCountTotal] = useState(0);
  const [spentDefenderMissilesCost, setSpentDefenderMissilesCost] = useState(0);

  // DCS Tactical Map, 3D Spatial Arena, Cockpit BVR, and 2D Tactical View Modes
  const [simViewMode, setSimViewMode] = useState<'map' | '3d' | 'cockpit' | '2d'>('map');
  const [activeScenario, setActiveScenario] = useState<'iron_shield' | 'hypersonic' | 'drone_swarm' | 'custom'>('iron_shield');
  const [inspectedTarget, setInspectedTarget] = useState<InspectorTarget | null>(null);
  const [targetAirbase, setTargetAirbase] = useState<TheaterAirbase | null>(null);
  const targetAirbaseRef = useRef<TheaterAirbase | null>(null);
  const targetCoordsRef = useRef<{ x: number; y: number }>({ x: 50, y: 80 });
  const explosionsRef = useRef<{ id: string; x: number; y: number; lat?: number; lng?: number; alt?: number; progress: number; createdAt?: number; kind?: 'kinetic' | 'self_destruct' }[]>([]);

  // Attacker Procurement Cost Calculation (Base + Loadout)
  const attackerTotalSpent = attackerProcured.reduce((sum, item) => {
    const countVal = Number(item.count) || 0;
    const loadoutCost = Object.entries(item.loadout).reduce((lSum, [wName, qty]) => {
      const weapon = item.threat.weaponsCatalog?.find(w => w.name === wName);
      return lSum + (weapon ? weapon.cost * (Number(qty) || 0) : 0);
    }, 0);
    return sum + (item.threat.cost + loadoutCost) * countVal;
  }, 0);

  // Defender Procurement Cost Calculation (unit costs + initial ammo purchases based on selected missile type)
  const defenderTotalSpent = defenderProcured.reduce((sum, item) => sum + item.system.batteryCost + (item.selectedMissile.cost * Math.max(0, (Number(item.missilesPurchased) || 0) - (item.system.defaultAmmo || 0))), 0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const visualThreatsRef = useRef<VisualThreat[]>([]);
  const visualInterceptorsRef = useRef<VisualInterceptor[]>([]);
  const simTimeRef = useRef(0);
  const defenderProcuredRef = useRef<SelectedDefence[]>([]);
  // Radar sweep tracking: radarId -> current sweep angle (radians)
  const radarSweepAnglesRef = useRef<Record<string, number>>({});
  // Radar cueing bonus active: radarId -> threatId -> sim-time when bonus expires
  const radarBonusActiveRef = useRef<Record<string, Record<string, number>>>({});
  // Radar cued kills tracking: radarId -> { radarName, assistedSAMs: Set<string>, cuedKills, cueEvents }
  const radarCuedKillsRef = useRef<Record<string, { radarName: string; assistedSAMs: Set<string>; cuedKills: number; cueEvents: number }>>({});
  // Per interceptor: was it launched under active radar cue? interceptorId -> radarId
  const interceptorRadarCueRef = useRef<Record<string, string>>({});
  // Per SAM battery: earliest next simTime (seconds) allowed for staggered 1-per-sec ripple launch
  const batteryNextFireTimeRef = useRef<Record<string, number>>({});
  
  // Read URL search params for direct phase testing/navigation
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const phaseParam = urlParams.get('phase') as SimPhase | null;
      if (phaseParam && ['config', 'procure_attacker', 'procure_defender', 'simulate', 'report'].includes(phaseParam)) {
        setPhase(phaseParam);
      }
    }
  }, []);

  // Auto-boot premier tactical scenario if user enters simulation without prior procurement
  useEffect(() => {
    if (phase === 'simulate' && visualThreatsRef.current.length === 0) {
      loadQuickScenario('iron_shield');
    }
  }, [phase]);

  // Audio context placeholders for kinetic sound cues
  useEffect(() => {
    defenderProcuredRef.current = defenderProcured;
  }, [defenderProcured]);

  const addThreatToCart = (threat: ThreatItem) => {
    const itemCost = threat.cost;
    if (attackerTotalSpent + itemCost > attackerBudget) return;
    const newId = `threat-instance-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    const maxRangeKm = getThreatRealRangeKm(threat.name, threat.type);
    const launch = pendingLaunchCoord;
    const target = pendingTargetBase;
    setAttackerProcured(prev => [
      ...prev,
      {
        id: newId,
        threat,
        count: 1,
        loadout: {},
        maxRangeKm,
        launchLat: launch.lat,
        launchLng: launch.lng,
        launchLabel: launch.label,
        targetBaseId: target.id,
        targetBaseName: target.name,
        targetLat: target.lat,
        targetLng: target.lng,
      }
    ]);
    setSelectedAttackerInstanceId(newId);
  };

  const handlePlaceOrMoveAttacker = (coords: { lat: number; lng: number; label: string }) => {
    setPendingLaunchCoord(coords);
    if (selectedAttackerInstanceId) {
      setAttackerProcured(prev =>
        prev.map(item =>
          item.id === selectedAttackerInstanceId
            ? { ...item, launchLat: coords.lat, launchLng: coords.lng, launchLabel: coords.label }
            : item
        )
      );
    }
  };

  // Nation Switching Handler: swaps conflicting pairs cleanly & re-anchors all launch/defender sites inside sovereign polygons
  const handleSelectNations = (nextAttacker: TheaterNation, nextDefender: TheaterNation) => {
    let resolvedAtt = nextAttacker;
    let resolvedDef = nextDefender;
    if (resolvedAtt === resolvedDef) {
      if (nextAttacker !== attackerNation) {
        resolvedDef = attackerNation;
      } else {
        resolvedAtt = defenderNation;
      }
    }

    setAttackerNation(resolvedAtt);
    setDefenderNation(resolvedDef);

    const attBases = getAirbasesForNation(resolvedAtt);
    const defBases = getAirbasesForNation(resolvedDef);
    const firstAtt = attBases[0];
    const firstDef = defBases[0];

    if (firstAtt) {
      setPendingLaunchCoord({ lat: firstAtt.lat, lng: firstAtt.lng, label: firstAtt.name });
    }
    if (firstDef) {
      setPendingTargetBase(firstDef);
    }

    // Migrate already-procured threats so launch coordinates are valid inside resolvedAtt and targets valid inside resolvedDef
    setAttackerProcured(prev =>
      prev.map((item, idx) => {
        const launch = attBases[idx % Math.max(1, attBases.length)] || firstAtt;
        const target = defBases[idx % Math.max(1, defBases.length)] || firstDef;
        return {
          ...item,
          launchLat: launch ? launch.lat : item.launchLat,
          launchLng: launch ? launch.lng : item.launchLng,
          launchLabel: launch ? launch.name : item.launchLabel,
          targetBaseId: target ? target.id : item.targetBaseId,
          targetBaseName: target ? target.name : item.targetBaseName,
          targetLat: target ? target.lat : item.targetLat,
          targetLng: target ? target.lng : item.targetLng,
        };
      })
    );

    // Migrate already-procured defender batteries onto resolvedDef bases
    setDefenderProcured(prev =>
      prev.map((bat, idx) => {
        const base = defBases[idx % Math.max(1, defBases.length)] || firstDef;
        if (!base) return bat;
        return {
          ...bat,
          lat: base.lat,
          lng: base.lng,
          stationedBaseId: base.id,
          stationedBaseName: base.name,
        };
      })
    );

    setAttCountryTab(resolvedAtt === 'india' ? 'india' : resolvedAtt === 'china' ? 'china' : 'pakistan');
    setDefCountryTab(resolvedDef === 'india' ? 'india' : resolvedDef === 'china' ? 'china' : 'pakistan');
  };

  const handleAssignAttackerTarget = (base: TheaterAirbase) => {
    setPendingTargetBase(base);
    if (selectedAttackerInstanceId) {
      setAttackerProcured(prev =>
        prev.map(item =>
          item.id === selectedAttackerInstanceId
            ? { ...item, targetBaseId: base.id, targetBaseName: base.name, targetLat: base.lat, targetLng: base.lng }
            : item
        )
      );
    }
  };

  const removeThreatFromCart = (instanceId: string) => {
    setAttackerProcured(prev => prev.filter(item => item.id !== instanceId));
  };

  const increaseThreatQuantity = (instanceId: string) => {
    setAttackerProcured(prev => {
      const target = prev.find(item => item.id === instanceId);
      if (!target) return prev;
      const loadoutCost = Object.entries(target.loadout).reduce((lSum, [wName, qty]) => {
        const weapon = target.threat.weaponsCatalog?.find(w => w.name === wName);
        return lSum + (weapon ? weapon.cost * (Number(qty) || 0) : 0);
      }, 0);
      const unitCost = target.threat.cost + loadoutCost;
      if (attackerTotalSpent + unitCost > attackerBudget) return prev;
      const currentVal = Number(target.count) || 0;
      return prev.map(item => item.id === instanceId ? { ...item, count: currentVal + 1 } : item);
    });
  };

  const decreaseThreatQuantity = (instanceId: string) => {
    setAttackerProcured(prev => {
      const existing = prev.find(item => item.id === instanceId);
      const currentVal = Number(existing?.count) || 0;
      if (existing && currentVal > 1) {
        return prev.map(item => item.id === instanceId ? { ...item, count: currentVal - 1 } : item);
      }
      return prev.filter(item => item.id !== instanceId);
    });
  };

  const setThreatWeaponQty = (instanceId: string, weaponName: string, val: number | string) => {
    setAttackerProcured(prev => {
      const target = prev.find(item => item.id === instanceId);
      if (!target || !target.threat.weaponsCatalog) return prev;

      const weapon = target.threat.weaponsCatalog.find(w => w.name === weaponName);
      if (!weapon) return prev;

      const numericVal = val === '' ? 0 : Number(val);
      if (numericVal < 0 || numericVal > weapon.maxQty) return prev;

      // Ra'ad and CM-400AKG are mutually exclusive on JF-17 Block III
      const isJF17 = target.threat.name.toLowerCase().includes('jf-17');
      if (isJF17 && numericVal > 0) {
        if (weaponName === "Ra'ad ALCM" && (Number(target.loadout['CM-400AKG Supersonic']) || 0) > 0) {
          return prev;
        }
        if (weaponName === 'CM-400AKG Supersonic' && (Number(target.loadout["Ra'ad ALCM"]) || 0) > 0) {
          return prev;
        }
      }

      // Check slot limits
      const nextLoadout = { ...target.loadout, [weaponName]: val as any };
      const totalSlots = Object.entries(nextLoadout).reduce((sum, [wName, qty]) => {
        const w = target.threat.weaponsCatalog?.find(item => item.name === wName);
        return sum + (w ? w.weightSlots * (Number(qty) || 0) : 0);
      }, 0);

      if (target.threat.maxSlots && totalSlots > target.threat.maxSlots) {
        return prev;
      }

      // Check budget limit
      const otherSpent = prev.reduce((sum, x) => {
        if (x.id === instanceId) return sum;
        const loadoutCost = Object.entries(x.loadout).reduce((lSum, [wName, q]) => {
          const w = x.threat.weaponsCatalog?.find(item => item.name === wName);
          return lSum + (w ? w.cost * (Number(q) || 0) : 0);
        }, 0);
        return sum + (x.threat.cost + loadoutCost) * (Number(x.count) || 0);
      }, 0);

      const thisLoadoutCost = Object.entries(nextLoadout).reduce((lSum, [wName, q]) => {
        const w = target.threat.weaponsCatalog?.find(item => item.name === wName);
        return lSum + (w ? w.cost * (Number(q) || 0) : 0);
      }, 0);

      const prospectiveTotal = otherSpent + (target.threat.cost + thisLoadoutCost) * (Number(target.count) || 0);
      if (prospectiveTotal > attackerBudget) return prev;

      return prev.map(item => item.id === instanceId ? { ...item, loadout: nextLoadout } : item);
    });
  };

  const adjustThreatWeapon = (instanceId: string, weaponName: string, delta: number) => {
    setAttackerProcured(prev => {
      const target = prev.find(item => item.id === instanceId);
      if (!target || !target.threat.weaponsCatalog) return prev;

      const weapon = target.threat.weaponsCatalog.find(w => w.name === weaponName);
      if (!weapon) return prev;

      const currentQty = Number(target.loadout[weaponName]) || 0;
      const newQty = Math.max(0, Math.min(weapon.maxQty, currentQty + delta));
      if (currentQty === newQty) return prev;

      // Ra'ad and CM-400AKG are mutually exclusive on JF-17 Block III
      const isJF17 = target.threat.name.toLowerCase().includes('jf-17');
      if (isJF17) {
        if (weaponName === "Ra'ad ALCM" && newQty > 0 && (Number(target.loadout['CM-400AKG Supersonic']) || 0) > 0) {
          return prev;
        }
        if (weaponName === 'CM-400AKG Supersonic' && newQty > 0 && (Number(target.loadout["Ra'ad ALCM"]) || 0) > 0) {
          return prev;
        }
      }

      // Check slot limits
      const nextLoadout = { ...target.loadout, [weaponName]: newQty };
      const totalSlots = Object.entries(nextLoadout).reduce((sum, [wName, qty]) => {
        const w = target.threat.weaponsCatalog?.find(item => item.name === wName);
        return sum + (w ? w.weightSlots * (Number(qty) || 0) : 0);
      }, 0);

      if (target.threat.maxSlots && totalSlots > target.threat.maxSlots) {
        return prev;
      }

      // Check budget limit
      const weaponCostDiff = weapon.cost * delta * (Number(target.count) || 0);
      if (attackerTotalSpent + weaponCostDiff > attackerBudget) return prev;

      return prev.map(item => item.id === instanceId ? { ...item, loadout: nextLoadout } : item);
    });
  };

  const adjustGroupQuantity = (systemId: string, targetQty: number, syncMap = true) => {
    const system = DEFENCE_CATALOG.find(s => s.id === systemId);
    if (!system) return;

    setDefenderProcured(prev => {
      const currentItems = prev.filter(x => x.system.id === systemId);
      const currentQty = currentItems.length;
      const otherItems = prev.filter(x => x.system.id !== systemId);

      if (targetQty === currentQty) {
        if (syncMap) setGroupQuantities(g => ({ ...g, [systemId]: targetQty }));
        return prev;
      }

      if (targetQty > currentQty) {
        const newItems = [...prev];
        let tempSpent = prev.reduce((sum, item) => sum + item.system.batteryCost + (item.selectedMissile.cost * Math.max(0, (Number(item.missilesPurchased) || 0) - (item.system.defaultAmmo || 0))), 0);
        const selectedMissile = currentItems[0]?.selectedMissile || getBatteryDefaultMissile(system);
        const initialAmmo = system.category === 'RADAR' ? 0 : (system.defaultAmmo ?? 8);

        for (let i = currentQty; i < targetQty; i++) {
          const unitCost = system.batteryCost + (system.category === 'RADAR' ? 0 : Math.max(0, initialAmmo - (system.defaultAmmo ?? 8)) * selectedMissile.cost);
          if (tempSpent + unitCost > defenderBudget) break;

          tempSpent += unitCost;
          const nationBases = getAirbasesForNation(defenderNation);
          const preferredBaseId = attackerProcured[0]?.targetBaseId || pendingTargetBase?.id;
          const baseChoice =
            nationBases.find(b => b.id === preferredBaseId) ||
            nationBases[newItems.length % Math.max(1, nationBases.length)];
          const ringIdx = newItems.length;
          const angle = ringIdx * 1.9;
          const offLat = ringIdx === 0 ? 0.032 : Math.sin(angle) * 0.045;
          const offLng = ringIdx === 0 ? -0.04 : Math.cos(angle) * 0.05;
          const newId = `sys-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
          newItems.push({
            id: newId,
            system,
            selectedMissile,
            missilesPurchased: initialAmmo,
            x: 35 + Math.random() * 30,
            y: 55 + Math.random() * 25,
            lat: baseChoice ? Number((baseChoice.lat + offLat).toFixed(4)) : undefined,
            lng: baseChoice ? Number((baseChoice.lng + offLng).toFixed(4)) : undefined,
            stationedBaseId: baseChoice?.id,
            stationedBaseName: baseChoice?.name,
          });
        }
        
        if (syncMap) {
          const finalCount = newItems.filter(x => x.system.id === systemId).length;
          setGroupQuantities(g => ({ ...g, [systemId]: finalCount }));
        }
        
        return newItems;
      } else {
        const keepCount = Math.max(0, targetQty);
        const thisSystemKept = currentItems.slice(0, keepCount);
        
        if (syncMap) {
          setGroupQuantities(g => ({ ...g, [systemId]: keepCount }));
        }
        
        return [...otherItems, ...thisSystemKept];
      }
    });
  };

  const addDefenceBattery = (system: DefenceItem) => {
    const existingGroup = defenderProcured.filter(item => item.system.id === system.id);
    if (existingGroup.length > 0) {
      adjustGroupQuantity(system.id, existingGroup.length + 1);
      return;
    }

    const selectedMissile = getBatteryDefaultMissile(system);
    const initialAmmo = system.category === 'RADAR' ? 0 : (system.defaultAmmo ?? 8);
    const unitCost = system.batteryCost + (system.category === 'RADAR' ? 0 : Math.max(0, initialAmmo - (system.defaultAmmo ?? 8)) * selectedMissile.cost);
    if (defenderTotalSpent + unitCost > defenderBudget) return;

    const nationBases = getAirbasesForNation(defenderNation);
    const preferredBaseId = attackerProcured[0]?.targetBaseId || pendingTargetBase?.id;
    const baseChoice =
      nationBases.find(b => b.id === preferredBaseId) ||
      nationBases[defenderProcured.length % Math.max(1, nationBases.length)];
    const ringIdx = defenderProcured.length;
    const angle = ringIdx * 1.9;
    const offLat = ringIdx === 0 ? 0.032 : Math.sin(angle) * 0.045;
    const offLng = ringIdx === 0 ? -0.04 : Math.cos(angle) * 0.05;
    const newId = `sys-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    const newBattery: SelectedDefence = {
      id: newId,
      system,
      selectedMissile,
      missilesPurchased: initialAmmo,
      x: 42 + Math.random() * 16,
      y: 66 + Math.random() * 14,
      lat: baseChoice ? Number((baseChoice.lat + offLat).toFixed(4)) : undefined,
      lng: baseChoice ? Number((baseChoice.lng + offLng).toFixed(4)) : undefined,
      stationedBaseId: baseChoice?.id,
      stationedBaseName: baseChoice?.name,
    };
    setDefenderProcured(prev => [...prev, newBattery]);
    setSelectedDefenderInstanceId(newId);
    setGroupQuantities(g => ({ ...g, [system.id]: 1 }));
  };

  const handleDeployDefenderOnBase = (base: TheaterAirbase) => {
    setDefenderProcured(prev => {
      if (prev.length === 0) return prev;
      const targetId =
        selectedDefenderInstanceId && prev.some(b => b.id === selectedDefenderInstanceId)
          ? selectedDefenderInstanceId
          : prev[prev.length - 1].id;
      return prev.map(b =>
        b.id === targetId
          ? {
              ...b,
              lat: base.lat,
              lng: base.lng,
              stationedBaseId: base.id,
              stationedBaseName: base.name,
            }
          : b
      );
    });
  };

  const handleDeployDefenderAtCoord = (coords: { lat: number; lng: number; label: string }) => {
    setDefenderProcured(prev => {
      if (prev.length === 0) return prev;
      const targetId =
        selectedDefenderInstanceId && prev.some(b => b.id === selectedDefenderInstanceId)
          ? selectedDefenderInstanceId
          : prev[prev.length - 1].id;
      return prev.map(b =>
        b.id === targetId
          ? {
              ...b,
              lat: coords.lat,
              lng: coords.lng,
              stationedBaseId: `custom-${coords.lat.toFixed(2)}-${coords.lng.toFixed(2)}`,
              stationedBaseName: coords.label,
            }
          : b
      );
    });
  };

  const setBatteryAmmo = (id: string, val: number | string) => {
    setDefenderProcured(prev => prev.map(battery => {
      if (battery.id !== id) return battery;
      const numericVal = val === '' ? 0 : Number(val);
      const currentAmmo = Number(battery.missilesPurchased) || 0;
      const costDiff = (Math.max(0, numericVal - (battery.system.defaultAmmo || 0)) - Math.max(0, currentAmmo - (battery.system.defaultAmmo || 0))) * battery.selectedMissile.cost;
      if (defenderTotalSpent + costDiff > defenderBudget) return battery;
      return { ...battery, missilesPurchased: val as any };
    }));
  };

  const adjustBatteryAmmo = (id: string, delta: number) => {
    setDefenderProcured(prev => prev.map(battery => {
      if (battery.id !== id) return battery;
      const currentAmmo = Number(battery.missilesPurchased) || 0;
      const nextAmmo = Math.max(0, currentAmmo + delta);
      const costDiff = (Math.max(0, nextAmmo - (battery.system.defaultAmmo || 0)) - Math.max(0, currentAmmo - (battery.system.defaultAmmo || 0))) * battery.selectedMissile.cost;
      if (defenderTotalSpent + costDiff > defenderBudget) return battery;
      return { ...battery, missilesPurchased: nextAmmo };
    }));
  };

  const changeGroupMissileType = (systemId: string, missileName: string) => {
    setDefenderProcured(prev => {
      const system = DEFENCE_CATALOG.find(s => s.id === systemId);
      if (!system) return prev;
      const opt = system.missileOptions?.find(o => o.name === missileName);
      if (!opt) return prev;

      const nextProcured = prev.map(item => {
        if (item.system.id !== systemId) return item;
        return { ...item, selectedMissile: opt };
      });

      const nextTotalSpent = nextProcured.reduce((sum, item) => sum + item.system.batteryCost + (item.selectedMissile.cost * Math.max(0, (Number(item.missilesPurchased) || 0) - (item.system.defaultAmmo || 0))), 0);
      if (nextTotalSpent > defenderBudget) return prev;
      return nextProcured;
    });
  };

  const removeDefenceBattery = (id: string) => {
    setDefenderProcured(prev => prev.filter(b => b.id !== id));
  };

  const updateBatteryPosition = (id: string, x: number, y: number) => {
    setDefenderProcured(prev => prev.map(b => b.id === id ? { ...b, x, y } : b));
  };

  const handleConfirmAttacker = () => {
    const hasInvalid = attackerProcured.some(item => {
      const count = Number(item.count);
      return isNaN(count) || count <= 0;
    });

    if (hasInvalid) {
      setWarning('Wrong entry of equipment detected! Removing zero/empty items from list...');
      
      const validList = attackerProcured.filter(item => {
        const count = Number(item.count);
        return !isNaN(count) && count > 0;
      });

      const cleanedList = validList.map(item => {
        const nextLoadout = { ...item.loadout };
        Object.keys(nextLoadout).forEach(wName => {
          const qty = Number(nextLoadout[wName]);
          if (isNaN(qty) || qty <= 0) {
            delete nextLoadout[wName];
          }
        });
        return { ...item, loadout: nextLoadout };
      });

      setAttackerProcured(cleanedList);

      setTimeout(() => {
        setWarning(null);
        if (cleanedList.length > 0) {
          setPhase('procure_defender');
        }
      }, 3000);
    } else {
      const cleanedList = attackerProcured.map(item => {
        const nextLoadout = { ...item.loadout };
        Object.keys(nextLoadout).forEach(wName => {
          const qty = Number(nextLoadout[wName]);
          if (isNaN(qty) || qty <= 0) {
            delete nextLoadout[wName];
          }
        });
        return { ...item, loadout: nextLoadout };
      });
      setAttackerProcured(cleanedList);
      setPhase('procure_defender');
    }
  };

  const handleConfirmDefender = () => {
    const invalidGroupIds = Object.keys(groupQuantities).filter(systemId => {
      const qty = groupQuantities[systemId];
      return qty === '' || Number(qty) <= 0;
    });

    const hasInvalidAmmo = defenderProcured.some(battery => {
      if (battery.system.category === 'RADAR') return false;
      const ammo = Number(battery.missilesPurchased);
      return isNaN(ammo) || ammo <= 0;
    });

    const hasInvalidGroup = invalidGroupIds.length > 0;

    if (hasInvalidGroup || hasInvalidAmmo) {
      setWarning('Wrong entry of equipment detected! Removing zero/empty items from list...');

      const nextGroupQuantities = { ...groupQuantities };
      invalidGroupIds.forEach(id => {
        delete nextGroupQuantities[id];
      });
      setGroupQuantities(nextGroupQuantities);

      const validDefender = defenderProcured.filter(battery => {
        const isGroupInvalid = invalidGroupIds.includes(battery.system.id);
        if (isGroupInvalid) return false;

        if (battery.system.category === 'RADAR') return true;
        const ammo = Number(battery.missilesPurchased);
        return !isNaN(ammo) && ammo > 0;
      });

      const cleanedDefender = validDefender.map(battery => ({
        ...battery,
        missilesPurchased: Number(battery.missilesPurchased) || 0
      }));

      setDefenderProcured(cleanedDefender);

      setTimeout(() => {
        setWarning(null);
        if (cleanedDefender.length > 0) {
          initSimulationState(cleanedDefender);
        }
      }, 3000);
    } else {
      const cleanedDefender = defenderProcured.map(battery => ({
        ...battery,
        missilesPurchased: Number(battery.missilesPurchased) || 0
      }));
      setDefenderProcured(cleanedDefender);
      initSimulationState(cleanedDefender);
    }
  };

  const initSimulationState = (
    overrideDefenderList?: SelectedDefence[],
    overrideAttackerList?: SelectedThreat[]
  ) => {
    const attackerListToUse = overrideAttackerList || attackerProcured;
    const rawDefenders = overrideDefenderList || defenderProcured;

    // Determine primary defended hub: priority to base chosen by attacker targets or stationed defenders
    const primaryTargetId = attackerListToUse[0]?.targetBaseId || rawDefenders[0]?.stationedBaseId;
    const defNationBases = getAirbasesForNation(defenderNation);
    const attNationBases = getAirbasesForNation(attackerNation);
    const selectedAirbase =
      findTheaterAirbaseById(primaryTargetId) ||
      defNationBases[0] ||
      getAirbasesForNation('india')[0];

    setTargetAirbase(selectedAirbase);
    targetAirbaseRef.current = selectedAirbase;

    const targetCoords = { x: 50, y: 80 };
    targetCoordsRef.current = targetCoords;

    setSimTime(0);
    simTimeRef.current = 0;
    setSimLogs([
      { time: 0, message: `[SYS] Air Defense Kinetic Engine engaged (${NATION_META[attackerNation].shortCode} vs ${NATION_META[defenderNation].shortCode}). Primary Sector: ${selectedAirbase.name}.`, type: 'INFO' },
      { time: 0, message: '[RADAR] Active AESA Surveillance radars operational.', type: 'INFO' }
    ]);
    setLeakerCount(0);
    setHitCount(0);
    setFellShortCount(0);
    setSpentDefenderMissilesCost(0);
    setEngagements([]);
    radarSweepAnglesRef.current = {};
    radarBonusActiveRef.current = {};
    radarCuedKillsRef.current = {};
    interceptorRadarCueRef.current = {};
    batteryNextFireTimeRef.current = {};
    explosionsRef.current = [];

    // Convert defender coordinates relative to primary anchor for 3D while preserving exact true GPS (lat, lng)
    const defenderListToUse = rawDefenders.map(battery => {
      const defLat = battery.lat ?? selectedAirbase.lat;
      const defLng = battery.lng ?? selectedAirbase.lng;
      const localXY = latLngToLocalSim(defLat, defLng, selectedAirbase.lat, selectedAirbase.lng);
      return {
        ...battery,
        lat: defLat,
        lng: defLng,
        x: Math.max(8, Math.min(92, localXY.x)),
        y: Math.max(12, Math.min(92, localXY.y)),
        initialMissilesPurchased: Number(battery.missilesPurchased) || 0,
        ballisticFiredCount: 0,
      };
    });
    defenderProcuredRef.current = defenderListToUse;

    // Populate visual threats with exact attacker launch coordinates -> Assigned Defender Target Base & Max Range cutoff
    const threatList: VisualThreat[] = [];
    let tIndex = 0;
    attackerListToUse.forEach((item, idx) => {
      const itemCount = Number(item.count) || 0;
      const fallbackLaunch = attNationBases[idx % Math.max(1, attNationBases.length)] || {
        lat: 32.048,
        lng: 72.665,
        name: 'Forward Launch Sector',
      };
      const launchLat = item.launchLat ?? fallbackLaunch.lat;
      const launchLng = item.launchLng ?? fallbackLaunch.lng;
      const targetLat = item.targetLat ?? selectedAirbase.lat;
      const targetLng = item.targetLng ?? selectedAirbase.lng;
      const targetName = item.targetBaseName ?? selectedAirbase.name;
      const maxRangeKm = item.maxRangeKm ?? getThreatRealRangeKm(item.threat.name, item.threat.type);

      for (let i = 0; i < itemCount; i++) {
        // Small lateral spread for multiple salvo units while keeping launch inside Pakistan
        const spreadLat = launchLat + (i - (itemCount - 1) / 2) * 0.04;
        const spreadLng = launchLng + ((i % 3) - 1) * 0.03;
        const totalDistKm = Math.max(20, haversineKm(spreadLat, spreadLng, targetLat, targetLng));

        const startLocal = latLngToLocalSim(spreadLat, spreadLng, selectedAirbase.lat, selectedAirbase.lng);
        const endLocal = latLngToLocalSim(targetLat, targetLng, selectedAirbase.lat, selectedAirbase.lng);

        const loadoutStatus: { [wName: string]: { fired: number, total: number, weapon: WeaponItem } } = {};
        if (item.threat.weaponsCatalog) {
          item.threat.weaponsCatalog.forEach(w => {
            const qty = Number(item.loadout[w.name]) || 0;
            if (qty > 0) {
              loadoutStatus[w.name] = {
                fired: 0,
                total: qty,
                weapon: w
              };
            }
          });
        }

        threatList.push({
          id: `t-${item.threat.id}-${tIndex++}`,
          threat: item.threat,
          startX: Math.max(4, Math.min(96, startLocal.x)),
          startY: Math.max(4, Math.min(96, startLocal.y)),
          x: Math.max(4, Math.min(96, startLocal.x)),
          y: Math.max(4, Math.min(96, startLocal.y)),
          targetX: Math.max(4, Math.min(96, endLocal.x)),
          targetY: Math.max(4, Math.min(96, endLocal.y)),
          startLat: spreadLat,
          startLng: spreadLng,
          lat: spreadLat,
          lng: spreadLng,
          targetLat,
          targetLng,
          targetBaseId: item.targetBaseId || selectedAirbase.id,
          targetBaseName: targetName,
          maxRangeKm,
          flownKm: 0,
          fellShort: false,
          initialDistance: totalDistKm,
          distanceToTarget: totalDistKm,
          currentAlt: calculatePhysicalAltitude(item.threat, 0),
          progress: 0,
          isDead: false,
          isLeaked: false,
          detected: false,
          isReturning: false,
          retreated: false,
          loadoutStatus,
        });
      }
    });

    setThreatCountTotal(threatList.length);
    visualThreatsRef.current = threatList;
    visualInterceptorsRef.current = [];
    setPhase('simulate');
    setIsPlaying(false);
    setSimTime(0);
    simTimeRef.current = 0;
    setSimLoadStage('loading');
    setCountdownSec(null);
    setCountdownMessage('SYNCHRONIZING DEFENSE RADARS & TARGET GEODESICS...');
  };

  // Apple Instant Wargame Scenarios: 1-click battle loadouts
  const loadQuickScenario = (presetKey: 'iron_shield' | 'hypersonic' | 'drone_swarm') => {
    setActiveScenario(presetKey);
    setHitCount(0);
    setLeakerCount(0);
    setSimLogs([]);
    setSimTime(0);
    simTimeRef.current = 0;

    let presetAttackers: SelectedThreat[] = [];
    let presetDefenders: SelectedDefence[] = [];

    const attBases = getAirbasesForNation(attackerNation);
    const defBases = getAirbasesForNation(defenderNation);
    const src1 = attBases[0] || { lat: 32.048, lng: 72.665, name: 'Forward Launch Origin 1' };
    const src2 = attBases[1] || src1;
    const dst1 = defBases[0];

    const mkPresetThreat = (id: string, threat: ThreatItem, count: number, srcBase = src1): SelectedThreat => ({
      id,
      threat,
      count,
      loadout: {},
      maxRangeKm: getThreatRealRangeKm(threat.name, threat.type),
      launchLat: srcBase.lat,
      launchLng: srcBase.lng,
      launchLabel: srcBase.name,
      targetBaseId: dst1.id,
      targetBaseName: dst1.name,
      targetLat: dst1.lat,
      targetLng: dst1.lng,
    });

    const mkPresetDefender = (id: string, system: DefenceItem, missilesPurchased: number, x: number, y: number, baseIdx = 0): SelectedDefence => {
      const b = defBases[baseIdx % Math.max(1, defBases.length)] || dst1;
      // Dispersal perimeter offset (~4-6km around base so multi-battery shields don't stack on top of center beacon)
      const angle = baseIdx * 2.1;
      const offsetLat = baseIdx === 0 ? 0.035 : Math.sin(angle) * 0.045;
      const offsetLng = baseIdx === 0 ? -0.045 : Math.cos(angle) * 0.05;
      return {
        id,
        system,
        missilesPurchased,
        x,
        y,
        lat: Number((b.lat + offsetLat).toFixed(4)),
        lng: Number((b.lng + offsetLng).toFixed(4)),
        stationedBaseId: b.id,
        stationedBaseName: b.name,
        isDestroyed: false,
        selectedMissile: getBatteryDefaultMissile(system),
      };
    };

    if (presetKey === 'iron_shield') {
      const fighter = THREAT_CATALOG.find(t => t.type === 'FIGHTER') || THREAT_CATALOG[0];
      const cruise = THREAT_CATALOG.find(t => t.type === 'CRUISE') || THREAT_CATALOG[1];
      const uav = THREAT_CATALOG.find(t => t.type === 'UAV') || THREAT_CATALOG[2];

      presetAttackers = [
        mkPresetThreat(`threat-p1-${Date.now()}`, fighter, 2, src1),
        mkPresetThreat(`threat-p2-${Date.now()}`, cruise, 4, src2),
        mkPresetThreat(`threat-p3-${Date.now()}`, uav, 3, src1),
      ];

      const primarySam =
        defenderNation === 'pakistan'
          ? DEFENCE_CATALOG.find(d => d.name.includes('HQ-9')) || DEFENCE_CATALOG.find(d => d.category === 'LONG_RANGE') || DEFENCE_CATALOG[0]
          : defenderNation === 'china'
            ? DEFENCE_CATALOG.find(d => d.name.includes('HQ-9C') || d.name.includes('HQ-9B')) || DEFENCE_CATALOG.find(d => d.category === 'LONG_RANGE') || DEFENCE_CATALOG[0]
            : DEFENCE_CATALOG.find(d => d.id === 'india_s400' || d.category === 'LONG_RANGE') || DEFENCE_CATALOG[0];
      const mrsam =
        defenderNation === 'pakistan'
          ? DEFENCE_CATALOG.find(d => d.name.includes('HQ-16')) || DEFENCE_CATALOG.find(d => d.category === 'MEDIUM_RANGE') || DEFENCE_CATALOG[1]
          : DEFENCE_CATALOG.find(d => d.id === 'india_akash' || d.category === 'MEDIUM_RANGE') || DEFENCE_CATALOG[1];
      const radar = DEFENCE_CATALOG.find(d => d.category === 'RADAR') || DEFENCE_CATALOG[DEFENCE_CATALOG.length - 1];

      presetDefenders = [
        mkPresetDefender(`def-p1-${Date.now()}`, primarySam, 16, 48, 65, 0),
        mkPresetDefender(`def-p2-${Date.now()}`, mrsam, 12, 38, 72, 0),
        mkPresetDefender(`def-p3-${Date.now()}`, mrsam, 12, 62, 72, 1),
        mkPresetDefender(`def-p4-${Date.now()}`, radar, 0, 50, 60, 0),
      ];
    } else if (presetKey === 'hypersonic') {
      const ballistic = THREAT_CATALOG.find(t => t.type === 'BALLISTIC') || THREAT_CATALOG[0];
      const hypersonic = THREAT_CATALOG.find(t => t.type === 'HYPERSONIC' || t.speed > 5) || THREAT_CATALOG[0];

      presetAttackers = [
        mkPresetThreat(`threat-h1-${Date.now()}`, ballistic, 3, src2),
        mkPresetThreat(`threat-h2-${Date.now()}`, hypersonic, 2, src1),
      ];

      const abm =
        defenderNation === 'china'
          ? DEFENCE_CATALOG.find(d => d.name.includes('HQ-19')) || DEFENCE_CATALOG.find(d => d.name.includes('HQ-9C')) || DEFENCE_CATALOG[0]
          : DEFENCE_CATALOG.find(d => d.name.includes('THAAD') || d.name.includes('S-500') || d.name.toLowerCase().includes('prithvi')) || DEFENCE_CATALOG[0];
      const longSam = DEFENCE_CATALOG.find(d => d.name.includes('S-400') || d.name.includes('HQ-9C') || d.name.includes('Patriot PAC-3')) || DEFENCE_CATALOG[0];
      const radar = DEFENCE_CATALOG.find(d => d.category === 'RADAR') || DEFENCE_CATALOG[DEFENCE_CATALOG.length - 1];

      presetDefenders = [
        mkPresetDefender(`def-h1-${Date.now()}`, abm, 12, 50, 70, 0),
        mkPresetDefender(`def-h2-${Date.now()}`, longSam, 16, 42, 64, 0),
        mkPresetDefender(`def-h3-${Date.now()}`, radar, 0, 50, 58, 0),
      ];
    } else {
      const uav = THREAT_CATALOG.find(t => t.type === 'UAV') || THREAT_CATALOG[0];
      const cruise = THREAT_CATALOG.find(t => t.type === 'CRUISE') || THREAT_CATALOG[1];

      presetAttackers = [
        mkPresetThreat(`threat-d1-${Date.now()}`, uav, 8, src1),
        mkPresetThreat(`threat-d2-${Date.now()}`, cruise, 2, src2),
      ];

      const qrsam = DEFENCE_CATALOG.find(d => d.name.toLowerCase().includes('qrsam') || d.category === 'SHORT_RANGE') || DEFENCE_CATALOG[1];
      const vshorad = DEFENCE_CATALOG.find(d => d.category === 'VERY_SHORT_RANGE') || DEFENCE_CATALOG[2];
      const radar = DEFENCE_CATALOG.find(d => d.category === 'RADAR') || DEFENCE_CATALOG[DEFENCE_CATALOG.length - 1];

      presetDefenders = [
        mkPresetDefender(`def-d1-${Date.now()}`, qrsam, 16, 45, 68, 0),
        mkPresetDefender(`def-d2-${Date.now()}`, vshorad, 20, 55, 70, 0),
        mkPresetDefender(`def-d3-${Date.now()}`, radar, 0, 50, 62, 0),
      ];
    }

    setAttackerProcured(presetAttackers);
    setDefenderProcured(presetDefenders);
    initSimulationState(presetDefenders, presetAttackers);
  };

  // Handle 3D Canvas / 2D Canvas ready callback
  const handleSceneReady = useCallback(() => {
    setSimLoadStage((prev) => {
      if (prev === 'loading') {
        return 'countdown';
      }
      return prev;
    });
  }, []);

  // When entering simulate in 2D mode, or if 3D scene takes >1000ms to compile shaders, start countdown
  useEffect(() => {
    if (phase === 'simulate' && simLoadStage === 'loading') {
      const delay = (simViewMode === '2d' || simViewMode === 'map' || simViewMode === 'cockpit') ? 250 : 1000;
      const timer = setTimeout(() => {
        handleSceneReady();
      }, delay);
      return () => clearTimeout(timer);
    }
  }, [phase, simViewMode, simLoadStage, handleSceneReady]);

  // Tactical pre-battle countdown sequence: 3... 2... 1... ENGAGE!
  useEffect(() => {
    if (phase !== 'simulate' || simLoadStage !== 'countdown') return;

    setCountdownSec(3);
    setCountdownMessage('TACTICAL DEFENSE NETWORK ONLINE • ACQUIRING THREAT VECTORS');

    const t1 = setTimeout(() => {
      setCountdownSec(2);
      setCountdownMessage('AESA SURVEILLANCE RADARS TRACKING • INTERCEPTOR BATTERIES ARMED');
    }, 750);

    const t2 = setTimeout(() => {
      setCountdownSec(1);
      setCountdownMessage('AIRSPACE INTRUSION CONFIRMED • MISSILE WARNING ACTIVE');
    }, 1500);

    const t3 = setTimeout(() => {
      setCountdownSec(0);
      setCountdownMessage('DEFENSE PERIMETER ENGAGED • INTERCEPTORS FREE');
    }, 2250);

    const t4 = setTimeout(() => {
      setSimLoadStage('active');
      setCountdownSec(null);
      simTimeRef.current = 0;
      setSimTime(0);
      setIsPlaying(true);
    }, 2900);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [phase, simLoadStage]);

  // Skip countdown / Engage immediately
  const handleSkipCountdown = () => {
    setSimLoadStage('active');
    setCountdownSec(null);
    simTimeRef.current = 0;
    setSimTime(0);
    setIsPlaying(true);
  };

  // Main simulation tick loop
  useEffect(() => {
    if (!isPlaying || phase !== 'simulate') return;

    const interval = setInterval(() => {
      const activeThreats = visualThreatsRef.current;
      const activeInterceptors = visualInterceptorsRef.current;
      const currentPlacements = defenderProcuredRef.current;
      const subSteps = Math.max(1, Math.round(simSpeed));

      for (let sub = 0; sub < subSteps; sub++) {
        simTimeRef.current += 1;

        // Advance radar sweep angles each tick (6 RPM = full rotation every 10 sim-seconds)
        const rotPeriodSec = 10;
        currentPlacements.forEach(p => {
          if (p.system.category === 'RADAR' && !p.isDestroyed) {
            const prev = radarSweepAnglesRef.current[p.id] ?? 0;
            radarSweepAnglesRef.current[p.id] = (prev + (2 * Math.PI / rotPeriodSec)) % (2 * Math.PI);
          }
        });

        // Attacker speed multipliers
        let speedModifier = 1.0;
        if (weather === 'CLOUDY') speedModifier = 0.9;
        if (weather === 'STORMY') speedModifier = 0.75;

        // 1. Move threats
        activeThreats.forEach(t => {
          if (t.isDead || t.isLeaked) return;

          // Speed in km/s: Mach * 0.34 (1s substep ensures zero fast-missile tunneling at 5x/10x)
          const speedInKmS = t.threat.speed * 0.34 * speedModifier;
          const distStep = speedInKmS;

        if (t.isReturning) {
          // Returning to base: distance to target increases
          const initDist = t.initialDistance ?? 200.0;
          const currentDistance = t.distanceToTarget ?? initDist;
          const nextDistance = Math.min(initDist, currentDistance + distStep);
          t.distanceToTarget = nextDistance;
          t.progress = initDist > 0 ? (initDist - nextDistance) / initDist : 0;
          t.currentAlt = calculatePhysicalAltitude(t.threat, t.progress, true);

          if (t.startLat !== undefined && t.startLng !== undefined && t.targetLat !== undefined && t.targetLng !== undefined) {
            const [lat, lng] = interpolateLatLng(t.startLat, t.startLng, t.targetLat, t.targetLng, t.progress);
            t.lat = lat;
            t.lng = lng;
          }

          const defaultTarget = targetCoordsRef.current || { x: 50, y: 80 };
          t.x = t.startX + ((t.targetX ?? defaultTarget.x) - t.startX) * t.progress;
          t.y = t.startY + ((t.targetY ?? defaultTarget.y) - t.startY) * t.progress;

          if (nextDistance >= initDist) {
            t.retreated = true;
            t.isDead = true;
            setSimLogs(prev => [...prev, {
              time: simTimeRef.current,
              message: `[RTB] Attacker ${t.threat.name} successfully returned to base and exited airspace.`,
              type: 'INFO'
            }]);
          }
          return;
        }

        // Advance flown distance & enforce authentic weapon maxRangeKm fall-short boundary
        t.flownKm = (t.flownKm ?? 0) + distStep;
        const currentDistance = t.distanceToTarget ?? 200.0;
        let nextDistance = Math.max(0.0, currentDistance - distStep);

        if (t.maxRangeKm && t.flownKm >= t.maxRangeKm && nextDistance > 1.0) {
          const hitFrac = Math.min(1, t.maxRangeKm / Math.max(1, t.initialDistance ?? t.maxRangeKm));
          if (t.startLat !== undefined && t.startLng !== undefined && t.targetLat !== undefined && t.targetLng !== undefined) {
            const [endLat, endLng] = interpolateLatLng(t.startLat, t.startLng, t.targetLat, t.targetLng, hitFrac);
            t.lat = endLat;
            t.lng = endLng;
          }
          const defaultTarget = targetCoordsRef.current || { x: 50, y: 80 };
          t.x = t.startX + ((t.targetX ?? defaultTarget.x) - t.startX) * hitFrac;
          t.y = t.startY + ((t.targetY ?? defaultTarget.y) - t.startY) * hitFrac;
          t.progress = hitFrac;
          t.distanceToTarget = nextDistance;
          t.fellShort = true;
          t.fellShortAtKm = Math.round(t.maxRangeKm);
          t.isDead = true;
          explosionsRef.current.push({
            id: `short-${t.id}`,
            x: t.x,
            y: t.y,
            lat: t.lat,
            lng: t.lng,
            alt: 0,
            progress: 0,
            createdAt: Date.now(),
          });
          setSimLogs(prev => [...prev, {
            time: simTimeRef.current,
            message: `[RANGE EXHAUSTED] ${t.threat.name} ran out of fuel at ${t.fellShortAtKm}km range (${nextDistance.toFixed(0)}km short of ${t.targetBaseName || 'target'}) — fell short!`,
            type: 'INFO',
          }]);
          return;
        }

        // Check if pure escort/air superiority fighter should establish CAP line at 100km
        const patrolRange = 100.0;
        const isAircraft = t.threat.type === 'FIGHTER' || t.threat.type === 'UAV';
        let isPureEscort = false;
        if (isAircraft && t.loadoutStatus && Object.keys(t.loadoutStatus).length > 0) {
          const hasUnfiredGroundStrike = Object.values(t.loadoutStatus).some((wStatus: any) => {
            return wStatus.weapon.set !== 2 && wStatus.fired < wStatus.total;
          });
          const isAirSuperiority = isAirSuperiorityJet(t.threat.name);
          const hasGroundStrikeAtAll = Object.values(t.loadoutStatus).some((wStatus: any) => {
            return wStatus.weapon.set !== 2;
          });
          if ((isAirSuperiority && !hasUnfiredGroundStrike) || !hasGroundStrikeAtAll) {
            isPureEscort = true;
          }
        }

        if (isPureEscort && nextDistance <= patrolRange && !t.isReturning) {
          if (!t.isPatrolling) {
            t.isPatrolling = true;
            (t as any).patrolDistance = nextDistance;
            setSimLogs(prev => [...prev, {
              time: simTimeRef.current,
              message: `[PATROL] Escort fighter ${t.threat.name} established Combat Air Patrol (CAP) line at ${nextDistance.toFixed(0)}km. Defending wingmen.`,
              type: 'INFO'
            }]);
          }
          nextDistance = (t as any).patrolDistance ?? nextDistance;
        }

        t.distanceToTarget = nextDistance;
        const initDist = t.initialDistance ?? 200.0;
        t.progress = initDist > 0 ? Math.min(1, (initDist - nextDistance) / initDist) : 1.0;
        t.currentAlt = calculatePhysicalAltitude(t.threat, t.progress, false);

        if (t.startLat !== undefined && t.startLng !== undefined && t.targetLat !== undefined && t.targetLng !== undefined) {
          const [lat, lng] = interpolateLatLng(t.startLat, t.startLng, t.targetLat, t.targetLng, t.progress);
          t.lat = lat;
          t.lng = lng;
        }

        const defaultTarget = targetCoordsRef.current || { x: 50, y: 80 };
        const baseX = t.startX + ((t.targetX ?? defaultTarget.x) - t.startX) * t.progress;
        const baseY = t.startY + ((t.targetY ?? defaultTarget.y) - t.startY) * t.progress;

        if (t.isPatrolling) {
          const angle = (simTimeRef.current * 0.1) % (2 * Math.PI);
          t.x = baseX + Math.cos(angle) * 2.0;
          t.y = baseY + Math.sin(angle) * 2.0;

          // Check if it should return to base because all strike packages have finished/dead/returning
          const activeStrikeThreats = activeThreats.some(other => {
            if (other.id === t.id || other.isDead || other.isLeaked || other.isReturning) return false;
            let otherIsEscort = false;
            if (other.loadoutStatus) {
              const hasGround = Object.values(other.loadoutStatus).some((w: any) => {
                return w.weapon.set !== 2;
              });
              const isAirSup = isAirSuperiorityJet(other.threat.name);
              otherIsEscort = isAirSup || !hasGround;
            }
            return !otherIsEscort;
          });

          if (!activeStrikeThreats) {
            t.isPatrolling = false;
            t.isReturning = true;
            setSimLogs(prev => [...prev, {
              time: simTimeRef.current,
              message: `[RTB] Escort fighter ${t.threat.name} returning to base (all strike wingmen resolved).`,
              type: 'INFO'
            }]);
          }
        } else {
          t.x = baseX;
          t.y = baseY;
        }

        // Check standoff launch condition for jets/UAVs
        if (t.loadoutStatus) {
          let hasGroundStrikePayloads = false;
          let hasUnfiredGroundStrikePayloads = false;

          Object.entries(t.loadoutStatus).forEach(([wName, wStatus]) => {
            const isA2A = wStatus.weapon.set === 2;

            if (isA2A) {
              // A2A missiles are reserved for defense/escort protection, never launched at the ground city target
              return;
            }

            hasGroundStrikePayloads = true;

            if (wStatus.fired < wStatus.total) {
              if (nextDistance <= wStatus.weapon.range) {
                // Spawn the fired payloads as individual entities starting at current jet position
                wStatus.fired = wStatus.total;
                for (let i = 0; i < wStatus.total; i++) {
                  const isAntiRad = wStatus.weapon.name.toLowerCase().includes('anti-radiation') || wStatus.weapon.name.toLowerCase().includes('harm') || wStatus.weapon.name.toLowerCase().includes('arm') || wStatus.weapon.name.includes('YJ-91') || wStatus.weapon.name.toLowerCase().includes('cm-400');
                  let targetBatteryId: string | undefined = undefined;
                  let targetX = targetCoordsRef.current?.x ?? 50;
                  let targetY = targetCoordsRef.current?.y ?? 80;
                  let payloadDistance = nextDistance;

                  if (isAntiRad) {
                    const activeRadars = currentPlacements.filter(b => b.system.category === 'RADAR' && !b.isDestroyed);
                    const activeOthers = currentPlacements.filter(b => b.system.category !== 'RADAR' && !b.isDestroyed);
                    const targetPool = activeRadars.length > 0 ? activeRadars : activeOthers;

                    if (targetPool.length > 0) {
                      const targetBattery = targetPool[Math.floor(Math.random() * targetPool.length)];
                      targetBatteryId = targetBattery.id;
                      targetX = targetBattery.x;
                      targetY = targetBattery.y;
                      const distPct = Math.sqrt(Math.pow(targetBattery.x - t.x, 2) + Math.pow(targetBattery.y - t.y, 2));
                      payloadDistance = distPct * 2.5;
                    }
                  }

                  activeThreats.push({
                    id: `t-pay-${t.id}-${wName}-${i}-${Date.now()}-${Math.random()}`,
                    threat: {
                      id: `payload-${t.threat.id}-${wName}-${i}-${Date.now()}`,
                      name: wStatus.weapon.name,
                      type: wStatus.weapon.type,
                      speed: wStatus.weapon.speed,
                      altitude: wStatus.weapon.altitude,
                      rcs: wStatus.weapon.rcs,
                      threatScore: t.threat.threatScore + 5,
                      cost: wStatus.weapon.cost,
                      color: '#f97316',
                    },
                    startX: t.x,
                    startY: t.y,
                    x: t.x,
                    y: t.y,
                    startLat: t.lat,
                    startLng: t.lng,
                    lat: t.lat,
                    lng: t.lng,
                    targetLat: targetBatteryId && currentPlacements.find(b => b.id === targetBatteryId)?.lat
                      ? currentPlacements.find(b => b.id === targetBatteryId)?.lat
                      : t.targetLat,
                    targetLng: targetBatteryId && currentPlacements.find(b => b.id === targetBatteryId)?.lng
                      ? currentPlacements.find(b => b.id === targetBatteryId)?.lng
                      : t.targetLng,
                    targetBaseId: t.targetBaseId,
                    targetBaseName: t.targetBaseName,
                    maxRangeKm: wStatus.weapon.range,
                    flownKm: 0,
                    fellShort: false,
                    targetX,
                    targetY,
                    targetBatteryId,
                    initialDistance: payloadDistance,
                    progress: 0,
                    isDead: false,
                    isLeaked: false,
                    detected: t.detected,
                    distanceToTarget: payloadDistance,
                  });
                }

                setSimLogs(prev => [...prev, {
                  time: simTimeRef.current,
                  message: `[LAUNCH] STANDOFF: ${t.threat.name} released ${wStatus.total}x ${wName} payload at range ${nextDistance.toFixed(0)}km`,
                  type: 'LAUNCH'
                }]);
              } else {
                hasUnfiredGroundStrikePayloads = true;
              }
            }
          });

          // If all configured ground-strike weapons are fired, the aircraft RTBs immediately (unless it's an air superiority fighter)
          if (hasGroundStrikePayloads && !hasUnfiredGroundStrikePayloads) {
            const isAirSuperiority = isAirSuperiorityJet(t.threat.name);
            if (isAirSuperiority) {
              if (!t.isPatrolling) {
                t.isPatrolling = true;
                (t as any).patrolDistance = nextDistance;
                setSimLogs(prev => [...prev, {
                  time: simTimeRef.current,
                  message: `[PATROL] Air superiority fighter ${t.threat.name} expended ground strike payloads. Transitioning to Combat Air Patrol at ${nextDistance.toFixed(0)}km to defend wingmen.`,
                  type: 'INFO'
                }]);
              }
            } else {
              t.isReturning = true;
              setSimLogs(prev => [...prev, {
                time: simTimeRef.current,
                message: `[RTB] ${t.threat.name} expended all ground strike payloads. Turning back to base.`,
                type: 'INFO'
              }]);
            }
          }
        }

        // If an aircraft has launched all of its missiles of all categories, it leaves (RTB).
        const hasAnyLoadout = t.loadoutStatus && Object.keys(t.loadoutStatus).length > 0;
        const allMissilesFired = isAircraft && hasAnyLoadout && Object.values(t.loadoutStatus || {}).every((wStatus: any) => wStatus.fired >= wStatus.total);
        if (allMissilesFired && !t.isReturning) {
          t.isReturning = true;
          t.isPatrolling = false;
          setSimLogs(prev => [...prev, {
            time: simTimeRef.current,
            message: `[RTB] ${t.threat.name} has expended all weapons across all categories. Returning to base.`,
            type: 'INFO'
          }]);
        }



        // Check if threat has reached HQ target or battery target
        if (!t.isReturning && nextDistance <= 0.01) {
          t.isLeaked = true;
          if (t.targetBatteryId) {
            const hitBattery = currentPlacements.find(b => b.id === t.targetBatteryId);
            if (hitBattery) {
              hitBattery.isDestroyed = true;
            }
            const batteryName = hitBattery ? hitBattery.system.name : 'Defender Unit';
            setSimLogs(prev => [...prev, {
              time: simTimeRef.current,
              message: `[IMPACT] SEAD HIT: Anti-radiation missile destroyed ${batteryName}`,
              type: 'BREACH'
            }]);
          } else {
            if (isAircraft && isPureEscort) {
              t.isReturning = true;
              t.distanceToTarget = 0.01;
              setSimLogs(prev => [...prev, {
                time: simTimeRef.current,
                message: `[RTB] Escort fighter ${t.threat.name} completed escort/defense patrol. Returning to base.`,
                type: 'INFO'
              }]);
            } else {
              setLeakerCount(prev => prev + 1);
              setSimLogs(prev => [...prev, {
                time: simTimeRef.current,
                message: `[BREACH] Attacker ${t.threat.name} impacted ${targetAirbaseRef.current?.name || 'Command HQ'}`,
                type: 'BREACH'
              }]);
            }
          }
        }
      });

      // 2. Detection & Locking checks (Real-World Radar Equation & 3D Slant Range)
      activeThreats.forEach(t => {
        if (!t.isDead && !t.isLeaked && !t.detected) {
          let lockingRadarName: string | null = null;
          let minSlantRangeKm = 9999;

          const detected = currentPlacements.some(placed => {
            if (placed.isDestroyed) return false;
            const jammingFactor = ecm === 'HIGH' ? 0.5 : ecm === 'LOW' ? 0.8 : 1.0;
            const rcs = Math.max(0.001, t.threat.rcs ?? 1.0);
            const isABMBattery = isABMCapableSystem(placed.system.name) || placed.system.category === 'RADAR';
            const isBallisticOrHypersonic = t.threat.type === 'BALLISTIC' || t.threat.type === 'HYPERSONIC';
            // Classical Radar Equation + IR/boost-plume ABM early warning cues
            const rcsFactor =
              isABMBattery && isBallisticOrHypersonic
                ? Math.max(0.92, Math.pow(rcs, 0.25))
                : Math.pow(rcs, 0.25);
            const radarInstrumentedRange = Math.max(
              placed.system.radarRange || placed.system.range,
              isABMBattery && isBallisticOrHypersonic ? (placed.selectedMissile?.range || placed.system.range) * 1.4 : 0
            );
            const maxDetectRangeKm = radarInstrumentedRange * rcsFactor * jammingFactor;

            // Earth Curvature Radar Horizon (Mast height ~30m)
            const targetAltMeters = t.currentAlt ?? t.threat.altitude ?? 1000;
            const horizonKm = 4.12 * (Math.sqrt(30) + Math.sqrt(Math.max(10, targetAltMeters)));
            const effectiveDetectRangeKm = Math.min(maxDetectRangeKm, horizonKm);

            // True 3D slant range from radar/battery to threat in kilometers (uses exact GPS Haversine when geo-placed)
            const groundDistKm =
              placed.lat !== undefined && placed.lng !== undefined && t.lat !== undefined && t.lng !== undefined
                ? haversineKm(placed.lat, placed.lng, t.lat, t.lng)
                : Math.hypot((placed.x - t.x) * 2.5, (placed.y - t.y) * 2.5);
            const altKm = targetAltMeters / 1000;
            const slantRangeKm = Math.hypot(groundDistKm, altKm);

            if (slantRangeKm <= effectiveDetectRangeKm) {
              if (slantRangeKm < minSlantRangeKm) {
                minSlantRangeKm = slantRangeKm;
                lockingRadarName = placed.system.name;
              }
              return true;
            }
            return false;
          });

          if (detected) {
            t.detected = true;
            setSimLogs(prev => [...prev, {
              time: simTimeRef.current,
              message: `[DETECT] ${t.threat.name} locked by ${lockingRadarName || 'Air Defense Radar'} — Slant Range: ${minSlantRangeKm.toFixed(0)}km, Flown: ${Math.round(t.flownKm ?? 0)}/${t.maxRangeKm ?? '--'}km, Mach ${t.threat.speed}, RCS: ${t.threat.rcs ?? 1}m²`,
              type: 'DETECTION'
            }]);
          }
        }
      });

      // 3. Defender firing logical tick (Shoot-Shoot 2-missile salvos & Shoot-Look-Shoot re-engagement)
      currentPlacements.forEach(placed => {
        if (placed.system.category === 'RADAR' || placed.missilesPurchased <= 0 || placed.isDestroyed) return;
        if (simTimeRef.current < (batteryNextFireTimeRef.current[placed.id] ?? 0)) return;

        const isModern = isModernIntegratedSAM(placed.system.name);
        const hasStandAloneRadarsInScenario = currentPlacements.some(p => p.system.category === 'RADAR');
        const activeExternalRadars = currentPlacements.filter(p => p.system.category === 'RADAR' && !p.isDestroyed).length;
        const activeModernADSystems = currentPlacements.filter(
          p => p.id !== placed.id && !p.isDestroyed && p.system.category !== 'RADAR' && isModernIntegratedSAM(p.system.name)
        ).length;

        // If external radar systems were destroyed, legacy non-autonomous SAMs cannot engage alone
        if (hasStandAloneRadarsInScenario && activeExternalRadars === 0) {
          if (!isModern || activeModernADSystems === 0) {
            return;
          }
        }

        let targetThreat: VisualThreat | null = null;
        let bestTargetScore = Infinity;

        const isModernSAM = isModernIntegratedSAM(placed.system.name);
        const isABM = isABMCapableSystem(placed.system.name);

        // Shared engagement rule: Shoot-Shoot (2 missiles/target on inbound threats to airbases)
        const getDoctrineSalvo = (threatType: string, threatSpeed: number): { salvoPerSAM: number; maxSAMs: number } => {
          if (!isModernSAM) return { salvoPerSAM: 2, maxSAMs: 2 };
          switch (threatType) {
            case 'UAV':
            case 'SWARM':
            case 'ROCKET':
            case 'LOITERING_MUNITION':
            case 'GLIDE_BOMB':
              return { salvoPerSAM: 1, maxSAMs: 2 };
            case 'FIGHTER':
            case 'BOMBER':
            case 'ATTACK_HELICOPTER':
              return { salvoPerSAM: 2, maxSAMs: 2 };
            case 'CRUISE':
            case 'TACTICAL':
            case 'TACTICAL_MISSILE':
              return threatSpeed >= 3.0
                ? { salvoPerSAM: 2, maxSAMs: 3 }
                : { salvoPerSAM: 2, maxSAMs: 2 };
            case 'BALLISTIC':
              return threatSpeed >= 7.0
                ? { salvoPerSAM: 2, maxSAMs: 4 }
                : { salvoPerSAM: 2, maxSAMs: 3 };
            case 'HYPERSONIC':
              return { salvoPerSAM: threatSpeed >= 10 ? 3 : 2, maxSAMs: 4 };
            default:
              return { salvoPerSAM: 2, maxSAMs: 2 };
          }
        };

        const _totalMissiles = currentPlacements
          .filter(p => !p.isDestroyed && p.system.category !== 'RADAR')
          .reduce((sum, p) => sum + (Number(p.missilesPurchased) || 0), 0);
        const _activeThreats = activeThreats.filter(t => !t.isDead && !t.isLeaked && t.detected).length;
        const _ammoRatio = _activeThreats > 0 ? _totalMissiles / _activeThreats : 99;

        // Only conserve if ammo reserve drops near empty (<1.8 missiles per inbound target)
        const _consLevel = _ammoRatio <= 1.0 ? 2 : _ammoRatio <= 1.8 ? 1 : 0;

        const getEffectiveSalvo = (threatType: string, threatSpeed: number): number => {
          const { salvoPerSAM } = getDoctrineSalvo(threatType, threatSpeed);
          if (_consLevel === 2) {
            const hiPri = threatType === 'BALLISTIC' || threatType === 'HYPERSONIC' || (threatType === 'CRUISE' && threatSpeed >= 3.0);
            return hiPri ? Math.min(2, salvoPerSAM) : 1;
          }
          if (_consLevel === 1) return Math.min(2, salvoPerSAM);
          return salvoPerSAM;
        };

        for (const t of activeThreats) {
          if (!t.detected || t.isDead || t.isLeaked || t.fellShort) continue;

          let capability = getMissileThreatMultiplier(placed.selectedMissile.name, t.threat.type);
          if (capability === undefined) {
            const sysKey = findSystemKey(placed.system.name);
            if (sysKey && SYSTEM_THREAT_MULTIPLIERS[sysKey]) {
              const sharedThreatType = mapLocalThreatToShared(t.threat.type);
              capability = SYSTEM_THREAT_MULTIPLIERS[sysKey][sharedThreatType];
            }
          }
          if (capability === 0.0) continue;

          // Keep strategic long-range ABMs from wasting interceptors on slow UAV swarms when SHORAD exists
          if (isABM && t.threat.type === 'SWARM') {
            const otherSAMsActive = currentPlacements.some(
              p => p.id !== placed.id && !isABMCapableSystem(p.system.name) && p.system.category !== 'RADAR' && !p.isDestroyed && p.missilesPurchased > 0
            );
            if (otherSAMsActive) {
              const isFinalStage = t.distanceToTarget !== undefined && t.distanceToTarget <= 45;
              const noOneFiring = !activeInterceptors.some(i => !i.isDead && i.targetId === t.id);
              if (!(isFinalStage && noOneFiring)) continue;
            }
          }

          if (t.threat.type === 'BALLISTIC') {
            const isLegacyNonABM =
              (placed.system.name.includes('Akash') && !placed.system.name.includes('Akash-NG')) ||
              placed.system.name.includes('Pechora');
            if (isLegacyNonABM) {
              const teamedWithABM = currentPlacements.some(
                p => p.id !== placed.id && isABMCapableSystem(p.system.name) && !p.isDestroyed && p.missilesPurchased > 0
              );
              if (teamedWithABM) {
                const limit = Math.ceil((placed.initialMissilesPurchased ?? 0) * 0.1);
                if ((placed.ballisticFiredCount ?? 0) >= limit) continue;
              }
            }
          }

          const targetAltMeters = t.currentAlt ?? t.threat.altitude ?? 1000;

          // Weapon Engagement Zone (WEZ): 3D Slant Range Verification (Haversine GPS in theater mode)
          const groundDistKm =
            placed.lat !== undefined && placed.lng !== undefined && t.lat !== undefined && t.lng !== undefined
              ? haversineKm(placed.lat, placed.lng, t.lat, t.lng)
              : Math.hypot((placed.x - t.x) * 2.5, (placed.y - t.y) * 2.5);
          const altKm = targetAltMeters / 1000;
          const slantRangeKm = Math.hypot(groundDistKm, altKm);

          if (slantRangeKm > placed.selectedMissile.range) {
            continue;
          }

          // Weapon Engagement Zone (WEZ): 3D Altitude Envelope (with predictive terminal dive gate for endo-ABMs)
          let altPermitted =
            targetAltMeters >= placed.selectedMissile.minAlt && targetAltMeters <= placed.selectedMissile.maxAlt;
          if (!altPermitted && (t.threat.type === 'BALLISTIC' || t.threat.type === 'HYPERSONIC') && !t.isReturning) {
            const closingSpeedKmS = Math.max(0.5, (placed.selectedMissile.speed + t.threat.speed * 0.5) * 0.34);
            const tEstSec = Math.min(35, Math.max(6, groundDistKm / closingSpeedKmS));
            const projProgress = Math.min(
              0.98,
              t.progress + (t.threat.speed * 0.34 * tEstSec) / Math.max(20, t.initialDistance ?? 200)
            );
            const predictedAlt = calculatePhysicalAltitude(t.threat, projProgress, false);
            if (predictedAlt >= placed.selectedMissile.minAlt && predictedAlt <= placed.selectedMissile.maxAlt) {
              altPermitted = true;
            }
          }
          if (!altPermitted) continue;

          // Shoot-Shoot salvo gating: enforce at least 2 interceptors per threat when threats <= 3
          const activeThreatsCount = activeThreats.filter(oth => !oth.isDead && !oth.isLeaked && !oth.fellShort).length;
          const baseSalvoForGate = getEffectiveSalvo(t.threat.type, t.threat.speed);
          const effectiveSalvoForGate =
            activeThreatsCount <= 3 && t.threat.type !== 'UAV'
              ? Math.max(2, baseSalvoForGate)
              : baseSalvoForGate;
          const activeSalvoCount = activeInterceptors.filter(
            i => !i.isDead && !i.isA2A && i.targetId === t.id && i.batteryId === placed.id
          ).length;
          if (activeSalvoCount >= effectiveSalvoForGate) continue;

          const { maxSAMs } = getDoctrineSalvo(t.threat.type, t.threat.speed);
          const totalActiveOnTarget = activeInterceptors.filter(i => !i.isDead && !i.isA2A && i.targetId === t.id).length;
          const activeBatteryEngagements = new Set(
            activeInterceptors.filter(i => !i.isDead && !i.isA2A && i.targetId === t.id).map(i => i.batteryId)
          ).size;
          if (activeBatteryEngagements >= maxSAMs) continue;

          // Priority Score: Unengaged threats first (0 chasing -> +0, 1 chasing -> +120, >=2 -> +400), then closest/urgent
          const urgencyKm = t.distanceToTarget ?? slantRangeKm;
          const priorityScore = totalActiveOnTarget * 150 + urgencyKm * 0.6 + slantRangeKm * 0.4;
          if (priorityScore < bestTargetScore) {
            bestTargetScore = priorityScore;
            targetThreat = t;
          }
        }

        if (targetThreat) {
          const lockedTarget = targetThreat;
          const activeThreatsCount = activeThreats.filter(oth => !oth.isDead && !oth.isLeaked && !oth.fellShort).length;
          const baseSalvoCount = getEffectiveSalvo(lockedTarget.threat.type, lockedTarget.threat.speed);
          const desiredSalvoTotal =
            activeThreatsCount <= 3 && lockedTarget.threat.type !== 'UAV'
              ? Math.max(2, baseSalvoCount)
              : baseSalvoCount;
          const currentChasingCount = activeInterceptors.filter(
            i => !i.isDead && !i.isA2A && i.targetId === lockedTarget.id && i.batteryId === placed.id
          ).length;
          const neededForTarget = Math.max(0, desiredSalvoTotal - currentChasingCount);
          // Modern multi-channel phased-array batteries ripple-fire twin 2-missile salvo cleanly when threats arrive
          const maxBatchPerTick = isModernSAM && activeThreatsCount <= 3 ? 2 : 1;
          const missilesToFire = Math.min(placed.missilesPurchased, neededForTarget, maxBatchPerTick);
          if (missilesToFire <= 0) return;
          batteryNextFireTimeRef.current[placed.id] = simTimeRef.current + 1;

          const isAdvanced = isModernIntegratedSAM(placed.system.name) || isABMCapableSystem(placed.selectedMissile.name);

          // --- Radar Cueing Bonus ---
          let radarBonus = 0;
          if (isAdvanced) {
            const activeRadars = currentPlacements.filter(p => p.system.category === 'RADAR' && !p.isDestroyed).length;
            if (activeRadars >= 1) {
              // 8% for first radar, 3% for each additional
              radarBonus = 0.08 + (activeRadars - 1) * 0.03;
              if (simTimeRef.current % 10 === 0) {
                setSimLogs(prev => [...prev, {
                  time: simTimeRef.current,
                  message: `📡 RADAR CONNECTIVITY: ${activeRadars}x external radars boosting modern AD network by +${(radarBonus * 100).toFixed(0)}%!`,
                  type: 'DETECTION'
                }]);
              }
            }
          }

          // Launch salvo
          placed.missilesPurchased -= missilesToFire;
          setSpentDefenderMissilesCost(prev => prev + placed.selectedMissile.cost * missilesToFire);

          if (lockedTarget.threat.type === 'BALLISTIC' && placed.ballisticFiredCount !== undefined) {
            placed.ballisticFiredCount += missilesToFire;
          }

          const targetAlt = Math.round(lockedTarget.currentAlt ?? lockedTarget.threat.altitude);
          const initialSlantDist = Math.hypot(
            (lockedTarget.x - placed.x) * 2.5,
            (lockedTarget.y - placed.y) * 2.5,
            (targetAlt - 50) / 1000
          );

          // Record which SAM systems this radar is assisting
          if (radarBonus > 0) {
            currentPlacements.forEach(radarPlaced => {
              if (radarPlaced.system.category !== 'RADAR' || radarPlaced.isDestroyed) return;
              if (radarCuedKillsRef.current[radarPlaced.id]) {
                radarCuedKillsRef.current[radarPlaced.id].assistedSAMs.add(placed.system.name);
              }
            });
          }

          for (let s = 0; s < missilesToFire; s++) {
            let interceptAccuracy = placed.selectedMissile.accuracy;

            // Apply system/missile threat capability coefficient
            let coefficient = getMissileThreatMultiplier(placed.selectedMissile.name, lockedTarget.threat.type);
            if (coefficient === undefined) {
              const sysKey = findSystemKey(placed.system.name);
              if (sysKey && SYSTEM_THREAT_MULTIPLIERS[sysKey]) {
                const sharedThreatType = mapLocalThreatToShared(lockedTarget.threat.type);
                coefficient = SYSTEM_THREAT_MULTIPLIERS[sysKey][sharedThreatType];
              }
            }
            if (coefficient !== undefined) {
              interceptAccuracy = placed.selectedMissile.accuracy * coefficient;
            }

            // Apply ECM degradation
            if (ecm === 'LOW') interceptAccuracy -= isAdvanced ? 0.03 : 0.10;
            if (ecm === 'HIGH') interceptAccuracy -= isAdvanced ? 0.08 : 0.22;

            // Apply ARM radar attacked penalty
            if (hasStandAloneRadarsInScenario && currentPlacements.some(p => p.system.category === 'RADAR' && p.isDestroyed)) {
              if (activeExternalRadars > 0) {
                interceptAccuracy = interceptAccuracy * 0.70;
              } else if (activeModernADSystems > 0) {
                interceptAccuracy = interceptAccuracy * 0.40;
              }
            }

            // Small per-missile variance for realism (±2%)
            interceptAccuracy = Math.min(0.99, Math.max(0, interceptAccuracy + (Math.random() - 0.5) * 0.04));

            const intId = `int-${Date.now()}-${s}-${Math.random().toString(36).substr(2, 4)}`;
            if (radarBonus > 0) {
              const cuingRadarId = Object.keys(radarCuedKillsRef.current)[0];
              if (cuingRadarId) interceptorRadarCueRef.current[intId] = cuingRadarId;
            }
            const initBearingDeg =
              placed.lat !== undefined && placed.lng !== undefined && lockedTarget.lat !== undefined && lockedTarget.lng !== undefined
                ? computeCourseBearingDeg(placed.lat, placed.lng, lockedTarget.lat, lockedTarget.lng)
                : 0;

            activeInterceptors.push({
              id: intId,
              batteryId: placed.id,
              missileName: placed.selectedMissile.name,
              maxRangeKm: placed.selectedMissile.range,
              startX: placed.x,
              startY: placed.y,
              startAlt: 50,
              x: placed.x,
              y: placed.y,
              lat: placed.lat,
              lng: placed.lng,
              startLat: placed.lat,
              startLng: placed.lng,
              alt: 50,
              initialSlantDist,
              flightTime: -s * 0.45,
              flownKm: 0,
              minDist3DKm: initialSlantDist,
              headingDeg: initBearingDeg,
              targetId: lockedTarget.id,
              progress: 0,
              accuracy: interceptAccuracy,
              isDead: false,
              color: placed.system.color,
              speed: placed.selectedMissile.speed,
            });
          }

          setSimLogs(prev => [...prev, {
            time: simTimeRef.current,
            message: `[SALVO ${currentChasingCount + missilesToFire}/${desiredSalvoTotal}] ${placed.system.name} fired ${missilesToFire}x ${placed.selectedMissile.name} — Target: ${lockedTarget.threat.name} (${Math.round(lockedTarget.flownKm ?? 0)}km), Slant: ${initialSlantDist.toFixed(0)}km${radarBonus > 0 ? ` [Radar +${(radarBonus * 100).toFixed(0)}%]` : ''}`,
            type: 'LAUNCH'
          }]);
        }
      });

      // 4. Update interceptors
      activeInterceptors.forEach(interceptor => {
        if (interceptor.isDead) return;

        if (interceptor.isA2A) {
          // A2A Interceptor update: target is a SAM interceptor
          const targetSAM = activeInterceptors.find(sam => sam.id === interceptor.targetId && !sam.isDead && !sam.isA2A);
          if (!targetSAM) {
            interceptor.isDead = true;
            return;
          }

          const dx = targetSAM.x - interceptor.x;
          const dy = targetSAM.y - interceptor.y;
          const distPct = Math.sqrt(dx * dx + dy * dy);
          const stepPct = (interceptor.speed * 0.34) / 2.5;

          if (stepPct >= distPct) {
            interceptor.x = targetSAM.x;
            interceptor.y = targetSAM.y;
            interceptor.isDead = true;

            const hit = Math.random() < interceptor.accuracy;
            if (hit) {
              targetSAM.isDead = true;
              setSimLogs(prev => [...prev, {
                time: simTimeRef.current,
                message: `💥 A2A INTERCEPT: SAM interceptor destroyed in flight!`,
                type: 'INTERCEPT_SUCCESS'
              }]);
            } else {
              setSimLogs(prev => [...prev, {
                time: simTimeRef.current,
                message: `💨 A2A MISS: A2A missile missed the incoming SAM.`,
                type: 'INTERCEPT_FAIL'
              }]);
            }
          } else {
            interceptor.x += (dx / distPct) * stepPct;
            interceptor.y += (dy / distPct) * stepPct;
          }
          return;
        }

        const target = activeThreats.find(t => t.id === interceptor.targetId);
        if (!target || target.isDead || target.isLeaked) {
          interceptor.isDead = true;
          const battery = currentPlacements.find(b => b.id === interceptor.batteryId);
          if (battery) {
            setEngagements(prev => [
              ...prev,
              {
                systemId: battery.system.id,
                systemName: battery.system.name,
                threatType: target ? target.threat.type : 'UAV',
                success: false
              }
            ]);
          }
          return;
        }

        // --- A2A Self-defense logic ---
        const hasA2ASelfDefense = target.loadoutStatus && Object.values(target.loadoutStatus).some((wStatus: any) => wStatus.weapon.set === 2 && wStatus.fired < wStatus.total);
        if (hasA2ASelfDefense) {
          if (!(interceptor as any).a2aChecked) {
            (interceptor as any).a2aChecked = { bvr: false, sr: false };
          }

          const dx = target.x - interceptor.x;
          const dy = target.y - interceptor.y;
          const distanceInKm = Math.sqrt(dx * dx + dy * dy) * 2.5;

          // BVR range: 30km to 100km
          if (distanceInKm > 30 && distanceInKm <= 100 && !(interceptor as any).a2aChecked.bvr) {
            const a2a = getA2AMissile(target.loadoutStatus, 'BVR');
            if (a2a) {
              (interceptor as any).a2aChecked.bvr = true;
              a2a.status.fired++;
              const isModern = isAirSuperiorityJet(target.threat.name) || target.threat.name.includes('Block III') || target.threat.name.includes('Block 52+') || target.threat.name.includes('Rafale') || target.threat.name.includes('Su-30') || target.threat.name.includes('JF-17');
              const detectProb = isModern ? 0.85 : 0.60;

              // Spawn A2A interceptor targeting this SAM
              const a2aIntId = `a2a-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
              activeInterceptors.push({
                id: a2aIntId,
                startX: target.x,
                startY: target.y,
                x: target.x,
                y: target.y,
                targetId: interceptor.id,
                progress: 0,
                accuracy: 0.60,
                isDead: false,
                color: '#f59e0b', // Cyan for A2A
                speed: a2a.status.weapon.speed,
                isA2A: true,
              });

              setSimLogs(prev => [...prev, {
                time: simTimeRef.current,
                message: `✈️ A2A DEFENSE: ${target.threat.name} RWR locked SAM. Launched ${a2a.name} (BVR AAM) in self-defense!`,
                type: 'LAUNCH'
              }]);
            }
          }

          // SR range: <= 30km
          if (distanceInKm <= 30 && !(interceptor as any).a2aChecked.sr) {
            const a2a = getA2AMissile(target.loadoutStatus, 'SR');
            if (a2a) {
              (interceptor as any).a2aChecked.sr = true;
              a2a.status.fired++;

              // Spawn A2A interceptor targeting this SAM
              const a2aIntId = `a2a-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
              activeInterceptors.push({
                id: a2aIntId,
                startX: target.x,
                startY: target.y,
                x: target.x,
                y: target.y,
                targetId: interceptor.id,
                progress: 0,
                accuracy: 0.60,
                isDead: false,
                color: '#fbbf24', // Blue for SR A2A
                speed: a2a.status.weapon.speed,
                isA2A: true,
              });

              setSimLogs(prev => [...prev, {
                time: simTimeRef.current,
                message: `✈️ A2A DEFENSE: ${target.threat.name} visual contact on SAM. Launched ${a2a.name} (SR AAM) in self-defense!`,
                type: 'LAUNCH'
              }]);
            }
          }
        }

        // --- Escort Cover Intercept Logic ---
        if (!(interceptor as any).escortInterceptionChecked) {
          const escort = activeThreats.find(escortThreat => {
            if (escortThreat.isDead || escortThreat.isLeaked) return false;
            if (escortThreat.id === target.id) return false; // Self-defense logic already covers this target

            const escName = escortThreat.threat.name.toLowerCase();
            const isAirSuperiority = isAirSuperiorityJet(escName);
            if (!isAirSuperiority) return false;

            const a2a = getA2AMissile(escortThreat.loadoutStatus, 'BVR');
            if (!a2a) return false;

            // Distance from escort to SAM in Km
            const dx = escortThreat.x - interceptor.x;
            const dy = escortThreat.y - interceptor.y;
            const escortDist = Math.sqrt(dx * dx + dy * dy) * 2.5;

            // Escort is within BVR range to launch intercept
            return escortDist <= 100;
          });

          if (escort) {
            const a2a = getA2AMissile(escort.loadoutStatus, 'BVR');
            if (a2a) {
              (interceptor as any).escortInterceptionChecked = true;
              a2a.status.fired++;

              // Spawn A2A interceptor targeting this SAM
              const a2aIntId = `a2a-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
              activeInterceptors.push({
                id: a2aIntId,
                startX: escort.x,
                startY: escort.y,
                x: escort.x,
                y: escort.y,
                targetId: interceptor.id,
                progress: 0,
                accuracy: 0.60,
                isDead: false,
                color: '#f59e0b', // Cyan for BVR A2A
                speed: a2a.status.weapon.speed,
                isA2A: true,
              });

              setSimLogs(prev => [...prev, {
                time: simTimeRef.current,
                message: `🛡️ ESCORT COVER: Escort fighter ${escort.threat.name} locked SAM targeting wingman ${target.threat.name}. Launched ${a2a.name} (BVR AAM) to defend wingman!`,
                type: 'LAUNCH'
              }]);
            }
          }
        }

        // True 3D relative vector in kilometers (uses exact GPS Haversine when geo-anchored)
        const targetAltMeters = target.currentAlt ?? target.threat.altitude ?? 2000;
        const intAltMeters = interceptor.alt ?? 50;

        const hasGeo =
          interceptor.lat !== undefined &&
          interceptor.lng !== undefined &&
          target.lat !== undefined &&
          target.lng !== undefined;

        const groundDistKm = hasGeo
          ? haversineKm(interceptor.lat!, interceptor.lng!, target.lat!, target.lng!)
          : Math.hypot((target.x - interceptor.x) * 2.5, (target.y - interceptor.y) * 2.5);
        const dxKm = (target.x - interceptor.x) * 2.5;
        const dyKm = (target.y - interceptor.y) * 2.5;
        const dzKm = (targetAltMeters - intAltMeters) / 1000;
        const dist3DKm = Math.hypot(groundDistKm, dzKm);

        // Rocket booster acceleration curve: starts at 55% speed, reaches max Mach in 1.8 seconds (negative flightTime = twin ripple stagger)
        interceptor.flightTime = (interceptor.flightTime ?? 0) + 1;
        if (interceptor.flightTime < 0) return;

        const accelFactor = Math.min(1.0, 0.55 + 0.45 * (interceptor.flightTime / 1.8));
        const currentSpeedMach = interceptor.speed * accelFactor;
        const speedKmS = currentSpeedMach * 0.34;
        const stepKm = speedKmS;
        interceptor.flownKm = (interceptor.flownKm ?? 0) + stepKm;

        const triggerSelfDestruct = (reason: string) => {
          interceptor.isDead = true;
          explosionsRef.current.push({
            id: `sd-${Date.now()}-${Math.random()}`,
            x: interceptor.x,
            y: interceptor.y,
            lat: interceptor.lat,
            lng: interceptor.lng,
            alt: intAltMeters,
            progress: 0,
            createdAt: Date.now(),
            kind: 'self_destruct',
          });
          const battery = currentPlacements.find(b => b.id === interceptor.batteryId);
          if (battery) {
            setEngagements(prev => [
              ...prev,
              {
                systemId: battery.system.id,
                systemName: battery.system.name,
                threatType: target.threat.type,
                success: false,
              },
            ]);
          }
          setSimLogs(prev => [
            ...prev,
            {
              time: simTimeRef.current,
              message: `[SELF-DESTRUCT] ${interceptor.missileName || 'SAM'} (${reason}) against ${target.threat.name} — auto-detonated mid-air; AD re-engaging!`,
              type: 'INTERCEPT_FAIL',
            },
          ]);
        };

        // 1. Mid-Air Self-Destruct if target overtook/passed CPA, exceeded kinematic fuel range, or would force reverse chase
        if (interceptor.maxRangeKm && interceptor.flownKm > interceptor.maxRangeKm * 1.15) {
          triggerSelfDestruct('fuel / max range exhausted');
          return;
        }
        const prevMin = interceptor.minDist3DKm ?? dist3DKm;
        if (dist3DKm < prevMin) {
          interceptor.minDist3DKm = dist3DKm;
        } else if ((interceptor.flownKm ?? 0) > 2.5 && prevMin < 15 && dist3DKm > prevMin + Math.max(1.2, stepKm * 0.5)) {
          triggerSelfDestruct('target overshot CPA — no reverse pursuit');
          return;
        }
        // Only trigger reverse-chase aspect self-destruct when target is genuinely fleeing (RTB) or behind horizontal interceptor plane
        if ((interceptor.flownKm ?? 0) > 4.0 && interceptor.headingDeg !== undefined && hasGeo && groundDistKm > 15.0 && Math.abs(dzKm) < 35) {
          const bearingToTarget = computeCourseBearingDeg(interceptor.lat!, interceptor.lng!, target.lat!, target.lng!);
          const angDiff = Math.abs(((bearingToTarget - interceptor.headingDeg + 540) % 360) - 180);
          if (angDiff > 110) {
            triggerSelfDestruct(`aspect ${angDiff.toFixed(0)}° behind flight vector`);
            return;
          }
        }
        if (target.isReturning && (interceptor.prevDist3DKm ?? dist3DKm) < dist3DKm - 0.6 && (interceptor.flownKm ?? 0) > 3.0) {
          triggerSelfDestruct('target RTB / retreating — aborting reverse chase');
          return;
        }
        interceptor.prevDist3DKm = dist3DKm;

        // 2. Terminal Intercept & Fuze Check (wide sweep bubble covers relative target + interceptor closing distance per 1s step)
        const closingPerStepKm = target.threat.speed * 0.34 * speedModifier;
        const hitBubbleKm = Math.max(0.8, stepKm + closingPerStepKm * 0.55);
        if (stepKm >= dist3DKm || dist3DKm <= hitBubbleKm) {
          interceptor.x = target.x;
          interceptor.y = target.y;
          if (hasGeo) {
            interceptor.lat = target.lat;
            interceptor.lng = target.lng;
          }
          interceptor.alt = targetAltMeters;
          interceptor.isDead = true;

          const hits = Math.random() < interceptor.accuracy;
          const battery = currentPlacements.find(b => b.id === interceptor.batteryId);
          if (battery) {
            setEngagements(prev => [
              ...prev,
              {
                systemId: battery.system.id,
                systemName: battery.system.name,
                threatType: target.threat.type,
                success: hits,
              },
            ]);
          }

          if (hits) {
            target.isDead = true;
            setHitCount(prev => prev + 1);
            explosionsRef.current.push({
              id: `exp-${Date.now()}-${Math.random()}`,
              x: target.x,
              y: target.y,
              lat: target.lat,
              lng: target.lng,
              alt: targetAltMeters,
              progress: 0,
              createdAt: Date.now(),
              kind: 'kinetic',
            });
            const cuingRadarId = interceptorRadarCueRef.current[interceptor.id];
            if (cuingRadarId && radarCuedKillsRef.current[cuingRadarId]) {
              radarCuedKillsRef.current[cuingRadarId].cuedKills++;
            }
            delete interceptorRadarCueRef.current[interceptor.id];
            setSimLogs(prev => [
              ...prev,
              {
                time: simTimeRef.current,
                message: `[KILL] ${interceptor.missileName || 'SAM'} intercepted ${target.threat.name} at ${Math.round(target.flownKm ?? 0)}km flown — Slant: ${dist3DKm.toFixed(1)}km`,
                type: 'INTERCEPT_SUCCESS',
              },
            ]);
          } else {
            // Proximity miss -> warhead auto-self-destructs in mid-air rather than continuing tail chase
            explosionsRef.current.push({
              id: `sd-${Date.now()}-${Math.random()}`,
              x: target.x,
              y: target.y,
              lat: target.lat,
              lng: target.lng,
              alt: intAltMeters,
              progress: 0,
              createdAt: Date.now(),
              kind: 'self_destruct',
            });
            setSimLogs(prev => [
              ...prev,
              {
                time: simTimeRef.current,
                message: `[MISS • SELF-DESTRUCT] ${interceptor.missileName || 'SAM'} passed ${target.threat.name} & auto-detonated mid-air — battery launching follow-up!`,
                type: 'INTERCEPT_FAIL',
              },
            ]);
          }
        } else {
          // 3. Safe Horizontal-Clamped Lead-Pursuit Guidance (never leads past the interceptor-target midpoint)
          const threatSpeedKmS = target.threat.speed * 0.34 * speedModifier;
          const horizClosingKmS = Math.max(0.8, speedKmS + threatSpeedKmS);
          const tLeadSec = groundDistKm > 12 ? Math.min(2.2, (groundDistKm * 0.4) / horizClosingKmS) : 0;
          const projStepFrac =
            ((threatSpeedKmS * tLeadSec) / Math.max(20, target.initialDistance ?? 200)) * (target.isReturning ? -1 : 1);
          const leadProgress = Math.max(0, Math.min(0.99, (target.progress ?? 0) + projStepFrac));

          let aimLat = target.lat;
          let aimLng = target.lng;
          if (
            hasGeo &&
            target.startLat !== undefined &&
            target.startLng !== undefined &&
            target.targetLat !== undefined &&
            target.targetLng !== undefined
          ) {
            const [lLat, lLng] = interpolateLatLng(target.startLat, target.startLng, target.targetLat, target.targetLng, leadProgress);
            aimLat = lLat;
            aimLng = lLng;
          }
          const aimAlt = calculatePhysicalAltitude(target.threat, leadProgress, !!target.isReturning);
          const leadGroundDistKm =
            hasGeo && aimLat !== undefined && aimLng !== undefined
              ? haversineKm(interceptor.lat!, interceptor.lng!, aimLat, aimLng)
              : groundDistKm;
          const altDiffKm = (aimAlt - intAltMeters) / 1000;
          const leadDist3DKm = Math.max(0.05, Math.hypot(leadGroundDistKm, altDiffKm));

          if (hasGeo && aimLat !== undefined && aimLng !== undefined && leadGroundDistKm > 0.05) {
            interceptor.headingDeg = computeCourseBearingDeg(interceptor.lat!, interceptor.lng!, aimLat, aimLng);
            const frac = Math.min(1, stepKm / leadDist3DKm);
            const [nextLat, nextLng] = interpolateLatLng(interceptor.lat!, interceptor.lng!, aimLat, aimLng, frac);
            interceptor.lat = nextLat;
            interceptor.lng = nextLng;
          }
          if (dist3DKm > 0.01) {
            const targetAimX =
              target.startX !== undefined && target.targetX !== undefined
                ? target.startX + (target.targetX - target.startX) * leadProgress
                : target.x;
            const targetAimY =
              target.startY !== undefined && target.targetY !== undefined
                ? target.startY + (target.targetY - target.startY) * leadProgress
                : target.y;
            const ldx = (targetAimX - interceptor.x) * 2.5;
            const ldy = (targetAimY - interceptor.y) * 2.5;
            const l3d = Math.max(0.05, Math.hypot(ldx, ldy, altDiffKm));
            interceptor.x += (ldx / l3d) * (stepKm / 2.5);
            interceptor.y += (ldy / l3d) * (stepKm / 2.5);
          }
          // High-G vertical loft boost for high-altitude ABM climbs so vertical apogee closes cleanly alongside horizontal range
          const loftBoost = altDiffKm > 8 ? Math.min(1.8, 1 + altDiffKm / 60) : 1.0;
          const nextAlt = intAltMeters + (altDiffKm / leadDist3DKm) * (stepKm * 1000) * loftBoost;
          interceptor.alt = altDiffKm >= 0 ? Math.min(aimAlt, nextAlt) : Math.max(aimAlt, nextAlt);
          if (interceptor.initialSlantDist) {
            interceptor.progress = Math.min(1, Math.max(0, 1 - dist3DKm / interceptor.initialSlantDist));
          }
        }
      });

        if (activeThreats.every(t => t.isDead || t.isLeaked) && activeInterceptors.every(i => i.isDead)) {
          break;
        }
      } // end subSteps loop
      setSimTime(simTimeRef.current);

      // Prune expired kinetic explosions so stale detonations never linger across views
      const expNow = Date.now();
      explosionsRef.current = explosionsRef.current.filter(
        exp => expNow - (exp.createdAt ?? expNow) < 2200
      );

      // Check for simulation end condition
      const allResolved = activeThreats.every(t => t.isDead || t.isLeaked);
      const noInterceptors = activeInterceptors.every(i => i.isDead);
      
      if (allResolved && noInterceptors) {
        setIsPlaying(false);
        clearInterval(interval);

        const finalHitCount = activeThreats.filter(t => t.isDead && !t.retreated && !t.fellShort).length;
        const finalFellShortCount = activeThreats.filter(t => t.fellShort).length;
        const finalLeakerCount = activeThreats.filter(t => t.isLeaked).length;
        const finalThreatCountTotal = activeThreats.length;
        const finalDetectedCount = activeThreats.filter(t => t.detected).length;

        setHitCount(finalHitCount);
        setFellShortCount(finalFellShortCount);
        setLeakerCount(finalLeakerCount);
        setThreatCountTotal(finalThreatCountTotal);

        const destroyedBatteriesCost = currentPlacements.reduce((sum, item) => sum + (item.isDestroyed ? item.system.batteryCost : 0), 0);
        const finalDefenderOutlay = spentDefenderMissilesCost + destroyedBatteriesCost;

        const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
        if (token) {
          api.simulations.clientSave({
            name: `Sandbox Wargame: ${finalHitCount} Neutralized / ${finalThreatCountTotal} Threats`,
            config: {
              attackerBudget,
              defenderBudget,
              weather,
              ecm,
            },
            results: {
              totalThreats: finalThreatCountTotal,
              threatsDetected: finalDetectedCount,
              threatsIntercepted: finalHitCount,
              threatsMissed: finalLeakerCount,
              threatsImpacted: finalLeakerCount,
              interceptionRate: finalThreatCountTotal > 0 ? (finalHitCount / finalThreatCountTotal) : 0,
              detectionRate: finalThreatCountTotal > 0 ? (finalDetectedCount / finalThreatCountTotal) : 0,
              totalCost: finalDefenderOutlay,
              costPerEngagement: finalDefenderOutlay / (finalThreatCountTotal || 1),
              costPerSuccessfulInterception: finalDefenderOutlay / (finalHitCount || 1),
            },
            duration: simTimeRef.current,
          }).catch(err => console.warn('Failed background wargame save:', err.message));
        } else {
          console.log('Skipping background wargame save (no active auth session).');
        }

        setPhase('report');
      }

    }, 200); // Fast operational ticks

    return () => clearInterval(interval);
  }, [isPlaying, phase, weather, ecm, simSpeed]);

  // Handle canvas click to inspect equipment in 2D mode
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 100;
    const clickY = ((e.clientY - rect.top) / rect.height) * 100;

    // Check threats
    const clickedThreat = visualThreatsRef.current.find(t => {
      if (t.isDead || t.isLeaked) return false;
      const dx = t.x - clickX;
      const dy = t.y - clickY;
      return Math.sqrt(dx * dx + dy * dy) < 8;
    });

    if (clickedThreat) {
      setInspectedTarget({
        id: clickedThreat.id,
        name: clickedThreat.threat.name,
        type: 'THREAT',
        category: clickedThreat.threat.type,
        country: clickedThreat.threat.country,
        speed: clickedThreat.threat.speed,
        flownKm: clickedThreat.flownKm,
        maxRangeKm: clickedThreat.maxRangeKm,
        rcs: clickedThreat.threat.rcs,
        cost: clickedThreat.threat.cost,
        status: clickedThreat.fellShort ? 'RANGE EXHAUSTED (FELL SHORT)' : clickedThreat.isReturning ? 'RETREATING (RTB)' : 'INBOUND PENETRATION',
        description: `Target: ${clickedThreat.targetBaseName || 'Command Sector'} • Flown: ${Math.round(clickedThreat.flownKm ?? 0)} / ${clickedThreat.maxRangeKm ?? '--'} km`,
      });
      return;
    }

    // Check defenders
    const activePlacements = (phase === 'simulate' || phase === 'report') ? defenderProcuredRef.current : defenderProcured;
    const clickedDefender = activePlacements.find(d => {
      const dx = d.x - clickX;
      const dy = d.y - clickY;
      return Math.sqrt(dx * dx + dy * dy) < 8;
    });

    if (clickedDefender) {
      setInspectedTarget({
        id: clickedDefender.id,
        name: clickedDefender.system.name,
        type: 'DEFENDER',
        category: clickedDefender.system.category,
        country: clickedDefender.system.country,
        range: clickedDefender.system.range,
        cost: clickedDefender.system.batteryCost,
        ammo: clickedDefender.missilesPurchased,
        missileName: clickedDefender.selectedMissile?.name || clickedDefender.system.missileName,
        status: clickedDefender.isDestroyed ? 'DESTROYED' : 'OPERATIONAL',
        description: clickedDefender.system.category === 'RADAR' ? 'Phased Array Radar Tracking Station' : 'Surface-to-Air Missile Launcher Battery',
      });
      return;
    }

    // Check Command HQ / Strategic Target Airbase
    const currentTarget = targetCoordsRef.current || { x: 50, y: 80 };
    const dxHQ = currentTarget.x - clickX;
    const dyHQ = currentTarget.y - clickY;
    if (Math.sqrt(dxHQ * dxHQ + dyHQ * dyHQ) < 8) {
      setInspectedTarget({
        id: 'command-hq',
        name: targetAirbaseRef.current ? `${targetAirbaseRef.current.name} (Command Sector)` : 'Command HQ Sector',
        type: 'DEFENDER',
        category: 'STRATEGIC_ASSET',
        country: 'India',
        status: 'DEFENDED',
        description: targetAirbaseRef.current
          ? `Primary Strategic Defended Asset: ${targetAirbaseRef.current.name} (${targetAirbaseRef.current.command}). Squadrons: ${targetAirbaseRef.current.squadrons}. Aircraft: ${targetAirbaseRef.current.aircraft.join(', ')}.`
          : 'Central Strategic Command and Communications Bunker.',
      });
      return;
    }

    setInspectedTarget(null);
  };

  // Render Canvas with Real Military Equipment Visuals
  useEffect(() => {
    if (phase !== 'simulate') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const render = () => {
      const dpr = typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1;
      const logicalW = 800;
      const logicalH = 500;
      if (canvas.width !== logicalW * dpr || canvas.height !== logicalH * dpr) {
        canvas.width = logicalW * dpr;
        canvas.height = logicalH * dpr;
      }
      ctx.save();
      ctx.scale(dpr, dpr);

      // Dynamic Defended Target coordinates
      const currentTarget = targetCoordsRef.current || { x: 50, y: 80 };
      const hqX = (currentTarget.x / 100) * logicalW;
      const hqY = (currentTarget.y / 100) * logicalH;

      // Deep aerospace background with subtle Command Sector radial illumination
      const bgGrad = ctx.createRadialGradient(
        hqX,
        hqY,
        20,
        hqX,
        hqY,
        logicalW * 0.75
      );
      bgGrad.addColorStop(0, '#09101f');
      bgGrad.addColorStop(0.6, '#060912');
      bgGrad.addColorStop(1, '#04060c');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, logicalW, logicalH);

      // Soft Concentric Range Rings radiating from Defended Airbase
      const rings = [
        { radius: 60, label: '40km' },
        { radius: 130, label: '100km' },
        { radius: 210, label: '200km' },
        { radius: 290, label: '300km' },
        { radius: 370, label: '450km' },
      ];

      rings.forEach(ring => {
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.12)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(hqX, hqY, ring.radius, 0, Math.PI * 2);
        ctx.stroke();

        // Distance Callout Label
        ctx.font = '500 8.5px -apple-system, BlinkMacSystemFont, "SF Mono", monospace';
        ctx.fillStyle = 'rgba(245, 158, 11, 0.45)';
        ctx.fillText(ring.label, hqX + ring.radius * 0.71, hqY - ring.radius * 0.71);
      });

      // Azimuth Sector Lines radiating from Defended Airbase
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.05)';
      ctx.lineWidth = 0.75;
      [-0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6].forEach(factor => {
        const rad = -Math.PI / 2 + factor * (Math.PI / 2.2);
        ctx.beginPath();
        ctx.moveTo(hqX, hqY);
        ctx.lineTo(hqX + Math.cos(rad) * 440, hqY + Math.sin(rad) * 440);
        ctx.stroke();
      });

      // Radar Volumetric Sweep Effect
      const angle = (Date.now() / 1100) % (Math.PI * 2);
      const sweepGrad = ctx.createRadialGradient(
        hqX,
        hqY,
        0,
        hqX,
        hqY,
        logicalW * 0.55
      );
      sweepGrad.addColorStop(0, 'rgba(245, 158, 11, 0.08)');
      sweepGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = sweepGrad;
      ctx.beginPath();
      ctx.moveTo(hqX, hqY);
      ctx.arc(hqX, hqY, logicalW * 0.55, angle, angle + 0.45);
      ctx.closePath();
      ctx.fill();

      // Draw Central Command HQ / Defended Airbase Sector
      const isHQSelected = inspectedTarget?.id === 'command-hq';
      drawCommandHQ2D(ctx, hqX, hqY, Date.now() / 1000, isHQSelected);
      if (isHQSelected) {
        drawTargetReticle(ctx, hqX, hqY, 26, '#f59e0b', Date.now() / 800);
      }
      if (targetAirbaseRef.current) {
        ctx.font = '600 9px -apple-system, BlinkMacSystemFont, "SF Mono", monospace';
        ctx.fillStyle = '#f87171';
        ctx.textAlign = 'center';
        ctx.fillText(`TARGET: ${targetAirbaseRef.current.name}`, hqX, hqY + 28);
        ctx.textAlign = 'start';
      }

      // Draw placed defender batteries & radars
      const activePlacements = (phase === 'simulate' || phase === 'report') ? defenderProcuredRef.current : defenderProcured;
      activePlacements.forEach(sys => {
        const sysX = (sys.x / 100) * logicalW;
        const sysY = (sys.y / 100) * logicalH;
        const rangeRadius = sys.system.range * 0.1 * (logicalW / 100);
        const isSysSelected = inspectedTarget?.id === sys.id;

        // System range coverage perimeter
        if (!sys.isDestroyed) {
          ctx.strokeStyle = `${sys.system.color}30`;
          ctx.lineWidth = 1.2;
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          ctx.arc(sysX, sysY, rangeRadius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Draw equipment
        if (sys.system.category === 'RADAR') {
          const sweepAngle = radarSweepAnglesRef.current[sys.id] || 0;
          drawRadarStation(ctx, sysX, sysY, 1, sys.system.color, sweepAngle, sys.isDestroyed);
        } else {
          drawSAMBattery(ctx, sysX, sysY, 1, sys.system.color, sys.isDestroyed, sys.missilesPurchased);
        }

        // Target reticle if selected
        if (isSysSelected) {
          drawTargetReticle(ctx, sysX, sysY, 24, sys.system.color, Date.now() / 800);
        }

        // Clean unobtrusive micro-tag
        const label = sys.isDestroyed ? 'KIA' : `${sys.missilesPurchased} ready`;
        drawMicroTag(ctx, sysX, sysY, label, false, isSysSelected);
      });

      // Draw active threats with vector silhouettes
      visualThreatsRef.current.forEach(t => {
        if (t.isDead || t.isLeaked) return;

        const threatX = (t.x / 100) * logicalW;
        const threatY = (t.y / 100) * logicalH;
        const isThreatSelected = inspectedTarget?.id === t.id;

        // Compute flight heading towards Command HQ
        const heading = Math.atan2((logicalH * 0.8) - threatY, (logicalW / 2) - threatX);

        const tType = t.threat.type || 'CRUISE';
        if (tType === 'FIGHTER') {
          drawFighterJet(ctx, threatX, threatY, heading, 1, t.threat.color, false, t.isReturning);
        } else if (tType === 'BALLISTIC' || tType === 'HYPERSONIC' || tType === 'TACTICAL_MISSILE') {
          drawBallisticMissile(ctx, threatX, threatY, heading, 1, t.threat.color);
        } else if (tType === 'UAV' || tType === 'SWARM' || tType === 'LOITERING_MUNITION') {
          drawDroneUAV(ctx, threatX, threatY, heading, 1, t.threat.color);
        } else {
          drawCruiseMissile(ctx, threatX, threatY, heading, 1, t.threat.color);
        }

        // Target reticle if selected
        if (isThreatSelected) {
          drawTargetReticle(ctx, threatX, threatY, 24, '#ef4444', Date.now() / 800);
        }

        // Clean micro-telemetry tag
        const specLabel = t.isReturning ? 'RTB' : `M${t.threat.speed}`;
        drawMicroTag(ctx, threatX, threatY, specLabel, true, isThreatSelected);
      });

      // Draw interceptors in flight
      visualInterceptorsRef.current.forEach(i => {
        if (i.isDead) return;

        const intX = (i.x / 100) * logicalW;
        const intY = (i.y / 100) * logicalH;
        const startX = (i.startX / 100) * logicalW;
        const startY = (i.startY / 100) * logicalH;

        const heading = Math.atan2(intY - startY, intX - startX);
        drawInterceptorMissile(ctx, intX, intY, heading, startX, startY, 1, i.color, i.isA2A);
      });

      // Draw kinetic intercept & mid-air self-destruct flak explosions
      explosionsRef.current = explosionsRef.current.filter(exp => {
        const expPixelX = (exp.x / 100) * logicalW;
        const expPixelY = (exp.y / 100) * logicalH;
        drawExplosion(ctx, expPixelX, expPixelY, exp.progress, exp.kind || 'kinetic');
        exp.progress += 0.04;
        return exp.progress < 1;
      });

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [phase, simViewMode, defenderProcured, inspectedTarget]);

  // Cost calculations based on final outcomes (safe RTBs, anti-radiation hits, and salvos)
  const firedWeaponsCost = visualThreatsRef.current.reduce((sum, t) => {
    const isReturningType = t.threat.type === 'FIGHTER' || t.threat.type === 'UAV';
    if (t.id.includes('t-pay-') || !isReturningType) {
      return sum + t.threat.cost;
    }
    return sum;
  }, 0);

  const lostAircraftCost = visualThreatsRef.current.reduce((sum, t) => {
    if (t.id.includes('t-pay-')) return sum;
    const isReturningType = t.threat.type === 'FIGHTER' || t.threat.type === 'UAV';
    if (isReturningType && t.isDead && !t.retreated) {
      return sum + t.threat.cost;
    }
    return sum;
  }, 0);

  const finalAttackerCostCalculated = firedWeaponsCost + lostAircraftCost;

  const activePlacementsForCost = (phase === 'simulate' || phase === 'report') ? defenderProcuredRef.current : defenderProcured;
  const destroyedBatteriesCostCalculated = activePlacementsForCost.reduce((sum, item) => {
    return sum + (item.isDestroyed ? item.system.batteryCost : 0);
  }, 0);

  const finalDefenderCostCalculated = spentDefenderMissilesCost + destroyedBatteriesCostCalculated;

  return (
    <div className="space-y-5">
      {/* Apple Pro Wargame Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-1">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-[11px] font-medium text-neutral-400 mb-2 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-[#c8a96a] shadow-[0_0_8px_rgba(200,169,106,0.65)]" />
            Air Defense Kinetic Suite • Pro Wargame
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            Layered Defense Simulation
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Bi-lateral asymmetric procurement wargame & multi-tier kinetic interception modeling
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/10 backdrop-blur-xl shadow-sm">
            <span className="text-[10px] uppercase font-semibold tracking-wider text-neutral-400">Capital Ratio</span>
            <span className="text-xs font-semibold text-white">4:1 <span className="text-[#d4bc89] font-normal">Asymmetric Shield</span></span>
          </div>
        </div>
      </div>

      {/* Apple Segmented 5-Stage Stepper */}
      <div className="p-1.5 rounded-2xl bg-white/[0.04] backdrop-blur-2xl border border-white/10 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12)]">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
          {[
            {
              id: 'config',
              label: '1. Parameters',
              icon: (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" />
                </svg>
              )
            },
            {
              id: 'procure_attacker',
              label: '2. Threat Salvo',
              icon: (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="9" />
                  <circle cx="12" cy="12" r="5" />
                  <circle cx="12" cy="12" r="1" />
                </svg>
              )
            },
            {
              id: 'procure_defender',
              label: '3. Defense Shield',
              icon: (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              )
            },
            {
              id: 'simulate',
              label: '4. Live Engagement',
              icon: (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                </svg>
              )
            },
            {
              id: 'report',
              label: '5. Mission Debrief',
              icon: (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 20V10" />
                  <path d="M12 20V4" />
                  <path d="M6 20v-6" />
                </svg>
              )
            }
          ].map((p) => {
            const isActive = phase === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setPhase(p.id as SimPhase)}
                className={`flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 select-none cursor-pointer active:scale-95 ${
                  isActive
                    ? 'bg-white/[0.16] text-white font-semibold shadow-[0_4px_16px_rgba(0,0,0,0.3),inset_0_1px_0_0_rgba(255,255,255,0.25)] border border-white/20 backdrop-blur-xl'
                    : 'text-neutral-400 hover:text-white hover:bg-white/[0.05] border border-transparent'
                }`}
              >
                <span className={isActive ? 'text-amber-300' : 'text-neutral-400'}>{p.icon}</span>
                <span className="tracking-tight">{p.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Warning Banner */}
      {warning && (
        <div className="card p-3 border-[#dc2626]/30 bg-[#dc2626]/10 text-rose-300 text-xs font-sans flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse shrink-0" />
          <div>
            <p className="font-semibold text-rose-200">Equipment Entry Warning</p>
            <p className="text-[11px] text-neutral-300">{warning}</p>
          </div>
        </div>
      )}

      {/* CONFIGURATION PHASE */}
      {phase === 'config' && (
        <div className="space-y-6 animate-fade-in-up">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* War Game Capital Budgets Card */}
            <div className="card p-6 border border-white/10 bg-neutral-900/50 backdrop-blur-2xl shadow-[0_16px_40px_rgba(0,0,0,0.5)] space-y-5">
              <div className="flex items-center gap-2.5 pb-3 border-b border-white/[0.08]">
                <div className="w-8 h-8 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-amber-400">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="12" y1="1" x2="12" y2="23" />
                    <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white tracking-tight">Engagement Economics</h3>
                  <p className="text-[11px] text-neutral-400 font-sans">Hostile strike budget vs. defensive capital allocation</p>
                </div>
              </div>
              
              <div className="space-y-4">
                {/* Attacker Procurement Slider */}
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 shadow-sm space-y-3">
                  <div className="flex justify-between items-end">
                    <div>
                      <span className="text-xs text-neutral-400 font-sans block mb-1">Hostile Strike Capital</span>
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-bold tracking-tight text-white">${attackerBudget}</span>
                        <span className="text-xs font-semibold text-rose-400 uppercase tracking-wider">Million USD</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-sans px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/25">
                      Attacker Salvo Limit
                    </span>
                  </div>

                  <input
                    type="range"
                    min="200"
                    max="1500"
                    step="50"
                    value={attackerBudget}
                    onChange={e => setAttackerBudget(parseInt(e.target.value))}
                    className="w-full accent-rose-500 cursor-pointer h-2 bg-white/10 rounded-full"
                  />

                  {/* 1-Tap Quick Budget Presets */}
                  <div className="flex gap-1.5 pt-1 flex-wrap">
                    {[
                      { label: '$250M Light', val: 250 },
                      { label: '$500M Standard', val: 500 },
                      { label: '$750M Heavy', val: 750 },
                      { label: '$1,000M Saturation', val: 1000 },
                    ].map(preset => (
                      <button
                        key={preset.val}
                        type="button"
                        onClick={() => setAttackerBudget(preset.val)}
                        className={`px-3 py-1 rounded-xl text-[11px] font-medium transition-all select-none active:scale-95 cursor-pointer ${
                          attackerBudget === preset.val
                            ? 'bg-rose-500/25 text-rose-200 border border-rose-500/40 font-semibold shadow-sm'
                            : 'bg-white/[0.04] text-neutral-400 hover:text-white border border-white/5'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Defender Budget Highlight */}
                <div className="p-4 rounded-2xl bg-emerald-500/[0.07] border border-emerald-500/20 shadow-sm space-y-2">
                  <div className="flex justify-between items-start">
                    <span className="text-xs text-emerald-300 font-sans font-medium block">
                      Defender Air Defense Shield (4x Asymmetric Allocation)
                    </span>
                    <span className="text-[10px] font-sans px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-medium">
                      Multi-Tier Coverage
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold tracking-tight text-emerald-400">${defenderBudget}</span>
                    <span className="text-xs font-semibold text-emerald-300/80 uppercase tracking-wider">Million USD</span>
                  </div>
                  <p className="text-[11px] text-neutral-400 leading-relaxed font-sans">
                    Scaled automatically for layered integrated defenses (Long-Range S-400/Patriot regiments, point-defense VSHORAD, and rotating AESA early-warning radars).
                  </p>
                </div>
              </div>
            </div>

            {/* Atmospheric & Electronic Warfare Parameters */}
            <div className="card p-6 border border-white/10 bg-[#111317]/95 shadow-[0_16px_40px_rgba(0,0,0,0.5)] space-y-5">
              <div className="flex items-center gap-2.5 pb-3 border-b border-white/[0.08]">
                <div className="w-8 h-8 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-amber-400">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4.93 4.93a10 10 0 0114.14 0" />
                    <path d="M7.76 7.76a6 6 0 018.48 0" />
                    <circle cx="12" cy="12" r="2" />
                    <path d="M12 14v7" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white tracking-tight">Environmental & EW Envelope</h3>
                  <p className="text-[11px] text-neutral-400 font-sans">Tropospheric drag and RF spectrum contention parameters</p>
                </div>
              </div>
              
              <div className="space-y-4">
                {/* Weather Condition Segmented Cards */}
                <div className="space-y-2">
                  <label className="text-xs text-neutral-300 font-sans font-medium block">Atmospheric Flight Friction</label>
                  <div className="grid grid-cols-3 gap-2.5">
                    {[
                      {
                        id: 'CLEAR',
                        label: 'Clear Sky',
                        icon: (
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-amber-400 mb-1.5">
                            <circle cx="12" cy="12" r="5" />
                            <line x1="12" y1="1" x2="12" y2="3" />
                            <line x1="12" y1="21" x2="12" y2="23" />
                            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                            <line x1="1" y1="12" x2="3" y2="12" />
                            <line x1="21" y1="12" x2="23" y2="12" />
                            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                          </svg>
                        ),
                        desc: 'Standard Mach & optics'
                      },
                      {
                        id: 'CLOUDY',
                        label: 'Overcast',
                        icon: (
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-slate-300 mb-1.5">
                            <path d="M18 10h-1.26A8 8 0 109 20h9a5 5 0 000-10z" />
                          </svg>
                        ),
                        desc: '-10% Mach, optics damp'
                      },
                      {
                        id: 'STORMY',
                        label: 'Severe Storm',
                        icon: (
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[#c8a96a] mb-1.5">
                            <path d="M19 16.9A5 5 0 0018 7h-1.26a8 8 0 10-11.62 9" />
                            <polyline points="13 11 9 17 15 17 11 23" />
                          </svg>
                        ),
                        desc: '-25% Mach, heavy drag'
                      },
                    ].map(w => (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => setWeather(w.id as any)}
                        className={`p-3.5 rounded-2xl border text-left transition-all duration-200 cursor-pointer select-none active:scale-95 ${
                          weather === w.id
                            ? 'bg-[#c8a96a]/15 border-[#c8a96a]/45 shadow-sm'
                            : 'bg-white/[0.03] border-white/10 hover:border-white/20'
                        }`}
                      >
                        {w.icon}
                        <div className={`text-xs font-semibold ${weather === w.id ? 'text-[#d4bc89]' : 'text-white'}`}>{w.label}</div>
                        <div className="text-[10px] text-neutral-400 leading-tight mt-0.5">{w.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Electronic Jamming (ECM) Segmented Cards */}
                <div className="space-y-2">
                  <label className="text-xs text-neutral-300 font-sans font-medium block">Electronic Countermeasures (Hostile Jamming)</label>
                  <div className="grid grid-cols-3 gap-2.5">
                    {[
                      {
                        id: 'NONE',
                        label: 'Clean RF',
                        icon: (
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-emerald-400 mb-1.5">
                            <circle cx="12" cy="12" r="2" />
                            <path d="M16.24 7.76a6 6 0 010 8.49m-8.48-.01a6 6 0 010-8.49m11.31-2.82a10 10 0 010 14.14m-14.14 0a10 10 0 010-14.14" />
                          </svg>
                        ),
                        desc: 'Clean RF spectrum'
                      },
                      {
                        id: 'LOW',
                        label: 'Tactical Jam',
                        icon: (
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[#d4bc89] mb-1.5">
                            <path d="M2 12h20M2 6h20M2 18h20" />
                            <path d="M6 3v18M18 3v18" />
                          </svg>
                        ),
                        desc: '-8% radar tracking'
                      },
                      {
                        id: 'HIGH',
                        label: 'Severe ECM',
                        icon: (
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-rose-400 mb-1.5">
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                          </svg>
                        ),
                        desc: '-18% tracking & chaff'
                      },
                    ].map(e => (
                      <button
                        key={e.id}
                        type="button"
                        onClick={() => setEcm(e.id as any)}
                        className={`p-3.5 rounded-2xl border text-left transition-all duration-200 cursor-pointer select-none active:scale-95 ${
                          ecm === e.id
                            ? 'bg-[#c8a96a]/15 border-[#c8a96a]/45 shadow-sm'
                            : 'bg-white/[0.03] border-white/10 hover:border-white/20'
                        }`}
                      >
                        {e.icon}
                        <div className={`text-xs font-semibold ${ecm === e.id ? 'text-[#d4bc89]' : 'text-white'}`}>{e.label}</div>
                        <div className="text-[10px] text-neutral-400 leading-tight mt-0.5">{e.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Theater Nation Pair Selector Card */}
          <div className="card p-6 border border-white/10 bg-[#111317]/95 shadow-[0_16px_40px_rgba(0,0,0,0.5)] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-emerald-400">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white tracking-tight">Theater Conflict Sides & Sovereign Placement</h3>
                  <p className="text-[11px] text-neutral-400 font-sans">
                    Enforces realistic sovereign geofencing — strike launches inside attacker nation, air defense inside defender nation
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-mono px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 font-semibold self-start sm:self-auto">
                {NATION_META[attackerNation].flag} {NATION_META[attackerNation].name} → {NATION_META[defenderNation].flag} {NATION_META[defenderNation].name}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Attacking Nation Selector */}
              <div className="p-4 rounded-2xl bg-rose-500/[0.05] border border-rose-500/20 space-y-2.5">
                <span className="text-xs font-semibold text-rose-300 block">Attacking Nation (Strike Launch Origin)</span>
                <div className="grid grid-cols-3 gap-2">
                  {(['pakistan', 'china', 'india'] as TheaterNation[]).map(nat => {
                    const meta = NATION_META[nat];
                    const selected = attackerNation === nat;
                    return (
                      <button
                        key={`att-${nat}`}
                        type="button"
                        onClick={() => handleSelectNations(nat, defenderNation)}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95 ${
                          selected
                            ? 'bg-rose-500/25 border-rose-400 text-white shadow-sm'
                            : 'bg-white/[0.03] border-white/10 text-neutral-400 hover:text-white'
                        }`}
                      >
                        <span>{meta.flag}</span>
                        <span>{meta.name}</span>
                      </button>
                    );
                  })}
                </div>
                <span className="text-[10px] text-neutral-400 block font-mono">
                  Allowed Strike Origins: {getAirbasesForNation(attackerNation).length} {NATION_META[attackerNation].airbasesLabel} & sovereign airspace
                </span>
              </div>

              {/* Defending Nation Selector */}
              <div className="p-4 rounded-2xl bg-emerald-500/[0.05] border border-emerald-500/20 space-y-2.5">
                <span className="text-xs font-semibold text-emerald-300 block">Defending Nation (Air Defense Deployment)</span>
                <div className="grid grid-cols-3 gap-2">
                  {(['india', 'pakistan', 'china'] as TheaterNation[]).map(nat => {
                    const meta = NATION_META[nat];
                    const selected = defenderNation === nat;
                    return (
                      <button
                        key={`def-${nat}`}
                        type="button"
                        onClick={() => handleSelectNations(attackerNation, nat)}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95 ${
                          selected
                            ? 'bg-emerald-500/25 border-emerald-400 text-white shadow-sm'
                            : 'bg-white/[0.03] border-white/10 text-neutral-400 hover:text-white'
                        }`}
                      >
                        <span>{meta.flag}</span>
                        <span>{meta.name}</span>
                      </button>
                    );
                  })}
                </div>
                <span className="text-[10px] text-neutral-400 block font-mono">
                  Allowed AD Sites: {getAirbasesForNation(defenderNation).length} {NATION_META[defenderNation].airbasesLabel} & territory
                </span>
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex justify-between items-center p-4 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-xl">
            <span className="text-xs text-neutral-400 font-sans">
              Parameters locked • Proceed to procure hostile air vectors and munitions loadouts
            </span>
            <button
              onClick={() => setPhase('procure_attacker')}
              className="px-6 py-2.5 rounded-full text-xs font-semibold bg-[#c8a96a] hover:bg-[#d4bc89] text-[#0b0c0e] shadow-[0_4px_16px_rgba(200,169,106,0.28)] active:scale-95 transition-all flex items-center gap-2 cursor-pointer select-none"
            >
              <span>Configure Threat Salvo</span>
              <span>→</span>
            </button>
          </div>
        </div>
      )}

      {/* ATTACKER PROCUREMENT PHASE */}
      {phase === 'procure_attacker' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start animate-fade-in-up">
          {/* Cart & Budget (Left) */}
          <div className="lg:col-span-3 card p-4 space-y-4 h-fit border border-white/10 bg-[#111317]/95 shadow-[0_16px_40px_rgba(0,0,0,0.5)]">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <h3 className="text-xs font-semibold text-rose-400 tracking-tight">Hostile Salvo Manifest</h3>
              <span className="text-[10px] font-sans px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/25">
                {attackerProcured.reduce((sum, item) => sum + (Number(item.count) || 0), 0)} Units
              </span>
            </div>
            
            <div className="p-4 rounded-2xl bg-rose-500/[0.08] border border-rose-500/20 shadow-sm space-y-2">
              <div className="text-[11px] text-rose-300/80 font-sans">Procured Wave Outlay:</div>
              <div className={`text-2xl font-mono font-bold ${attackerTotalSpent > attackerBudget ? 'text-rose-400' : 'text-white'}`}>
                ${attackerTotalSpent.toFixed(1)}M <span className="text-sm font-normal text-slate-400">/ ${attackerBudget}M</span>
              </div>
              <div className="w-full bg-white/[0.08] rounded-full h-2 overflow-hidden">
                <div
                  className="bg-rose-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (attackerTotalSpent / attackerBudget) * 100)}%` }}
                />
              </div>
            </div>

            <div className="space-y-2.5 pr-0.5">
              {attackerProcured.length === 0 ? (
                <div className="text-xs text-slate-500 text-center py-8 font-sans">
                  No threat units procured. Select airborne vectors from the arsenal catalogue.
                </div>
              ) : (
                attackerProcured.map(item => {
                  const loadoutCost = Object.entries(item.loadout).reduce((lSum, [wName, qty]) => {
                    const weapon = item.threat.weaponsCatalog?.find(w => w.name === wName);
                    return lSum + (weapon ? weapon.cost * qty : 0);
                  }, 0);
                  const totalUnitCost = item.threat.cost + loadoutCost;

                  const sameTypeItems = attackerProcured.filter(x => x.threat.id === item.threat.id);
                  const typeIndex = sameTypeItems.findIndex(x => x.id === item.id);
                  const displayName = sameTypeItems.length > 1
                    ? `${item.threat.name} (Set ${typeIndex + 1})`
                    : item.threat.name;
                  const isCollapsed = collapsedThreats[item.id] || false;
                  const distKm = Math.round(haversineKm(item.launchLat, item.launchLng, item.targetLat, item.targetLng));
                  const inRange = item.maxRangeKm >= distKm;
                  const isMapActive = selectedAttackerInstanceId === item.id;

                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelectedAttackerInstanceId(item.id)}
                      className={`p-3.5 rounded-2xl space-y-2.5 text-xs shadow-sm transition-all cursor-pointer ${
                        isMapActive
                          ? 'bg-red-950/25 border border-red-500/50'
                          : 'bg-white/[0.03] border border-white/10 hover:border-white/20'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2 select-none" onClick={(e) => { e.stopPropagation(); setSelectedAttackerInstanceId(item.id); toggleThreatCollapse(item.id); }}>
                          <span className="text-slate-400 hover:text-white transition-all text-[10px] w-3 text-center">
                            {isCollapsed ? '▼' : '▲'}
                          </span>
                          <div>
                            <div className="font-semibold text-white tracking-tight">{displayName}</div>
                            <div className="text-[10px] text-slate-400 font-sans">
                              Unit Cost: <span className="text-rose-400 font-mono font-medium">${totalUnitCost.toFixed(2)}M</span> • Range: <span className="text-amber-300 font-mono">{item.maxRangeKm}km</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 bg-black/40 px-2 py-1 rounded-xl border border-white/5">
                          <button
                            type="button"
                            onClick={() => decreaseThreatQuantity(item.id)}
                            className="w-5 h-5 rounded-lg bg-white/[0.08] hover:bg-white/[0.18] flex items-center justify-center text-white active:scale-90 transition-all cursor-pointer font-bold"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min="0"
                            value={item.count}
                            onChange={e => {
                              const raw = e.target.value;
                              if (raw === '') {
                                setAttackerProcured(prev => prev.map(x => x.id === item.id ? { ...x, count: '' as any } : x));
                                return;
                              }
                              const val = parseInt(raw);
                              if (!isNaN(val)) {
                                if (val < 0) return;
                                setAttackerProcured(prev => {
                                  const otherSpent = prev.reduce((sum, x) => {
                                    if (x.id === item.id) return sum;
                                    const loadoutCost = Object.entries(x.loadout).reduce((lSum, [wName, q]) => {
                                      const weapon = x.threat.weaponsCatalog?.find(w => w.name === wName);
                                      return lSum + (weapon ? weapon.cost * (Number(q) || 0) : 0);
                                    }, 0);
                                    return sum + (x.threat.cost + loadoutCost) * (Number(x.count) || 0);
                                  }, 0);
                                  
                                  const thisLoadoutCost = Object.entries(item.loadout).reduce((lSum, [wName, q]) => {
                                    const weapon = item.threat.weaponsCatalog?.find(w => w.name === wName);
                                    return lSum + (weapon ? weapon.cost * (Number(q) || 0) : 0);
                                  }, 0);
                                  const thisUnitCost = item.threat.cost + thisLoadoutCost;
                                  const prospectiveTotal = otherSpent + thisUnitCost * val;
                                  if (prospectiveTotal > attackerBudget) return prev;
                                  return prev.map(x => x.id === item.id ? { ...x, count: val } : x);
                                });
                              }
                            }}
                            className="w-8 text-center bg-transparent text-white text-xs font-mono font-bold outline-none border-none p-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          />
                          <button
                            type="button"
                            onClick={() => increaseThreatQuantity(item.id)}
                            className="w-5 h-5 rounded-lg bg-white/[0.08] hover:bg-white/[0.18] flex items-center justify-center text-white active:scale-90 transition-all cursor-pointer font-bold"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Attacker Launch Site & Assigned Defender Target Airbase */}
                      <div className="bg-black/35 p-2.5 rounded-xl border border-white/5 space-y-1.5 font-mono text-[10px]" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-neutral-400">Launch ({NATION_META[attackerNation].shortCode}):</span>
                          <span className="text-red-300 font-semibold truncate max-w-[165px]">{item.launchLabel}</span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-neutral-400">Target ({NATION_META[defenderNation].shortCode}):</span>
                          <select
                            value={item.targetBaseId}
                            onChange={(e) => {
                              const ab = getAirbasesForNation(defenderNation).find(b => b.id === e.target.value);
                              if (ab) {
                                setAttackerProcured(prev =>
                                  prev.map(x =>
                                    x.id === item.id
                                      ? { ...x, targetBaseId: ab.id, targetBaseName: ab.name, targetLat: ab.lat, targetLng: ab.lng }
                                      : x
                                  )
                                );
                              }
                            }}
                            className="bg-zinc-900 border border-white/10 rounded px-1.5 py-0.5 text-[10px] text-emerald-300 font-mono outline-none max-w-[165px]"
                          >
                            {getAirbasesForNation(defenderNation).map(ab => (
                              <option key={ab.id} value={ab.id}>
                                {ab.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="flex items-center justify-between pt-1 border-t border-white/5">
                          <span className="text-neutral-500">Flight Dist: {distKm} km</span>
                          <span className={inRange ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                            {inRange ? `IN RANGE (${item.maxRangeKm}km)` : `FALLS SHORT @ ${item.maxRangeKm}km`}
                          </span>
                        </div>
                      </div>

                      {/* Loadout Section if exists */}
                      {!isCollapsed && item.threat.weaponsCatalog && item.threat.weaponsCatalog.length > 0 && (
                        <div className="bg-black/30 p-3 rounded-2xl space-y-2.5 border border-white/5">
                          <div className="flex justify-between items-center text-[10px] text-slate-400 font-sans border-b border-white/5 pb-1.5">
                            <span className="font-semibold uppercase tracking-wider">Weapon Loadout:</span>
                            <span className="font-mono font-medium">
                              Slots: {
                                Object.entries(item.loadout).reduce((sum, [wName, qty]) => {
                                  const w = item.threat.weaponsCatalog?.find(x => x.name === wName);
                                  return sum + (w ? w.weightSlots * qty : 0);
                                }, 0)
                              }/{item.threat.maxSlots}
                            </span>
                          </div>
                          
                          <div className="space-y-3">
                            {/* Set 1: Heavy Strike Loadout */}
                            {item.threat.weaponsCatalog.some(w => w.set === 1) && (
                              <div className="space-y-1.5">
                                <div className="text-[10px] text-rose-400 font-semibold tracking-wide uppercase border-b border-white/5 pb-1 mb-1">
                                  Set 1: Heavy Strike Munitions
                                </div>
                                {item.threat.weaponsCatalog.filter(w => w.set === 1).map(w => {
                                  const qty = item.loadout[w.name] || 0;
                                  const isRaadCM400Conflict = item.threat.name.toLowerCase().includes('jf-17') && (
                                    (w.name === "Ra'ad ALCM" && (item.loadout['CM-400AKG Supersonic'] || 0) > 0) ||
                                    (w.name === "CM-400AKG Supersonic" && (item.loadout["Ra'ad ALCM"] || 0) > 0)
                                  );

                                  return (
                                    <div key={w.name} className="flex justify-between items-center text-[11px] gap-2 p-1 rounded-xl hover:bg-white/[0.02]">
                                      <div className="flex-1">
                                        <div className="text-slate-200 font-medium leading-tight">{w.name}</div>
                                        <div className="text-[10px] text-slate-500 font-sans">
                                          Rng: {w.range}km • M{w.speed} • {w.weightSlots} Slot{w.weightSlots !== 1 && 's'}
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-1.5">
                                        <span className="text-emerald-400 font-mono font-bold mr-1">${w.cost}M</span>
                                        <button
                                          type="button"
                                          disabled={qty === 0}
                                          onClick={() => adjustThreatWeapon(item.id, w.name, -1)}
                                          className="w-4 h-4 rounded-md bg-white/10 disabled:opacity-30 hover:bg-white/20 flex items-center justify-center font-bold text-white active:scale-90 cursor-pointer"
                                        >
                                          -
                                        </button>
                                        <input
                                          type="number"
                                          min="0"
                                          max={w.maxQty}
                                          value={qty}
                                          onChange={e => {
                                            const raw = e.target.value;
                                            if (raw === '') {
                                              setThreatWeaponQty(item.id, w.name, '');
                                            } else {
                                              const val = parseInt(raw);
                                              if (!isNaN(val)) {
                                                setThreatWeaponQty(item.id, w.name, val);
                                              }
                                            }
                                          }}
                                          className="w-7 text-center bg-transparent text-white text-xs font-mono font-bold outline-none border-none p-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                        />
                                        <button
                                          type="button"
                                          disabled={qty >= w.maxQty || isRaadCM400Conflict}
                                          onClick={() => adjustThreatWeapon(item.id, w.name, 1)}
                                          className="w-4 h-4 rounded-md bg-white/10 disabled:opacity-30 hover:bg-white/20 flex items-center justify-center font-bold text-white active:scale-90 cursor-pointer"
                                        >
                                          +
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            {/* Set 2: Tactical Self-Defence */}
                            {item.threat.weaponsCatalog.some(w => w.set === 2) && (
                              <div className="space-y-1.5">
                                <div className="text-[10px] text-emerald-400 font-semibold tracking-wide uppercase border-b border-white/5 pb-1 mb-1">
                                  Set 2: Tactical Air-to-Air Defense
                                </div>
                                {item.threat.weaponsCatalog.filter(w => w.set === 2).map(w => {
                                  const qty = item.loadout[w.name] || 0;
                                  const isRaadCM400Conflict = item.threat.name.toLowerCase().includes('jf-17') && (
                                    (w.name === "Ra'ad ALCM" && (item.loadout['CM-400AKG Supersonic'] || 0) > 0) ||
                                    (w.name === "CM-400AKG Supersonic" && (item.loadout["Ra'ad ALCM"] || 0) > 0)
                                  );

                                  return (
                                    <div key={w.name} className="flex justify-between items-center text-[11px] gap-2 p-1 rounded-xl hover:bg-white/[0.02]">
                                      <div className="flex-1">
                                        <div className="text-slate-200 font-medium leading-tight">{w.name}</div>
                                        <div className="text-[10px] text-slate-500 font-sans">
                                          Rng: {w.range}km • M{w.speed} • {w.weightSlots} Slot{w.weightSlots !== 1 && 's'}
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-1.5">
                                        <span className="text-emerald-400 font-mono font-bold mr-1">${w.cost}M</span>
                                        <button
                                          type="button"
                                          disabled={qty === 0}
                                          onClick={() => adjustThreatWeapon(item.id, w.name, -1)}
                                          className="w-4 h-4 rounded-md bg-white/10 disabled:opacity-30 hover:bg-white/20 flex items-center justify-center font-bold text-white active:scale-90 cursor-pointer"
                                        >
                                          -
                                        </button>
                                        <input
                                          type="number"
                                          min="0"
                                          max={w.maxQty}
                                          value={qty}
                                          onChange={e => {
                                            const raw = e.target.value;
                                            if (raw === '') {
                                              setThreatWeaponQty(item.id, w.name, '');
                                            } else {
                                              const val = parseInt(raw);
                                              if (!isNaN(val)) {
                                                setThreatWeaponQty(item.id, w.name, val);
                                              }
                                            }
                                          }}
                                          className="w-7 text-center bg-transparent text-white text-xs font-mono font-bold outline-none border-none p-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                        />
                                        <button
                                          type="button"
                                          disabled={qty >= w.maxQty || isRaadCM400Conflict}
                                          onClick={() => adjustThreatWeapon(item.id, w.name, 1)}
                                          className="w-4 h-4 rounded-md bg-white/10 disabled:opacity-30 hover:bg-white/20 flex items-center justify-center font-bold text-white active:scale-90 cursor-pointer"
                                        >
                                          +
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <button
              onClick={handleConfirmAttacker}
              disabled={attackerProcured.length === 0 || attackerTotalSpent > attackerBudget}
              className="btn-primary w-full py-3 text-xs font-semibold tracking-tight flex items-center justify-center gap-2 cursor-pointer shadow-lg disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 transition-all font-sans"
            >
              <span>Proceed to Defensive Shield</span>
              <span>→</span>
            </button>
          </div>

          {/* Strike Catalog (Center, Natural Free-Flow Scroll) */}
          <div className="lg:col-span-5 card p-5 space-y-4 border border-white/10 bg-[#111317]/95 shadow-[0_16px_40px_rgba(0,0,0,0.5)]">
            <div className="flex flex-wrap gap-4 items-center justify-between border-b border-white/[0.08] pb-3.5">
              <h3 className="text-xs font-semibold text-rose-400 tracking-tight">Hostile Strike Catalog</h3>
              
              {/* Apple Segmented Country Tabs */}
              <div className="flex flex-wrap gap-1 bg-white/[0.06] border border-white/10 p-1 rounded-full shadow-inner">
                {Object.keys(COUNTRY_META).map(cid => {
                  const meta = COUNTRY_META[cid as keyof typeof COUNTRY_META];
                  const isActive = attCountryTab === cid;
                  return (
                    <button
                      key={cid}
                      type="button"
                      onClick={() => setAttCountryTab(cid)}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 select-none active:scale-95 cursor-pointer ${
                        isActive
                          ? 'bg-rose-500/25 text-rose-200 font-semibold border border-rose-500/30 shadow-sm'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {meta.flag} {meta.label}
                    </button>
                  );
                })}
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {THREAT_CATALOG.filter(threat => (threat.country || 'generic') === attCountryTab).map(threat => (
                <div
                  key={threat.id}
                  onClick={() => addThreatToCart(threat)}
                  className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-rose-500/35 hover:bg-white/[0.06] flex flex-col justify-between cursor-pointer transition-all duration-200 shadow-sm active:scale-[0.98] select-none group"
                >
                  <div className="mb-3.5">
                    <div className="flex items-start justify-between gap-3 mb-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center p-1 group-hover:scale-105 transition-transform shrink-0">
                          {renderEquipmentSilhouette(threat.type, threat.color || '#f43f5e')}
                        </div>
                        <div>
                          <h4 className="text-sm font-semibold text-white tracking-tight leading-tight">{threat.name}</h4>
                          <span className="text-[10px] font-sans font-medium px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/25 inline-block mt-0.5">
                            {threat.type}
                          </span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xs font-mono font-bold text-rose-400">${threat.cost}M</div>
                        <div className="text-[9px] text-neutral-400 font-sans">Unit Base</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 p-2 rounded-xl bg-black/25 border border-white/5 text-[10px] text-neutral-300 text-center font-sans mb-1">
                      <div>
                        <span className="text-neutral-500 block text-[9px] uppercase">Speed</span>
                        <span className="font-semibold text-white">M{threat.speed}</span>
                      </div>
                      <div>
                        <span className="text-neutral-500 block text-[9px] uppercase">Max Range</span>
                        <span className="font-semibold text-amber-300">{getThreatRealRangeKm(threat.name, threat.type)}km</span>
                      </div>
                      <div>
                        <span className="text-neutral-500 block text-[9px] uppercase">RCS</span>
                        <span className="font-semibold text-white">{threat.rcs}m²</span>
                      </div>
                    </div>
                  </div>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      addThreatToCart(threat);
                    }}
                    className="w-full py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-200 text-xs font-semibold active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>+ Add to Salvo</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Sticky Fixed Top-Right Full-Height Map + Top-Right Action CTA (Attacker) */}
          <div className="lg:col-span-4 lg:sticky lg:top-[68px] z-20 card p-3.5 border border-white/10 bg-[#111317]/95 space-y-2.5 shadow-[0_16px_40px_rgba(0,0,0,0.5)]">
            <div className="flex items-center justify-between gap-2 pb-1 border-b border-white/[0.06]">
              <div>
                <h3 className="text-[11px] font-semibold text-rose-400 tracking-tight uppercase font-mono">
                  Strike Planner ({NATION_META[attackerNation].shortCode} → {NATION_META[defenderNation].shortCode})
                </h3>
                <span className="text-[9.5px] font-mono text-amber-300 truncate block max-w-[175px]">
                  {pendingLaunchCoord.label.replace(/^(PAF Base|PLAAF)\s+/i, '').split(' ')[0]} → {pendingTargetBase.name.replace(/^(PAF Base|PLAAF)\s+/i, '').replace(' AFS', '')}
                </span>
              </div>
              <button
                type="button"
                onClick={handleConfirmAttacker}
                disabled={attackerProcured.length === 0 || attackerTotalSpent > attackerBudget}
                className="px-3.5 py-2 rounded-xl bg-[#c8a96a] hover:bg-[#d4bc89] text-[#0b0c0e] text-[11px] font-bold tracking-tight flex items-center gap-1.5 shadow-lg disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 transition-all cursor-pointer shrink-0"
              >
                <span>Proceed to Defence</span>
                <span>→</span>
              </button>
            </div>

            {/* Quick Nation Side Switcher right on Planner */}
            <div className="flex items-center justify-between gap-1.5 text-[9.5px] font-mono bg-black/35 px-2 py-1.5 rounded-lg border border-white/5">
              <div className="flex items-center gap-1">
                <span className="text-rose-400">ATT:</span>
                {(['pakistan', 'china', 'india'] as TheaterNation[]).map(n => (
                  <button
                    key={`p-att-${n}`}
                    type="button"
                    onClick={() => handleSelectNations(n, defenderNation)}
                    className={`px-1.5 py-0.5 rounded cursor-pointer ${attackerNation === n ? 'bg-rose-500/30 text-white border border-rose-400/60 font-bold' : 'text-neutral-400 hover:text-white'}`}
                  >
                    {NATION_META[n].shortCode}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1">
                <span className="text-emerald-400">DEF:</span>
                {(['india', 'pakistan', 'china'] as TheaterNation[]).map(n => (
                  <button
                    key={`p-def-${n}`}
                    type="button"
                    onClick={() => handleSelectNations(attackerNation, n)}
                    className={`px-1.5 py-0.5 rounded cursor-pointer ${defenderNation === n ? 'bg-emerald-500/30 text-white border border-emerald-400/60 font-bold' : 'text-neutral-400 hover:text-white'}`}
                  >
                    {NATION_META[n].shortCode}
                  </button>
                ))}
              </div>
            </div>

            <TheaterMapPlanner
              mode="attacker"
              attackerNation={attackerNation}
              defenderNation={defenderNation}
              attackerUnits={attackerProcured.map(item => ({
                id: item.id,
                name: item.threat.name,
                type: item.threat.type,
                maxRangeKm: item.maxRangeKm,
                speed: item.threat.speed,
                qty: Number(item.count) || 1,
                launchLat: item.launchLat,
                launchLng: item.launchLng,
                launchLabel: item.launchLabel,
                targetBaseId: item.targetBaseId,
                targetBaseName: item.targetBaseName,
                targetLat: item.targetLat,
                targetLng: item.targetLng,
              }))}
              defenderUnits={[]}
              activeAttackerId={selectedAttackerInstanceId}
              onSelectAttackerUnit={(id) => setSelectedAttackerInstanceId(id)}
              onPlaceOrMoveAttacker={handlePlaceOrMoveAttacker}
              onAssignAttackerTarget={handleAssignAttackerTarget}
            />

            <p className="text-[10px] text-neutral-400 font-sans leading-snug">
              Strikes can only launch from inside {NATION_META[attackerNation].name}. Click inside {NATION_META[attackerNation].name} to set launch point, and click any green base inside {NATION_META[defenderNation].name} to target.
            </p>
          </div>
        </div>
      )}

      {/* DEFENDER PROCUREMENT & PLACEMENT PHASE */}
      {phase === 'procure_defender' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start animate-fade-in-up">
          {/* Cart & Placed Batteries (Left) */}
          <div className="lg:col-span-3 card p-4 space-y-4 h-fit border border-white/10 bg-[#111317]/95 shadow-[0_16px_40px_rgba(0,0,0,0.5)]">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <h3 className="text-xs font-semibold text-emerald-400 tracking-tight">Integrated Defense Manifest</h3>
              <span className="text-[10px] font-sans px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                {defenderProcured.length} Batteries
              </span>
            </div>
            
            <div className="p-4 rounded-2xl bg-emerald-500/[0.08] border border-emerald-500/20 shadow-sm space-y-2">
              <div className="text-[11px] text-emerald-300/80 font-sans">Procured Shield Outlay:</div>
              <div className={`text-2xl font-mono font-bold ${defenderTotalSpent > defenderBudget ? 'text-rose-400' : 'text-white'}`}>
                ${defenderTotalSpent.toFixed(1)}M <span className="text-sm font-normal text-slate-400">/ ${defenderBudget}M</span>
              </div>
              <div className="w-full bg-white/[0.08] rounded-full h-2 overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (defenderTotalSpent / defenderBudget) * 100)}%` }}
                />
              </div>
            </div>

            {/* Configured placements */}
            <div className="space-y-3 pr-0.5">
              {(() => {
                const groupedDefender: { [systemId: string]: SelectedDefence[] } = {};
                defenderProcured.forEach(item => {
                  if (!groupedDefender[item.system.id]) {
                    groupedDefender[item.system.id] = [];
                  }
                  groupedDefender[item.system.id].push(item);
                });

                if (Object.keys(groupedDefender).length === 0) {
                  return <div className="text-xs text-slate-500 text-center py-8 font-sans">No units deployed. Select from systems catalogue.</div>;
                }

                return Object.entries(groupedDefender).map(([systemId, batteries]) => {
                  const firstBattery = batteries[0];
                  const system = firstBattery.system;
                  const currentQty = batteries.length;
                  const selectedMissile = firstBattery.selectedMissile;
                  const isCollapsed = collapsedDefenders[systemId] || false;

                  return (
                    <div key={systemId} className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3 text-xs shadow-sm hover:border-emerald-500/30 transition-all">
                      {/* Group Header */}
                      <div className="flex justify-between items-center pb-2 border-b border-white/[0.06]">
                        <div className="flex items-center gap-2 cursor-pointer select-none" onClick={() => toggleDefenderCollapse(systemId)}>
                          <span className="text-slate-400 hover:text-white transition-all text-[10px] w-3 text-center">
                            {isCollapsed ? '▼' : '▲'}
                          </span>
                          <div>
                            <div className="font-semibold text-white tracking-tight flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: system.color }} />
                              {system.name}
                            </div>
                            <div className="text-[10px] text-slate-400 font-sans">
                              Base: <span className="text-emerald-400 font-mono font-medium">${system.batteryCost}M each</span>
                            </div>
                          </div>
                        </div>
                        {/* Quantity Controls */}
                        <div className="flex items-center gap-1.5 bg-black/40 px-2 py-1 rounded-xl border border-white/5">
                          <button
                            type="button"
                            onClick={() => adjustGroupQuantity(systemId, currentQty - 1)}
                            className="w-5 h-5 rounded-lg bg-white/[0.08] hover:bg-white/[0.18] flex items-center justify-center text-xs text-white active:scale-90 transition-all cursor-pointer font-bold"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min="0"
                            value={groupQuantities[systemId] !== undefined ? groupQuantities[systemId] : currentQty}
                            onChange={e => {
                              const raw = e.target.value;
                              if (raw === '') {
                                setGroupQuantities(g => ({ ...g, [systemId]: '' }));
                                adjustGroupQuantity(systemId, 0, false);
                              } else {
                                const val = parseInt(raw);
                                if (!isNaN(val) && val >= 0) {
                                  setGroupQuantities(g => ({ ...g, [systemId]: val }));
                                  adjustGroupQuantity(systemId, val, false);
                                }
                              }
                            }}
                            className="w-8 text-center bg-transparent text-white text-xs font-mono font-bold outline-none border-none p-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          />
                          <button
                            type="button"
                            onClick={() => adjustGroupQuantity(systemId, currentQty + 1)}
                            className="w-5 h-5 rounded-lg bg-white/[0.08] hover:bg-white/[0.18] flex items-center justify-center text-xs text-white active:scale-90 transition-all cursor-pointer font-bold"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {!isCollapsed && (
                        <>
                          {/* Dynamic Composition (Amount of Equipment) */}
                          {system.composition && (
                            <div className="bg-black/30 p-2.5 rounded-xl border border-white/5 space-y-1.5">
                              <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold font-sans">Regiment Composition:</div>
                              <div className="grid grid-cols-1 gap-1 text-[10px] text-slate-300">
                                {system.composition.map((comp, idx) => (
                                  <div key={idx} className="flex justify-between font-mono">
                                    <span>{comp.name}:</span>
                                    <span className="text-white font-bold">{comp.qty * currentQty}x</span>
                                  </div>
                                ))}
                                {system.category !== 'RADAR' && (
                                  <div className="flex justify-between font-mono text-emerald-400 pt-1 border-t border-white/[0.04]">
                                    <span>Total Launch Ready:</span>
                                    <span className="font-bold">{batteries.reduce((sum, b) => sum + (Number(b.missilesPurchased) || 0), 0)} missiles</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}

                          {/* Missile Selection */}
                          {system.missileOptions && system.missileOptions.length > 0 && (
                            <div className="bg-black/30 p-2.5 rounded-xl border border-white/5 space-y-1.5">
                              <div className="flex justify-between text-[10px] text-slate-400 font-sans">
                                <span className="font-medium">Armed Missile Variant:</span>
                                <span className="text-emerald-400 font-mono font-semibold">${selectedMissile.cost}M ea</span>
                              </div>
                              <select
                                value={selectedMissile.name}
                                onChange={e => changeGroupMissileType(systemId, e.target.value)}
                                className="w-full bg-slate-950/80 text-white border border-white/10 rounded-xl px-2 py-1.5 text-[11px] font-sans outline-none focus:border-emerald-400 transition-all cursor-pointer"
                              >
                                {system.missileOptions.map(opt => (
                                  <option key={opt.name} value={opt.name}>
                                    {opt.name} (Range: {opt.range}km • M{opt.speed} • {(opt.accuracy*100).toFixed(0)}% Acc)
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}

                          {/* Airbase Stationing Selector (Replaced coordinate sliders with map/base placement) */}
                          <div className="space-y-2 max-h-[240px] overflow-y-auto pr-1 border-t border-white/[0.06] pt-2">
                            <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold font-sans">Airbase Stationing & Ammo (Click base on map):</div>
                            {batteries.map((battery, idx) => (
                              <div
                                key={battery.id}
                                onClick={() => setSelectedDefenderInstanceId(battery.id)}
                                className={`p-2.5 rounded-xl text-[10px] space-y-2 cursor-pointer transition-all ${
                                  selectedDefenderInstanceId === battery.id
                                    ? 'bg-emerald-950/35 border border-emerald-500/50'
                                    : 'bg-black/25 border border-white/5 hover:border-white/15'
                                }`}
                              >
                                <div className="flex justify-between items-center text-slate-300 font-medium">
                                  <span className="font-mono font-bold text-emerald-300">Battery #{idx + 1}</span>
                                  {system.category !== 'RADAR' && (
                                    <div className="flex items-center gap-1.5" onClick={e => e.stopPropagation()}>
                                      <span className="text-slate-400">Ammo:</span>
                                      <button
                                        type="button"
                                        onClick={() => adjustBatteryAmmo(battery.id, -2)}
                                        className="w-4 h-4 rounded-md bg-white/10 hover:bg-white/20 flex items-center justify-center text-[9px] font-bold text-white active:scale-90 transition-all cursor-pointer"
                                      >
                                        -2
                                      </button>
                                      <input
                                        type="number"
                                        min="0"
                                        value={battery.missilesPurchased}
                                        onChange={e => {
                                          const raw = e.target.value;
                                          if (raw === '') {
                                            setBatteryAmmo(battery.id, '');
                                          } else {
                                            const val = parseInt(raw);
                                            if (!isNaN(val) && val >= 0) {
                                              setBatteryAmmo(battery.id, val);
                                            }
                                          }
                                        }}
                                        className="w-7 text-center bg-transparent text-white text-xs font-mono font-bold outline-none border-none p-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => adjustBatteryAmmo(battery.id, 2)}
                                        className="w-4 h-4 rounded-md bg-white/10 hover:bg-white/20 flex items-center justify-center text-[9px] font-bold text-white active:scale-90 transition-all cursor-pointer"
                                      >
                                        +2
                                      </button>
                                    </div>
                                  )}
                                </div>
                                <div className="flex items-center justify-between gap-2" onClick={e => e.stopPropagation()}>
                                  <span className="text-neutral-400 font-mono text-[9px]">Stationed ({NATION_META[defenderNation].shortCode}):</span>
                                  <select
                                    value={battery.stationedBaseId || ''}
                                    onChange={(e) => {
                                      const ab = getAirbasesForNation(defenderNation).find(b => b.id === e.target.value);
                                      if (ab) {
                                        setDefenderProcured(prev =>
                                          prev.map(b =>
                                            b.id === battery.id
                                              ? { ...b, lat: ab.lat, lng: ab.lng, stationedBaseId: ab.id, stationedBaseName: ab.name }
                                              : b
                                          )
                                        );
                                      }
                                    }}
                                    className="bg-zinc-900 border border-white/10 rounded px-1.5 py-0.5 text-[10px] text-emerald-300 font-mono outline-none max-w-[165px]"
                                  >
                                    {battery.stationedBaseId?.startsWith('custom-') && (
                                      <option value={battery.stationedBaseId}>{battery.stationedBaseName}</option>
                                    )}
                                    {getAirbasesForNation(defenderNation).map(ab => (
                                      <option key={ab.id} value={ab.id}>
                                        {ab.name}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  );
                });
              })()}
            </div>

            <div className="flex gap-2 pt-2">
              <button onClick={() => setPhase('procure_attacker')} className="btn-secondary w-1/3">← Back</button>
              <button
                onClick={handleConfirmDefender}
                disabled={defenderProcured.length === 0 || warning !== null}
                className="btn-primary w-2/3 py-2.5 text-xs tracking-tight flex items-center justify-center gap-2 cursor-pointer shadow-lg disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 transition-all"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                </svg>
                <span>Execute Simulation</span>
              </button>
            </div>
          </div>

          {/* Air Defense Catalog (Center, Natural Free-Flow Scroll) */}
          <div className="lg:col-span-5 card p-5 space-y-4 border border-white/10 bg-[#111317]/95 shadow-[0_16px_40px_rgba(0,0,0,0.5)]">
            <div className="flex flex-wrap gap-4 items-center justify-between border-b border-white/[0.08] pb-3.5">
              <h3 className="text-xs font-semibold text-slate-200 tracking-tight">Air Defense Systems Catalog</h3>
              
              {/* Apple Segmented Country Tabs */}
              <div className="flex flex-wrap gap-1 bg-white/[0.06] border border-white/10 p-1 rounded-full shadow-inner">
                {Object.keys(COUNTRY_META).filter(cid => cid !== 'generic').map(cid => {
                  const meta = COUNTRY_META[cid as keyof typeof COUNTRY_META];
                  const isActive = defCountryTab === cid;
                  return (
                    <button
                      key={cid}
                      type="button"
                      onClick={() => setDefCountryTab(cid)}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 select-none active:scale-95 cursor-pointer ${
                        isActive
                          ? 'bg-white/20 text-white font-semibold shadow-sm'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {meta.flag} {meta.label}
                    </button>
                  );
                })}
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {DEFENCE_CATALOG.filter(sys => (sys.country || 'india') === defCountryTab).map(sys => (
                <div
                  key={sys.id}
                  onClick={() => addDefenceBattery(sys)}
                  className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-emerald-500/35 hover:bg-white/[0.06] flex flex-col justify-between cursor-pointer transition-all duration-200 shadow-sm active:scale-[0.98] select-none group"
                >
                  <div className="mb-3.5">
                    <div className="flex items-start justify-between gap-3 mb-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center p-1 group-hover:scale-105 transition-transform shrink-0">
                          {renderEquipmentSilhouette(sys.category, sys.color || '#10b981')}
                        </div>
                        <div>
                          <h4 className="text-sm font-semibold text-white tracking-tight leading-tight">{sys.name}</h4>
                          <span className="text-[10px] font-sans font-medium px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 inline-block mt-0.5">
                            {sys.category}
                          </span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xs font-mono font-bold text-emerald-400">${sys.batteryCost}M</div>
                        <div className="text-[9px] text-neutral-400 font-sans">Battery Base</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 p-2 rounded-xl bg-black/25 border border-white/5 text-[10px] text-neutral-300 text-center font-sans mb-1">
                      <div>
                        <span className="text-neutral-500 block text-[9px] uppercase">Range</span>
                        <span className="font-semibold text-white">{sys.range}km</span>
                      </div>
                      <div>
                        <span className="text-neutral-500 block text-[9px] uppercase">Alt Envelope</span>
                        <span className="font-semibold text-white">{sys.minAlt}-{sys.maxAlt}m</span>
                      </div>
                      <div>
                        <span className="text-neutral-500 block text-[9px] uppercase">Base Pk</span>
                        <span className="font-semibold text-emerald-400">{(sys.accuracy * 100).toFixed(0)}%</span>
                      </div>
                    </div>
                  </div>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      addDefenceBattery(sys);
                    }}
                    className="w-full py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-200 text-xs font-semibold active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>+ Deploy Unit</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Sticky Fixed Top-Right Full-Height Map + Top-Right Execute Button (Defender) */}
          <div className="lg:col-span-4 lg:sticky lg:top-[68px] z-20 card p-3.5 border border-white/10 bg-[#111317]/95 space-y-2.5 shadow-[0_16px_40px_rgba(0,0,0,0.5)]">
            <div className="flex items-center justify-between gap-2 pb-1 border-b border-white/[0.06]">
              <div>
                <h3 className="text-[11px] font-semibold text-emerald-400 tracking-tight uppercase font-mono">
                  Defence Deployment ({NATION_META[defenderNation].shortCode})
                </h3>
                <span className="text-[9.5px] font-mono text-red-300">
                  {attackerProcured.length} {NATION_META[attackerNation].shortCode} Red Dots (Fog-of-War)
                </span>
              </div>
              <button
                type="button"
                onClick={handleConfirmDefender}
                disabled={defenderProcured.length === 0 || warning !== null}
                className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#05100a] text-[11px] font-bold tracking-tight flex items-center gap-1.5 shadow-lg disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 transition-all cursor-pointer shrink-0"
              >
                <span>⚡ Execute Simulation</span>
              </button>
            </div>

            {/* Quick Nation Side Switcher right on Defender Planner */}
            <div className="flex items-center justify-between gap-1.5 text-[9.5px] font-mono bg-black/35 px-2 py-1.5 rounded-lg border border-white/5">
              <div className="flex items-center gap-1">
                <span className="text-rose-400">ATT:</span>
                {(['pakistan', 'china', 'india'] as TheaterNation[]).map(n => (
                  <button
                    key={`d-att-${n}`}
                    type="button"
                    onClick={() => handleSelectNations(n, defenderNation)}
                    className={`px-1.5 py-0.5 rounded cursor-pointer ${attackerNation === n ? 'bg-rose-500/30 text-white border border-rose-400/60 font-bold' : 'text-neutral-400 hover:text-white'}`}
                  >
                    {NATION_META[n].shortCode}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1">
                <span className="text-emerald-400">DEF:</span>
                {(['india', 'pakistan', 'china'] as TheaterNation[]).map(n => (
                  <button
                    key={`d-def-${n}`}
                    type="button"
                    onClick={() => handleSelectNations(attackerNation, n)}
                    className={`px-1.5 py-0.5 rounded cursor-pointer ${defenderNation === n ? 'bg-emerald-500/30 text-white border border-emerald-400/60 font-bold' : 'text-neutral-400 hover:text-white'}`}
                  >
                    {NATION_META[n].shortCode}
                  </button>
                ))}
              </div>
            </div>

            <TheaterMapPlanner
              mode="defender"
              attackerNation={attackerNation}
              defenderNation={defenderNation}
              attackerUnits={attackerProcured.map(item => ({
                id: item.id,
                name: item.threat.name,
                type: item.threat.type,
                maxRangeKm: item.maxRangeKm,
                speed: item.threat.speed,
                qty: Number(item.count) || 1,
                launchLat: item.launchLat,
                launchLng: item.launchLng,
                launchLabel: item.launchLabel,
                targetBaseId: item.targetBaseId,
                targetBaseName: item.targetBaseName,
                targetLat: item.targetLat,
                targetLng: item.targetLng,
              }))}
              defenderUnits={defenderProcured.map(d => {
                const defDefault = getAirbasesForNation(defenderNation)[0];
                return {
                  id: d.id,
                  name: d.system.name,
                  category: d.system.category,
                  rangeKm: d.selectedMissile?.range || d.system.range,
                  lat: d.lat ?? (defDefault?.lat || 31.43),
                  lng: d.lng ?? (defDefault?.lng || 75.75),
                  stationedBaseId: d.stationedBaseId || (defDefault?.id || 'adampur'),
                  stationedBaseName: d.stationedBaseName || (defDefault?.name || 'Adampur AFS'),
                };
              })}
              activeDefenderId={selectedDefenderInstanceId}
              onSelectDefenderUnit={(id) => setSelectedDefenderInstanceId(id)}
              onDeployDefenderOnBase={handleDeployDefenderOnBase}
              onDeployDefenderAtCoord={handleDeployDefenderAtCoord}
            />

            <p className="text-[10px] text-neutral-400 font-sans leading-snug">
              AD batteries can only be placed inside {NATION_META[defenderNation].name}. Select a battery and click any airbase or point inside {NATION_META[defenderNation].name}. Red dots show {NATION_META[attackerNation].name} launch signatures.
            </p>
          </div>
        </div>
      )}

      {/* SIMULATE ENGAGEMENT PHASE */}
      {phase === 'simulate' && (
        <div className="space-y-4 animate-fade-in-up">
          {/* Tactical Quick-Launch Scenario Dock */}
          <div className="flex items-center justify-between p-2.5 rounded-2xl bg-[#111317]/95 border border-white/10 shadow-lg gap-2.5 flex-wrap">
            <div className="flex items-center gap-2 pl-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
              <span className="text-xs font-semibold text-white tracking-tight">Active Battle Scenarios:</span>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                {
                  id: 'iron_shield',
                  title: 'Operation Iron Shield',
                  subtitle: 'Layered S-400 + Akash',
                  icon: (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                  ),
                },
                {
                  id: 'hypersonic',
                  title: 'Hypersonic Salvo',
                  subtitle: 'Mach 6+ vs BMD',
                  icon: (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0">
                      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                    </svg>
                  ),
                },
                {
                  id: 'drone_swarm',
                  title: 'Drone Swarm Incursion',
                  subtitle: 'Counter-UAS Swarm',
                  icon: (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0">
                      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                    </svg>
                  ),
                },
              ].map(s => {
                const isActive = activeScenario === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => loadQuickScenario(s.id as any)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs transition-all duration-200 cursor-pointer select-none active:scale-95 ${
                      isActive
                        ? 'bg-white/[0.14] text-white border border-white/25 font-semibold shadow-[0_2px_12px_rgba(0,0,0,0.35),inset_0_1px_0_0_rgba(255,255,255,0.25)]'
                        : 'bg-white/[0.03] text-neutral-300 hover:text-white hover:bg-white/[0.07] border border-white/5'
                    }`}
                  >
                    <span className={isActive ? 'text-[#d4bc89]' : 'text-neutral-400'}>{s.icon}</span>
                    <div className="text-left">
                      <div className="leading-none text-[11px] font-medium">{s.title}</div>
                      <div className="text-[9px] text-neutral-400 leading-tight">{s.subtitle}</div>
                    </div>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  if (activeScenario !== 'custom') {
                    loadQuickScenario(activeScenario as any);
                  } else {
                    initSimulationState();
                  }
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-neutral-300 hover:text-white bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 active:scale-95 transition-all cursor-pointer"
                title="Restart battle simulation"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="1 4 1 10 7 10" />
                  <path d="M3.51 15a9 9 0 102.13-9.36L1 10" />
                </svg>
                <span>Restart</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Canvas visual radar map or 3D Holo Arena */}
            <div className="lg:col-span-2 card p-5 space-y-4 flex flex-col items-center relative border border-white/10 bg-slate-900/60 backdrop-blur-2xl shadow-[0_16px_40px_rgba(0,0,0,0.5)]">
              <div className="w-full flex justify-between items-center border-b border-white/[0.08] pb-3.5 gap-3 flex-wrap">
                <div className="flex items-center gap-2.5 flex-wrap">
                  {/* DCS Multi-Mode Segmented View Switcher */}
                  <div className="flex items-center p-1 rounded-full bg-white/[0.06] border border-white/10 shadow-inner flex-wrap gap-1">
                    <button
                      type="button"
                      onClick={() => setSimViewMode('map')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-full transition-all duration-200 cursor-pointer select-none active:scale-95 ${
                        simViewMode === 'map'
                          ? 'bg-[#c8a96a] text-[#0b0c0e] font-bold shadow-[0_2px_12px_rgba(200,169,106,0.35)]'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
                        <line x1="8" y1="2" x2="8" y2="18" />
                        <line x1="16" y1="6" x2="16" y2="22" />
                      </svg>
                      <span>DCS Tactical Map [F10]</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSimViewMode('3d')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-full transition-all duration-200 cursor-pointer select-none active:scale-95 ${
                        simViewMode === '3d'
                          ? 'bg-[#c8a96a] text-[#0b0c0e] font-bold shadow-[0_2px_12px_rgba(200,169,106,0.35)]'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
                        <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                        <line x1="12" y1="22.08" x2="12" y2="12" />
                      </svg>
                      <span>3D Arena [F2]</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSimViewMode('cockpit')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-full transition-all duration-200 cursor-pointer select-none active:scale-95 ${
                        simViewMode === 'cockpit'
                          ? 'bg-[#c8a96a] text-[#0b0c0e] font-bold shadow-[0_2px_12px_rgba(200,169,106,0.35)]'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="22" y1="12" x2="18" y2="12" />
                        <line x1="6" y1="12" x2="2" y2="12" />
                        <line x1="12" y1="6" x2="12" y2="2" />
                        <line x1="12" y1="22" x2="12" y2="18" />
                      </svg>
                      <span>Cockpit BVR [F1]</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSimViewMode('2d')}
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] rounded-full transition-all duration-200 cursor-pointer select-none active:scale-95 ${
                        simViewMode === '2d'
                          ? 'bg-[#c8a96a] text-[#0b0c0e] font-bold shadow-[0_2px_12px_rgba(200,169,106,0.35)]'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <span>2D Canvas</span>
                    </button>
                  </div>

                  {/* Defended Strategic Target Airbase Callout Badge */}
                  {targetAirbase && (
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-mono shadow-sm animate-fade-in">
                      <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                      <span className="font-bold tracking-wide text-rose-400">TARGET:</span>
                      <span className="text-white font-semibold">{targetAirbase.name}</span>
                      <span className="text-rose-300/70 text-[10px] hidden sm:inline">({targetAirbase.command})</span>
                    </div>
                  )}
                </div>

                {/* Apple Dynamic Island Simulation Controls */}
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (simLoadStage !== 'active') {
                        handleSkipCountdown();
                      } else {
                        setIsPlaying(!isPlaying);
                      }
                    }}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-150 cursor-pointer select-none active:scale-95 ${
                      simLoadStage === 'loading'
                        ? 'bg-[#c8a96a]/20 text-[#d4bc89] border border-[#c8a96a]/30'
                        : simLoadStage === 'countdown'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 animate-pulse'
                        : isPlaying
                        ? 'bg-[#c8a96a]/15 text-[#d4bc89] border border-[#c8a96a]/25 hover:bg-[#c8a96a]/25'
                        : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 hover:bg-emerald-500/25'
                    }`}
                  >
                    {simLoadStage === 'loading' ? (
                      <>
                        <span className="w-2 h-2 rounded-full bg-[#c8a96a] animate-ping" />
                        <span>Loading 3D...</span>
                      </>
                    ) : simLoadStage === 'countdown' ? (
                      <>
                        <span>Engage (T-Minus {countdownSec}s)</span>
                        <span>▶</span>
                      </>
                    ) : isPlaying ? (
                      <>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                          <rect x="6" y="4" width="4" height="16" rx="1" />
                          <rect x="14" y="4" width="4" height="16" rx="1" />
                        </svg>
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                          <polygon points="5 3 19 12 5 21 5 3" />
                        </svg>
                        <span>Resume</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1.5 p-1 rounded-full bg-white/[0.06] border border-white/10 shadow-inner px-2.5">
                    <span className="text-[10px] font-sans text-slate-400 font-medium pl-1">Speed</span>
                    {([1, 2, 3, 5, 10] as const).map(speed => (
                      <button
                        key={speed}
                        type="button"
                        onClick={() => setSimSpeed(speed)}
                        className={`px-2 py-0.5 text-[10px] font-mono font-semibold rounded-full transition-all duration-150 cursor-pointer active:scale-90 select-none ${
                          simSpeed === speed
                            ? 'bg-white/20 text-white font-bold shadow-sm'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {speed}x
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-amber-400 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 shadow-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                    T+{simTime}s
                  </div>
                </div>
              </div>

              {/* Display DCS Tactical Map, 3D Arena, Cockpit BVR/RWR, or 2D Tactical Canvas */}
              <div className="relative w-full rounded-2xl">
                {simViewMode === 'map' ? (
                  <DCSSimulationMapView
                    threats={[...visualThreatsRef.current]}
                    defenders={[...defenderProcuredRef.current]}
                    interceptors={[...visualInterceptorsRef.current]}
                    explosions={explosionsRef.current.map(e => ({ id: e.id, x: e.x, y: e.y, lat: e.lat, lng: e.lng, createdAt: e.createdAt ?? 0, kind: e.kind }))}
                    simTime={simTime}
                    isPlaying={isPlaying}
                    simSpeed={simSpeed}
                    weather={weather}
                    ecm={ecm}
                    targetAirbase={targetAirbase}
                    attackerNation={attackerNation}
                    defenderNation={defenderNation}
                    onSelectTarget={setInspectedTarget}
                  />
                ) : simViewMode === '3d' ? (
                  <Simulation3DView
                    threats={[...visualThreatsRef.current]}
                    defenders={[...defenderProcuredRef.current]}
                    interceptors={[...visualInterceptorsRef.current]}
                    explosions={[...explosionsRef.current]}
                    targetAirbase={targetAirbase ? { name: targetAirbase.name, x: targetCoordsRef.current.x, y: targetCoordsRef.current.y } : null}
                    onSelectTarget={setInspectedTarget}
                    onSceneReady={handleSceneReady}
                  />
                ) : simViewMode === 'cockpit' ? (
                  <DCSCockpitBVRView
                    threats={[...visualThreatsRef.current]}
                    defenders={[...defenderProcuredRef.current]}
                    interceptors={[...visualInterceptorsRef.current]}
                    simTime={simTime}
                    isPlaying={isPlaying}
                  />
                ) : (
                  <canvas
                    ref={canvasRef}
                    width={800}
                    height={500}
                    className="bg-[#0b0c0e] rounded-3xl border border-white/10 w-full h-full cursor-pointer"
                    onClick={handleCanvasClick}
                  />
                )}

                {/* Tactical Pre-Engagement Countdown / Loading HUD Overlay */}
                {(simLoadStage === 'loading' || simLoadStage === 'countdown') && (
                  <div className="absolute inset-0 z-30 flex flex-col items-center justify-center p-6 bg-[#0b0c0e]/85 backdrop-blur-md rounded-3xl border border-white/15 animate-in fade-in duration-200">
                    {simLoadStage === 'loading' ? (
                      <div className="flex flex-col items-center gap-4 text-center max-w-md">
                        <div className="relative flex items-center justify-center">
                          <div className="w-16 h-16 rounded-full border-2 border-[#c8a96a]/20 border-t-[#c8a96a] animate-spin" />
                          <div className="absolute w-8 h-8 rounded-full border border-[#c8a96a]/40 animate-ping" />
                          <span className="text-xl">📡</span>
                        </div>
                        <div className="space-y-1.5">
                          <div className="text-xs font-mono font-bold tracking-widest text-[#d4bc89] uppercase">
                            INITIALIZING 3D TACTICAL BATTLESPACE
                          </div>
                          <div className="text-sm font-sans font-medium text-slate-200">
                            {countdownMessage || 'Synchronizing AESA Radars & Target Geodesics...'}
                          </div>
                          <div className="text-[11px] font-mono text-slate-400">
                            Compiling 3D Shaders • Locking Initial Trajectories at Perimeter
                          </div>
                        </div>
                        <div className="flex items-center gap-3 pt-2">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono text-slate-300">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            {defenderProcured.length} Batteries Online
                          </span>
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono text-slate-300">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
                            {threatCountTotal} Inbound Threats
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-4 text-center max-w-lg">
                        {/* Big Digital Countdown Number */}
                        <div className="relative flex items-center justify-center">
                          <div className="w-24 h-24 rounded-full border-2 border-[#c8a96a]/35 flex items-center justify-center bg-[#121417]/95 shadow-[0_0_30px_rgba(200,169,106,0.22)]">
                            {countdownSec === 0 ? (
                              <span className="text-sm font-mono font-extrabold tracking-wider text-emerald-400 animate-pulse">
                                ENGAGE!
                              </span>
                            ) : (
                              <span className="text-4xl font-mono font-extrabold text-[#d4bc89] scale-110 transition-transform duration-200">
                                {countdownSec}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="text-[10px] font-mono font-bold tracking-widest text-[#d4bc89] uppercase">
                            TACTICAL AIR DEFENSE BRIEFING • T-MINUS {countdownSec}s
                          </div>
                          <div className="text-sm font-sans font-semibold text-white tracking-wide">
                            {countdownMessage}
                          </div>
                          <div className="text-[11px] font-mono text-slate-400">
                            Threats standing by at perimeter • Tactical timeline commences at T+0s
                          </div>
                        </div>

                        {/* Fast-forward Skip Button */}
                        <button
                          type="button"
                          onClick={handleSkipCountdown}
                          className="mt-1 flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#c8a96a]/20 hover:bg-[#c8a96a]/30 text-[#d4bc89] border border-[#c8a96a]/40 text-xs font-mono font-semibold transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-lg"
                        >
                          <span>Engage Immediately (T+0s)</span>
                          <span>▶</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Floating Tactical Equipment Inspector inside battlefield viewport */}
                <EquipmentInspector
                  target={inspectedTarget}
                  onClose={() => setInspectedTarget(null)}
                />
              </div>


              {/* Tactical Equipment Legend */}
              <div className="flex gap-4 w-full justify-center text-xs font-sans text-slate-400 pt-1 flex-wrap select-none">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.03] border border-white/5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]" /> SAM Battery / Radar
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.03] border border-white/5">
                  <span className="w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]" /> Inbound Threat
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.03] border border-white/5">
                  <span className="w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(245, 158, 11,0.5)]" /> Interceptor In Flight
                </div>
                <div className="text-[11px] text-slate-500 font-sans self-center">
                  Click any equipment on battlefield to inspect technical specifications
                </div>
              </div>
            </div>

            {/* Live Tactical Telemetry & Events Sidebar (Right) */}
            <div className="card p-5 flex flex-col justify-between h-[580px] border border-white/10 bg-slate-900/60 backdrop-blur-2xl shadow-[0_16px_40px_rgba(0,0,0,0.5)]">
              <div className="space-y-4 overflow-hidden flex flex-col flex-1">
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                  <h3 className="text-xs font-semibold text-white tracking-tight flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                    Live Engagement
                  </h3>
                  <span className="text-[10px] font-sans px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 font-medium">
                    Active Combat
                  </span>
                </div>
                
                {/* Apple Activity Metric Ring & Counters */}
                <div className="grid grid-cols-2 gap-2.5 text-center">
                  <div className="bg-emerald-500/[0.08] p-3 rounded-2xl border border-emerald-500/20 shadow-sm">
                    <div className="text-[10px] font-sans font-medium text-emerald-300">Neutralized</div>
                    <div className="text-2xl font-bold font-mono text-emerald-400 mt-0.5">{hitCount}</div>
                    <div className="text-[9px] text-emerald-400/70 font-sans">Targets Down</div>
                  </div>
                  <div className="bg-rose-500/[0.08] p-3 rounded-2xl border border-rose-500/20 shadow-sm">
                    <div className="text-[10px] font-sans font-medium text-rose-300">Penetrations</div>
                    <div className="text-2xl font-bold font-mono text-rose-400 mt-0.5">{leakerCount}</div>
                    <div className="text-[9px] text-rose-400/70 font-sans">HQ Breaches</div>
                  </div>
                </div>

                {/* Air Defense Batteries Ammunition */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[11px] text-neutral-300 font-medium">
                    <span>Air Defense Systems</span>
                    <span className="text-[10px] text-neutral-400 font-mono">
                      {defenderProcuredRef.current.filter(b => b.system.category !== 'RADAR').length} Batteries Active
                    </span>
                  </div>
                  <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                    {defenderProcuredRef.current.filter(b => b.system.category !== 'RADAR').length === 0 ? (
                      <div className="text-neutral-500 text-center py-3 text-xs">No missile systems active.</div>
                    ) : (
                      defenderProcuredRef.current.filter(b => b.system.category !== 'RADAR').map((battery, idx) => {
                        const maxAmmo = battery.initialMissilesPurchased || battery.system.defaultAmmo || 16;
                        const currAmmo = Number(battery.missilesPurchased) || 0;
                        const pct = maxAmmo > 0 ? Math.min(100, (currAmmo / maxAmmo) * 100) : 0;
                        return (
                          <div
                            key={battery.id}
                            onClick={() =>
                              setInspectedTarget({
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
                            className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5 hover:border-[#c8a96a]/40 hover:bg-white/[0.06] space-y-1.5 cursor-pointer transition-all active:scale-[0.98]"
                            title="Click to inspect 3D military equipment model"
                          >
                            <div className="flex justify-between items-center text-[11px]">
                              <span className="text-neutral-200 font-medium flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: battery.system.color }} />
                                <span className="truncate">{battery.system.name}</span>
                                <span className="text-neutral-500 text-[10px]">#{idx + 1}</span>
                              </span>
                              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                                battery.isDestroyed
                                  ? 'bg-rose-500/20 text-rose-400 font-bold'
                                  : currAmmo === 0
                                  ? 'bg-[#c8a96a]/20 text-[#d4bc89] font-bold'
                                  : 'bg-emerald-500/15 text-emerald-300 font-medium'
                              }`}>
                                {battery.isDestroyed ? 'Destroyed' : `${currAmmo} ready`}
                              </span>
                            </div>
                            {/* Ammo Bar */}
                            {!battery.isDestroyed && (
                              <div className="w-full bg-white/[0.08] rounded-full h-1.5 overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-300 ${
                                    pct > 40 ? 'bg-emerald-400' : pct > 0 ? 'bg-[#c8a96a]' : 'bg-rose-500'
                                  }`}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Combat Telemetry Feed */}
                <div className="space-y-1.5 flex-1 flex flex-col min-h-0">
                  <div className="flex justify-between items-center text-[11px] text-neutral-300 font-medium">
                    <span>Combat Telemetry</span>
                    <span className="text-[10px] text-neutral-400 font-mono">{simLogs.length} Events</span>
                  </div>
                  <div className="space-y-1.5 overflow-y-auto flex-1 p-2 rounded-xl bg-black/40 border border-white/5 text-[11px] font-sans">
                    {simLogs.length === 0 ? (
                      <div className="text-neutral-500 text-center py-4 text-xs font-sans">
                        Scanning airspace for hostile radar contacts...
                      </div>
                    ) : (
                      simLogs.slice().reverse().map((log, index) => {
                        let badgeBg = 'bg-white/[0.08] text-neutral-300';
                        let tag = 'INFO';
                        if (log.type === 'LAUNCH') { badgeBg = 'bg-[#991b1b]/25 text-red-300 border border-red-500/30'; tag = 'LAUNCH'; }
                        if (log.type === 'DETECTION') { badgeBg = 'bg-[#c8a96a]/20 text-[#d4bc89] border border-[#c8a96a]/30'; tag = 'TRACK'; }
                        if (log.type === 'INTERCEPT_SUCCESS') { badgeBg = 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'; tag = 'KILL'; }
                        if (log.type === 'INTERCEPT_FAIL') { badgeBg = 'bg-[#c8a96a]/20 text-[#d4bc89] border border-[#c8a96a]/30'; tag = 'MISS'; }
                        if (log.type === 'BREACH') { badgeBg = 'bg-rose-500/20 text-rose-300 border border-rose-500/30'; tag = 'BREACH'; }

                        const cleanMsg = log.message.replace(/^\[[A-Z_\s]+\]\s*/i, '');
                        return (
                          <div
                            key={index}
                            onClick={() => {
                              const text = log.message;
                              if (text.includes('Wing Loong') || text.includes('UAV') || text.includes('Drone')) {
                                setInspectedTarget({ id: 'uav-1', name: 'Wing Loong II', type: 'THREAT', category: 'UAV', country: 'cn', speed: 0.28, altitude: 4500, rcs: 1.5, cost: 2.0, description: 'Medium-Altitude Long-Endurance (MALE) Armed Reconnaissance UAV with Electro-Optical Turret.' });
                              } else if (text.includes('JF-17') || text.includes('Fighter') || text.includes('Thunder')) {
                                setInspectedTarget({ id: 'jet-1', name: 'JF-17 Thunder Block III', type: 'THREAT', category: 'FIGHTER', country: 'pk', speed: 1.6, altitude: 8500, rcs: 3.0, cost: 32.0, description: '4.5th-Gen Multirole Fighter with AESA Radar and Air-to-Air Missiles.' });
                              } else if (text.includes('Babur') || text.includes('Cruise')) {
                                setInspectedTarget({ id: 'cruise-1', name: 'Babur-3 Cruise Missile', type: 'THREAT', category: 'CRUISE', country: 'pk', speed: 0.8, altitude: 80, rcs: 0.2, cost: 1.8, description: 'Terrain-hugging subsonic cruise missile with deployable wings and turbofan.' });
                              } else if (text.includes('BrahMos')) {
                                setInspectedTarget({ id: 'brahmos-1', name: 'BrahMos PJ-10', type: 'THREAT', category: 'CRUISE', country: 'in', speed: 2.8, altitude: 14000, rcs: 0.4, cost: 3.5, description: 'Supersonic ramjet cruise missile with central air inlet spike.' });
                              } else if (text.includes('Agni') || text.includes('Shaheen') || text.includes('Ghauri') || text.includes('Ballistic')) {
                                setInspectedTarget({ id: 'ballistic-1', name: 'Agni-P Canisterized MRBM', type: 'THREAT', category: 'BALLISTIC', country: 'in', speed: 8.5, altitude: 45000, rcs: 0.1, cost: 8.0, description: 'Two-stage solid-propellant ballistic missile with maneuverable RV warhead.' });
                              } else if (text.includes('40N6') || text.includes('Interceptor') || text.includes('Barak')) {
                                setInspectedTarget({ id: 'int-1', name: '40N6E Ultra Long-Range Interceptor', type: 'INTERCEPTOR', category: 'SAM_INTERCEPTOR', country: 'ru', speed: 6.2, altitude: 30000, rcs: 0.05, cost: 2.5, description: 'Active radar kinetic SAM interceptor with attitude thruster ring.' });
                              } else if (text.includes('S-400')) {
                                setInspectedTarget({ id: 's400-1', name: 'S-400 Triumf Regiment', type: 'DEFENDER', category: 'SAM', country: 'ru', range: 400, cost: 500, description: 'Heavy 8x8 TEL launcher with quad launch canisters.' });
                              }
                            }}
                            className="flex items-center gap-2 py-1.5 px-2 rounded-lg hover:bg-[#c8a96a]/15 cursor-pointer transition-colors border-b border-white/[0.03] last:border-0 active:scale-[0.99]"
                            title="Click to inspect equipment in 3D turntable"
                          >
                            <span className="text-[9px] font-mono text-neutral-400 shrink-0">+{log.time}s</span>
                            <span className={`text-[8.5px] font-sans tracking-wide px-2 py-0.5 rounded-full shrink-0 font-medium ${badgeBg}`}>
                              {tag}
                            </span>
                            <span className="text-neutral-200 truncate text-[11px] font-sans">{cleanMsg}</span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-white/[0.08]">
                <div className="text-[10px] text-neutral-400 font-sans text-center flex items-center justify-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Physics-backed kinematics & AESA cued resolution active
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AFTER-ACTION REPORT PHASE */}
      {phase === 'report' && (
        <div className="space-y-6 animate-fade-in-up">
          {/* Main Executive Summary Card */}
          <div className="card p-6 border border-white/10 bg-slate-900/60 backdrop-blur-2xl shadow-[0_20px_48px_rgba(0,0,0,0.5)] space-y-5">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-5 flex-wrap gap-4">
              <div className="flex items-center gap-5">
                {/* Circular Efficiency Ring (SAM Kills + Out-of-Range Fall-Short = Protected Base) */}
                {(() => {
                  const protectedCount = Math.max(0, threatCountTotal - leakerCount);
                  const protectedPct = ((protectedCount / (threatCountTotal || 1)) * 100);
                  const isBaseSafe = leakerCount === 0 || hitCount >= threatCountTotal * 0.8;
                  return (
                    <>
                      <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                        <svg className="w-20 h-20 -rotate-90" viewBox="0 0 100 100">
                          <circle cx="50" cy="50" r="40" stroke="rgba(255,255,255,0.08)" strokeWidth="8" fill="transparent" />
                          <circle
                            cx="50"
                            cy="50"
                            r="40"
                            stroke="url(#emeraldGradReport)"
                            strokeWidth="8"
                            fill="transparent"
                            strokeDasharray={2 * Math.PI * 40}
                            strokeDashoffset={2 * Math.PI * 40 * (1 - Math.min(1, protectedCount / (threatCountTotal || 1)))}
                            strokeLinecap="round"
                          />
                          <defs>
                            <linearGradient id="emeraldGradReport" x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stopColor="#34d399" />
                              <stop offset="100%" stopColor="#059669" />
                            </linearGradient>
                          </defs>
                        </svg>
                        <div className="absolute text-center">
                          <span className="text-sm font-bold font-mono text-emerald-400">
                            {protectedPct.toFixed(0)}%
                          </span>
                        </div>
                      </div>

                      <div>
                        <h2 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
                          <span>After-Action Intelligence Debrief</span>
                          <span className={`text-[10px] font-sans font-medium px-2.5 py-0.5 rounded-full ${
                            isBaseSafe
                              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                              : 'bg-[#c8a96a]/15 text-[#d4bc89] border border-[#c8a96a]/25'
                          }`}>
                            {leakerCount === 0
                              ? fellShortCount > 0
                                ? `BASE PROTECTED (${fellShortCount} FELL SHORT)`
                                : 'OPTIMAL INTERCEPTION'
                              : hitCount >= threatCountTotal * 0.8
                              ? 'OPTIMAL INTERCEPTION'
                              : 'DEFENSE COMPROMISED'}
                          </span>
                        </h2>
                        <p className="text-xs text-slate-400 font-sans mt-0.5">
                          Automated kinetic resolution, range exhaustion analysis, and expenditure overview
                        </p>
                        {targetAirbase && (
                          <div className="mt-2 text-xs font-mono text-rose-300 bg-rose-500/10 px-2.5 py-1 rounded-full border border-rose-500/20 inline-flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                            <span>Defended Target: <strong>{targetAirbase.name}</strong> ({targetAirbase.command} • {targetAirbase.squadrons.split(',')[0]})</span>
                          </div>
                        )}
                      </div>
                    </>
                  );
                })()}
              </div>

              <div className="text-right">
                <span className="text-[11px] text-slate-400 font-sans block">Base Protection Rate</span>
                <span className="text-2xl font-bold font-mono text-emerald-400">
                  {((Math.max(0, threatCountTotal - leakerCount) / (threatCountTotal || 1)) * 100).toFixed(1)}%
                </span>
              </div>
            </div>
            
            {/* 4 Apple Hero Metric Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
              <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 shadow-sm text-center">
                <div className="text-[10px] uppercase font-sans text-slate-400 font-semibold tracking-wider">Neutralized / Range</div>
                <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">
                  {hitCount + fellShortCount} <span className="text-sm text-slate-400 font-normal">/ {threatCountTotal}</span>
                </div>
                <div className="text-[11px] text-slate-400 font-sans mt-1">
                  {hitCount} SAM Kills{fellShortCount > 0 ? ` • ${fellShortCount} Fell Short` : ''}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 shadow-sm text-center">
                <div className="text-[10px] uppercase font-sans text-slate-400 font-semibold tracking-wider">HQ Penetrations</div>
                <div className="text-2xl font-bold font-mono text-rose-400 mt-1">
                  {leakerCount}
                </div>
                <div className="text-[11px] text-slate-400 font-sans mt-1">Breached command limits</div>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 shadow-sm text-center">
                <div className="text-[10px] uppercase font-sans text-slate-400 font-semibold tracking-wider">Defensive Outlay</div>
                <div className="text-2xl font-bold font-mono text-white mt-1">
                  ${finalDefenderCostCalculated.toFixed(1)}M
                </div>
                <div className="text-[11px] text-slate-400 font-sans mt-1">Hardware loss & ammo spent</div>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 shadow-sm text-center">
                <div className="text-[10px] uppercase font-sans text-slate-400 font-semibold tracking-wider">Exchange Ratio</div>
                <div className="text-2xl font-bold font-mono text-[#d4bc89] mt-1">
                  {(finalAttackerCostCalculated > 0 ? (finalDefenderCostCalculated / finalAttackerCostCalculated) : 1).toFixed(2)}x
                </div>
                <div className="text-[11px] text-slate-400 font-sans mt-1">Defender-to-attacker cost</div>
              </div>
            </div>
          </div>

          {/* Financial Breakdown Card (Apple Comparison Cards) */}
          <div className="card p-6 border border-white/10 bg-slate-900/60 backdrop-blur-2xl shadow-[0_20px_48px_rgba(0,0,0,0.5)] space-y-4">
            <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Asymmetric Financial Outlay Analysis</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Attacker Outlay Card */}
              <div className="bg-rose-500/[0.06] p-5 rounded-2xl border border-rose-500/20 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-rose-500/20 pb-2">
                  <h4 className="text-xs text-rose-400 uppercase tracking-wider font-bold">Attacker Expenses</h4>
                  <span className="text-xs font-mono font-bold text-rose-400">${finalAttackerCostCalculated.toFixed(1)}M</span>
                </div>
                <div className="space-y-2 text-xs font-sans">
                  <div className="flex justify-between text-slate-300">
                    <span>Missiles & Munitions Used:</span>
                    <span className="font-mono font-semibold text-white">${firedWeaponsCost.toFixed(1)}M</span>
                  </div>
                  {lostAircraftCost > 0 && (
                    <div className="flex justify-between text-slate-300">
                      <span>Lost Aircraft & UAVs:</span>
                      <span className="font-mono font-semibold text-white">${lostAircraftCost.toFixed(1)}M</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-rose-500/20 pt-2 font-medium">
                    <span className="text-slate-200">Net Attacker Outlay:</span>
                    <span className="text-rose-400 font-mono font-bold text-sm">${finalAttackerCostCalculated.toFixed(1)}M</span>
                  </div>
                </div>
              </div>

              {/* Defender Outlay Card */}
              <div className="bg-emerald-500/[0.06] p-5 rounded-2xl border border-emerald-500/20 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-emerald-500/20 pb-2">
                  <h4 className="text-xs text-emerald-400 uppercase tracking-wider font-bold">Defender Expenses</h4>
                  <span className="text-xs font-mono font-bold text-emerald-400">${finalDefenderCostCalculated.toFixed(1)}M</span>
                </div>
                <div className="space-y-2 text-xs font-sans">
                  <div className="flex justify-between text-slate-300">
                    <span>Fired Missile Salvos:</span>
                    <span className="font-mono font-semibold text-white">${spentDefenderMissilesCost.toFixed(1)}M</span>
                  </div>
                  {destroyedBatteriesCostCalculated > 0 && (
                    <div className="flex justify-between text-slate-300">
                      <span>Destroyed SAM Units:</span>
                      <span className="font-mono font-semibold text-white">${destroyedBatteriesCostCalculated.toFixed(1)}M</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-emerald-500/20 pt-2 font-medium">
                    <span className="text-slate-200">Net Defender Outlay:</span>
                    <span className="text-emerald-400 font-mono font-bold text-sm">${finalDefenderCostCalculated.toFixed(1)}M</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SAM System Performance Breakdown */}
          <div className="card p-6 border border-white/10 bg-slate-900/60 backdrop-blur-2xl shadow-[0_20px_48px_rgba(0,0,0,0.5)] space-y-4">
            <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">SAM Battery Kinetic Performance Breakdown</h3>
            
            <div className="space-y-4">
              {(() => {
                const deployedSystems = Array.from(new Set(defenderProcuredRef.current.map(b => b.system.id))).map(id => {
                  return defenderProcuredRef.current.find(b => b.system.id === id)!.system;
                }).filter(system => system.category !== 'RADAR');

                if (deployedSystems.length === 0) {
                  return <div className="text-xs text-slate-500 font-sans py-2">No SAM systems deployed.</div>;
                }

                return deployedSystems.map(system => {
                  const systemEngagements = engagements.filter(e => e.systemId === system.id);
                  const overallTotal = systemEngagements.length;
                  const overallSuccess = systemEngagements.filter(e => e.success).length;
                  const overallRate = overallTotal > 0 ? (overallSuccess / overallTotal) * 100 : 0;
                  const overallLeft = defenderProcuredRef.current.filter(b => b.system.id === system.id).reduce((sum, b) => sum + b.missilesPurchased, 0);
                  const overallMissed = overallTotal - overallSuccess;

                  const threatTypes = ['BALLISTIC', 'CRUISE', 'FIGHTER', 'UAV', 'SWARM', 'HYPERSONIC', 'GLIDE_BOMB', 'ROCKET'];
                  
                  return (
                    <div key={system.id} className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3.5 shadow-sm">
                      <div className="flex justify-between items-center border-b border-white/[0.06] pb-2.5 flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: system.color }} />
                          <h4 className="text-sm font-bold text-white">{system.name}</h4>
                          <span className="text-[10px] text-slate-400 font-sans px-2 py-0.5 rounded-full bg-white/[0.05] border border-white/10">
                            {system.category}
                          </span>
                        </div>
                        <div className="text-xs font-sans text-slate-300">
                          Interception Rate: <span className="font-bold font-mono text-emerald-400">{overallRate.toFixed(1)}%</span>
                        </div>
                      </div>

                      {/* Stat summary pills */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                        <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                          <div className="text-[10px] text-slate-400 uppercase font-sans">Fired Salvos</div>
                          <div className="text-sm font-bold font-mono text-white mt-0.5">{overallTotal}</div>
                        </div>
                        <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                          <div className="text-[10px] text-slate-400 uppercase font-sans">Ammo Left</div>
                          <div className="text-sm font-bold font-mono text-emerald-400 mt-0.5">{overallLeft}</div>
                        </div>
                        <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                          <div className="text-[10px] text-slate-400 uppercase font-sans">Intercepted</div>
                          <div className="text-sm font-bold font-mono text-emerald-400 mt-0.5">{overallSuccess}</div>
                        </div>
                        <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                          <div className="text-[10px] text-slate-400 uppercase font-sans">Missed / Leaked</div>
                          <div className="text-sm font-bold font-mono text-rose-400 mt-0.5">{overallMissed}</div>
                        </div>
                      </div>

                      {/* Threat breakdown pills */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {threatTypes.map(type => {
                          const typeEngagements = systemEngagements.filter(e => e.threatType === type);
                          const total = typeEngagements.length;
                          const success = typeEngagements.filter(e => e.success).length;
                          const rate = total > 0 ? (success / total) * 100 : 0;

                          const labelMap: Record<string, string> = {
                            BALLISTIC: 'Ballistic',
                            CRUISE: 'Cruise',
                            FIGHTER: 'Fighter Jets',
                            UAV: 'UAVs',
                            SWARM: 'Drone Swarms',
                            HYPERSONIC: 'Hypersonic',
                            GLIDE_BOMB: 'Glide Bombs',
                            ROCKET: 'Rockets'
                          };

                          if (total === 0) return null;

                          return (
                            <div key={type} className="p-2.5 rounded-xl bg-black/30 border border-white/[0.04] text-center text-xs">
                              <div className="text-slate-400 text-[10px] mb-1 font-sans">{labelMap[type] || type}</div>
                              <div className="text-xs font-bold font-mono text-emerald-400">{rate.toFixed(0)}%</div>
                              <div className="text-[10px] text-slate-500 font-mono mt-0.5">{success}/{total} hits</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          </div>

          {/* Radar Intelligence Support Breakdown */}
          {defenderProcuredRef.current.some(b => b.system.category === 'RADAR') && (
            <div className="card p-6 border border-white/10 bg-slate-900/60 backdrop-blur-2xl shadow-[0_20px_48px_rgba(0,0,0,0.5)] space-y-4">
              <div className="flex items-center gap-2">
                <span className="text-xl">📡</span>
                <h3 className="text-xs font-semibold text-[#d4bc89] uppercase tracking-wider">AESA Radar Early Warning & Target Cueing Report</h3>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed font-sans">
                Active AESA phased-array radar stations illuminate threat vectors in real-time, providing kinetic accuracy cueing boosts to linked surface-to-air missile batteries.
              </p>

              <div className="space-y-4">
                {(() => {
                  const radarBatteries = defenderProcuredRef.current.filter(b => b.system.category === 'RADAR');
                  const radarGroups: Record<string, { system: typeof radarBatteries[0]['system']; count: number }> = {};
                  radarBatteries.forEach(b => {
                    if (!radarGroups[b.system.id]) radarGroups[b.system.id] = { system: b.system, count: 0 };
                    radarGroups[b.system.id].count++;
                  });

                  const totalCueEvents = Object.values(radarCuedKillsRef.current).reduce((s, r) => s + r.cueEvents, 0);
                  const totalCuedKills = Object.values(radarCuedKillsRef.current).reduce((s, r) => s + r.cuedKills, 0);
                  const allAssistedSAMs = new Set<string>();
                  Object.values(radarCuedKillsRef.current).forEach(r => r.assistedSAMs.forEach(n => allAssistedSAMs.add(n)));

                  const totalSAMs = defenderProcuredRef.current.filter(b => b.system.category !== 'RADAR').length;
                  const radarCount = radarBatteries.length;

                  return (
                    <>
                      {/* Summary stats row */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center text-xs">
                        <div className="p-3.5 rounded-2xl bg-[#c8a96a]/[0.08] border border-[#c8a96a]/20 shadow-sm">
                          <div className="text-[10px] text-[#d4bc89] uppercase font-sans font-semibold">Radar Stations</div>
                          <div className="text-xl font-bold font-mono text-white mt-1">{radarCount}</div>
                          <div className="text-[10px] text-slate-400 font-sans mt-0.5">active emitters</div>
                        </div>
                        <div className="p-3.5 rounded-2xl bg-[#c8a96a]/[0.08] border border-[#c8a96a]/20 shadow-sm">
                          <div className="text-[10px] text-[#d4bc89] uppercase font-sans font-semibold">SAMs Assisted</div>
                          <div className="text-xl font-bold font-mono text-emerald-400 mt-1">{allAssistedSAMs.size} / {totalSAMs}</div>
                          <div className="text-[10px] text-slate-400 font-sans mt-0.5">unique units cued</div>
                        </div>
                        <div className="p-3.5 rounded-2xl bg-[#c8a96a]/[0.08] border border-[#c8a96a]/20 shadow-sm">
                          <div className="text-[10px] text-[#d4bc89] uppercase font-sans font-semibold">Cued Kills</div>
                          <div className="text-xl font-bold font-mono text-emerald-400 mt-1">{totalCuedKills}</div>
                          <div className="text-[10px] text-slate-400 font-sans mt-0.5">assisted neutralizations</div>
                        </div>
                        <div className="p-3.5 rounded-2xl bg-[#c8a96a]/[0.08] border border-[#c8a96a]/20 shadow-sm">
                          <div className="text-[10px] text-[#d4bc89] uppercase font-sans font-semibold">Beam Cue Events</div>
                          <div className="text-xl font-bold font-mono text-white mt-1">{totalCueEvents}</div>
                          <div className="text-[10px] text-slate-400 font-sans mt-0.5">illuminations fired</div>
                        </div>
                      </div>

                      {/* Per-radar breakdown */}
                      {Object.entries(radarGroups).map(([sysId, { system, count }]) => {
                        const instanceCueData = Object.entries(radarCuedKillsRef.current)
                          .filter(([, v]) => v.radarName === system.name);
                        const instanceCueEvents = instanceCueData.reduce((s, [, v]) => s + v.cueEvents, 0);
                        const instanceCuedKills = instanceCueData.reduce((s, [, v]) => s + v.cuedKills, 0);
                        const instanceAssistedSAMs = new Set<string>();
                        instanceCueData.forEach(([, v]) => v.assistedSAMs.forEach(n => instanceAssistedSAMs.add(n)));

                        return (
                          <div key={sysId} className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
                            <div className="flex justify-between items-start flex-wrap gap-2">
                              <div className="flex items-center gap-2">
                                <span className="w-2.5 h-2.5 rounded-full bg-[#c8a96a]" />
                                <div>
                                  <div className="text-sm font-bold text-white">{system.name}</div>
                                  <div className="text-[11px] text-slate-400 font-sans">{count} unit{count > 1 ? 's' : ''} deployed • Detection range: {system.range}km • Rotation: 6 RPM</div>
                                </div>
                              </div>
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-sans font-medium bg-[#c8a96a]/15 text-[#d4bc89] border border-[#c8a96a]/30">
                                AESA PHASED ARRAY
                              </span>
                            </div>

                            {instanceCueEvents > 0 ? (
                              <div className="space-y-2">
                                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                                  <div className="p-2.5 rounded-xl bg-black/30 border border-white/5">
                                    <div className="text-slate-400 text-[10px] uppercase font-sans mb-0.5">Cue Events</div>
                                    <div className="font-bold font-mono text-[#d4bc89]">{instanceCueEvents}</div>
                                  </div>
                                  <div className="p-2.5 rounded-xl bg-black/30 border border-white/5">
                                    <div className="text-slate-400 text-[10px] uppercase font-sans mb-0.5">Cued Kills</div>
                                    <div className="font-bold font-mono text-emerald-400">{instanceCuedKills}</div>
                                  </div>
                                  <div className="p-2.5 rounded-xl bg-black/30 border border-white/5">
                                    <div className="text-slate-400 text-[10px] uppercase font-sans mb-0.5">Cue Kill Rate</div>
                                    <div className="font-bold font-mono text-emerald-400">{instanceCueEvents > 0 ? ((instanceCuedKills / instanceCueEvents) * 100).toFixed(0) : 0}%</div>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="text-[11px] text-slate-400 font-sans bg-black/30 rounded-xl p-3 border border-white/5">
                                No active cue sweeps registered during this engagement run. Radar was operational and scanning sectors.
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </>
                  );
                })()}
              </div>
            </div>
          )}

          {/* Action Buttons with Apple Tactile Feedback */}
          <div className="flex gap-3 flex-wrap pt-2">
            <button
              onClick={() => {
                const resetDefender = defenderProcured.map(battery => ({
                  ...battery,
                  isDestroyed: false,
                }));
                setDefenderProcured(resetDefender);
                setPhase('procure_attacker');
                setSimLogs([]);
                setLeakerCount(0);
                setHitCount(0);
              }}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md cursor-pointer flex items-center gap-2 active:scale-95 transition-all duration-150 select-none"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.73-5.73" />
              </svg>
              <span>Retry with Exact Loadout</span>
            </button>

            <button
              onClick={() => {
                setPhase('config');
                setAttackerProcured([]);
                setDefenderProcured([]);
                setSimLogs([]);
                setLeakerCount(0);
                setHitCount(0);
              }}
              className="btn-primary flex items-center justify-center gap-2"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              <span>Launch New Exercise</span>
            </button>
            
            <button
              onClick={() => {
                setPhase('procure_defender');
                setSimLogs([]);
                setLeakerCount(0);
                setHitCount(0);
              }}
              className="btn-secondary flex items-center justify-center gap-2"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              <span>Re-Layer Defense</span>
            </button>
          </div>
        </div>
      )}

      {/* Discreet Apple Telemetry Note */}
      <div className="flex items-center justify-between text-[11px] text-neutral-500 px-3 py-3 border-t border-white/[0.06] mt-4">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400/60" />
          <span>IADES Kinematics Engine • Physics-backed radar cross-section & kinetic envelope resolution</span>
        </div>
        <span className="font-mono text-[10px] text-neutral-600">v2.4 Pro</span>
      </div>
    </div>
  );
}
