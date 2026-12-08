import defenceCatalogRaw from '@/app/(dashboard)/simulation/new/merged_defence_catalog.json';
import threatCatalogRaw from '@/app/(dashboard)/simulation/new/merged_threat_catalog.json';
import { getThreatRealRangeKm, getThreatRealWarheadKg } from '@/app/(dashboard)/encyclopedia/threatCatalogData';
import { STRATEGIC_AIRBASES, type StrategicAirbase } from '@/components/map/IndiaGeoData';
import { FOREIGN_FORWARD_AIRBASES, type ForeignAirbase } from '@/components/map/OpenSourceTacticalFeed';
import { haversineKm } from '@/components/simulation/TheaterGeoUtils';

export type CampaignRole = 'DEFENDER' | 'ATTACKER';
export type FlightProfile = 'LOW_NOE' | 'CRUISE' | 'HIGH_LOFT' | 'BALLISTIC';
export type FireDoctrine = 'AUTO' | 'HVU_ONLY';

export interface DefenseStoreItem {
  id: string;
  name: string;
  category: string;
  batteryCost: number;
  missileCost: number;
  missileName: string;
  range: number;
  radarRange: number;
  defaultAmmo: number;
  minAlt: number;
  maxAlt: number;
  accuracy: number;
  speed: number;
  color: string;
  country: string;
  roleType: 'RADAR' | 'SAM' | 'CIWS';
  unlockAtLevel: number;
  isMilestoneReward: boolean;
  unlockLabel: string;
}

export interface OffenseStoreItem {
  id: string;
  name: string;
  type: string;
  speed: number;
  altitude: number;
  rcs: number;
  threatScore: number;
  cost: number;
  maxRangeKm: number;
  warheadKg: number;
  color: string;
  country: string;
  hp: number;
  unlockAtLevel: number;
  isMilestoneReward: boolean;
  unlockLabel: string;
}

export interface CampaignEnemyUnit {
  itemId: string;
  name: string;
  type: string;
  count: number;
  delaySec: number;
  speedMach: number;
  altitudeM: number;
  rcs: number;
  hp: number;
  warheadDamage: number;
  maxRangeKm: number;
  launchBaseId: string;
  launchBaseName: string;
  launchLat: number;
  launchLng: number;
  flightProfile: FlightProfile;
  isDecoy?: boolean;
  color: string;
}

export interface AiDefenseEmplacement {
  name: string;
  roleType: 'RADAR' | 'SAM' | 'CIWS';
  range: number;
  radarRange: number;
  accuracy: number;
  speed: number;
  ammo: number;
  minAlt: number;
  maxAlt: number;
  lat: number;
  lng: number;
  doctrine: FireDoctrine;
}

export interface CampaignLevel {
  level: number;
  chapter: number;
  chapterName: string;
  sectorCode: string;
  targetBaseId: string;
  airbaseName: string;
  targetLat: number;
  targetLng: number;
  launchBaseIds: string[];
  mapCenter: [number, number];
  mapZoom: number;
  title: string;
  tacticalBrief: string;
  attackerBrief: string;
  weather: 'CLEAR' | 'HAZE' | 'RAIN' | 'STORM';
  ecmLevel: number;
  difficultyRating: number; // 1.0 .. 10.0
  tierLabel: 'RECRUIT' | 'VETERAN' | 'ELITE' | 'ACE' | 'SUPREME';
  isBoss: boolean;
  defenderBudgetM: number;
  attackerBudgetM: number;
  targetBaseHp: number;
  /** Wave spawned by AI when player is randomly rolled as DEFENDER */
  aiAttackPackage: CampaignEnemyUnit[];
  /** Static IADS defenses spawned around real airbase when player is randomly rolled as ATTACKER */
  aiDefenseGrid: AiDefenseEmplacement[];
}

export interface LevelProgressRecord {
  bestScore: number; // 0..100
  stars: number; // 0 | 0.5 | 1 | 2 | 3 | 4 | 5
  lastRole?: CampaignRole;
  attempts: number;
}

export interface CampaignProgressState {
  highestUnlocked: number; // 1..100
  records: Record<number, LevelProgressRecord>;
}

/**
 * Star Threshold Rules:
 * - 100%      => 5 stars
 * - >= 90%    => 4 stars
 * - >= 75%    => 3 stars
 * - >= 60%    => 2 stars
 * - >= 50%    => 1 star
 * - >= 30%    => 0.5 star (1/2 star) — minimum passing grade to unlock next level
 * - < 30%     => 0 stars (Failed — NOT permitted to unlock next level)
 */
export function computeStarRating(scorePct: number): {
  stars: 0 | 0.5 | 1 | 2 | 3 | 4 | 5;
  label: string;
  passed: boolean;
} {
  const s = Math.max(0, Math.min(100, Math.round(scorePct)));
  if (s >= 100) return { stars: 5, label: '5 ★ SUPREME VICTORY', passed: true };
  if (s >= 90) return { stars: 4, label: '4 ★ DECISIVE CLEAR', passed: true };
  if (s >= 75) return { stars: 3, label: '3 ★ TACTICAL CLEAR', passed: true };
  if (s >= 60) return { stars: 2, label: '2 ★ COMBAT CLEAR', passed: true };
  if (s >= 50) return { stars: 1, label: '1 ★ BARRIER HOLD', passed: true };
  if (s >= 30) return { stars: 0.5, label: '½ ★ MARGINAL CLEAR', passed: true };
  return { stars: 0, label: '0 ★ MISSION FAILED (<30%)', passed: false };
}

function sanitizeMilitaryHex(hex?: string, fallback = '#22c55e'): string {
  if (!hex) return fallback;
  if (/^(#3b82f6|#38bdf8|#0ea5e9|#0284c7|#06b6d4|#60a5fa|#00f0ff|#6366f1|#818cf8)$/i.test(hex)) {
    return fallback;
  }
  return hex;
}

function formatUnlockBadge(lvl: number): { isMilestoneReward: boolean; unlockLabel: string } {
  if (lvl <= 1) return { isMilestoneReward: false, unlockLabel: 'STARTER' };
  const isMilestone = lvl % 10 === 1 && lvl > 1;
  if (isMilestone) {
    return { isMilestoneReward: true, unlockLabel: `CLEAR LVL ${lvl - 1} 🏆` };
  }
  return { isMilestoneReward: false, unlockLabel: `LVL ${lvl} UNLOCK` };
}

function resolveDefenseUnlockLevel(name: string, cat: string, cost: number, country: string): number {
  const n = name.toUpperCase();
  const c = country.toLowerCase();

  // Starter Kit (Level 1): Light VSHORAD & early gun/point SHORAD only
  if (
    n.includes('VSHORAD MANPADS') ||
    n.includes('MISTRAL VSHORAD') ||
    n.includes('STARSTREAK HVM') ||
    n.includes('ANZA') ||
    n.includes('IGLA-S') ||
    n.includes('PGZ-09') ||
    n.includes('AVENGER')
  ) {
    return 1;
  }

  // Every 10 stages cleared (11, 21, 31, 41, 51, 61, 71, 81, 91): High-end milestone unlocks!
  if (n.includes('PANTSIR') || n.includes('SOSNA-R')) return 11; // Clear Lv 10
  if (n.includes('AKASH-NG') || n.includes('AKASH SAM') || n.includes('SPYDER')) return 21; // Clear Lv 20 -> Akash-NG!
  if (n.includes('HQ-16B') || n.includes('LY-80') || n.includes('LAND CEPTOR')) return 31; // Clear Lv 30 -> HQ-16!
  if (n.includes('BARAK') || n.includes('MRSAM') || n.includes('IRON DOME')) return 41; // Clear Lv 40 -> Barak-8!
  if (n.includes('HQ-9P') || n.includes('HQ-9B') || n.includes('IRIS-T SLX') || n.includes('SAMP/T')) return 51; // Clear Lv 50 -> HQ-9 / IRIS-T SLX!
  if (n.includes('S-300PMU2')) return 61; // Clear Lv 60
  if (n.includes('S-400') && c === 'russia') return 71; // Clear Lv 70
  if ((n.includes('S-400') && c === 'india') || n.includes('HQ-19')) return 81; // Clear Lv 80
  if (n.includes('S-500') || n.includes('THAAD') || n.includes('ARROW 3') || n.includes('AEGIS ASHORE')) return 91; // Clear Lv 90

  // Every 5 levels (5, 15, 25, 35, 45, 55, 65, 75, 85, 95): Tactical upgrades
  if (cost <= 12) return 5;
  if (n.includes('TPS-77') || n.includes('PECHORA') || n.includes('HQ-11') || n.includes('TYPE-11') || n.includes('TYPE-81') || n.includes('LPWS') || n.includes('FM-90')) return 15;
  if (n.includes('CROTALE') || n.includes('IRIS-T SLS') || n.includes('TOR-M2') || n.includes('YLC-2V') || n.includes('MANTIS') || n.includes('LAMD')) return 25;
  if (n.includes('SPADA') || n.includes('HQ-17') || n.includes('55G6') || n.includes('VL MICA BATTERY')) return 35;
  if (n.includes('QRSAM') || n.includes('CHEONGUNG') || n.includes('VL MICA NG') || n.includes('FPS-3') || n.includes('SKY SABRE')) return 45;
  if (n.includes('ARUDHRA') || n.includes('BUK-M3') || n.includes('IRIS-T SLM') || (n.includes('CHŪ-SAM') && !n.includes('KAI'))) return 55;
  if (n.includes('HQ-22') || n.includes('S-350E') || n.includes('NASAMS') || n.includes('CHŪ-SAM KAI')) return 65;
  if (n.includes('HQ-9C') || n.includes('L-SAM') || n.includes('AN/TPY-2')) return 75;
  if (n.includes('PATRIOT') || n.includes('AEGIS DESTROYER')) return 85;
  return cat === 'LONG_RANGE' ? 85 : 55;
}

function resolveOffenseUnlockLevel(name: string, type: string, speed: number): number {
  const n = name.toUpperCase();
  const t = type.toUpperCase();

  // Starter Kit (Level 1): Strictly subsonic drones, loitering munitions & swarms (NO supersonic/ballistic/hypersonic!)
  if (
    n.includes('GENERIC LOITERING') ||
    n.includes('CH-901') ||
    n.includes('ALS-50') ||
    n.includes('DRONE SWARM') ||
    n.includes('BURRAQ') ||
    n.includes('SHAHPAR-2') ||
    n.includes('ARCHER ALFA') ||
    n.includes('GENERIC MALE UAV')
  ) {
    return 1;
  }

  // Every 5 levels (5, 15, 25...) & 10 stages cleared (11, 21, 31, 41, 51, 61, 71, 81, 91)
  if (n.includes('C-705KD') || n.includes('SPEAR 3') || n.includes('BAYRAKTAR') || n.includes('WING LOONG') || n.includes('TAPAS') || n.includes('IAI HAROP') || n.includes('HERON TP')) return 5;
  if (n.includes('BABUR') || n.includes("RA'AD") || n.includes('TAIMOOR') || n.includes('HARBAH') || n.includes('C-802') || n.includes('TYPE-88') || n.includes('TYPE-93') || n.includes('MIRAGE III') || n.includes('MIRAGE 5') || n.includes('A-10C')) return 11; // Clear Lv 10: Subsonic ALCMs & Early Jets
  if (n.includes('FATEH-1') || n.includes('FATEH-2') || n.includes('NASR') || n.includes('PINAKA') || n.includes('SURYASTRA') || n.includes('PRAHAAR') || n.includes('PRAGATI') || n.includes('KF-5') || n.includes('J-8II') || n.includes('AKINCI') || n.includes('MQ-9')) return 15;
  if (n.includes('JF-17') || n.includes('J-10C') || n.includes('F-16') || n.includes('MIRAGE 2000') || n.includes('NIRBHAY') || n.includes('HYUNMOO-3') || n.includes('SCALP') || n.includes('TAURUS') || n.includes('AASM') || n.includes('RQ-4')) return 21; // Clear Lv 20: 4th-Gen Strike Fighters & Long Cruise
  if (n.includes('PRITHVI-I') || n.includes('PRITHVI-II') || n.includes('GHAZNAVI') || n.includes('PRSM') || n.includes('DEEPSTRIKE') || n.includes('FA-50') || n.includes('TORNADO') || n.includes('MIG-29') || n.includes('JAGUAR')) return 25;
  if (n.includes('FATEH-3') || n.includes('FATEH-4') || n.includes('BRAHMOS') || n.includes('CM-302') || n.includes('PRALAY') || n.includes('PRITHVI-III') || n.includes('JH-7A') || n.includes('J-11B') || n.includes('CJ-20') || n.includes('TYPHOON') || n.includes('F-2A')) return 31; // Clear Lv 30: Supersonic Cruise & Short Ballistic
  if (n.includes('F/A-18') || n.includes('J-15') || n.includes('J-16') || n.includes('SU-27') || n.includes('SU-30MKK') || n.includes('MIG-35') || n.includes('F-15J') || n.includes('F-15DJ') || n.includes('NEURON')) return 35;
  if (n.includes('RAFALE') || n.includes('SU-30MKI') || n.includes('SU-30SM') || n.includes('SU-34') || n.includes('H-6K') || n.includes('H-6N') || n.includes('AGNI-I') || n.includes('GHAURI')) return 41; // Clear Lv 40: Strategic Heavy Strike & MRBM Intro
  if (n.includes('F-15') || n.includes('SU-35') || n.includes('KF-21') || n.includes('AGNI-II') || n.includes('HYUNMOO-5')) return 45;
  if (n.includes('DF-100') || n.includes('FC/ASW') || n.includes('DF-21D') || n.includes('SHAHEEN-III') || n.includes('AGNI-P') || n.includes('TU-22M3') || n.includes('B-52H') || n.includes('MIG-31 FOXHOUND')) return 51; // Clear Lv 50: Mach 4+ Cruise & Anti-Ship Ballistic
  if (n.includes('J-20') || n.includes('J-35') || n.includes('SU-57') || n.includes('F-35')) return 61; // Clear Lv 60: 5th-Gen Stealth Fighters
  if (n.includes('B-1B') || n.includes('TU-95') || n.includes('ABABEEL') || n.includes('AGNI-III') || n.includes('AGNI-IV')) return 71; // Clear Lv 70: Heavy Bombers & MIRV IRBM
  if (n.includes('F-22') || n.includes('B-2A') || n.includes('TU-160') || n.includes('MIG-31K')) return 81; // Clear Lv 80: Apex Air Dominance & Stealth Heavy Bomber
  if (n.includes('ZIRCON') || n.includes('HYPERSONIC') || n.includes('AGNI-V') || n.includes('PEACEKEEPER') || n.includes('DIVYASTRA') || n.includes('DF-41') || n.includes('MINUTEMAN')) return 91; // Clear Lv 90: Hypersonic & ICBM Tier

  if (t.includes('BALLISTIC') || speed >= 6) return 51;
  if (t.includes('FIGHTER')) return 35;
  if (t.includes('CRUISE')) return 21;
  return 15;
}

// Parse genuine preserved Defense Equipment Catalog (~76 systems) with Progressive 5- & 10-Level Unlock Tree
export const DEFENSE_STORE_CATALOG: DefenseStoreItem[] = (defenceCatalogRaw as any[]).map((raw) => {
  const cat = String(raw.category || '').toUpperCase();
  const name = String(raw.name || 'Air Defence Unit');
  const country = String(raw.country || 'india');
  const isRadar = cat === 'RADAR' || name.toUpperCase().includes('RADAR');
  const rawRange = Number(raw.range ?? 15);
  const isCiws =
    !isRadar &&
    (cat.includes('VERY_SHORT') || cat.includes('SHORT') || cat.includes('POINT') || rawRange <= 25);
  const rawCost = Number(raw.batteryCost ?? 15);
  const unlockAtLevel = resolveDefenseUnlockLevel(name, cat, rawCost, country);
  const badge = formatUnlockBadge(unlockAtLevel);
  return {
    id: String(raw.id),
    name,
    category: cat || 'MEDIUM_RANGE',
    batteryCost: Math.max(0.15, Math.round(rawCost * 100) / 100),
    missileCost: Math.max(0.05, Number(raw.missileCost ?? 0.5)),
    missileName: isRadar ? 'AESA Search Beam' : String(raw.missileName || 'Interceptor'),
    range: isRadar ? Math.max(200, Number(raw.radarRange ?? 450)) : Math.max(2, rawRange),
    radarRange: Math.max(10, Number(raw.radarRange ?? (rawRange * 1.4 || 60))),
    defaultAmmo: isRadar ? 0 : Math.max(4, Number(raw.defaultAmmo ?? 8)),
    minAlt: Number(raw.minAlt ?? 10),
    maxAlt: Number(raw.maxAlt ?? 20000),
    accuracy: isRadar ? 0 : Math.min(0.96, Math.max(0.55, Number(raw.accuracy ?? 0.78))),
    speed: Math.max(1.8, Number(raw.speed ?? 3.5)),
    color: sanitizeMilitaryHex(raw.color, isRadar ? '#eab308' : '#22c55e'),
    country,
    roleType: isRadar ? 'RADAR' : isCiws ? 'CIWS' : 'SAM',
    unlockAtLevel,
    isMilestoneReward: badge.isMilestoneReward,
    unlockLabel: badge.unlockLabel,
  };
});

// Parse genuine preserved Threat / Strike Store Catalog (~139 systems) with Progressive 5- & 10-Level Unlock Tree
export const OFFENSE_STORE_CATALOG: OffenseStoreItem[] = (threatCatalogRaw as any[]).map((raw) => {
  const type = String(raw.type || 'CRUISE').toUpperCase();
  const name = String(raw.name || 'Strike Munition');
  const baseScore = Math.max(20, Number(raw.threatScore || 65));
  const rawCost = Number(raw.cost ?? 1);
  const authenticCost = Math.max(0.1, Math.round(rawCost * 100) / 100);
  const maxRangeKm = getThreatRealRangeKm(name, type);
  const warheadKg = getThreatRealWarheadKg(name, type);
  const speed = Math.max(0.18, Number(raw.speed || 0.85));
  const unlockAtLevel = resolveOffenseUnlockLevel(name, type, speed);
  const badge = formatUnlockBadge(unlockAtLevel);

  let hp = 95;
  if (type.includes('BALLISTIC') || type.includes('HYPERSONIC')) hp = 155 + Math.round(baseScore * 1.1);
  else if (type.includes('FIGHTER') || type.includes('BOMBER')) hp = 165 + Math.round(baseScore * 1.2);
  else if (type.includes('CRUISE')) hp = 105 + Math.round(baseScore * 0.75);
  else if (type.includes('SWARM')) hp = 115;
  else if (type.includes('UAV') || type.includes('DRONE') || type.includes('LOITER')) hp = 68;

  return {
    id: String(raw.id),
    name,
    type,
    speed,
    altitude: Number(raw.altitude || 3000),
    rcs: Math.max(0.0005, Number(raw.rcs || 0.25)),
    threatScore: baseScore,
    cost: authenticCost,
    maxRangeKm,
    warheadKg,
    color: sanitizeMilitaryHex(raw.color, '#ef4444'),
    country: String(raw.country || 'pakistan'),
    hp,
    unlockAtLevel,
    isMilestoneReward: badge.isMilestoneReward,
    unlockLabel: badge.unlockLabel,
  };
});

export function getUnlocksForLevel(unlockedLevel: number): {
  defense: DefenseStoreItem[];
  offense: OffenseStoreItem[];
  isMilestone: boolean;
} {
  return {
    defense: DEFENSE_STORE_CATALOG.filter((d) => d.unlockAtLevel === unlockedLevel),
    offense: OFFENSE_STORE_CATALOG.filter((o) => o.unlockAtLevel === unlockedLevel),
    isMilestone: unlockedLevel > 1 && unlockedLevel % 10 === 1,
  };
}

// Lookup helpers backed strictly by authentic GeoData catalogs
const INDIA_BASE_BY_ID = new Map<string, StrategicAirbase>(
  STRATEGIC_AIRBASES.map((b) => [b.id, b])
);
const FOREIGN_BASE_BY_ID = new Map<string, ForeignAirbase>(
  FOREIGN_FORWARD_AIRBASES.map((b) => [b.id, b])
);

function getIndiaBase(id: string): StrategicAirbase {
  return INDIA_BASE_BY_ID.get(id) || STRATEGIC_AIRBASES[0];
}

function getForeignBase(id: string): ForeignAirbase {
  return FOREIGN_BASE_BY_ID.get(id) || FOREIGN_FORWARD_AIRBASES[0];
}

// Convert km offset relative to an airbase GPS center into (lat, lng)
export function offsetKmToLatLng(baseLat: number, baseLng: number, eastKm: number, northKm: number): { lat: number; lng: number } {
  const lat = baseLat + northKm / 110.574;
  const lng = baseLng + eastKm / (111.32 * Math.cos((baseLat * Math.PI) / 180));
  return { lat: Number(lat.toFixed(5)), lng: Number(lng.toFixed(5)) };
}

interface ChapterConfig {
  chapter: number;
  name: string;
  sector: string;
  targetBaseIds: string[];
  launchBaseIds: string[];
  mapCenter: [number, number];
  mapZoom: number;
}

const CHAPTERS: ChapterConfig[] = [
  {
    chapter: 1,
    name: 'Western Frontier — Punjab Shield',
    sector: 'WAC-NORTH',
    targetBaseIds: ['amritsar', 'pathankot', 'adampur', 'halwara', 'bathinda', 'ambala', 'chandigarh', 'sarsawa', 'sirsa', 'palam'],
    launchBaseIds: ['paf-lahore', 'paf-chandhar', 'paf-sargodha', 'paf-rafiqui', 'paf-nur-khan'],
    mapCenter: [31.3, 74.5],
    mapZoom: 7,
  },
  {
    chapter: 2,
    name: 'Thar Desert & Sindhu Corridor',
    sector: 'SWAC-DESERT',
    targetBaseIds: ['nal', 'suratgarh', 'phalodi', 'jodhpur', 'jaisalmer', 'uttarlai', 'bhuj', 'naliya', 'jamnagar', 'makarpura'],
    launchBaseIds: ['paf-bahawalpur', 'paf-multan', 'paf-sukkur', 'paf-shahbaz', 'paf-bholari', 'paf-talhar'],
    mapCenter: [27.0, 71.2],
    mapZoom: 6,
  },
  {
    chapter: 3,
    name: 'Kashmir Valley & Pir Panjal Wall',
    sector: 'J&K-C2',
    targetBaseIds: ['jammu', 'udhampur', 'awantipur', 'srinagar', 'pathankot', 'adampur', 'leh', 'amritsar', 'halwara', 'chandigarh'],
    launchBaseIds: ['paf-minhas', 'paf-murid', 'paf-nur-khan', 'paf-skardu', 'paf-risalpur'],
    mapCenter: [33.5, 74.2],
    mapZoom: 7,
  },
  {
    chapter: 4,
    name: 'Ladakh & Karakoram LAC Watch',
    sector: 'LAC-WEST',
    targetBaseIds: ['leh', 'udhampur', 'srinagar', 'awantipur', 'jammu', 'hindon', 'bareilly', 'sarsawa', 'ambala', 'chandigarh'],
    launchBaseIds: ['plaaf-ngari', 'plaaf-hotan', 'plaaf-tashkurgan', 'plaaf-kashgar', 'paf-skardu'],
    mapCenter: [34.2, 77.6],
    mapZoom: 6,
  },
  {
    chapter: 5,
    name: 'Arabian Littoral & Coastal Assets',
    sector: 'MARITIME-WEST',
    targetBaseIds: ['naliya', 'bhuj', 'porbandar-nae', 'jamnagar', 'cgas-daman', 'ins-shikra', 'cgas-ratnagiri', 'ins-hansa', 'lohegaon', 'ojhar'],
    launchBaseIds: ['paf-masroor', 'paf-bholari', 'paf-pasni', 'paf-talhar', 'paf-shahbaz'],
    mapCenter: [23.0, 70.5],
    mapZoom: 6,
  },
  {
    chapter: 6,
    name: 'Heartland Capital Air Defence',
    sector: 'NCR-CITADEL',
    targetBaseIds: ['hindon', 'palam', 'gurugram', 'faridabad', 'agra', 'bareilly', 'gwalior', 'chakeri', 'bakshi-ka-talab', 'bamrauli'],
    launchBaseIds: ['paf-sargodha', 'paf-mm-alam', 'paf-rafiqui', 'plaaf-ngari', 'plaaf-hotan'],
    mapCenter: [28.6, 76.8],
    mapZoom: 6,
  },
  {
    chapter: 7,
    name: 'Siliguri Corridor & Sikkim Shield',
    sector: 'EAC-CHICKEN-NECK',
    targetBaseIds: ['bagdogra', 'hasimara', 'purnea', 'darbhanga', 'bihta', 'panagarh', 'kalaikunda', 'salua', 'barrackpore', 'cgae-kolkata'],
    launchBaseIds: ['plaaf-shigatse', 'plaaf-lhasa-gonggar', 'plaaf-ngari'],
    mapCenter: [27.0, 88.2],
    mapZoom: 6,
  },
  {
    chapter: 8,
    name: 'Arunachal & Brahmaputra Ridge',
    sector: 'EAC-EAST',
    targetBaseIds: ['tawang', 'missamari', 'tezpur', 'mountain-shadow', 'barapani', 'kumbhigram', 'jorhat', 'mohanbari', 'chabua', 'hasimara'],
    launchBaseIds: ['plaaf-lhasa-gonggar', 'plaaf-nyingchi', 'plaaf-chamdo-bangda', 'plaaf-shigatse'],
    mapCenter: [27.8, 92.8],
    mapZoom: 6,
  },
  {
    chapter: 9,
    name: 'Eastern Sea & Long-Range Ballistic Arc',
    sector: 'TRI-SERVICE-ARC',
    targetBaseIds: ['ins-dega', 'cgae-bhubaneswar', 'ins-rajali', 'tambaram', 'cgas-chennai', 'thanjavur', 'ins-parundu', 'ins-kohassa', 'port-blair', 'car-nicobar'],
    launchBaseIds: ['plaaf-chamdo-bangda', 'plaaf-golmud', 'plaaf-korla', 'paf-masroor', 'paf-pasni'],
    mapCenter: [22.0, 84.5],
    mapZoom: 5,
  },
  {
    chapter: 10,
    name: 'National Two-Front Saturation Siege',
    sector: 'HQ-IDS-ALL',
    targetBaseIds: ['amritsar', 'srinagar', 'leh', 'bhuj', 'tawang', 'hasimara', 'hindon', 'agra', 'gwalior', 'palam'],
    launchBaseIds: ['paf-sargodha', 'paf-skardu', 'paf-masroor', 'plaaf-hotan', 'plaaf-lhasa-gonggar', 'plaaf-kashgar'],
    mapCenter: [30.0, 79.0],
    mapZoom: 5,
  },
];

function pickOffenseByPattern(patterns: string[], fallbackIdx = 0): OffenseStoreItem {
  for (const p of patterns) {
    const found = OFFENSE_STORE_CATALOG.find((x) =>
      x.name.toLowerCase().includes(p.toLowerCase())
    );
    if (found) return found;
  }
  return OFFENSE_STORE_CATALOG[fallbackIdx % OFFENSE_STORE_CATALOG.length];
}

function buildWaveForLevel(
  level: number,
  isBoss: boolean,
  targetBase: StrategicAirbase,
  launchBases: ForeignAirbase[]
): CampaignEnemyUnit[] {
  const loiter = pickOffenseByPattern(['ALS-50', 'Generic Loitering', 'CH-901']);
  const swarm = pickOffenseByPattern(['Generic Drone Swarm', 'Bayraktar']);
  const uav = pickOffenseByPattern(['Burraq', 'Shahpar-2', 'Wing Loong II']);
  const subCruise = pickOffenseByPattern(['Babur-3', "Ra'ad-II", 'Taimoor', 'Harbah']);
  const rocket = pickOffenseByPattern(['Fateh-1', 'Fateh-2', 'Nasr']);
  const supCruise = pickOffenseByPattern(['CM-302', 'DF-100', 'CJ-20', 'BrahMos']);
  const fighter = pickOffenseByPattern(['JF-17 Thunder', 'J-10C', 'Mirage 5', 'J-11B']);
  const stealthFighter = pickOffenseByPattern(['J-20', 'J-35', 'Su-57']);
  const bomber = pickOffenseByPattern(['H-6K', 'H-6N', 'Tu-22M3']);
  const tbm = pickOffenseByPattern(['Ghaznavi', 'Pralay', 'Ghauri-II', 'Prithvi']);
  const hgv = pickOffenseByPattern(['Shaheen-III', 'DF-21D', 'Hypersonic', 'Ababeel']);

  const axisA = launchBases[0];
  const axisB = launchBases[1] || launchBases[0];
  const axisC = launchBases[2] || axisA;

  // Guarantee spawned AI threats sit inside 85% of their own weapon range so they reach HQ if unintercepted
  const resolveLaunchCoord = (base: ForeignAirbase, maxRngKm: number, flankOffsetKm = 0) => {
    const baseDistKm = haversineKm(base.lat, base.lng, targetBase.lat, targetBase.lng);
    const maxAllowedKm = maxRngKm * 0.84;
    const cappedFlank = Math.sign(flankOffsetKm) * Math.min(Math.abs(flankOffsetKm), maxAllowedKm * 0.35);

    if (baseDistKm <= maxAllowedKm * 0.9) {
      const shifted = offsetKmToLatLng(base.lat, base.lng, 0, cappedFlank);
      if (haversineKm(shifted.lat, shifted.lng, targetBase.lat, targetBase.lng) <= maxAllowedKm) {
        return shifted;
      }
      return { lat: base.lat, lng: base.lng };
    }

    const desiredDist = Math.max(11, Math.min(baseDistKm * 0.78, maxRngKm * 0.72));
    const t = Math.max(0.14, Math.min(0.85, desiredDist / Math.max(1, baseDistKm)));
    const lat = targetBase.lat + (base.lat - targetBase.lat) * t;
    const lng = targetBase.lng + (base.lng - targetBase.lng) * t;
    const shifted = offsetKmToLatLng(lat, lng, 0, cappedFlank);
    return haversineKm(shifted.lat, shifted.lng, targetBase.lat, targetBase.lng) <= maxAllowedKm
      ? shifted
      : { lat: Number(lat.toFixed(5)), lng: Number(lng.toFixed(5)) };
  };

  const makeUnit = (
    item: OffenseStoreItem,
    count: number,
    delaySec: number,
    base: ForeignAirbase,
    flightProfile: FlightProfile,
    opts?: { hpMult?: number; warheadDmg?: number; isDecoy?: boolean; flankKm?: number }
  ): CampaignEnemyUnit => {
    const hpMult = opts?.hpMult ?? (1 + level * 0.015);
    const coord = resolveLaunchCoord(base, item.maxRangeKm, opts?.flankKm ?? 0);
    return {
      itemId: item.id,
      name: item.name,
      type: item.type,
      count,
      delaySec,
      speedMach: item.speed,
      altitudeM:
        flightProfile === 'LOW_NOE'
          ? Math.min(item.altitude, 250)
          : flightProfile === 'HIGH_LOFT'
          ? Math.max(item.altitude, 16000)
          : flightProfile === 'BALLISTIC'
          ? Math.max(item.altitude, 85000)
          : Math.min(Math.max(item.altitude, 900), 6500),
      rcs: flightProfile === 'LOW_NOE' ? Number((item.rcs * 0.72).toFixed(4)) : item.rcs,
      hp: Math.round(item.hp * hpMult),
      warheadDamage:
        opts?.warheadDmg ??
        Math.round(
          Math.max(18, Math.min(85, (item.threatScore * 0.55) + (item.warheadKg > 300 ? 18 : 6)))
        ),
      maxRangeKm: item.maxRangeKm,
      launchBaseId: base.id,
      launchBaseName: base.name,
      launchLat: coord.lat,
      launchLng: coord.lng,
      flightProfile,
      isDecoy: opts?.isDecoy,
      color: item.color,
    };
  };

  const wave: CampaignEnemyUnit[] = [];

  // Level 1-5: Starter Tech Threat Progression (UAVs, Low-NOE Loiterers; micro-cruise from Level 4-5)
  if (level <= 5) {
    wave.push(makeUnit(uav, 2 + Math.floor(level / 2), 0, axisA, 'CRUISE', { hpMult: 1, warheadDmg: 22 }));
    wave.push(makeUnit(loiter, 2 + Math.floor(level / 2), 3, axisB, 'LOW_NOE', { hpMult: 0.9, warheadDmg: 20, isDecoy: true, flankKm: 14 }));
    if (level >= 4) {
      wave.push(makeUnit(subCruise, 1 + Math.floor((level - 3) / 2), 7.5, axisA, 'CRUISE', { hpMult: 1.0, warheadDmg: 36 }));
    } else {
      wave.push(makeUnit(swarm, 1 + Math.floor(level / 2), 7.5, axisA, 'LOW_NOE', { hpMult: 0.95, warheadDmg: 32 }));
    }
    return wave;
  }

  // Levels 6-100: Multi-wave Pincer & SEAD escalation synchronized with unlocked counters
  const scoutCount = 2 + Math.min(7, Math.floor(level / 12));
  wave.push(makeUnit(swarm, scoutCount, 0, axisA, 'LOW_NOE', { warheadDmg: 16, isDecoy: true }));
  wave.push(makeUnit(loiter, Math.max(2, Math.floor(scoutCount * 0.9)), 2, axisB, 'LOW_NOE', { warheadDmg: 18, isDecoy: true, flankKm: -18 }));

  const cruiseCount = 2 + Math.min(8, Math.floor(level / 10));
  wave.push(makeUnit(subCruise, cruiseCount, 5.5, axisA, 'CRUISE', { warheadDmg: 36 }));

  if (level >= 12) {
    wave.push(makeUnit(rocket, 1 + Math.min(4, Math.floor((level - 10) / 14)), 8, axisB, 'HIGH_LOFT', { warheadDmg: 34 }));
  }
  if (level >= 22) {
    wave.push(makeUnit(supCruise, 1 + Math.min(5, Math.floor((level - 18) / 15)), 9, axisB, 'LOW_NOE', { warheadDmg: 48 }));
  }
  if (level >= 25) {
    wave.push(makeUnit(fighter, 1 + Math.min(4, Math.floor((level - 22) / 18)), 11.5, axisC, 'HIGH_LOFT', { warheadDmg: 52 }));
  }
  if (level >= 32) {
    wave.push(makeUnit(tbm, 1 + Math.min(4, Math.floor((level - 28) / 18)), 14, axisA, 'BALLISTIC', { warheadDmg: 65 }));
  }
  if (level >= 52) {
    wave.push(makeUnit(stealthFighter, 1 + Math.min(3, Math.floor((level - 48) / 20)), 16, axisC, 'HIGH_LOFT', { warheadDmg: 62 }));
  }
  if (level >= 72 || (isBoss && level >= 30)) {
    wave.push(makeUnit(isBoss && level >= 55 ? hgv : bomber, isBoss ? 3 : 2, 18, axisB, isBoss && level >= 55 ? 'BALLISTIC' : 'HIGH_LOFT', {
      hpMult: isBoss ? 1.55 + level * 0.02 : 1.25 + level * 0.015,
      warheadDmg: isBoss ? 88 : 68,
    }));
  }

  return wave;
}

function buildAiDefenseForLevel(level: number, isBoss: boolean, targetBase: StrategicAirbase): AiDefenseEmplacement[] {
  const nodes: AiDefenseEmplacement[] = [];

  // Early Levels 1-8: Guarded by realistic SHORAD + VSHORAD + SPAAG (No unbeatable S-400 yet!)
  if (level <= 8) {
    const p1 = offsetKmToLatLng(targetBase.lat, targetBase.lng, -6, 4);
    const p2 = offsetKmToLatLng(targetBase.lat, targetBase.lng, 3, -5);
    const p3 = offsetKmToLatLng(targetBase.lat, targetBase.lng, 0, 0);
    nodes.push({
      name: level >= 5 ? 'Pantsir-S2 (SA-22)' : 'Pantsir-S1 Battery',
      roleType: 'SAM',
      range: 20,
      radarRange: 48,
      accuracy: 0.72 + level * 0.018,
      speed: 3.4,
      ammo: 12 + level * 2,
      minAlt: 15,
      maxAlt: 15000,
      lat: p1.lat,
      lng: p1.lng,
      doctrine: 'AUTO',
    });
    nodes.push({
      name: 'PGZ-09 CIWS Battery',
      roleType: 'CIWS',
      range: 7,
      radarRange: 18,
      accuracy: 0.65 + level * 0.015,
      speed: 3.2,
      ammo: 10 + level * 2,
      minAlt: 10,
      maxAlt: 6000,
      lat: p3.lat,
      lng: p3.lng,
      doctrine: 'AUTO',
    });
    if (level >= 3) {
      nodes.push({
        name: 'FM-90 SHORAD Battery',
        roleType: 'SAM',
        range: 15,
        radarRange: 38,
        accuracy: 0.74,
        speed: 2.8,
        ammo: 12,
        minAlt: 15,
        maxAlt: 12000,
        lat: p2.lat,
        lng: p2.lng,
        doctrine: 'AUTO',
      });
    }
    return nodes;
  }

  // Levels 9-100: Multi-ring IADS (EW Radar + Point CIWS + Mid SAM + Upper-tier Area HIMAD)
  const midAcc = Math.min(0.89, 0.68 + level * 0.0022);
  const posWest = offsetKmToLatLng(targetBase.lat, targetBase.lng, -16, 12);
  const posSouth = offsetKmToLatLng(targetBase.lat, targetBase.lng, -12, -14);
  const posCore = offsetKmToLatLng(targetBase.lat, targetBase.lng, 1, 1);
  const posRadar = offsetKmToLatLng(targetBase.lat, targetBase.lng, 12, 8);
  const posHimad = offsetKmToLatLng(targetBase.lat, targetBase.lng, 6, -4);

  nodes.push({
    name: level >= 60 ? '55G6 Tall Rack Radar' : 'TPS-77 / YLC-2V Radar',
    roleType: 'RADAR',
    range: 240,
    radarRange: level >= 55 ? 480 : 320,
    accuracy: 0,
    speed: 0,
    ammo: 0,
    minAlt: 40,
    maxAlt: 35000,
    lat: posRadar.lat,
    lng: posRadar.lng,
    doctrine: 'AUTO',
  });

  nodes.push({
    name: level >= 35 ? 'Tor-M2 / HQ-17AE' : 'Pantsir-S1 Battery',
    roleType: 'CIWS',
    range: 22,
    radarRange: 50,
    accuracy: midAcc,
    speed: 3.4,
    ammo: 18 + Math.floor(level * 0.2),
    minAlt: 10,
    maxAlt: 16000,
    lat: posCore.lat,
    lng: posCore.lng,
    doctrine: 'AUTO',
  });

  nodes.push({
    name: level >= 45 ? 'Buk-M3 / MRSAM' : 'LY-80 / SPYDER SAM',
    roleType: 'SAM',
    range: level >= 45 ? 75 : 50,
    radarRange: 120,
    accuracy: midAcc + 0.03,
    speed: 4.2,
    ammo: 24 + Math.floor(level * 0.25),
    minAlt: 25,
    maxAlt: 28000,
    lat: posWest.lat,
    lng: posWest.lng,
    doctrine: level >= 20 ? 'HVU_ONLY' : 'AUTO',
  });

  if (level >= 25) {
    nodes.push({
      name: 'Akash-NG / HQ-16B',
      roleType: 'SAM',
      range: 80,
      radarRange: 140,
      accuracy: midAcc + 0.02,
      speed: 4.5,
      ammo: 24,
      minAlt: 30,
      maxAlt: 28000,
      lat: posSouth.lat,
      lng: posSouth.lng,
      doctrine: 'AUTO',
    });
  }

  if (level >= 40 || isBoss) {
    nodes.push({
      name: level >= 80 ? 'S-400 / HQ-19 HIMAD' : 'HQ-9P / S-300PMU2',
      roleType: 'SAM',
      range: level >= 80 ? 320 : 200,
      radarRange: 420,
      accuracy: Math.min(0.93, 0.78 + level * 0.0014 + (isBoss ? 0.04 : 0)),
      speed: level >= 70 ? 6.5 : 5.2,
      ammo: isBoss ? 48 : 32,
      minAlt: 80,
      maxAlt: 150000,
      lat: posHimad.lat,
      lng: posHimad.lng,
      doctrine: 'HVU_ONLY',
    });
  }

  return nodes;
}

const MISSION_VERBS = [
  'Corridor Probe',
  'Border Skirmish',
  'Radome Sweep',
  'Night Suppression',
  'Radar Blindspot Push',
  'Pincer Saturation',
  'Dual-Vector Raid',
  'Stealth Penetration',
  'Theater Blitz',
  'Command Siege',
];

export const CAMPAIGN_100_LEVELS: CampaignLevel[] = Array.from({ length: 100 }, (_, idx) => {
  const level = idx + 1;
  const chIdx = Math.floor(idx / 10);
  const subIdx = idx % 10;
  const ch = CHAPTERS[chIdx];
  const isBoss = subIdx === 9 || level % 10 === 0;
  const difficultyRating = Number((1 + (idx / 99) * 9).toFixed(1));

  const targetBaseId = ch.targetBaseIds[subIdx % ch.targetBaseIds.length];
  const targetBase = getIndiaBase(targetBaseId);
  const launchBases = ch.launchBaseIds.map(getForeignBase);

  let tierLabel: CampaignLevel['tierLabel'] = 'RECRUIT';
  if (level > 80) tierLabel = 'SUPREME';
  else if (level > 60) tierLabel = 'ACE';
  else if (level > 40) tierLabel = 'ELITE';
  else if (level > 20) tierLabel = 'VETERAN';

  // Carefully calibrated economy against real catalog costs:
  // Level 1: $18M Defender / $16M Attacker (tight, tactical, non-trivial)
  // Smooth quadratic progression up to Level 100: $2850M / $2200M
  const norm = level / 100;
  const defenderBudgetM = Math.round(
    14 + level * 3.8 + Math.pow(norm, 2.35) * 2350 + (isBoss ? 65 + level * 2.2 : 0)
  );
  const attackerBudgetM = Math.round(
    13 + level * 2.4 + Math.pow(norm, 2.35) * 1680 + (isBoss ? 45 + level * 1.6 : 0)
  );

  const weatherCycle: CampaignLevel['weather'][] = ['CLEAR', 'CLEAR', 'HAZE', 'CLEAR', 'RAIN', 'HAZE', 'CLEAR', 'RAIN', 'STORM', 'STORM'];
  const weather = isBoss ? 'STORM' : weatherCycle[(level + chIdx) % weatherCycle.length];
  const ecmLevel = level < 8 ? 0 : Number(Math.min(0.42, (level - 6) * 0.0042 + (isBoss ? 0.06 : 0)).toFixed(2));

  const nearestDistKm = Math.round(
    Math.min(...launchBases.map((lb) => haversineKm(lb.lat, lb.lng, targetBase.lat, targetBase.lng)))
  );

  const title = isBoss
    ? `OP BOSS-${ch.chapter}: ${targetBase.name.toUpperCase()} SIEGE`
    : `OP ${String(level).padStart(2, '0')}: ${targetBase.name} ${MISSION_VERBS[subIdx]}`;

  const tacticalBrief =
    level === 1
      ? `Forward PAF drones & low-NOE loiterers incoming from Lahore (${nearestDistKm} km) before a Ra'ad-II finisher. Guard both perimeter corridors wisely on a tight $${defenderBudgetM}M budget.`
      : `${ch.sector} defense around ${targetBase.name} (${targetBase.lat.toFixed(2)}°N, ${targetBase.lng.toFixed(2)}°E). Nearest threat corridor ${nearestDistKm} km • ${weather} wx${ecmLevel > 0 ? ` • ECM ${(ecmLevel * 100).toFixed(0)}%` : ''}.`;

  const aiGrid = buildAiDefenseForLevel(level, isBoss, targetBase);
  const attackerBrief =
    level === 1
      ? `Sweep Pantsir-S1 & PGZ-09 perimeter guarding ${targetBase.name} on a tight $${attackerBudgetM}M strike budget. Lead with Wave 1 loiterers to exhaust SAM ammo before Wave 2 punch!`
      : `Strike ${targetBase.name} against ${aiGrid.length} layered OPFOR air defense batteries from $${attackerBudgetM}M budget. Time Wave 1 SEAD/bait and match weapon range to chosen launch airbase.`;

  // Center camera midway between primary launch base & defended target
  const primaryLaunch = launchBases[0];
  const midLat = Number(((targetBase.lat * 0.65 + primaryLaunch.lat * 0.35)).toFixed(3));
  const midLng = Number(((targetBase.lng * 0.65 + primaryLaunch.lng * 0.35)).toFixed(3));

  return {
    level,
    chapter: ch.chapter,
    chapterName: ch.name,
    sectorCode: ch.sector,
    targetBaseId: targetBase.id,
    airbaseName: targetBase.name,
    targetLat: targetBase.lat,
    targetLng: targetBase.lng,
    launchBaseIds: launchBases.map((b) => b.id),
    mapCenter: [midLat, midLng],
    mapZoom: nearestDistKm < 100 ? 9 : nearestDistKm < 220 ? 8 : nearestDistKm < 420 ? 7 : 6,
    title,
    tacticalBrief,
    attackerBrief,
    weather,
    ecmLevel,
    difficultyRating,
    tierLabel,
    isBoss,
    defenderBudgetM,
    attackerBudgetM,
    targetBaseHp: Math.round(140 + level * 11 + (isBoss ? 240 : 0)),
    aiAttackPackage: buildWaveForLevel(level, isBoss, targetBase, launchBases),
    aiDefenseGrid: aiGrid,
  };
});

export const STORAGE_KEY_CAMPAIGN_V2 = 'ad_sim_campaign_100_v2';
