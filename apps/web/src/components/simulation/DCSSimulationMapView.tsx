'use client';

import React, { useEffect, useRef, useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { InspectorTarget } from './EquipmentInspector';
import { StrategicAirbase } from '../map/IndiaGeoData';
import {
  TheaterNation,
  TheaterAirbase,
  NATION_META,
  getAllTheaterAirbases,
  getMatchupTheaterView,
  haversineKm,
  localSimOffsetToLatLng,
} from './TheaterGeoUtils';

// ---------------------------------------------------------------------------
// DCS THEATER PRESETS: Authentic geopolitical sectors across India, Pakistan & China
// ---------------------------------------------------------------------------
export interface DCSTheater {
  id: string;
  name: string;
  code: string;
  center: [number, number]; // [lat, lng]
  zoom: number;
  bounds: {
    minLat: number;
    maxLat: number;
    minLng: number;
    maxLng: number;
  };
  hqCoord: [number, number];
  hqName: string;
  description: string;
}

export const DCS_THEATERS: DCSTheater[] = [
  {
    id: 'full_theater',
    name: 'Full Subcontinental Theater (IND–PAK–CHN)',
    code: 'THEATER-ALL',
    center: [31.2, 76.5],
    zoom: 5,
    bounds: {
      minLat: 16.0,
      maxLat: 42.5,
      minLng: 60.5,
      maxLng: 98.5,
    },
    hqCoord: [31.25, 75.75],
    hqName: 'Integrated Theater Air Command C2',
    description: 'Full tri-sector airspace linking India, Pakistan, and Western/Tibetan Chinese PLA theaters.',
  },
  {
    id: 'india_pakistan',
    name: 'India–Pakistan Strategic Sector (IND–PAK)',
    code: 'WAC-SWAC-01',
    center: [30.2, 72.8],
    zoom: 6,
    bounds: {
      minLat: 22.0,
      maxLat: 37.2,
      minLng: 61.2,
      maxLng: 82.0,
    },
    hqCoord: [31.25, 75.75],
    hqName: 'Western & South-Western Air Command Theater',
    description: 'High-density Indo-Pak air defense and standoff cruise/ballistic missile engagement corridor.',
  },
  {
    id: 'punjab_west',
    name: 'Western Front (Punjab / Lahore Axis)',
    code: 'WAC-SEC-01',
    center: [31.45, 75.25],
    zoom: 8,
    bounds: {
      minLat: 30.0,
      maxLat: 33.2,
      minLng: 73.2,
      maxLng: 77.5,
    },
    hqCoord: [31.25, 75.75],
    hqName: 'Western Air Command Forward C2 (Adampur / Halwara)',
    description: 'High-density air defense corridor guarding Punjab plains and national transit arteries.',
  },
  {
    id: 'pakistan_defense',
    name: 'Pakistan Air Defence Sector (Sargodha / Rawalpindi / Lahore)',
    code: 'PAF-ADC-01',
    center: [31.9, 72.4],
    zoom: 7,
    bounds: {
      minLat: 24.5,
      maxLat: 35.8,
      minLng: 66.0,
      maxLng: 75.8,
    },
    hqCoord: [32.048, 72.665],
    hqName: 'PAF Air Defence Command (Sargodha / Nur Khan)',
    description: 'NORSEC & CENSEC layered SAM umbrella securing Sargodha, Rawalpindi, Lahore, and Kamra hubs.',
  },
  {
    id: 'ladakh_lac',
    name: 'Western & Central LAC (Ladakh / Xinjiang / Tibet)',
    code: 'LAC-SEC-02',
    center: [34.2, 78.6],
    zoom: 7,
    bounds: {
      minLat: 31.2,
      maxLat: 39.8,
      minLng: 74.0,
      maxLng: 82.5,
    },
    hqCoord: [34.13, 77.55],
    hqName: 'Leh AFS / Western Plateau LAC',
    description: 'High-altitude Himalayan aerospace corridor linking Ladakh, Hotan, Kashgar, and Ngari Gunsa.',
  },
  {
    id: 'eastern_lac',
    name: 'Eastern LAC & Tibet Theater (Arunachal / Shigatse / Lhasa)',
    code: 'EAC-LAC-03',
    center: [28.6, 91.5],
    zoom: 6,
    bounds: {
      minLat: 24.5,
      maxLat: 32.0,
      minLng: 86.5,
      maxLng: 97.5,
    },
    hqCoord: [27.46, 95.12],
    hqName: 'Eastern Air Command / Tibetan Plateau Theater',
    description: 'Eastern Himalayan A2/AD theater opposite Shigatse, Lhasa Gonggar, Nyingchi, Hasimara, and Chabua.',
  },
  {
    id: 'rajasthan_desert',
    name: 'Desert Sector (Rajasthan / Thar)',
    code: 'SWAC-SEC-03',
    center: [26.45, 72.40],
    zoom: 8,
    bounds: {
      minLat: 24.8,
      maxLat: 28.2,
      minLng: 70.0,
      maxLng: 74.8,
    },
    hqCoord: [26.25, 73.05],
    hqName: 'Jodhpur Air Base Strategic Direction Center',
    description: 'Wide open desert corridor ideal for low-level terrain masking and standoff cruise missiles.',
  },
  {
    id: 'delhi_shield',
    name: 'National Capital Air Defense Shield (Delhi NCR)',
    code: 'CAP-SEC-04',
    center: [28.61, 77.20],
    zoom: 9,
    bounds: {
      minLat: 27.8,
      maxLat: 29.5,
      minLng: 76.2,
      maxLng: 78.4,
    },
    hqCoord: [28.58, 77.20],
    hqName: 'Air HQ Command & Control Fortress (Subroto Park)',
    description: 'Multi-tiered integrated missile umbrella protecting the national capital.',
  },
];

// ---------------------------------------------------------------------------
// DATA INTERFACES
// ---------------------------------------------------------------------------
export interface ThreatData {
  id: string;
  threat: {
    id?: string;
    name: string;
    type: string;
    speed: number;
    altitude: number;
    rcs?: number;
    cost?: number;
    country?: string;
    color?: string;
  };
  x: number;
  y: number;
  lat?: number;
  lng?: number;
  targetLat?: number;
  targetLng?: number;
  targetBaseName?: string;
  maxRangeKm?: number;
  flownKm?: number;
  fellShort?: boolean;
  currentAlt?: number;
  targetX?: number;
  targetY?: number;
  progress?: number;
  isDead?: boolean;
  isLeaked?: boolean;
  detected?: boolean;
  isReturning?: boolean;
  isPatrolling?: boolean;
  distanceToTarget?: number;
}

export interface DefenderData {
  id: string;
  system: {
    id: string;
    name: string;
    category: string;
    range: number; // in km
    altitude?: number;
    batteryCost: number;
    country?: string;
    missileName?: string;
    radarRange?: number;
  };
  x: number;
  y: number;
  lat?: number;
  lng?: number;
  stationedBaseName?: string;
  missilesPurchased?: number | string;
  isDestroyed?: boolean;
  selectedMissile?: {
    name: string;
    range: number;
    speed?: number;
    cost?: number;
  };
}

export interface InterceptorData {
  id: string;
  targetId: string;
  startX: number;
  startY: number;
  startLat?: number;
  startLng?: number;
  x: number;
  y: number;
  lat?: number;
  lng?: number;
  alt?: number;
  progress: number;
  isDead: boolean;
  speed: number;
  color?: string;
  missileName?: string;
  headingDeg?: number;
  isA2A?: boolean;
}

// ---------------------------------------------------------------------------
// AUTHENTIC MILITARY HARDWARE SVG SILHOUETTE RENDERERS
// ---------------------------------------------------------------------------
function buildDefenderWeaponSvg(systemName: string, category: string, color: string, isDestroyed: boolean): string {
  const n = (systemName || '').toUpperCase();
  const c = isDestroyed ? '#ef4444' : color;
  const hull = isDestroyed ? '#3f3f46' : '#334155';

  if (category === 'RADAR') {
    return `
      <svg width="28" height="28" viewBox="0 0 28 28" style="filter:drop-shadow(0 0 6px ${c}88);">
        <rect x="7" y="18" width="14" height="5" rx="1.5" fill="${hull}" stroke="${c}" stroke-width="1"/>
        <path d="M9 17 L14 7 L19 17 Z" fill="#1e293b" stroke="${c}" stroke-width="1.2"/>
        <rect x="8.5" y="4.5" width="11" height="5" rx="1" transform="rotate(-12 14 7)" fill="#0f172a" stroke="${c}" stroke-width="1.2"/>
        <line x1="11" y1="7" x2="17" y2="7" stroke="#fbbf24" stroke-width="1.5"/>
        <path d="M5 6 A11 11 0 0 1 11 2" fill="none" stroke="${c}" stroke-width="1.2" opacity="0.8"/>
        <path d="M23 6 A11 11 0 0 0 17 2" fill="none" stroke="${c}" stroke-width="1.2" opacity="0.8"/>
      </svg>
    `;
  }

  // Heavy TELAR Vertical Quad Canisters: S-400, S-500, S-300, HQ-9, HQ-19, FK-3, L-SAM, Arrow-3
  if (n.includes('S-400') || n.includes('S-500') || n.includes('S-300') || n.includes('HQ-9') || n.includes('HQ-19') || n.includes('FK-3') || n.includes('L-SAM') || n.includes('ARROW 3') || n.includes('LR-SAM')) {
    return `
      <svg width="30" height="30" viewBox="0 0 28 28" style="filter:drop-shadow(0 0 6px ${c}99);">
        <!-- 8x8 MAZ Chassis & Cab -->
        <rect x="4" y="19" width="20" height="5" rx="1.2" fill="${hull}" stroke="#0f172a" stroke-width="0.9"/>
        <rect x="5" y="15.5" width="5.5" height="3.8" rx="0.8" fill="#1e293b" stroke="${c}" stroke-width="0.8"/>
        <circle cx="7" cy="24.5" r="1.6" fill="#09090b" stroke="#94a3b8" stroke-width="0.6"/>
        <circle cx="11.5" cy="24.5" r="1.6" fill="#09090b" stroke="#94a3b8" stroke-width="0.6"/>
        <circle cx="16.5" cy="24.5" r="1.6" fill="#09090b" stroke="#94a3b8" stroke-width="0.6"/>
        <circle cx="21" cy="24.5" r="1.6" fill="#09090b" stroke="#94a3b8" stroke-width="0.6"/>
        <!-- 4 Vertical Cylindrical Launch Tubes -->
        <rect x="11.5" y="3.5" width="2.5" height="15" rx="1" fill="#e2e8f0" stroke="${c}" stroke-width="0.8"/>
        <rect x="14.5" y="3.0" width="2.5" height="15.5" rx="1" fill="#cbd5e1" stroke="${c}" stroke-width="0.8"/>
        <rect x="17.5" y="3.5" width="2.5" height="15" rx="1" fill="#e2e8f0" stroke="${c}" stroke-width="0.8"/>
        <rect x="20.5" y="4.2" width="2.3" height="14.3" rx="0.9" fill="#94a3b8" stroke="${c}" stroke-width="0.8"/>
        <line x1="11.5" y1="6.2" x2="22.8" y2="6.2" stroke="${c}" stroke-width="1.3"/>
      </svg>
    `;
  }

  // SPAAG Gun-Missile Hybrids & C-UAS: Pantsir, Tunguska, Tor, PGZ-09, Shilka, Skyranger, FK-2000/3000/4000, Skynex, Biho
  if (n.includes('PANTSIR') || n.includes('TUNGUSKA') || n.includes('TOR') || n.includes('SHILKA') || n.includes('PGZ') || n.includes('ZSU') || n.includes('SKYRANGER') || n.includes('FK-2000') || n.includes('FK-3000') || n.includes('FK-4000') || n.includes('SKYNEX') || n.includes('BIHO')) {
    return `
      <svg width="28" height="28" viewBox="0 0 28 28" style="filter:drop-shadow(0 0 5px ${c}88);">
        <rect x="4" y="17.5" width="20" height="5.5" rx="2" fill="${hull}" stroke="${c}" stroke-width="0.9"/>
        <circle cx="7.5" cy="23" r="1.6" fill="#09090b" stroke="#94a3b8" stroke-width="0.6"/>
        <circle cx="14" cy="23" r="1.6" fill="#09090b" stroke="#94a3b8" stroke-width="0.6"/>
        <circle cx="20.5" cy="23" r="1.6" fill="#09090b" stroke="#94a3b8" stroke-width="0.6"/>
        <!-- Turret + Side Missile Pods + Twin 30mm Autocannons -->
        <rect x="9" y="10.5" width="10" height="7" rx="1.2" fill="#1e293b" stroke="${c}" stroke-width="1"/>
        <rect x="5" y="8" width="3.5" height="8" rx="0.8" transform="rotate(-18 7 12)" fill="#475569" stroke="${c}" stroke-width="0.8"/>
        <rect x="19.5" y="8" width="3.5" height="8" rx="0.8" transform="rotate(-18 21 12)" fill="#475569" stroke="${c}" stroke-width="0.8"/>
        <line x1="12" y1="11" x2="8" y2="3.5" stroke="#e2e8f0" stroke-width="1.4" stroke-linecap="round"/>
        <line x1="15" y1="11" x2="11" y2="3.5" stroke="#e2e8f0" stroke-width="1.4" stroke-linecap="round"/>
        <circle cx="14" cy="7.5" r="2.2" fill="${c}" opacity="0.85"/>
      </svg>
    `;
  }

  // MANPADS / VSHORAD shoulder/tripod teams: Anza, Igla, Stinger, Chiron, Starstreak, RBS-70
  if (n.includes('ANZA') || n.includes('IGLA') || n.includes('STINGER') || n.includes('MANPAD') || n.includes('CHIRON') || n.includes('MISTRAL') || n.includes('VSHORAD') || n.includes('RBS-70')) {
    return `
      <svg width="26" height="26" viewBox="0 0 28 28" style="filter:drop-shadow(0 0 5px ${c}88);">
        <line x1="14" y1="13" x2="8" y2="24" stroke="${hull}" stroke-width="1.6"/>
        <line x1="14" y1="13" x2="20" y2="24" stroke="${hull}" stroke-width="1.6"/>
        <line x1="14" y1="13" x2="14" y2="24" stroke="${c}" stroke-width="1.3"/>
        <rect x="5" y="8" width="19" height="3.2" rx="1.2" transform="rotate(-28 14 10)" fill="#cbd5e1" stroke="${c}" stroke-width="1"/>
        <circle cx="21.5" cy="5.5" r="1.8" fill="${c}"/>
      </svg>
    `;
  }

  // Slanted Box VLS / Container Launchers: Patriot, THAAD, Aster 30, David's Sling, Barak 8, Akash, HQ-16, Arrow 2, Iron Dome
  return `
    <svg width="28" height="28" viewBox="0 0 28 28" style="filter:drop-shadow(0 0 6px ${c}88);">
      <rect x="4" y="18.5" width="20" height="4.8" rx="1.2" fill="${hull}" stroke="#0f172a" stroke-width="0.9"/>
      <rect x="5" y="15" width="5" height="3.5" rx="0.8" fill="#1e293b" stroke="${c}" stroke-width="0.8"/>
      <circle cx="7.5" cy="24" r="1.6" fill="#09090b" stroke="#94a3b8" stroke-width="0.6"/>
      <circle cx="14" cy="24" r="1.6" fill="#09090b" stroke="#94a3b8" stroke-width="0.6"/>
      <circle cx="20.5" cy="24" r="1.6" fill="#09090b" stroke="#94a3b8" stroke-width="0.6"/>
      <!-- Angled Multi-Cell VLS Canister Array -->
      <g transform="rotate(-26 16 14)">
        <rect x="11" y="4.5" width="9.5" height="12" rx="1.2" fill="#e2e8f0" stroke="${c}" stroke-width="1.1"/>
        <line x1="14.2" y1="5" x2="14.2" y2="16" stroke="#475569" stroke-width="0.9"/>
        <line x1="17.3" y1="5" x2="17.3" y2="16" stroke="#475569" stroke-width="0.9"/>
        <rect x="11.4" y="4.8" width="8.7" height="2.4" fill="${c}"/>
      </g>
    </svg>
  `;
}

function buildThreatWeaponSvg(name: string, threatType: string, color: string, isFellShort: boolean): string {
  if (isFellShort) {
    return `
      <circle cx="12" cy="12" r="8" fill="none" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="3 2" />
      <line x1="7" y1="7" x2="17" y2="17" stroke="#f59e0b" stroke-width="2" />
      <line x1="17" y1="7" x2="7" y2="17" stroke="#f59e0b" stroke-width="2" />
    `;
  }
  const n = (name || '').toUpperCase();

  // Fighters by airframe silhouette
  if (threatType === 'FIGHTER' || threatType === 'BOMBER') {
    // Stealth Canard Delta (J-20 / F-35 / Su-57 / AMCA)
    if (n.includes('J-20') || n.includes('F-35') || n.includes('SU-57') || n.includes('AMCA') || n.includes('F-22')) {
      return `
        <path d="M12 1.2 L13.6 5.5 L16.2 7.5 L14 8.8 L14.4 11.2 L22.5 16.8 L21.2 18.2 L14.8 15.8 L15.5 21.8 L13.8 22.8 L12.8 19.5 L11.2 19.5 L10.2 22.8 L8.5 21.8 L9.2 15.8 L2.8 18.2 L1.5 16.8 L9.6 11.2 L10 8.8 L7.8 7.5 L10.4 5.5 Z" fill="${color}" stroke="#ffffff" stroke-width="0.8"/>
        <ellipse cx="12" cy="7" rx="1.1" ry="2.4" fill="#fbbf24"/>
      `;
    }
    // F-16 / JF-17 / FC-1 / JL-10 Cropped-Delta Single Engine
    if (n.includes('F-16') || n.includes('JF-17') || n.includes('FC-1') || n.includes('JL-10') || n.includes('TEJAS')) {
      return `
        <path d="M12 1.5 L13.3 6.5 L14.2 10.5 L21.5 15 L21 16.8 L14 15.2 L13.8 18.2 L17.6 20.8 L16.5 22 L13.2 20.6 L12 22.4 L10.8 20.6 L7.5 22 L6.4 20.8 L10.2 18.2 L10 15.2 L3 16.8 L2.5 15 L9.8 10.5 L10.7 6.5 Z" fill="${color}" stroke="#ffffff" stroke-width="0.8"/>
        <ellipse cx="12" cy="7.2" rx="1.1" ry="2.2" fill="#f59e0b"/>
      `;
    }
    // Twin-Engine Heavy Flanker / Eagle / Rafale (Su-30 / J-16 / F-15 / Rafale)
    return `
      <path d="M12 1.2 L13.4 6 L15 9.5 L22.5 15.5 L21.2 17.5 L14.6 15.2 L15 19.2 L18.2 21.5 L17 22.5 L13.8 21 L13.4 22.6 L10.6 22.6 L10.2 21 L7 22.5 L5.8 21.5 L9 19.2 L9.4 15.2 L2.8 17.5 L1.5 15.5 L9 9.5 L10.6 6 Z" fill="${color}" stroke="#ffffff" stroke-width="0.8"/>
      <ellipse cx="12" cy="7" rx="1.2" ry="2.5" fill="#fbbf24"/>
    `;
  }

  // Hypersonic Waverider Wedge (DF-17 / Avangard / Kinzhal / Oreshnik / Dark Eagle / ET-LDHCM / Dhvani / HVGP)
  if (threatType === 'HYPERSONIC' || n.includes('DF-17') || n.includes('ORESHNIK') || n.includes('DARK EAGLE') || n.includes('ET-LDHCM') || n.includes('DHVANI') || n.includes('HVGP') || n.includes('HYPERSONIC') || n.includes('FATTAH') || n.includes('KINZHAL') || n.includes('ZIRCON')) {
    return `
      <polygon points="10.2,20.5 12,24 13.8,20.5" fill="#f97316"/>
      <path d="M12 1 L17.5 18.5 L14.5 20.5 L12 18.8 L9.5 20.5 L6.5 18.5 Z" fill="${color}" stroke="#fde68a" stroke-width="0.9"/>
      <line x1="12" y1="2" x2="12" y2="18.8" stroke="#ffffff" stroke-width="0.9" opacity="0.85"/>
    `;
  }

  // Ballistic / Tactical Ballistic Missile (Shaheen / Fatah-3/4 / Ghaznavi / Agni / Pralay / DF-21 / DF-26)
  if (threatType === 'BALLISTIC') {
    return `
      <polygon points="10.2,19.5 12,24 13.8,19.5" fill="#f59e0b"/>
      <path d="M12 1.2 L14.2 6.5 L14 18.2 L16.8 21.2 L15 22 L12 19.8 L9 22 L7.2 21.2 L10 18.2 L9.8 6.5 Z" fill="${color}" stroke="#ffffff" stroke-width="0.85"/>
      <path d="M12 1.2 L14.1 6 L9.9 6 Z" fill="#18181b" stroke="#fca5a5" stroke-width="0.5"/>
    `;
  }

  // Supersonic Ramjet (BrahMos / YJ-12 / YJ-18 / Oniks / Kh-22 / KAL / ASM-3 / ASMPA)
  if (n.includes('BRAHMOS') || n.includes('YJ-12') || n.includes('YJ-18') || n.includes('ONIKS') || n.includes('KH-22') || n.includes('ASM-3') || n.includes('ASMPA') || n.includes('CM-400')) {
    return `
      <polygon points="10.6,20 12,23.8 13.4,20" fill="#fb923c"/>
      <path d="M12 1.2 L13.8 5 L13.7 12.5 L18 15.8 L17.2 17 L13.7 15.2 L13.7 19.5 L16 21.5 L14.8 22.2 L12 20.2 L9.2 22.2 L8 21.5 L10.3 19.5 L10.3 15.2 L6.8 17 L6 15.8 L10.3 12.5 L10.2 5 Z" fill="${color}" stroke="#ffffff" stroke-width="0.8"/>
      <polygon points="12,1.2 13,3.6 11,3.6" fill="#fef08a"/>
    `;
  }

  // Subsonic Cruise Missile (Babur / Ra'ad / CJ-10 / Nirbhay / Storm Shadow)
  if (threatType === 'CRUISE' || threatType === 'GLIDE_BOMB' || threatType === 'TACTICAL_MISSILE') {
    return `
      <path d="M12 2.2 C13.2 2.2 13.6 5.2 13.6 9.5 L21 12.8 L20.5 14.5 L13.6 13 L13.6 19 L16.2 21.5 L14.8 22.2 L12 20.4 L9.2 22.2 L7.8 21.5 L10.4 19 L10.4 13 L3.5 14.5 L3 12.8 L10.4 9.5 C10.4 5.2 10.8 2.2 12 2.2 Z" fill="${color}" stroke="#ffffff" stroke-width="0.8"/>
    `;
  }

  // Loitering Delta Wing vs High-Aspect UAV (Shahed / Geran / Harop / Sheshnaag / Sunflower / Feilong / ASN-301)
  if (n.includes('SHAHED') || n.includes('GERAN') || n.includes('HAROP') || n.includes('SHESHNAAG') || n.includes('SUNFLOWER') || n.includes('FEILONG') || n.includes('ASN-301') || n.includes('SWARM') || n.includes('LOITER')) {
    return `
      <path d="M12 3 L21.5 19 L17 20.5 L12 18 L7 20.5 L2.5 19 Z" fill="${color}" stroke="#ffffff" stroke-width="0.8"/>
      <rect x="11" y="18.2" width="2" height="2.4" fill="#fbbf24"/>
    `;
  }

  return `
    <line x1="12" y1="2" x2="12" y2="21.5" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" />
    <line x1="2" y1="10" x2="22" y2="10" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round" />
    <line x1="8" y1="20" x2="16" y2="20" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" />
    <path d="M12 4.5 C13.2 4.5 13.7 7 13.7 10.5 C13.7 14 13.2 16 12 16 C10.8 16 10.3 14 10.3 10.5 C10.3 7 10.8 4.5 12 4.5 Z" fill="${color}" stroke="#ffffff" stroke-width="0.8" />
  `;
}

function buildInterceptorWeaponSvg(missileName: string | undefined, isA2A: boolean | undefined, heading: number): string {
  const n = (missileName || '').toUpperCase();
  const isHeavyABM = n.includes('40N6') || n.includes('48N6') || n.includes('THAAD') || n.includes('ARROW') || n.includes('HQ-19') || n.includes('ASTER') || n.includes('PAC-3') || n.includes('STUNNER') || n.includes('SM-3') || n.includes('L-SAM');
  const bodyFill = isA2A ? '#fbbf24' : isHeavyABM ? '#f8fafc' : '#e2e8f0';
  const noseFill = isA2A ? '#ea580c' : isHeavyABM ? '#22d3ee' : '#f59e0b';
  const plumeOuter = isA2A ? '#fb923c' : isHeavyABM ? '#38bdf8' : '#f97316';
  const plumeInner = isHeavyABM ? '#e0f2fe' : '#fef08a';

  return `
    <div data-sam-rotator="true" style="width:28px;height:28px;display:flex;align-items:center;justify-content:center;transform:rotate(${heading}deg);pointer-events:none;">
      <svg width="26" height="26" viewBox="0 0 24 24" style="filter:drop-shadow(0 0 5px ${plumeOuter});">
        <polygon points="10.7,19 12,24 13.3,19" fill="${plumeOuter}" opacity="0.95" />
        <polygon points="11.3,19 12,22.4 12.7,19" fill="${plumeInner}" />
        <polygon points="10.4,15.5 7,19.6 10.4,18.2" fill="#94a3b8" stroke="#09090b" stroke-width="0.6" />
        <polygon points="13.6,15.5 17,19.6 13.6,18.2" fill="#94a3b8" stroke="#09090b" stroke-width="0.6" />
        <polygon points="10.4,9.5 7.8,11.8 10.4,11.4" fill="#cbd5e1" stroke="#09090b" stroke-width="0.5" />
        <polygon points="13.6,9.5 16.2,11.8 13.6,11.4" fill="#cbd5e1" stroke="#09090b" stroke-width="0.5" />
        <path d="M12 1.0 L13.8 5.2 L13.6 18.8 L10.4 18.8 L10.2 5.2 Z" fill="${bodyFill}" stroke="#09090b" stroke-width="0.7" />
        <path d="M12 1.0 L13.5 4.8 L10.5 4.8 Z" fill="${noseFill}" />
      </svg>
    </div>
  `;
}

export interface ExplosionData {
  id: string;
  x: number;
  y: number;
  lat?: number;
  lng?: number;
  createdAt: number;
  kind?: 'kinetic' | 'self_destruct';
}

export interface DCSSimulationMapViewProps {
  threats: ThreatData[];
  defenders: DefenderData[];
  interceptors: InterceptorData[];
  explosions?: ExplosionData[];
  simTime: number;
  isPlaying: boolean;
  simSpeed: number;
  weather?: string;
  ecm?: string;
  targetAirbase?: TheaterAirbase | StrategicAirbase | null;
  attackerNation?: TheaterNation;
  defenderNation?: TheaterNation;
  onSelectTarget: (target: InspectorTarget) => void;
}

// ---------------------------------------------------------------------------
// GEODESIC COORDINATE CONVERTER
// ---------------------------------------------------------------------------
// Converts simulation normalized 0..100 percentages to real theater (lat, lng)
export function simToLatLng(simX: number, simY: number, theater: DCSTheater = DCS_THEATERS[0]): [number, number] {
  const lng = theater.bounds.minLng + (simX / 100) * (theater.bounds.maxLng - theater.bounds.minLng);
  // simY: 0 is top (North), 100 is bottom (South)
  const lat = theater.bounds.maxLat - (simY / 100) * (theater.bounds.maxLat - theater.bounds.minLat);
  return [lat, lng];
}

// Converts real theater (lat, lng) to simulation normalized 0..100 percentages
export function latLngToSim(lat: number, lng: number, theater: DCSTheater = DCS_THEATERS[0]): { x: number; y: number } {
  const simX = ((lng - theater.bounds.minLng) / (theater.bounds.maxLng - theater.bounds.minLng)) * 100;
  const simY = ((theater.bounds.maxLat - lat) / (theater.bounds.maxLat - theater.bounds.minLat)) * 100;
  return {
    x: Math.max(15, Math.min(85, Math.round(simX * 10) / 10)),
    y: Math.max(45, Math.min(88, Math.round(simY * 10) / 10)),
  };
}

// Computes bearing from point A to point B in degrees (0..360)
export function computeBearing(from: [number, number], to: [number, number]): number {
  const [lat1, lon1] = from.map(deg => (deg * Math.PI) / 180);
  const [lat2, lon2] = to.map(deg => (deg * Math.PI) / 180);
  const dLon = lon2 - lon1;
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  const brng = (Math.atan2(y, x) * 180) / Math.PI;
  return (brng + 360) % 360;
}

export default function DCSSimulationMapView({
  threats,
  defenders,
  interceptors,
  explosions = [],
  simTime,
  isPlaying,
  simSpeed,
  weather = 'CLEAR',
  ecm = 'OFF',
  targetAirbase,
  attackerNation = 'pakistan',
  defenderNation = 'india',
  onSelectTarget,
}: DCSSimulationMapViewProps) {
  const inlineSlotRef = useRef<HTMLDivElement>(null);
  const fullscreenSlotRef = useRef<HTMLDivElement>(null);
  const persistentMapElRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  // Layers
  const airbasesLayerRef = useRef<L.LayerGroup | null>(null);
  const defendersLayerRef = useRef<L.LayerGroup | null>(null);
  const domesLayerRef = useRef<L.LayerGroup | null>(null);
  const threatsLayerRef = useRef<L.LayerGroup | null>(null);
  const interceptorsLayerRef = useRef<L.LayerGroup | null>(null);
  const effectsLayerRef = useRef<L.LayerGroup | null>(null);

  // Persistent Leaflet marker caches to eliminate DOM thrashing on live simulation ticks
  const threatCacheRef = useRef<Map<string, { marker: L.Marker; line?: L.Polyline; isLocked?: boolean; isReturning?: boolean; fellShort?: boolean }>>(new Map());
  const interceptorCacheRef = useRef<Map<string, { marker: L.Marker; trail: L.Polyline; startLatLng: [number, number] }>>(new Map());

  // State
  const [activeTheater, setActiveTheater] = useState<DCSTheater>(DCS_THEATERS[0]);
  const [tileProvider, setTileProvider] = useState<'dark' | 'satellite' | 'street'>('dark');
  const [showRmax, setShowRmax] = useState(true);
  const [showRne, setShowRne] = useState(false);
  const [showRmin, setShowRmin] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);

  // Escape key closes maximized map view cleanly
  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen]);

  // 1. Initialize Leaflet Map once onto a persistent DOM node (never destroyed on Maximize toggle)
  useEffect(() => {
    if (!inlineSlotRef.current || mapInstanceRef.current) return;

    const mapEl = document.createElement('div');
    mapEl.style.width = '100%';
    mapEl.style.height = '100%';
    persistentMapElRef.current = mapEl;
    inlineSlotRef.current.appendChild(mapEl);

    const map = L.map(mapEl, {
      center: activeTheater.center,
      zoom: activeTheater.zoom,
      zoomControl: false,
      attributionControl: false,
      minZoom: 4,
      maxZoom: 16,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // Default tile: Esri Dark Gray Canvas
    const darkTile = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 16 }
    );
    darkTile.addTo(map);
    tileLayerRef.current = darkTile;

    // Tactical Layer Groups
    domesLayerRef.current = L.layerGroup().addTo(map);
    airbasesLayerRef.current = L.layerGroup().addTo(map);
    defendersLayerRef.current = L.layerGroup().addTo(map);
    threatsLayerRef.current = L.layerGroup().addTo(map);
    interceptorsLayerRef.current = L.layerGroup().addTo(map);
    effectsLayerRef.current = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        map.invalidateSize({ animate: false });
      });
      ro.observe(mapEl);
    }

    return () => {
      ro?.disconnect();
      map.remove();
      mapInstanceRef.current = null;
      if (persistentMapElRef.current?.parentNode) {
        persistentMapElRef.current.parentNode.removeChild(persistentMapElRef.current);
      }
      persistentMapElRef.current = null;
    };
  }, []);

  // Imperatively move persistent Leaflet map node between inline & maximized portal without losing state
  useEffect(() => {
    const el = persistentMapElRef.current;
    const map = mapInstanceRef.current;
    if (!el || !map) return;

    const target = isFullscreen ? fullscreenSlotRef.current : inlineSlotRef.current;
    if (target && el.parentElement !== target) {
      target.appendChild(el);
    }

    map.invalidateSize({ animate: false });
    const t1 = setTimeout(() => map.invalidateSize({ animate: false }), 70);
    const t2 = setTimeout(() => map.invalidateSize({ animate: false }), 260);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [isFullscreen]);

  // 2. Handle Theater Change & Auto-Sync when Nations Switch
  const handleSelectTheater = (theater: DCSTheater) => {
    setActiveTheater(theater);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(theater.center, theater.zoom, { duration: 1.2 });
    }
  };

  useEffect(() => {
    const view = getMatchupTheaterView(attackerNation, defenderNation);
    const pair = new Set([attackerNation, defenderNation]);
    let matchedId = 'full_theater';
    if (pair.has('india') && pair.has('pakistan')) matchedId = 'india_pakistan';
    else if (pair.has('india') && pair.has('china')) matchedId = 'ladakh_lac';
    else if (defenderNation === 'pakistan') matchedId = 'pakistan_defense';
    const nextTheater = DCS_THEATERS.find(t => t.id === matchedId) || DCS_THEATERS[0];
    setActiveTheater(nextTheater);
    if (mapInstanceRef.current) {
      const center: [number, number] = targetAirbase ? [(targetAirbase.lat + view.center[0]) / 2, (targetAirbase.lng + view.center[1]) / 2] : view.center;
      mapInstanceRef.current.setView(center, nextTheater.zoom, { animate: false });
    }
  }, [attackerNation, defenderNation, targetAirbase?.id]);

  // 3. Handle Basemap Switcher
  useEffect(() => {
    if (!mapInstanceRef.current || !tileLayerRef.current) return;
    mapInstanceRef.current.removeLayer(tileLayerRef.current);

    let url = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}';
    let maxZ = 16;

    if (tileProvider === 'satellite') {
      url = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
      maxZ = 18;
    } else if (tileProvider === 'street') {
      url = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
      maxZ = 19;
    }

    const newLayer = L.tileLayer(url, { maxZoom: maxZ });
    newLayer.addTo(mapInstanceRef.current);
    tileLayerRef.current = newLayer;
  }, [tileProvider]);

  // 4. Render Defenders & Authentic DCS Weapon Engagement Zones (WEZ)
  useEffect(() => {
    if (!mapInstanceRef.current || !defendersLayerRef.current || !domesLayerRef.current) return;
    defendersLayerRef.current.clearLayers();
    domesLayerRef.current.clearLayers();

    // Render muted background Theater Command HQ beacon (low contrast so live missiles stand out)
    const hqLatLng = activeTheater.hqCoord;
    const hqIcon = L.divIcon({
      className: 'custom-leaflet-marker',
      html: `
        <div style="opacity:0.42;display:flex;align-items:center;justify-content:center;">
          <div style="width:14px;height:14px;border-radius:4px;background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.45);"></div>
        </div>
      `,
      iconSize: [14, 14],
      iconAnchor: [7, 7],
    });
    const hqMarker = L.marker(hqLatLng, { icon: hqIcon, zIndexOffset: 20 }).addTo(defendersLayerRef.current);
    hqMarker.bindTooltip(activeTheater.hqName, { direction: 'top', className: 'tactical-tooltip' });

    // Render Each Placed Defender Battery
    defenders.forEach(battery => {
      const latlng: [number, number] =
        battery.lat !== undefined && battery.lng !== undefined
          ? [battery.lat, battery.lng]
          : targetAirbase
            ? localSimOffsetToLatLng(battery.x, battery.y, targetAirbase.lat, targetAirbase.lng)
            : simToLatLng(battery.x, battery.y, activeTheater);
      const isRadar = battery.system.category === 'RADAR';
      const rangeKm = battery.selectedMissile?.range || battery.system.range || 70;
      const isSelected = selectedUnitId === battery.id;

      // Realistic DCS Engagement Ranges (in meters)
      const rMaxMeters = rangeKm * 1000;
      // DCS No-Escape Zone (Rne / Rtr) is physically ~55% of Rmax
      const rNeMeters = rMaxMeters * 0.55;
      // Minimum arming/engagement range (Rmin) ~2.5km to 5km
      const rMinMeters = Math.min(5000, rMaxMeters * 0.05);

      // Color scheme: Radars in Gold, Long Range in Cyan, Medium/Short in Emerald, Destroyed in Red
      const color = battery.isDestroyed
        ? '#ef4444'
        : isRadar
          ? '#fbbf24'
          : rangeKm >= 200
            ? '#f59e0b'
            : '#22c55e';

      // 1. Rmax Ring (Subtle blended background outline so range color never washes out combat)
      if (showRmax && !battery.isDestroyed) {
        L.circle(latlng, {
          radius: rMaxMeters,
          color: color,
          weight: isSelected ? 1.8 : 0.85,
          opacity: isSelected ? 0.65 : 0.14,
          fillColor: color,
          fillOpacity: isSelected ? 0.04 : 0.008,
          dashArray: '6, 6',
        }).addTo(domesLayerRef.current!);
      }

      // 2. Rne (No-Escape Zone, ultra-subtle unless selected)
      if (showRne && !battery.isDestroyed && !isRadar) {
        L.circle(latlng, {
          radius: rNeMeters,
          color: color,
          weight: isSelected ? 1.4 : 0.75,
          opacity: isSelected ? 0.55 : 0.14,
          fillOpacity: 0,
          dashArray: '3, 5',
        }).addTo(domesLayerRef.current!);
      }

      // 3. Rmin (Dead Zone)
      if (showRmin && !battery.isDestroyed && !isRadar) {
        L.circle(latlng, {
          radius: rMinMeters,
          color: '#f43f5e',
          weight: 1.0,
          opacity: 0.45,
          fillColor: '#f43f5e',
          fillOpacity: 0.05,
        }).addTo(domesLayerRef.current!);
      }

      // Active Air Defence System Marker (Real-world TELAR / VLS / SPAAG / Radar hardware silhouette)
      const svgMarkup = buildDefenderWeaponSvg(
        battery.system.name,
        battery.system.category,
        color,
        !!battery.isDestroyed
      );
      const iconHtml = `
        <div style="position: relative; display: flex; flex-direction: column; align-items: center; cursor: pointer;">
          <div style="filter: ${isSelected ? `drop-shadow(0 0 8px ${color})` : 'none'}; opacity: ${battery.isDestroyed ? 0.45 : 1};">
            ${svgMarkup}
          </div>
          ${showLabels && (isSelected || defenders.length <= 8)
          ? `<div style="margin-top:2px;font-family:monospace;font-size:8px;font-weight:700;color:${color};background:rgba(10,12,16,0.9);padding:0.5px 4px;border-radius:3px;border:0.5px solid ${color}55;white-space:nowrap;pointer-events:none;">${battery.system.name.split(' ')[0]} [${rangeKm}km]</div>`
          : ''
        }
        </div>
      `;

      const marker = L.marker(latlng, {
        icon: L.divIcon({
          className: 'custom-leaflet-marker',
          html: iconHtml,
          iconSize: [30, 30],
          iconAnchor: [15, 15],
        }),
      }).addTo(defendersLayerRef.current!);

      marker.on('click', () => {
        setSelectedUnitId(battery.id);
        onSelectTarget({
          id: battery.id,
          name: battery.system.name,
          type: 'DEFENDER',
          category: battery.system.category,
          country: battery.system.country,
          range: rangeKm,
          cost: battery.system.batteryCost,
          ammo: Number(battery.missilesPurchased) || 0,
          missileName: battery.selectedMissile?.name || battery.system.missileName,
          status: battery.isDestroyed ? 'DESTROYED' : battery.stationedBaseName ? `STATIONED: ${battery.stationedBaseName}` : 'OPERATIONAL',
          description: `DCS WEZ Envelopes: Rmax: ${rangeKm}km | Rne: ${(rangeKm * 0.55).toFixed(0)}km | Rmin: ${Math.min(5, rangeKm * 0.05).toFixed(1)}km`,
        });
      });
    });
  }, [defenders, activeTheater, targetAirbase, showRmax, showRne, showRmin, showLabels, selectedUnitId]);

  // 4b. Render Strategic Airbases across India, Pakistan & China + Defended Target Reticle
  useEffect(() => {
    if (!mapInstanceRef.current || !airbasesLayerRef.current) return;
    airbasesLayerRef.current.clearLayers();

    const allTheaterBases = getAllTheaterAirbases();
    // Airbases in or near active theater bounds
    const theaterAirbases = allTheaterBases.filter(ab =>
      (ab.nation === defenderNation || ab.nation === attackerNation) &&
      ab.lat >= activeTheater.bounds.minLat - 1.5 &&
      ab.lat <= activeTheater.bounds.maxLat + 1.5 &&
      ab.lng >= activeTheater.bounds.minLng - 1.5 &&
      ab.lng <= activeTheater.bounds.maxLng + 1.5
    );

    // Ensure targetAirbase is in the render list even if slightly outside bounds
    const airbasesToRender: TheaterAirbase[] = [...theaterAirbases];
    if (targetAirbase && !airbasesToRender.some(ab => ab.id === targetAirbase.id)) {
      const normalizedTarget = allTheaterBases.find(ab => ab.id === targetAirbase.id);
      if (normalizedTarget) airbasesToRender.push(normalizedTarget);
    }

    airbasesToRender.forEach(ab => {
      const isTarget = targetAirbase ? (targetAirbase.id === ab.id || targetAirbase.name === ab.name) : false;
      const isAttackerOriginBase = ab.nation === attackerNation;
      const isSelected = selectedUnitId === ab.id;

      const airbaseIconHtml = isTarget
        ? `
          <div style="position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; cursor: pointer;">
            <!-- Pulsing Alarm Warning Wave -->
            <div style="
              position: absolute;
              width: 44px; height: 44px; border-radius: 50%;
              border: 2px solid #ef4444;
              box-shadow: 0 0 16px #ef4444;
              animation: ping 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;
              pointer-events: none;
            "></div>

            <!-- Rotating Target Reticle Ring -->
            <div style="
              position: absolute;
              width: 32px; height: 32px; border-radius: 50%;
              border: 1.5px dashed #f87171;
              animation: spin 5s linear infinite;
              box-shadow: 0 0 12px rgba(239, 68, 68, 0.6);
              pointer-events: none;
            "></div>

            <!-- Core Target Airbase Beacon -->
            <div style="
              width: 24px; height: 24px; border-radius: 50%;
              background: rgba(220, 38, 38, 0.95);
              border: 2px solid #ffffff;
              display: flex; align-items: center; justify-content: center;
              box-shadow: 0 0 16px #ef4444;
              z-index: 2;
            ">
              <svg viewBox="0 0 24 24" width="12" height="12" fill="#ffffff">
                <path d="M12 2 L14 8 L20 10 L15 14 L16 20 L12 17 L8 20 L9 14 L4 10 L10 8 Z" />
              </svg>
            </div>

            <!-- Tactical Target Callout Badge -->
            <div style="
              margin-top: 6px;
              background: rgba(15, 23, 42, 0.95);
              border: 1px solid #ef4444;
              padding: 2px 6px;
              border-radius: 4px;
              box-shadow: 0 2px 10px rgba(0,0,0,0.8);
              white-space: nowrap;
              pointer-events: none;
              display: flex; flex-direction: column; align-items: center;
              z-index: 3;
            ">
              <span style="font-family: monospace; font-size: 8px; font-weight: 900; color: #fca5a5; letter-spacing: 0.5px;">
                🎯 DEFENDED TARGET
              </span>
              <span style="font-family: monospace; font-size: 10px; font-weight: 800; color: #ffffff;">
                ${ab.name}
              </span>
            </div>
          </div>
        `
        : isAttackerOriginBase
          ? `
            <div style="display:flex;align-items:center;justify-content:center;cursor:pointer;opacity:${isSelected ? 0.95 : 0.48};">
              <div style="
                width: 8px; height: 8px;
                transform: rotate(45deg);
                background: rgba(185, 28, 28, 0.65);
                border: 1px solid rgba(248, 113, 113, 0.85);
              "></div>
            </div>
          `
          : `
            <div style="display:flex;align-items:center;justify-content:center;cursor:pointer;opacity:${isSelected ? 0.95 : 0.36};">
              <div style="
                width: 10px; height: 10px; border-radius: 50%;
                background: rgba(22, 163, 74, 0.55);
                border: 1.5px solid rgba(134, 239, 172, 0.85);
              "></div>
            </div>
          `;

      const marker = L.marker([ab.lat, ab.lng], {
        icon: L.divIcon({
          className: 'custom-leaflet-marker',
          html: airbaseIconHtml,
          iconSize: isTarget ? [44, 44] : [14, 14],
          iconAnchor: isTarget ? [22, 22] : [7, 7],
        }),
        zIndexOffset: isTarget ? 280 : 30,
      }).addTo(airbasesLayerRef.current!);

      const nationMeta = NATION_META[ab.nation];
      marker.bindTooltip(`${ab.name} (${nationMeta.shortCode} • ${ab.command})`, { direction: 'top' });

      marker.on('click', () => {
        setSelectedUnitId(ab.id);
        onSelectTarget({
          id: ab.id,
          name: ab.name,
          type: isAttackerOriginBase ? 'THREAT' : 'DEFENDER',
          category: 'MILITARY_AIRBASE',
          country: nationMeta.name,
          status: isTarget ? 'DEFENDED TARGET UNDER ATTACK' : isAttackerOriginBase ? 'HOSTILE LAUNCH AIRBASE' : 'DEFENDING AIRBASE',
          description: `${ab.operator} (${ab.command}) • Elev: ${ab.elevation}m • Squadrons: ${ab.squadrons} • Aircraft: ${ab.aircraft.join(', ')} • Runways: ${ab.runways}`,
        });
      });
    });
  }, [activeTheater, targetAirbase, showLabels, selectedUnitId, attackerNation, defenderNation]);

  // 5. Render Inbound Threats with In-Place Marker Pooling (Zero DOM Thrash)
  useEffect(() => {
    if (!mapInstanceRef.current || !threatsLayerRef.current) return;
    const layer = threatsLayerRef.current;
    const cache = threatCacheRef.current;
    const activeIds = new Set<string>();

    threats.forEach(t => {
      if (t.isDead || t.isLeaked) return;
      activeIds.add(t.id);

      const currentLatLng: [number, number] =
        t.lat !== undefined && t.lng !== undefined
          ? [t.lat, t.lng]
          : simToLatLng(t.x, t.y, activeTheater);
      const targetLatLng: [number, number] =
        t.targetLat !== undefined && t.targetLng !== undefined
          ? [t.targetLat, t.targetLng]
          : targetAirbase
            ? [targetAirbase.lat, targetAirbase.lng]
            : simToLatLng(t.targetX ?? 50, t.targetY ?? 80, activeTheater);

      const heading = computeBearing(currentLatLng, targetLatLng);
      const isLocked = !!t.detected;
      const isFellShort = !!t.fellShort;

      const existing = cache.get(t.id);
      if (
        existing &&
        existing.isLocked === isLocked &&
        existing.isReturning === !!t.isReturning &&
        existing.fellShort === isFellShort
      ) {
        existing.marker.setLatLng(currentLatLng);
        existing.line?.setLatLngs([currentLatLng, targetLatLng]);
        const el = existing.marker.getElement();
        const rotEl = el?.querySelector('[data-rotator="true"]') as HTMLElement | null;
        if (rotEl) rotEl.style.transform = `rotate(${heading}deg)`;
        return;
      }

      if (existing) {
        layer.removeLayer(existing.marker);
        if (existing.line) layer.removeLayer(existing.line);
        cache.delete(t.id);
      }

      const vectorLine = L.polyline([currentLatLng, targetLatLng], {
        color: isFellShort ? '#71717a' : '#ef4444',
        weight: 1.2,
        opacity: isFellShort ? 0.25 : 0.38,
        dashArray: '4, 6',
        interactive: false,
      }).addTo(layer);

      const leaderLength = isFellShort ? 0 : Math.max(14, t.threat.speed * 10);
      const threatColor = isFellShort ? '#a1a1aa' : t.isReturning ? '#94a3b8' : t.threat.color || '#ef4444';
      const threatType = t.threat.type || 'CRUISE';
      const bogeySvgContent = buildThreatWeaponSvg(t.threat.name, threatType, threatColor, isFellShort);

      const threatIconHtml = `
        <div style="position: relative; display: flex; flex-direction: column; align-items: center; cursor: pointer;">
          <div data-rotator="true" style="width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; transform: rotate(${heading}deg);">
            ${leaderLength > 0 ? `<div style="position: absolute; bottom: 12px; width: 1.5px; height: ${leaderLength}px; background: #ef4444; box-shadow: 0 0 6px #ef4444; transform-origin: bottom center;"></div>` : ''}
            <svg width="22" height="22" viewBox="0 0 24 24">${bogeySvgContent}</svg>
          </div>
          ${isLocked && !isFellShort ? `<div style="position: absolute; top: -6px; width: 32px; height: 32px; border-radius: 50%; border: 1.5px dashed #f43f5e; animation: spin 3s linear infinite;"></div>` : ''}
          ${showLabels
          ? `<div style="margin-top: 4px; background: rgba(14, 16, 20, 0.92); padding: 2px 6px; border-radius: 4px; border: 0.5px solid ${isFellShort ? '#f59e0b88' : '#ef444488'}; white-space: nowrap; pointer-events: none;">
                  <span style="font-family: monospace; font-size: 9px; font-weight: 800; color: ${isFellShort ? '#fbbf24' : '#f87171'};">
                    ${isFellShort ? `${t.threat.name.split(' ')[0]} [FELL SHORT]` : t.threat.name}
                  </span>
                </div>`
          : ''
        }
        </div>
      `;

      const marker = L.marker(currentLatLng, {
        icon: L.divIcon({
          className: 'custom-leaflet-marker',
          html: threatIconHtml,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        }),
      }).addTo(layer);

      marker.on('click', () => {
        setSelectedUnitId(t.id);
        const remKm = Math.round(haversineKm(currentLatLng[0], currentLatLng[1], targetLatLng[0], targetLatLng[1]));
        onSelectTarget({
          id: t.id,
          name: t.threat.name,
          type: 'THREAT',
          category: t.threat.type,
          country: t.threat.country,
          speed: t.threat.speed,
          flownKm: t.flownKm,
          maxRangeKm: t.maxRangeKm,
          rcs: t.threat.rcs,
          cost: t.threat.cost,
          status: isFellShort
            ? 'RANGE EXHAUSTED (FELL SHORT)'
            : t.isReturning
              ? 'RETREATING (RTB)'
              : t.detected
                ? 'LOCKED BY RADAR'
                : 'INBOUND PENETRATION',
          description: `Heading ${heading.toFixed(0)}° • Range Flown: ${Math.round(t.flownKm ?? 0)} / ${t.maxRangeKm ?? '--'} km • To Target (${t.targetBaseName || 'Sector'}): ${remKm} km`,
        });
      });

      cache.set(t.id, {
        marker,
        line: vectorLine,
        isLocked,
        isReturning: !!t.isReturning,
        fellShort: isFellShort,
      });
    });

    cache.forEach((entry, id) => {
      if (!activeIds.has(id)) {
        layer.removeLayer(entry.marker);
        if (entry.line) layer.removeLayer(entry.line);
        cache.delete(id);
      }
    });
  }, [threats, activeTheater, showLabels, targetAirbase]);

  // 6. Render Directional SAM Interceptor Missiles with Contrail & Active Bearing (Zero Glowing Orbs)
  useEffect(() => {
    if (!mapInstanceRef.current || !interceptorsLayerRef.current) return;
    const layer = interceptorsLayerRef.current;
    const cache = interceptorCacheRef.current;
    const activeIds = new Set<string>();

    interceptors.forEach(int => {
      if (int.isDead) return;
      activeIds.add(int.id);

      const currentLatLng: [number, number] =
        int.lat !== undefined && int.lng !== undefined
          ? [int.lat, int.lng]
          : targetAirbase
            ? localSimOffsetToLatLng(int.x, int.y, targetAirbase.lat, targetAirbase.lng)
            : simToLatLng(int.x, int.y, activeTheater);

      const fallbackStartLatLng: [number, number] =
        int.startLat !== undefined && int.startLng !== undefined
          ? [int.startLat, int.startLng]
          : targetAirbase
            ? localSimOffsetToLatLng(int.startX, int.startY, targetAirbase.lat, targetAirbase.lng)
            : simToLatLng(int.startX, int.startY, activeTheater);

      const targetThreat = threats.find(t => t.id === int.targetId);
      const targetLatLng: [number, number] =
        targetThreat && targetThreat.lat !== undefined && targetThreat.lng !== undefined
          ? [targetThreat.lat, targetThreat.lng]
          : targetThreat
            ? simToLatLng(targetThreat.x, targetThreat.y, activeTheater)
            : currentLatLng;
      const heading = int.headingDeg !== undefined ? int.headingDeg : computeBearing(currentLatLng, targetLatLng);

      const existing = cache.get(int.id);
      if (existing) {
        existing.marker.setLatLng(currentLatLng);
        existing.trail.setLatLngs([existing.startLatLng, currentLatLng]);
        const el = existing.marker.getElement();
        const rotEl = el?.querySelector('[data-sam-rotator="true"]') as HTMLElement | null;
        if (rotEl) rotEl.style.transform = `rotate(${heading}deg)`;
        return;
      }

      const isABM = (int.missileName || '').toUpperCase().match(/40N6|48N6|THAAD|ARROW|HQ-19|ASTER|PAC-3|STUNNER|SM-3|L-SAM/);
      const contrail = L.polyline([fallbackStartLatLng, currentLatLng], {
        color: isABM ? '#38bdf8' : '#fbbf24',
        weight: 1.6,
        opacity: 0.72,
        dashArray: '4, 3',
        interactive: false,
      }).addTo(layer);

      // Sharp directional aerodynamic SAM/ABM interceptor SVG + exhaust plume
      const interceptorHtml = buildInterceptorWeaponSvg(int.missileName, int.isA2A, heading);

      const marker = L.marker(currentLatLng, {
        icon: L.divIcon({
          className: 'custom-leaflet-marker',
          html: interceptorHtml,
          iconSize: [26, 26],
          iconAnchor: [13, 13],
        }),
        zIndexOffset: 800,
      }).addTo(layer);

      cache.set(int.id, { marker, trail: contrail, startLatLng: fallbackStartLatLng });
    });

    cache.forEach((entry, id) => {
      if (!activeIds.has(id)) {
        layer.removeLayer(entry.marker);
        layer.removeLayer(entry.trail);
        cache.delete(id);
      }
    });
  }, [interceptors, threats, activeTheater, targetAirbase]);

  // 7. Render Clean Kinetic Detonation vs. Mid-Air Self-Destruct Flak Pulses
  useEffect(() => {
    if (!mapInstanceRef.current || !effectsLayerRef.current) return;
    effectsLayerRef.current.clearLayers();

    const now = Date.now();
    explosions.forEach(exp => {
      if (!exp.createdAt) return;
      const ageMs = now - exp.createdAt;
      if (ageMs < 0 || ageMs > 1600) return;

      const latlng: [number, number] =
        exp.lat !== undefined && exp.lng !== undefined
          ? [exp.lat, exp.lng]
          : targetAirbase
            ? localSimOffsetToLatLng(exp.x, exp.y, targetAirbase.lat, targetAirbase.lng)
            : simToLatLng(exp.x, exp.y, activeTheater);
      const isSelfDestruct = exp.kind === 'self_destruct';
      const blastRadius = isSelfDestruct
        ? 1500 + (ageMs / 1600) * 3800
        : 2400 + (ageMs / 1600) * 6500;
      const opacity = Math.max(0, (isSelfDestruct ? 0.65 : 0.78) * (1 - ageMs / 1600));

      L.circle(latlng, {
        radius: blastRadius,
        color: isSelfDestruct ? '#e2e8f0' : '#f59e0b',
        weight: isSelfDestruct ? 1.2 : 1.7,
        dashArray: isSelfDestruct ? '3, 3' : undefined,
        opacity,
        fillColor: isSelfDestruct ? '#94a3b8' : '#fbbf24',
        fillOpacity: opacity * (isSelfDestruct ? 0.14 : 0.22),
      }).addTo(effectsLayerRef.current!);
    });
  }, [explosions, activeTheater, targetAirbase]);

  const controlsHeader = (
    <div className="flex items-center justify-between gap-2 flex-wrap px-3 py-2 rounded-xl bg-[#0d1015] border border-white/10">
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
        <span className="text-[10px] font-mono font-extrabold text-emerald-400 tracking-wider uppercase hidden sm:inline">
          DCS F10
        </span>
        <select
          value={activeTheater.id}
          onChange={e => {
            const selected = DCS_THEATERS.find(t => t.id === e.target.value);
            if (selected) handleSelectTheater(selected);
          }}
          aria-label="Select DCS Theater Sector"
          className="bg-zinc-900 text-[11px] font-mono font-bold text-zinc-200 border border-white/12 rounded-lg px-2 py-1 outline-none cursor-pointer hover:border-[#c8a96a]/60 max-w-[240px] sm:max-w-xs truncate"
        >
          {DCS_THEATERS.map(th => (
            <option key={th.id} value={th.id}>
              {th.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        <div className="flex items-center p-0.5 bg-white/5 rounded-full border border-white/10 text-[10px] font-mono font-semibold">
          {(['dark', 'satellite', 'street'] as const).map(tp => (
            <button
              key={tp}
              type="button"
              onClick={() => setTileProvider(tp)}
              className={`px-2 py-0.5 rounded-full transition-all cursor-pointer ${tileProvider === tp ? 'bg-[#c8a96a] text-black font-bold' : 'text-zinc-400 hover:text-white'
                }`}
            >
              {tp === 'dark' ? 'Dark C2' : tp === 'satellite' ? 'Sat' : 'Topo'}
            </button>
          ))}
        </div>

        <div className="w-[1px] h-3.5 bg-white/15" />

        <button
          type="button"
          onClick={() => setShowRmax(!showRmax)}
          className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold transition-all cursor-pointer ${showRmax
            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
            : 'text-zinc-500 hover:text-zinc-300 border border-transparent'
            }`}
          title="Toggle Maximum Aerodynamic Range (Rmax)"
        >
          Rmax
        </button>
        <button
          type="button"
          onClick={() => setShowRne(!showRne)}
          className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold transition-all cursor-pointer ${showRne
            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
            : 'text-zinc-500 hover:text-zinc-300 border border-transparent'
            }`}
          title="Toggle No-Escape Zone (Rne)"
        >
          Rne
        </button>
        <button
          type="button"
          onClick={() => setShowRmin(!showRmin)}
          className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold transition-all cursor-pointer ${showRmin
            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
            : 'text-zinc-500 hover:text-zinc-300 border border-transparent'
            }`}
          title="Toggle Minimum Arming Range (Rmin)"
        >
          Rmin
        </button>
        <button
          type="button"
          onClick={() => setShowLabels(!showLabels)}
          className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold transition-all cursor-pointer ${showLabels
            ? 'bg-amber-500/20 text-[#d4bc89] border border-[#c8a96a]/40'
            : 'text-zinc-500 hover:text-zinc-300 border border-transparent'
            }`}
          title="Toggle Unit Labels"
        >
          Labels
        </button>

        <div className="w-[1px] h-3.5 bg-white/15" />

        <button
          type="button"
          onClick={() => setIsFullscreen(prev => !prev)}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-mono font-extrabold border transition-all cursor-pointer ${isFullscreen
            ? 'bg-red-950/90 hover:bg-red-900 border-red-400/50 text-red-100'
            : 'bg-[#c8a96a]/20 hover:bg-[#c8a96a]/35 border-[#c8a96a]/50 text-[#d4bc89]'
            }`}
          title={isFullscreen ? 'Exit Fullscreen (Esc)' : 'Maximize Simulation Map'}
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
            {isFullscreen ? (
              <>
                <polyline points="4 14 10 14 10 20" />
                <polyline points="20 10 14 10 14 4" />
                <line x1="14" y1="10" x2="21" y2="3" />
                <line x1="3" y1="21" x2="10" y2="14" />
              </>
            ) : (
              <>
                <polyline points="15 3 21 3 21 9" />
                <polyline points="9 21 3 21 3 15" />
                <line x1="21" y1="3" x2="14" y2="10" />
                <line x1="3" y1="21" x2="10" y2="14" />
              </>
            )}
          </svg>
          <span>{isFullscreen ? 'MINIMIZE (ESC)' : 'MAXIMIZE'}</span>
        </button>
      </div>
    </div>
  );

  const envelopesBar = (
    <div className="rounded-xl bg-[#0d1015] border border-white/10 px-3.5 py-2 flex flex-wrap items-center justify-between gap-3 text-[10px] font-mono">
      <div className="flex items-center gap-2 font-bold tracking-wider uppercase text-zinc-300">
        <span>DCS WEAPON ENVELOPES</span>
        <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-[#c8a96a]/30 text-[#d4bc89]">
          GEODESIC KM
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2 text-amber-300">
          <span className="w-4 h-0.5 border-b border-dashed border-amber-400" />
          <span>Rmax: Max Aerodynamic Range</span>
        </div>
        <div className="flex items-center gap-2 text-emerald-300">
          <span className="w-4 h-0.5 border-b border-dashed border-emerald-400" />
          <span>Rne: No-Escape Zone (Pk 85%+)</span>
        </div>
        <div className="flex items-center gap-2 text-rose-300">
          <span className="w-4 h-0.5 border-b border-rose-400" />
          <span>Rmin: Minimum Arming Gate</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div className="flex flex-col gap-2 w-full select-none">
        {!isFullscreen && controlsHeader}

        {/* PURE UNCLUTTERED MAP CANVAS (Zero Overlay Cards) */}
        <div className="relative w-full h-[500px] rounded-2xl overflow-hidden border border-white/12 bg-[#0b0c0e] shadow-[0_24px_54px_rgba(0,0,0,0.65)]">
          <div ref={inlineSlotRef} className="w-full h-full" />
          {isFullscreen && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#0b0c0e]/90 text-xs font-mono text-[#d4bc89]">
              MAP MAXIMIZED IN FULL-VIEWPORT MODE (ESC TO RESTORE)
            </div>
          )}
        </div>

        {/* OUTSIDE MAP: DCS WEAPON ENVELOPES BAR */}
        {!isFullscreen && envelopesBar}
      </div>

      {isFullscreen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-[9998] bg-black/85 backdrop-blur-sm p-3 flex flex-col">
            <div className="flex-1 min-h-0 flex flex-col gap-2 p-3 rounded-2xl bg-[#090b0e] border border-[#c8a96a]/45 shadow-[0_32px_90px_rgba(0,0,0,0.92)] select-none">
              {controlsHeader}
              <div className="relative flex-1 min-h-0 rounded-2xl overflow-hidden border border-white/12 bg-[#0b0c0e]">
                <div ref={fullscreenSlotRef} className="w-full h-full" />
              </div>
              {envelopesBar}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
