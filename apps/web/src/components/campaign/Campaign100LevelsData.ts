import defenceCatalogRaw from '@/app/(dashboard)/simulation/new/merged_defence_catalog.json';
import threatCatalogRaw from '@/app/(dashboard)/simulation/new/merged_threat_catalog.json';

export type CampaignRole = 'DEFENDER' | 'ATTACKER';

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
  roleType: 'RADAR' | 'SAM' | 'CIWS';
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
  color: string;
  country: string;
  hp: number;
}

export interface CampaignEnemyUnit {
  itemId: string;
  name: string;
  type: string;
  count: number;
  delaySec: number;
  speedMach: number;
  rcs: number;
  hp: number;
  color: string;
}

export interface CampaignLevel {
  level: number;
  chapter: number;
  chapterName: string;
  sectorCode: string;
  airbaseName: string;
  title: string;
  difficultyRating: number; // 1.0 .. 10.0
  tierLabel: 'RECRUIT' | 'VETERAN' | 'ELITE' | 'ACE' | 'SUPREME';
  isBoss: boolean;
  defenderBudgetM: number;
  attackerBudgetM: number;
  targetBaseHp: number;
  /** Wave spawned by AI when player is randomly rolled as DEFENDER */
  aiAttackPackage: CampaignEnemyUnit[];
  /** Static IADS defenses spawned by AI when player is randomly rolled as ATTACKER */
  aiDefenseGrid: {
    name: string;
    roleType: 'RADAR' | 'SAM' | 'CIWS';
    range: number;
    radarRange: number;
    accuracy: number;
    speed: number;
    ammo: number;
    xNorm: number;
    yNorm: number;
  }[];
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
 * Exact Star Threshold Rules per User Specification:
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

// Parse & normalize genuine preserved Defense Equipment Catalog (~76 systems)
export const DEFENSE_STORE_CATALOG: DefenseStoreItem[] = (defenceCatalogRaw as any[]).map((raw) => {
  const cat = String(raw.category || '').toUpperCase();
  const name = String(raw.name || 'Air Defence Unit');
  const isRadar = cat.includes('RADAR') || name.toUpperCase().includes('RADAR') || name.toUpperCase().includes('ARUDHRA');
  const isCiws =
    cat.includes('SHORAD') ||
    cat.includes('POINT') ||
    cat.includes('SHORT') ||
    Number(raw.range || 50) <= 30;
  return {
    id: String(raw.id),
    name,
    category: cat || 'MEDIUM_RANGE',
    batteryCost: Math.max(15, Number(raw.batteryCost || 80)),
    missileCost: Math.max(0.2, Number(raw.missileCost || 1)),
    missileName: String(raw.missileName || 'Interceptor'),
    range: Math.max(12, Number(raw.range || 70)),
    radarRange: Math.max(40, Number(raw.radarRange || raw.range * 1.4 || 120)),
    defaultAmmo: Math.max(4, Number(raw.defaultAmmo || 16)),
    minAlt: Number(raw.minAlt || 10),
    maxAlt: Number(raw.maxAlt || 20000),
    accuracy: Math.min(0.97, Math.max(0.45, Number(raw.accuracy || 0.78))),
    speed: Math.max(2, Number(raw.speed || 4)),
    color: sanitizeMilitaryHex(raw.color, isRadar ? '#eab308' : '#22c55e'),
    roleType: isRadar ? 'RADAR' : isCiws ? 'CIWS' : 'SAM',
  };
});

// Parse & normalize genuine preserved Threat / Strike Store Catalog (~139 systems)
export const OFFENSE_STORE_CATALOG: OffenseStoreItem[] = (threatCatalogRaw as any[]).map((raw) => {
  const type = String(raw.type || 'CRUISE').toUpperCase();
  const baseScore = Math.max(20, Number(raw.threatScore || 65));
  const rawCost = Number(raw.cost || 8);
  const tunedCost = Math.max(8, Math.round(rawCost * 4.5));
  return {
    id: String(raw.id),
    name: String(raw.name || 'Strike Munition'),
    type,
    speed: Math.max(0.6, Number(raw.speed || 2.5)),
    altitude: Math.max(100, Number(raw.altitude || 8000)),
    rcs: Math.max(0.01, Number(raw.rcs ?? 0.5)),
    threatScore: baseScore,
    cost: tunedCost,
    color: '#ef4444',
    country: String(raw.country || 'generic'),
    hp:
      type.includes('FIGHTER') || type.includes('BOMBER')
        ? 110
        : type.includes('BALLISTIC') || type.includes('HYPERSONIC')
        ? 85
        : 55,
  };
});

// 10 Authentic Campaign Chapters x 10 Levels = 100 Progressive Operations
const CHAPTERS = [
  { name: 'Sector I: Punjab Plains Shield', code: 'WAC-01', airbases: ['Adampur AFS', 'Halwara AFS', 'Pathankot AFS', 'Ambala AFS', 'Sirsa AFS', 'Bhatinda AFS'] },
  { name: 'Sector II: Thar Desert Bastion', code: 'SWAC-02', airbases: ['Jodhpur AFS', 'Jaisalmer AFS', 'Uttarlai AFS', 'Nal AFS', 'Phalodi AFS', 'Suratgarh AFS'] },
  { name: 'Sector III: Gujarat & Kutch Littoral', code: 'SWAC-03', airbases: ['Jamnagar AFS', 'Bhuj AFS', 'Naliya AFS', 'Vadodara AFS', 'Deesa AFS', 'Porbandar'] },
  { name: 'Sector IV: Kashmir Valley & Pir Panjal', code: 'WAC-04', airbases: ['Srinagar AFS', 'Awantipur AFS', 'Udhampur AFS', 'Jammu AFS', 'Rajouri ALG', 'Poonch'] },
  { name: 'Sector V: Ladakh High-Altitude LAC', code: 'LAC-05', airbases: ['Leh AFS', 'Thoise AFS', 'Nyoma ALG', 'Daulat Beg Oldi', 'Fukche ALG', 'Kargil'] },
  { name: 'Sector VI: Central Heartland & NCR', code: 'CAC-06', airbases: ['Hindon AFS', 'Agra AFS', 'Gwalior AFS', 'Bareilly AFS', 'Gorakhpur AFS', 'Bakshi Ka Talab'] },
  { name: 'Sector VII: Siliguri Corridor Overwatch', code: 'EAC-07', airbases: ['Hasimara AFS', 'Bagdogra AFS', 'Hashimara North', 'Kalaikunda AFS', 'Panagarh AFS', 'Purnea AFS'] },
  { name: 'Sector VIII: Arunachal & Brahmaputra', code: 'EAC-08', airbases: ['Tezpur AFS', 'Chabua AFS', 'Jorhat AFS', 'Mohanbari AFS', 'Passighat ALG', 'Tuting ALG'] },
  { name: 'Sector IX: Oceanic & Island Command', code: 'ANC-09', airbases: ['INS Hansa', 'Car Nicobar AFS', 'Port Blair', 'Thanjavur AFS', 'Sulur AFS', 'Arakkonam'] },
  { name: 'Sector X: Supreme National Citadel', code: 'IADS-10', airbases: ['New Delhi AD HQ', 'Nagpur Maint HQ', 'Prayagraj CAC', 'Shillong EAC', 'Gandhinagar SWAC', 'National Grid Zero'] },
];

const MISSION_VERBS_DEFEND = [
  'Perimeter Watch',
  'Cruise Salvo Screen',
  'Swarm Saturation Wall',
  'Stealth Incursion',
  'Ballistic Intercept',
  'Mountain Gap Seal',
  'Mach-6 Envelope Test',
  'Mixed EW Suppression',
  'High-Density Raid',
  'Command Bastion Siege',
];

function buildWaveForLevel(level: number, rngIdx: number): CampaignEnemyUnit[] {
  const poolLow = OFFENSE_STORE_CATALOG.filter((o) => o.speed <= 2.5);
  const poolMid = OFFENSE_STORE_CATALOG.filter((o) => o.speed > 2.0 && o.speed <= 5.5);
  const poolHigh = OFFENSE_STORE_CATALOG.filter((o) => o.speed > 5.0);

  const pick = (arr: OffenseStoreItem[], offset: number) =>
    arr[(level * 7 + offset + rngIdx) % Math.max(1, arr.length)] || OFFENSE_STORE_CATALOG[0];

  const isBoss = level % 10 === 0;
  const totalCount = Math.min(26, 3 + Math.floor(level * 0.22) + (isBoss ? 4 : 0));
  const units: CampaignEnemyUnit[] = [];

  const scout = pick(poolLow, 1);
  const scoutCount = Math.max(2, Math.round(totalCount * 0.45));
  units.push({
    itemId: scout.id,
    name: scout.name,
    type: scout.type,
    count: scoutCount,
    delaySec: 1.0,
    speedMach: Number((scout.speed * (0.9 + level * 0.008)).toFixed(2)),
    rcs: scout.rcs,
    hp: Math.round(scout.hp + level * 0.7),
    color: '#f59e0b',
  });

  if (level >= 4) {
    const cruise = pick(poolMid.length ? poolMid : poolLow, 3);
    const cruiseCount = Math.max(1, Math.round(totalCount * 0.35));
    units.push({
      itemId: cruise.id,
      name: cruise.name,
      type: cruise.type,
      count: cruiseCount,
      delaySec: 5.5,
      speedMach: Number((cruise.speed * (0.95 + level * 0.009)).toFixed(2)),
      rcs: Math.max(0.05, cruise.rcs * (1 - level * 0.003)),
      hp: Math.round(cruise.hp + level * 0.9),
      color: '#ea580c',
    });
  }

  if (level >= 15 && poolHigh.length > 0) {
    const hyper = pick(poolHigh, 5);
    const hyperCount = Math.max(1, Math.floor((level - 10) / 15) + (isBoss ? 2 : 0));
    units.push({
      itemId: hyper.id,
      name: hyper.name,
      type: hyper.type,
      count: hyperCount,
      delaySec: 9.0,
      speedMach: Number((hyper.speed * (0.85 + level * 0.006)).toFixed(2)),
      rcs: Math.max(0.03, hyper.rcs * 0.85),
      hp: Math.round(hyper.hp + level * 1.1),
      color: '#dc2626',
    });
  }

  return units;
}

function buildAiDefenseForLevel(level: number): CampaignLevel['aiDefenseGrid'] {
  const isBoss = level % 10 === 0;
  const batteryCount = Math.min(8, 2 + Math.floor(level / 14) + (isBoss ? 1 : 0));
  const nodes: CampaignLevel['aiDefenseGrid'] = [];

  for (let i = 0; i < batteryCount; i++) {
    const isRadarNode = i === 0 || i === 4;
    const accuracy = Math.min(0.88, 0.42 + level * 0.0042);
    const xNorm = 0.24 + (i % 3) * 0.24 + (i >= 3 ? 0.08 : 0);
    const yNorm = 0.22 + (i % 2) * 0.34;
    nodes.push({
      name: isRadarNode ? `OPFOR Sector Radar Mk-${Math.ceil(level / 20)}` : `OPFOR SAM Battery-${i + 1}`,
      roleType: isRadarNode ? 'RADAR' : i === batteryCount - 1 && level > 10 ? 'CIWS' : 'SAM',
      range: isRadarNode ? 220 : Math.min(340, 120 + level * 2.1),
      radarRange: Math.min(460, 180 + level * 2.5),
      accuracy,
      speed: 3 + level * 0.06,
      ammo: 10 + Math.floor(level * 0.4),
      xNorm: Math.min(0.85, xNorm),
      yNorm: Math.min(0.75, yNorm),
    });
  }
  return nodes;
}

export const CAMPAIGN_100_LEVELS: CampaignLevel[] = Array.from({ length: 100 }, (_, idx) => {
  const level = idx + 1;
  const chapter = Math.floor(idx / 10) + 1;
  const stageInChapter = (idx % 10) + 1;
  const chMeta = CHAPTERS[chapter - 1];
  const isBoss = stageInChapter === 10;
  const difficultyRating = Number((1 + (idx / 99) * 9).toFixed(1));
  const tierLabel =
    level <= 20 ? 'RECRUIT' : level <= 45 ? 'VETERAN' : level <= 70 ? 'ELITE' : level <= 90 ? 'ACE' : 'SUPREME';

  // Ensure generous starting store budget so players can afford real equipment every level
  const defenderBudgetM = Math.round(160 + level * 24 + (isBoss ? 250 : 0));
  const attackerBudgetM = Math.round(120 + level * 14 + (isBoss ? 150 : 0));

  return {
    level,
    chapter,
    chapterName: chMeta.name,
    sectorCode: chMeta.code,
    airbaseName: chMeta.airbases[idx % chMeta.airbases.length],
    title: isBoss
      ? `BOSS: ${chMeta.name.split(':')[1]?.trim() || 'Sector'} Finale`
      : `${MISSION_VERBS_DEFEND[(stageInChapter - 1) % MISSION_VERBS_DEFEND.length]} ${stageInChapter}`,
    difficultyRating,
    tierLabel,
    isBoss,
    defenderBudgetM,
    attackerBudgetM,
    targetBaseHp: 100,
    aiAttackPackage: buildWaveForLevel(level, chapter),
    aiDefenseGrid: buildAiDefenseForLevel(level),
  };
});

export const STORAGE_KEY_CAMPAIGN_V2 = 'iades_campaign_100_progress_v2';
