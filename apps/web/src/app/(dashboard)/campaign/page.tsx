'use client';

import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import dynamic from 'next/dynamic';
import {
  calculateInterceptionProbability,
  calculateDetectionProbability,
} from '@iades/shared';
import {
  CAMPAIGN_100_LEVELS,
  DEFENSE_STORE_CATALOG,
  OFFENSE_STORE_CATALOG,
  STORAGE_KEY_CAMPAIGN_V2,
  computeStarRating,
  getUnlocksForLevel,
  offsetKmToLatLng,
  type CampaignLevel,
  type CampaignRole,
  type CampaignProgressState,
  type DefenseStoreItem,
  type OffenseStoreItem,
  type FlightProfile,
  type FireDoctrine,
} from '@/components/campaign/Campaign100LevelsData';
import type {
  CampaignDeployedBattery,
  CampaignQueuedOffense,
  LaunchOriginOption,
  LiveMapFlyer,
  LiveMapInterceptor,
  LiveMapExplosion,
} from '@/components/campaign/CampaignRealMapView';
import { getEquipmentImageUrl } from '@/app/(dashboard)/encyclopedia/equipmentImages';
import { FOREIGN_FORWARD_AIRBASES } from '@/components/map/OpenSourceTacticalFeed';
import { haversineKm, interpolateLatLng } from '@/components/simulation/TheaterGeoUtils';

const CampaignRealMapView = dynamic(
  () => import('@/components/campaign/CampaignRealMapView'),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[520px] xl:h-[580px] rounded-2xl bg-[#0b0c0e] border border-[#c8a96a]/25 flex flex-col items-center justify-center gap-3">
        <div className="w-9 h-9 rounded-full border-2 border-[#c8a96a]/20 border-t-[#c8a96a] animate-spin" />
        <span className="text-xs font-mono text-[#d4bc89] tracking-widest">
          INITIALIZING REAL-THEATER GEOSPATIAL MAP...
        </span>
      </div>
    ),
  }
);

function StarRatingDisplay({
  stars,
  size = 'sm',
}: {
  stars: number;
  size?: 'xs' | 'sm' | 'lg';
}) {
  const dim = size === 'lg' ? 30 : size === 'sm' ? 14 : 11;
  const uid = useMemo(() => `half-${Math.random().toString(36).slice(2, 8)}`, []);
  return (
    <div className="inline-flex items-center gap-0.5" title={`${stars} / 5 Stars`}>
      {[1, 2, 3, 4, 5].map((idx) => {
        const isFull = stars >= idx;
        const isHalf = !isFull && stars >= idx - 0.5;
        return (
          <svg key={idx} width={dim} height={dim} viewBox="0 0 24 24" className="shrink-0">
            {isHalf && (
              <defs>
                <linearGradient id={`${uid}-${idx}`} x1="0" y1="0" x2="1" y2="0">
                  <stop offset="50%" stopColor="#c8a96a" />
                  <stop offset="50%" stopColor="#27272a" />
                </linearGradient>
              </defs>
            )}
            <path
              d="M12 2.5l2.92 5.91 6.53.95-4.72 4.6 1.11 6.5L12 17.38l-5.84 3.08 1.11-6.5-4.72-4.6 6.53-.95L12 2.5z"
              fill={isFull ? '#c8a96a' : isHalf ? `url(#${uid}-${idx})` : '#18181b'}
              stroke={isFull || isHalf ? '#d4bc89' : '#3f3f46'}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        );
      })}
    </div>
  );
}

interface SimFlyerState extends LiveMapFlyer {
  rcs: number;
  warheadDamage: number;
  isDecoy: boolean;
}

interface SimInterceptorState extends LiveMapInterceptor {
  targetUid: string;
  speedKmS: number;
  accuracy: number;
  systemName: string;
  systemMaxRange: number;
  systemMinAlt: number;
  systemMaxAlt: number;
}

interface SimExplosionState extends LiveMapExplosion {
  ageSec: number;
  maxAgeSec: number;
}

function computeBearingDeg(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const r = Math.PI / 180;
  const φ1 = lat1 * r;
  const φ2 = lat2 * r;
  const Δλ = (lng2 - lng1) * r;
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

function stepGeoTowards(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
  stepKm: number
): { lat: number; lng: number; arrived: boolean; movedKm: number } {
  const totalKm = haversineKm(fromLat, fromLng, toLat, toLng);
  if (totalKm <= stepKm || totalKm < 0.4) {
    return { lat: toLat, lng: toLng, arrived: true, movedKm: totalKm };
  }
  const frac = stepKm / totalKm;
  const [nextLat, nextLng] = interpolateLatLng(fromLat, fromLng, toLat, toLng, frac);
  return { lat: nextLat, lng: nextLng, arrived: false, movedKm: stepKm };
}

export default function Campaign100Page() {
  const [progress, setProgress] = useState<CampaignProgressState>({
    highestUnlocked: 1,
    records: {},
  });
  const [selectedChapterFilter, setSelectedChapterFilter] = useState<number>(0);
  const [activeLevel, setActiveLevel] = useState<CampaignLevel | null>(null);
  const [assignedRole, setAssignedRole] = useState<CampaignRole>('DEFENDER');

  // Store & Deployment State
  const [budgetLeft, setBudgetLeft] = useState<number>(0);
  const [deployedBatteries, setDeployedBatteries] = useState<CampaignDeployedBattery[]>([]);
  const [selectedBatteryUid, setSelectedBatteryUid] = useState<string | null>(null);
  const [armedDefenseItem, setArmedDefenseItem] = useState<DefenseStoreItem | null>(null);

  const [queuedOffense, setQueuedOffense] = useState<CampaignQueuedOffense[]>([]);
  const [activeLaunchOriginId, setActiveLaunchOriginId] = useState<string>('');
  const [selectedProfile, setSelectedProfile] = useState<FlightProfile>('CRUISE');
  const [selectedWaveDelay, setSelectedWaveDelay] = useState<0 | 5 | 10>(0);

  const [storeFilter, setStoreFilter] = useState<string>('ALL');
  const [storeSearch, setStoreSearch] = useState<string>('');
  const [armoryView, setArmoryView] = useState<'UNLOCKED' | 'ROADMAP'>('UNLOCKED');

  // Live Battle Runtime State
  const [battlePhase, setBattlePhase] = useState<'PREP' | 'RUNNING' | 'DEBRIEF'>('PREP');
  const [speedMult, setSpeedMult] = useState<1 | 2 | 4>(2);
  const speedMultRef = useRef<1 | 2 | 4>(2);
  speedMultRef.current = speedMult;

  const [liveFlyers, setLiveFlyers] = useState<LiveMapFlyer[]>([]);
  const [liveInterceptors, setLiveInterceptors] = useState<LiveMapInterceptor[]>([]);
  const [liveExplosions, setLiveExplosions] = useState<LiveMapExplosion[]>([]);
  const [liveBatteriesSnapshot, setLiveBatteriesSnapshot] = useState<CampaignDeployedBattery[]>([]);
  const [radioFeed, setRadioFeed] = useState<
    { id: string; text: string; kind: 'KILL' | 'LOCK' | 'LAUNCH' | 'ALERT' }[]
  >([]);

  const [hudStats, setHudStats] = useState({
    elapsedSec: 0,
    scorePct: 0,
    hqHpPct: 100,
    enemyNeutralized: 0,
    enemyTotal: 0,
    ammoRemaining: 0,
  });

  const [debriefResult, setDebriefResult] = useState<{
    scorePct: number;
    stars: number;
    label: string;
    passed: boolean;
    newlyUnlockedLevel: number | null;
    newDefenseUnlocks: DefenseStoreItem[];
    newOffenseUnlocks: OffenseStoreItem[];
    kills: number;
    totalUnits: number;
    hqHpPct: number;
  } | null>(null);

  const rafRef = useRef<number | null>(null);
  const simRef = useRef<{
    flyers: SimFlyerState[];
    interceptors: SimInterceptorState[];
    explosions: SimExplosionState[];
    batteries: CampaignDeployedBattery[];
    hqHp: number;
    hqMaxHp: number;
    spawnQueue: { flyer: SimFlyerState; spawnAt: number }[];
    elapsedSec: number;
    kills: number;
    totalUnits: number;
    hitsLanded: number;
    finished: boolean;
    loggedLocks: Set<string>;
    radio: { id: string; text: string; kind: 'KILL' | 'LOCK' | 'LAUNCH' | 'ALERT' }[];
  } | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CAMPAIGN_V2);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed.highestUnlocked === 'number') {
          setProgress({
            highestUnlocked: Math.max(1, Math.min(100, parsed.highestUnlocked)),
            records: parsed.records || {},
          });
        }
      }
    } catch {
      // safe default
    }
  }, []);

  const saveProgress = useCallback((next: CampaignProgressState) => {
    setProgress(next);
    try {
      localStorage.setItem(STORAGE_KEY_CAMPAIGN_V2, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  }, []);

  const totalStars = useMemo(() => {
    return Object.values(progress.records).reduce((sum, r) => sum + (r.stars || 0), 0);
  }, [progress.records]);

  const completedCount = useMemo(() => {
    return Object.values(progress.records).filter((r) => (r.stars || 0) >= 0.5).length;
  }, [progress.records]);

  // Real Launch Origin Options for Active Level (PK/CN Forward Bases + optional Forward Border Loiter Staging)
  const launchOrigins = useMemo<LaunchOriginOption[]>(() => {
    if (!activeLevel) return [];
    const bases: LaunchOriginOption[] = activeLevel.launchBaseIds
      .map((id) => FOREIGN_FORWARD_AIRBASES.find((b) => b.id === id))
      .filter((b): b is NonNullable<typeof b> => Boolean(b))
      .map((b) => ({
        id: b.id,
        name: b.name,
        shortName: b.name.replace(/PAF Base |Air Base |\s*\([^)]*\)/g, '').trim(),
        lat: b.lat,
        lng: b.lng,
        distToTargetKm: haversineKm(b.lat, b.lng, activeLevel.targetLat, activeLevel.targetLng),
      }));

    if (bases.length > 0 && activeLevel.level <= 40) {
      const primary = bases[0];
      const dist = haversineKm(primary.lat, primary.lng, activeLevel.targetLat, activeLevel.targetLng);
      const fracFromTarget = Math.min(0.45, 12.5 / Math.max(16, dist));
      const fwdLat = activeLevel.targetLat + (primary.lat - activeLevel.targetLat) * fracFromTarget - 0.04;
      const fwdLng = activeLevel.targetLng + (primary.lng - activeLevel.targetLng) * fracFromTarget - 0.03;
      bases.unshift({
        id: 'fwd-border-staging',
        name: 'Forward Border Loiter/MLRS Staging',
        shortName: 'FWD STAGING',
        lat: Number(fwdLat.toFixed(4)),
        lng: Number(fwdLng.toFixed(4)),
        isForwardStaging: true,
        distToTargetKm: haversineKm(fwdLat, fwdLng, activeLevel.targetLat, activeLevel.targetLng),
      });
    }
    return bases;
  }, [activeLevel]);

  const activeLaunchOrigin = useMemo(
    () => launchOrigins.find((o) => o.id === activeLaunchOriginId) || launchOrigins[0] || null,
    [launchOrigins, activeLaunchOriginId]
  );

  // Enter Level -> Randomly Roll DEFENDER or ATTACKER (50/50)
  const handleEnterLevel = useCallback((lvl: CampaignLevel) => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const rolledRole: CampaignRole = Math.random() < 0.5 ? 'DEFENDER' : 'ATTACKER';
    setActiveLevel(lvl);
    setAssignedRole(rolledRole);
    setBudgetLeft(
      Number((rolledRole === 'DEFENDER' ? lvl.defenderBudgetM : lvl.attackerBudgetM).toFixed(2))
    );
    setDeployedBatteries([]);
    setSelectedBatteryUid(null);
    setArmedDefenseItem(null);
    setQueuedOffense([]);
    setActiveLaunchOriginId(lvl.level <= 40 ? 'fwd-border-staging' : lvl.launchBaseIds[0] || '');
    setSelectedProfile('CRUISE');
    setSelectedWaveDelay(0);
    setStoreFilter('ALL');
    setStoreSearch('');
    setArmoryView('UNLOCKED');
    setBattlePhase('PREP');
    setDebriefResult(null);
    setLiveFlyers([]);
    setLiveInterceptors([]);
    setLiveExplosions([]);
    setLiveBatteriesSnapshot([]);
    setRadioFeed([]);
    setHudStats({
      elapsedSec: 0,
      scorePct: 0,
      hqHpPct: 100,
      enemyNeutralized: 0,
      enemyTotal: lvl.aiAttackPackage.reduce((s, p) => s + p.count, 0),
      ammoRemaining: 0,
    });
  }, []);

  // Store Filtering (Strictly Level-Gated Unlock Tree + Armory Roadmap Tab)
  const unlockedTier = progress.highestUnlocked;

  const visibleDefenseItems = useMemo(() => {
    return DEFENSE_STORE_CATALOG.filter((item) => {
      const unlocked = item.unlockAtLevel <= unlockedTier;
      if (armoryView === 'UNLOCKED' && !unlocked) return false;
      if (armoryView === 'ROADMAP' && unlocked) return false;
      if (storeFilter !== 'ALL' && item.roleType !== storeFilter) return false;
      if (
        storeSearch.trim() &&
        !item.name.toLowerCase().includes(storeSearch.trim().toLowerCase()) &&
        !item.missileName.toLowerCase().includes(storeSearch.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    }).sort((a, b) =>
      armoryView === 'ROADMAP'
        ? a.unlockAtLevel - b.unlockAtLevel || a.batteryCost - b.batteryCost
        : a.batteryCost - b.batteryCost
    );
  }, [storeFilter, storeSearch, armoryView, unlockedTier]);

  const visibleOffenseItems = useMemo(() => {
    return OFFENSE_STORE_CATALOG.filter((item) => {
      const unlocked = item.unlockAtLevel <= unlockedTier;
      if (armoryView === 'UNLOCKED' && !unlocked) return false;
      if (armoryView === 'ROADMAP' && unlocked) return false;
      if (storeFilter === 'FIGHTER' && !item.type.includes('FIGHTER') && !item.type.includes('BOMBER')) return false;
      if (storeFilter === 'CRUISE' && !item.type.includes('CRUISE')) return false;
      if (
        storeFilter === 'DRONE' &&
        !item.type.includes('UAV') &&
        !item.type.includes('DRONE') &&
        !item.type.includes('LOITER') &&
        !item.type.includes('SWARM')
      ) {
        return false;
      }
      if (
        storeFilter === 'BALLISTIC' &&
        !item.type.includes('BALLISTIC') &&
        !item.type.includes('HYPERSONIC') &&
        !item.type.includes('TACTICAL')
      ) {
        return false;
      }
      if (storeSearch.trim() && !item.name.toLowerCase().includes(storeSearch.trim().toLowerCase())) {
        return false;
      }
      return true;
    }).sort((a, b) =>
      armoryView === 'ROADMAP'
        ? a.unlockAtLevel - b.unlockAtLevel || a.cost - b.cost
        : a.cost - b.cost
    );
  }, [storeFilter, storeSearch, armoryView, unlockedTier]);

  // Place Defender Battery at exact (lat, lng) GPS point
  const deployDefenseAtCoord = useCallback(
    (item: DefenseStoreItem, lat: number, lng: number) => {
      if (battlePhase !== 'PREP' || item.unlockAtLevel > unlockedTier || budgetLeft + 0.001 < item.batteryCost) return;
      const uid = `def-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const battery: CampaignDeployedBattery = {
        uid,
        item,
        lat,
        lng,
        ammo: item.defaultAmmo,
        maxAmmo: item.defaultAmmo,
        cooldown: 0,
        hp: item.roleType === 'RADAR' ? 85 : 140,
        maxHp: item.roleType === 'RADAR' ? 85 : 140,
        doctrine: item.range >= 50 ? 'HVU_ONLY' : 'AUTO',
      };
      setDeployedBatteries((prev) => [...prev, battery]);
      setBudgetLeft((b) => Math.max(0, Number((b - item.batteryCost).toFixed(2))));
      setSelectedBatteryUid(uid);
    },
    [battlePhase, budgetLeft, unlockedTier]
  );

  // Quick-Buy Defender onto smart tactical forward offset along primary incoming axis
  const handleQuickBuyDefense = useCallback(
    (item: DefenseStoreItem) => {
      if (!activeLevel || battlePhase !== 'PREP') return;
      if (budgetLeft + 0.001 < item.batteryCost) return;

      const primaryAxis = activeLevel.aiAttackPackage[0];
      const n = deployedBatteries.length;
      let eastKm = ((n % 3) - 1) * 4.5;
      let northKm = Math.floor(n / 3) * 4.5;

      if (primaryAxis) {
        const bearingToThreat = computeBearingDeg(
          activeLevel.targetLat,
          activeLevel.targetLng,
          primaryAxis.launchLat,
          primaryAxis.launchLng
        );
        const rad = (bearingToThreat * Math.PI) / 180;
        const offsetKm =
          item.roleType === 'RADAR'
            ? -8 // place EW radar slightly behind HQ
            : item.range >= 35
            ? 5
            : Math.min(item.range * 0.65, 10 + (n % 2) * 5);
        eastKm = Math.sin(rad) * offsetKm + ((n % 2 === 0 ? 1 : -1) * (n * 2.2));
        northKm = Math.cos(rad) * offsetKm;
      }

      const pos = offsetKmToLatLng(activeLevel.targetLat, activeLevel.targetLng, eastKm, northKm);
      deployDefenseAtCoord(item, pos.lat, pos.lng);
    },
    [activeLevel, battlePhase, budgetLeft, deployedBatteries.length, deployDefenseAtCoord]
  );

  // Handle clicking directly on the Leaflet Map
  const handleMapClickPlaceOrMove = useCallback(
    (lat: number, lng: number) => {
      if (battlePhase !== 'PREP' || assignedRole !== 'DEFENDER') return;
      if (armedDefenseItem) {
        deployDefenseAtCoord(armedDefenseItem, lat, lng);
        if (budgetLeft - armedDefenseItem.batteryCost < armedDefenseItem.batteryCost) {
          setArmedDefenseItem(null);
        }
        return;
      }
      if (selectedBatteryUid) {
        setDeployedBatteries((prev) =>
          prev.map((b) => (b.uid === selectedBatteryUid ? { ...b, lat, lng } : b))
        );
      }
    },
    [battlePhase, assignedRole, armedDefenseItem, selectedBatteryUid, budgetLeft, deployDefenseAtCoord]
  );

  const handleToggleDoctrine = useCallback((uid: string) => {
    setDeployedBatteries((prev) =>
      prev.map((b) =>
        b.uid === uid ? { ...b, doctrine: b.doctrine === 'AUTO' ? 'HVU_ONLY' : 'AUTO' } : b
      )
    );
  }, []);

  const handleRefundDefense = useCallback(
    (uid: string) => {
      if (battlePhase !== 'PREP') return;
      const target = deployedBatteries.find((b) => b.uid === uid);
      if (!target) return;
      setDeployedBatteries((prev) => prev.filter((b) => b.uid !== uid));
      setBudgetLeft((b) => Number((b + target.item.batteryCost).toFixed(2)));
      if (selectedBatteryUid === uid) setSelectedBatteryUid(null);
    },
    [battlePhase, deployedBatteries, selectedBatteryUid]
  );

  // Queue Offense Munition / Aircraft at selected Real Launch Base
  const handleBuyOffense = useCallback(
    (item: OffenseStoreItem) => {
      if (battlePhase !== 'PREP' || !activeLaunchOrigin || item.unlockAtLevel > unlockedTier) return;
      if (budgetLeft + 0.001 < item.cost) return;
      const uid = `atk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setQueuedOffense((prev) => [
        ...prev,
        {
          uid,
          item,
          launchId: activeLaunchOrigin.id,
          launchName: activeLaunchOrigin.shortName,
          launchLat: activeLaunchOrigin.lat,
          launchLng: activeLaunchOrigin.lng,
          profile: item.type.includes('BALLISTIC') || item.type.includes('HYPERSONIC') ? 'BALLISTIC' : selectedProfile,
          waveDelaySec: selectedWaveDelay,
        },
      ]);
      setBudgetLeft((b) => Math.max(0, Number((b - item.cost).toFixed(2))));
    },
    [battlePhase, activeLaunchOrigin, unlockedTier, budgetLeft, selectedProfile, selectedWaveDelay]
  );

  const handleRefundOffense = useCallback(
    (uid: string) => {
      if (battlePhase !== 'PREP') return;
      const target = queuedOffense.find((o) => o.uid === uid);
      if (!target) return;
      setQueuedOffense((prev) => prev.filter((o) => o.uid !== uid));
      setBudgetLeft((b) => Number((b + target.item.cost).toFixed(2)));
    },
    [battlePhase, queuedOffense]
  );

  // Tactical Auto-Deploy helper (Strictly obeys Level-Unlocked Arsenal)
  const handleAutoOutfitForce = useCallback(() => {
    if (!activeLevel || battlePhase !== 'PREP') return;

    if (assignedRole === 'DEFENDER') {
      let rem = budgetLeft;
      const picks: { item: DefenseStoreItem; lat: number; lng: number }[] = [];
      const sorted = DEFENSE_STORE_CATALOG.filter((d) => d.unlockAtLevel <= unlockedTier).sort(
        (a, b) => b.batteryCost - a.batteryCost
      );

      // Prefer a radar if budget is >= $80M, plus layered SAM/SHORAD along incoming corridor
      const radar = rem >= 95 ? sorted.find((s) => s.roleType === 'RADAR' && s.batteryCost <= rem * 0.28) : undefined;
      if (radar) {
        const pRdr = offsetKmToLatLng(activeLevel.targetLat, activeLevel.targetLng, -6, -6);
        picks.push({ item: radar, lat: pRdr.lat, lng: pRdr.lng });
        rem = Number((rem - radar.batteryCost).toFixed(2));
      }

      const primaryAxis = activeLevel.aiAttackPackage[0];
      const baseBearing = primaryAxis
        ? computeBearingDeg(activeLevel.targetLat, activeLevel.targetLng, primaryAxis.launchLat, primaryAxis.launchLng)
        : 280;

      for (let slot = 0; slot < 6; slot++) {
        const cap = slot === 0 ? rem * 0.68 : rem;
        const candidate = sorted.find(
          (s) => s.roleType !== 'RADAR' && s.batteryCost <= cap && (slot > 0 || s.defaultAmmo >= 8)
        );
        if (!candidate) break;
        const spreadBearing = baseBearing + ((slot % 3) - 1) * 28;
        const rad = (spreadBearing * Math.PI) / 180;
        const distOutKm = Math.min(candidate.range * 0.55, 6 + slot * 4);
        const pos = offsetKmToLatLng(
          activeLevel.targetLat,
          activeLevel.targetLng,
          Math.sin(rad) * distOutKm,
          Math.cos(rad) * distOutKm
        );
        picks.push({ item: candidate, lat: pos.lat, lng: pos.lng });
        rem = Number((rem - candidate.batteryCost).toFixed(2));
      }

      if (picks.length > 0) {
        setDeployedBatteries((prev) => [
          ...prev,
          ...picks.map((p, i) => ({
            uid: `auto-def-${Date.now()}-${i}`,
            item: p.item,
            lat: p.lat,
            lng: p.lng,
            ammo: p.item.defaultAmmo,
            maxAmmo: p.item.defaultAmmo,
            cooldown: 0,
            hp: p.item.roleType === 'RADAR' ? 85 : 140,
            maxHp: p.item.roleType === 'RADAR' ? 85 : 140,
            doctrine: (p.item.range >= 50 && slotCountCheck(picks) ? 'HVU_ONLY' : 'AUTO') as FireDoctrine,
          })),
        ]);
        setBudgetLeft(rem);
      }
    } else if (launchOrigins.length > 0) {
      // Attacker auto-compose SEAD Wave 1 + Punch Wave 2 using strictly unlocked gear
      let rem = budgetLeft;
      const adds: CampaignQueuedOffense[] = [];
      const nearestOrigin = launchOrigins[0];
      const unlockedOffense = OFFENSE_STORE_CATALOG.filter((o) => o.unlockAtLevel <= unlockedTier);

      // Wave 1 Loitering / Swarm bait from nearest origin
      const swarmOrLoiter = unlockedOffense
        .filter(
          (o) =>
            (o.type.includes('SWARM') || o.type.includes('LOITER') || o.type.includes('UAV')) &&
            o.cost <= rem * 0.2 &&
            o.maxRangeKm >= nearestOrigin.distToTargetKm
        )
        .sort((a, b) => a.cost - b.cost)[0];

      if (swarmOrLoiter) {
        for (let k = 0; k < 4 && rem >= swarmOrLoiter.cost; k++) {
          adds.push({
            uid: `auto-atk-bait-${Date.now()}-${k}`,
            item: swarmOrLoiter,
            launchId: nearestOrigin.id,
            launchName: nearestOrigin.shortName,
            launchLat: nearestOrigin.lat,
            launchLng: nearestOrigin.lng,
            profile: 'LOW_NOE',
            waveDelaySec: 0,
          });
          rem = Number((rem - swarmOrLoiter.cost).toFixed(2));
        }
      }

      // Wave 2 Strongest Unlocked Strikes
      const punchSorted = unlockedOffense
        .filter((o) => o.maxRangeKm >= nearestOrigin.distToTargetKm)
        .sort((a, b) => b.threatScore - a.threatScore || b.cost - a.cost);

      let safety = 0;
      while (rem >= 0.1 && safety < 14) {
        safety++;
        const pick = punchSorted.find((p) => p.cost <= rem);
        if (!pick) break;
        const origin = launchOrigins[safety % launchOrigins.length];
        const chosenOrigin = pick.maxRangeKm >= origin.distToTargetKm ? origin : nearestOrigin;
        if (pick.maxRangeKm < chosenOrigin.distToTargetKm) break;
        adds.push({
          uid: `auto-atk-main-${Date.now()}-${safety}`,
          item: pick,
          launchId: chosenOrigin.id,
          launchName: chosenOrigin.shortName,
          launchLat: chosenOrigin.lat,
          launchLng: chosenOrigin.lng,
          profile: pick.type.includes('BALLISTIC') ? 'BALLISTIC' : safety % 2 === 0 ? 'LOW_NOE' : 'CRUISE',
          waveDelaySec: 5,
        });
        rem = Number((rem - pick.cost).toFixed(2));
      }

      if (adds.length > 0) {
        setQueuedOffense((prev) => [...prev, ...adds]);
        setBudgetLeft(rem);
      }
    }
  }, [activeLevel, battlePhase, assignedRole, budgetLeft, launchOrigins, unlockedTier]);

  // Finalize & Persist Star Unlock
  const finalizeMission = useCallback(
    (finalScorePct: number, kills: number, totalUnits: number, hqHpPct: number) => {
      if (!activeLevel) return;
      const roundedScore = Math.max(0, Math.min(100, Math.round(finalScorePct)));
      const outcome = computeStarRating(roundedScore);

      let newlyUnlockedLevel: number | null = null;
      const prevRec = progress.records[activeLevel.level];
      const nextBestScore = Math.max(prevRec?.bestScore || 0, roundedScore);
      const nextBestStars = Math.max(prevRec?.stars || 0, outcome.stars);

      let nextHighest = progress.highestUnlocked;
      if (outcome.passed && activeLevel.level >= nextHighest && activeLevel.level < 100) {
        nextHighest = activeLevel.level + 1;
        newlyUnlockedLevel = nextHighest;
      }

      const unlockedPack = newlyUnlockedLevel ? getUnlocksForLevel(newlyUnlockedLevel) : { defense: [], offense: [] };

      saveProgress({
        highestUnlocked: nextHighest,
        records: {
          ...progress.records,
          [activeLevel.level]: {
            bestScore: nextBestScore,
            stars: nextBestStars,
            lastRole: assignedRole,
            attempts: (prevRec?.attempts || 0) + 1,
          },
        },
      });

      setDebriefResult({
        scorePct: roundedScore,
        stars: outcome.stars,
        label: outcome.label,
        passed: outcome.passed,
        newlyUnlockedLevel,
        newDefenseUnlocks: unlockedPack.defense,
        newOffenseUnlocks: unlockedPack.offense,
        kills,
        totalUnits,
        hqHpPct,
      });
      setBattlePhase('DEBRIEF');
    },
    [activeLevel, assignedRole, progress, saveProgress]
  );

  // Start Real-Map Battle Engagement Loop
  const handleStartBattle = useCallback(() => {
    if (!activeLevel) return;
    setSelectedBatteryUid(null);
    setArmedDefenseItem(null);

    const spawnQueue: { flyer: SimFlyerState; spawnAt: number }[] = [];
    let batteries: CampaignDeployedBattery[] = [];
    let totalUnits = 0;

    if (assignedRole === 'DEFENDER') {
      batteries = deployedBatteries.map((b) => ({ ...b, cooldown: 0 }));
      for (const pkg of activeLevel.aiAttackPackage) {
        for (let k = 0; k < pkg.count; k++) {
          totalUnits++;
          const jitterLat = ((k % 3) - 1) * 0.04;
          const jitterLng = (k % 2 === 0 ? 1 : -1) * 0.03;
          const sLat = pkg.launchLat + jitterLat;
          const sLng = pkg.launchLng + jitterLng;
          spawnQueue.push({
            spawnAt: pkg.delaySec + k * 0.85,
            flyer: {
              uid: `enemy-${pkg.itemId}-${totalUnits}`,
              name: pkg.name,
              type: pkg.type,
              lat: sLat,
              lng: sLng,
              startLat: sLat,
              startLng: sLng,
              targetLat: activeLevel.targetLat,
              targetLng: activeLevel.targetLng,
              headingDeg: computeBearingDeg(sLat, sLng, activeLevel.targetLat, activeLevel.targetLng),
              altitudeM: pkg.altitudeM,
              hp: pkg.hp,
              maxHp: pkg.hp,
              speedMach: pkg.speedMach,
              flownKm: 0,
              maxRangeKm: pkg.maxRangeKm,
              flightProfile: pkg.flightProfile,
              rcs: pkg.rcs,
              warheadDamage: pkg.warheadDamage,
              isDecoy: Boolean(pkg.isDecoy),
              isFriendly: false,
              detected: false,
              radarLocked: false,
              fellShort: false,
              color: pkg.color,
              alive: true,
            },
          });
        }
      }
    } else {
      // ATTACKER: player strikes AI IADS garrisoning targetBase
      batteries = activeLevel.aiDefenseGrid.map((ai, i) => ({
        uid: `ai-def-${i}`,
        item: {
          id: `ai-${i}`,
          name: ai.name,
          category: ai.roleType,
          batteryCost: 100,
          missileCost: 1,
          missileName: `${ai.name} Interceptor`,
          range: ai.range,
          radarRange: ai.radarRange,
          defaultAmmo: ai.ammo,
          minAlt: ai.minAlt,
          maxAlt: ai.maxAlt,
          accuracy: ai.accuracy,
          speed: ai.speed,
          color: ai.roleType === 'RADAR' ? '#eab308' : '#22c55e',
          country: 'opfor',
          roleType: ai.roleType,
          unlockAtLevel: 1,
          isMilestoneReward: false,
          unlockLabel: 'OPFOR',
        },
        lat: ai.lat,
        lng: ai.lng,
        ammo: ai.ammo,
        maxAmmo: ai.ammo,
        cooldown: 0,
        hp: 150,
        maxHp: 150,
        doctrine: ai.doctrine,
      }));

      queuedOffense.forEach((q, idx) => {
        totalUnits++;
        const altM =
          q.profile === 'LOW_NOE'
            ? 140
            : q.profile === 'HIGH_LOFT'
            ? Math.max(q.item.altitude, 17000)
            : q.profile === 'BALLISTIC'
            ? Math.max(q.item.altitude, 90000)
            : Math.min(Math.max(q.item.altitude, 900), 6500);
        const effRcs = q.profile === 'LOW_NOE' ? Number((q.item.rcs * 0.72).toFixed(4)) : q.item.rcs;
        const warDmg = Math.round(
          Math.max(20, Math.min(88, q.item.threatScore * 0.56 + (q.item.warheadKg > 300 ? 18 : 6)))
        );
        spawnQueue.push({
          spawnAt: q.waveDelaySec + (idx % 4) * 0.6,
          flyer: {
            uid: q.uid,
            name: q.item.name,
            type: q.item.type,
            lat: q.launchLat,
            lng: q.launchLng,
            startLat: q.launchLat,
            startLng: q.launchLng,
            targetLat: activeLevel.targetLat,
            targetLng: activeLevel.targetLng,
            headingDeg: computeBearingDeg(q.launchLat, q.launchLng, activeLevel.targetLat, activeLevel.targetLng),
            altitudeM: altM,
            hp: q.item.hp,
            maxHp: q.item.hp,
            speedMach: q.profile === 'HIGH_LOFT' ? q.item.speed * 1.15 : q.item.speed,
            flownKm: 0,
            maxRangeKm: q.item.maxRangeKm,
            flightProfile: q.profile,
            rcs: effRcs,
            warheadDamage: warDmg,
            isDecoy: q.item.type.includes('LOITER') || q.item.type.includes('SWARM'),
            isFriendly: true,
            detected: false,
            radarLocked: false,
            fellShort: false,
            color: q.profile === 'LOW_NOE' ? '#f59e0b' : '#ef4444',
            alive: true,
          },
        });
      });
    }

    simRef.current = {
      flyers: [],
      interceptors: [],
      explosions: [],
      batteries,
      hqHp: activeLevel.targetBaseHp,
      hqMaxHp: activeLevel.targetBaseHp,
      spawnQueue,
      elapsedSec: 0,
      kills: 0,
      totalUnits,
      hitsLanded: 0,
      finished: false,
      loggedLocks: new Set(),
      radio: [
        {
          id: 'init-msg',
          text:
            assignedRole === 'DEFENDER'
              ? `[C2] DEFENSE ACTIVE AT ${activeLevel.airbaseName.toUpperCase()} • TRACKING ${totalUnits} HOSTILES`
              : `[STRIKE] LAUNCHING ${totalUnits} ASSETS TOWARD ${activeLevel.airbaseName.toUpperCase()}`,
          kind: 'LAUNCH',
        },
      ],
    };

    setLiveFlyers([]);
    setLiveInterceptors([]);
    setLiveExplosions([]);
    setLiveBatteriesSnapshot(batteries);
    setRadioFeed(simRef.current.radio);
    setBattlePhase('RUNNING');
  }, [activeLevel, assignedRole, deployedBatteries, queuedOffense]);

  // 60FPS Geodesic Combat Physics Loop
  useEffect(() => {
    if (battlePhase !== 'RUNNING' || !activeLevel) return;
    let lastTs = performance.now();

    const pushRadio = (text: string, kind: 'KILL' | 'LOCK' | 'LAUNCH' | 'ALERT') => {
      const sim = simRef.current;
      if (!sim) return;
      sim.radio = [{ id: `${Date.now()}-${Math.random()}`, text, kind }, ...sim.radio.slice(0, 6)];
    };

    const tick = (now: number) => {
      const rawDt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const dt = rawDt * speedMultRef.current;
      const sim = simRef.current;
      if (!sim) return;

      if (!sim.finished) {
        sim.elapsedSec += dt;

        // 1. Spawn scheduled wave entries
        const ready = sim.spawnQueue.filter((s) => s.spawnAt <= sim.elapsedSec);
        if (ready.length > 0) {
          sim.spawnQueue = sim.spawnQueue.filter((s) => s.spawnAt > sim.elapsedSec);
          ready.forEach((r) => sim.flyers.push({ ...r.flyer }));
        }

        // Identify active surveillance radars for IADS cueing
        const activeRadars = sim.batteries.filter(
          (b) => b.item.roleType === 'RADAR' && b.hp > 0
        );

        // 2. Move threats geodesically + enforce maxRangeKm shortfall + evaluate radar detection
        for (const f of sim.flyers) {
          if (!f.alive) continue;

          // Geodesic speed scaled smoothly for tactical playability
          const kmPerSec = Math.max(2.3, Math.min(26, f.speedMach * 0.34 * 18));
          const stepKm = kmPerSec * dt;
          const next = stepGeoTowards(f.lat, f.lng, f.targetLat, f.targetLng, stepKm);
          f.lat = next.lat;
          f.lng = next.lng;
          f.flownKm += next.movedKm;
          f.headingDeg = computeBearingDeg(f.lat, f.lng, f.targetLat, f.targetLng);

          // Check authentic aerodynamic maxRangeKm boundary
          if (f.flownKm >= f.maxRangeKm && !next.arrived) {
            f.alive = false;
            f.fellShort = true;
            sim.kills++;
            sim.explosions.push({
              id: `short-${f.uid}`,
              lat: f.lat,
              lng: f.lng,
              radiusPx: 14,
              alpha: 0.9,
              color: '#71717a',
              ageSec: 0,
              maxAgeSec: 0.65,
            });
            pushRadio(`[FUEL OUT] ${f.name} fell short at ${Math.round(f.flownKm)} km`, 'ALERT');
            continue;
          }

          // Check HQ arrival impact
          if (next.arrived) {
            f.alive = false;
            sim.hitsLanded++;
            sim.hqHp = Math.max(0, sim.hqHp - f.warheadDamage);
            sim.explosions.push({
              id: `imp-${f.uid}-${Date.now()}`,
              lat: f.targetLat,
              lng: f.targetLng,
              radiusPx: 26,
              alpha: 1,
              color: '#ef4444',
              ageSec: 0,
              maxAgeSec: 0.9,
            });
            pushRadio(`[IMPACT] ${f.name} struck ${activeLevel.airbaseName} (-${f.warheadDamage} HP)`, 'ALERT');
            continue;
          }

          // Evaluate Radar / Sensor Detection using @iades/shared formula
          const profileRangePenalty = f.flightProfile === 'LOW_NOE' ? 0.58 : 1.0;
          for (const b of sim.batteries) {
            if (b.hp <= 0) continue;
            const dKm = haversineKm(b.lat, b.lng, f.lat, f.lng);
            const effRadarKm = b.item.radarRange * profileRangePenalty;
            if (dKm <= effRadarKm) {
              const pDet = calculateDetectionProbability({
                radarPower: b.item.roleType === 'RADAR' ? 92 : 76,
                antennaGain: b.item.roleType === 'RADAR' ? 45 : 34,
                targetRCS: f.rcs,
                range: dKm,
                detectionThreshold: 1,
                weather: activeLevel.weather,
                ecmLevel: activeLevel.ecmLevel,
                altitude: f.altitudeM,
                radarMaxRange: effRadarKm,
              });
              if (pDet >= 0.25) {
                f.detected = true;
                if (b.item.roleType === 'RADAR') {
                  f.radarLocked = true;
                  if (!sim.loggedLocks.has(f.uid)) {
                    sim.loggedLocks.add(f.uid);
                    pushRadio(`[RADAR LOCK] ${b.item.name} illuminating ${f.name}`, 'LOCK');
                  }
                }
              }
            }
          }
        }

        // 3. Staggered 1-per-second Ripple SAM Interception Logic
        for (const b of sim.batteries) {
          if (b.cooldown > 0) b.cooldown = Math.max(0, b.cooldown - dt);
          if (b.hp <= 0 || b.item.roleType === 'RADAR' || b.ammo <= 0 || b.cooldown > 0) continue;

          // Check if a friendly Radar Station cues this SAM battery
          const hasRadarCue = activeRadars.some(
            (r) => haversineKm(r.lat, r.lng, b.lat, b.lng) <= r.item.radarRange
          );
          b.radarCued = hasRadarCue;

          // Uncued SAM reacts only at 82% of nominal Rmax on its own organic fire-control radar
          const effectiveEngagementRangeKm = hasRadarCue ? b.item.range : b.item.range * 0.82;

          let bestTarget: SimFlyerState | null = null;
          let bestDistKm = Infinity;

          for (const f of sim.flyers) {
            if (!f.alive) continue;
            const dKm = haversineKm(b.lat, b.lng, f.lat, f.lng);
            if (dKm > effectiveEngagementRangeKm) continue;
            if (f.altitudeM < b.item.minAlt * 0.5 || f.altitudeM > b.item.maxAlt * 1.15) continue;

            // HVU Doctrine saves expensive missiles against decoys unless they breach 5 km self-defense ring
            if (b.doctrine === 'HVU_ONLY' && f.isDecoy && dKm > 5) continue;

            // Ripple cap: max 2 missiles chasing normal threats, 3 for supersonic/ballistic, staggered 1s apart
            const chasingCount = sim.interceptors.filter(
              (ic) => ic.alive && ic.targetUid === f.uid
            ).length;
            const desiredSalvo = f.speedMach >= 2.2 || !f.isDecoy ? 2 : 1;
            if (chasingCount >= desiredSalvo) continue;

            // Prioritize closest threat within envelope
            if (dKm < bestDistKm) {
              bestDistKm = dKm;
              bestTarget = f;
            }
          }

          if (bestTarget) {
            b.ammo -= 1;
            b.cooldown = 0.92; // 1 missile per ~0.9s ripple stagger!
            const intSpeedKmS = Math.max(5.5, b.item.speed * 0.34 * 22);
            const cuedPk = Math.min(0.96, b.item.accuracy + (hasRadarCue || bestTarget.radarLocked ? 0.1 : 0));

            sim.interceptors.push({
              uid: `int-${b.uid}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              targetUid: bestTarget.uid,
              lat: b.lat,
              lng: b.lng,
              startLat: b.lat,
              startLng: b.lng,
              headingDeg: computeBearingDeg(b.lat, b.lng, bestTarget.lat, bestTarget.lng),
              speedKmS: intSpeedKmS,
              accuracy: cuedPk,
              missileName: b.item.missileName,
              systemName: b.item.name,
              systemMaxRange: b.item.range,
              systemMinAlt: b.item.minAlt,
              systemMaxAlt: b.item.maxAlt,
              color: b.item.color,
              alive: true,
            });
          }
        }

        // 4. Advance SAM Interceptors toward live targets
        for (const ic of sim.interceptors) {
          if (!ic.alive) continue;
          const tgt = sim.flyers.find((f) => f.uid === ic.targetUid && f.alive);
          if (!tgt) {
            ic.alive = false;
            continue;
          }

          const stepKm = ic.speedKmS * dt;
          const distBefore = haversineKm(ic.lat, ic.lng, tgt.lat, tgt.lng);
          const next = stepGeoTowards(ic.lat, ic.lng, tgt.lat, tgt.lng, stepKm);
          ic.lat = next.lat;
          ic.lng = next.lng;
          ic.headingDeg = computeBearingDeg(ic.lat, ic.lng, tgt.lat, tgt.lng);

          // Prox fuse detonation check
          if (next.arrived || distBefore <= Math.max(2.8, stepKm * 1.6)) {
            ic.alive = false;
            const dFromLaunch = haversineKm(ic.startLat, ic.startLng, tgt.lat, tgt.lng);
            const pk = calculateInterceptionProbability({
              baseAccuracy: ic.accuracy,
              targetSpeed: tgt.speedMach,
              interceptorSpeed: ic.speedKmS / (0.34 * 22),
              targetAltitude: tgt.altitudeM,
              systemMinAlt: ic.systemMinAlt,
              systemMaxAlt: ic.systemMaxAlt,
              targetRCS: tgt.rcs,
              weather: activeLevel.weather,
              ecmLevel: activeLevel.ecmLevel,
              range: dFromLaunch,
              systemMaxRange: ic.systemMaxRange,
              targetType: tgt.type,
              systemName: ic.systemName,
              missileName: ic.missileName,
            });

            // Floor at fair playable band for campaign tactical skill
            const finalPk = Math.max(0.28, Math.min(0.95, pk));
            const roll = Math.random();
            if (roll <= finalPk) {
              tgt.hp -= Math.max(75, Math.round(tgt.maxHp * 0.85));
              if (tgt.hp <= 0) {
                tgt.alive = false;
                sim.kills++;
                pushRadio(`[SPLASH] ${ic.systemName} destroyed ${tgt.name}`, 'KILL');
              }
              sim.explosions.push({
                id: `hit-${ic.uid}`,
                lat: tgt.lat,
                lng: tgt.lng,
                radiusPx: 18,
                alpha: 1,
                color: '#facc15',
                ageSec: 0,
                maxAgeSec: 0.65,
              });
            } else {
              sim.explosions.push({
                id: `miss-${ic.uid}`,
                lat: tgt.lat,
                lng: tgt.lng,
                radiusPx: 9,
                alpha: 0.65,
                color: '#a1a1aa',
                ageSec: 0,
                maxAgeSec: 0.35,
              });
            }
          }
        }

        // 5. Update Explosion lifetimes
        sim.explosions = sim.explosions
          .map((e) => ({
            ...e,
            ageSec: e.ageSec + dt,
            radiusPx: e.radiusPx + dt * 16,
            alpha: Math.max(0, 1 - (e.ageSec + dt) / e.maxAgeSec),
          }))
          .filter((e) => e.ageSec < e.maxAgeSec);

        // 6. Compute live score & check termination
        const hpRatio = sim.hqHp / Math.max(1, sim.hqMaxHp);
        const hqHpPct = Math.round(hpRatio * 100);
        const killRatio = sim.kills / Math.max(1, sim.totalUnits);
        const ammoRemaining = sim.batteries.reduce((sum, b) => sum + b.ammo, 0);

        const liveScore =
          assignedRole === 'DEFENDER'
            ? sim.hqHp <= 0
              ? Math.min(25, Math.round(killRatio * 25))
              : Math.round(hpRatio * 65 + killRatio * 35)
            : Math.round(((sim.hqMaxHp - sim.hqHp) / Math.max(1, sim.hqMaxHp)) * 100);

        setLiveFlyers(sim.flyers.map((f) => ({ ...f })));
        setLiveInterceptors(sim.interceptors.map((ic) => ({ ...ic })));
        setLiveExplosions(sim.explosions.map((ex) => ({ ...ex })));
        setLiveBatteriesSnapshot(sim.batteries.map((b) => ({ ...b })));
        setRadioFeed([...sim.radio]);
        setHudStats({
          elapsedSec: sim.elapsedSec,
          scorePct: liveScore,
          hqHpPct,
          enemyNeutralized: sim.kills,
          enemyTotal: sim.totalUnits,
          ammoRemaining,
        });

        const aliveFlyersCount = sim.flyers.filter((f) => f.alive).length;
        const baseDestroyed = sim.hqHp <= 0;
        const allResolved =
          baseDestroyed ||
          (sim.spawnQueue.length === 0 && aliveFlyersCount === 0) ||
          sim.elapsedSec >= 95;

        if (allResolved) {
          sim.finished = true;
          const finalScore =
            assignedRole === 'DEFENDER'
              ? baseDestroyed
                ? Math.min(25, Math.round(killRatio * 25))
                : sim.hitsLanded === 0 && sim.kills === sim.totalUnits
                ? 100
                : Math.round(hpRatio * 65 + killRatio * 35)
              : Math.round(((sim.hqMaxHp - sim.hqHp) / Math.max(1, sim.hqMaxHp)) * 100);

          finalizeMission(finalScore, sim.kills, sim.totalUnits, hqHpPct);
          return;
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [battlePhase, activeLevel, assignedRole, finalizeMission]);

  // Helper to check if we have mix of cheap+HVU batteries for HVU doctrine
  function slotCountCheck(picks: { item: DefenseStoreItem }[]) {
    return picks.length >= 2;
  }

  // --------------------------------------------------------------------------
  // VIEW 1: 100-LEVEL PROGRESSION GRID
  // --------------------------------------------------------------------------
  if (!activeLevel) {
    const filteredLevels =
      selectedChapterFilter === 0
        ? CAMPAIGN_100_LEVELS
        : CAMPAIGN_100_LEVELS.filter((l) => l.chapter === selectedChapterFilter);

    const nextUnlockedLvl = CAMPAIGN_100_LEVELS[Math.min(99, progress.highestUnlocked - 1)];

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="rounded-2xl bg-[#121417]/95 border border-[#c8a96a]/30 p-5 sm:p-6 shadow-2xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#c8a96a]">
                <span className="px-2 py-0.5 rounded bg-[#c8a96a]/15 border border-[#c8a96a]/30">
                  100-LEVEL REAL-THEATER CAMPAIGN
                </span>
                <span>• RANDOM ROLE ROLL · GEODESIC MAP</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                Air Defence Operations Command
              </h1>
              <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl">
                Every mission assigns <span className="text-emerald-400 font-semibold">DEFENDER</span> or{' '}
                <span className="text-red-400 font-semibold">ATTACKER</span>{' '}dynamically over real Indian,
                Pakistani &amp; PLAAF airbases. Deploy radars + staggered SAM layers along threat corridors
                or weave decoys and supersonic strikes. Clear ≥30% (½★) to advance.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div className="px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-center">
                <div className="text-[10px] font-mono text-zinc-400">UNLOCKED</div>
                <div className="text-xl font-black text-white font-mono">
                  {progress.highestUnlocked} / 100
                </div>
              </div>
              <div className="px-4 py-2.5 rounded-xl bg-black/50 border border-[#c8a96a]/35 text-center">
                <div className="text-[10px] font-mono text-[#c8a96a]">STARS EARNED</div>
                <div className="text-xl font-black text-[#d4bc89] font-mono">
                  ★ {totalStars} / 500
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleEnterLevel(nextUnlockedLvl)}
                className="px-5 py-3 rounded-xl bg-gradient-to-b from-[#a32020] to-[#7c1616] hover:from-[#b92828] hover:to-[#901c1c] border border-red-400/35 text-xs font-mono font-black text-white shadow-lg shadow-red-950/50 cursor-pointer transition"
              >
                DEPLOY LEVEL {nextUnlockedLvl.level} →
              </button>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono">
            <div className="flex flex-wrap items-center gap-2 text-zinc-300">
              <span className="px-2 py-0.5 rounded bg-zinc-900 border border-[#c8a96a]/30 text-[#d4bc89]">100% = 5 ★</span>
              <span className="px-2 py-0.5 rounded bg-zinc-900 border border-white/10">90%+ = 4 ★</span>
              <span className="px-2 py-0.5 rounded bg-zinc-900 border border-white/10">75%+ = 3 ★</span>
              <span className="px-2 py-0.5 rounded bg-zinc-900 border border-white/10">60%+ = 2 ★</span>
              <span className="px-2 py-0.5 rounded bg-zinc-900 border border-white/10">50%+ = 1 ★</span>
              <span className="px-2 py-0.5 rounded bg-zinc-900 border border-emerald-500/35 text-emerald-400">
                30%+ = ½ ★ Unlock
              </span>
              <span className="px-2 py-0.5 rounded bg-zinc-900 border border-red-500/35 text-red-400">
                &lt;30% = Locked
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-zinc-400">
              <span>
                Cleared: <span className="text-white font-bold">{completedCount}</span> / 100
              </span>
              {(() => {
                const nextDef = DEFENSE_STORE_CATALOG.filter((d) => d.unlockAtLevel > progress.highestUnlocked).sort(
                  (a, b) => a.unlockAtLevel - b.unlockAtLevel
                )[0];
                const nextMile = DEFENSE_STORE_CATALOG.filter(
                  (d) => d.isMilestoneReward && d.unlockAtLevel > progress.highestUnlocked
                ).sort((a, b) => a.unlockAtLevel - b.unlockAtLevel)[0];
                return nextDef ? (
                  <span className="px-2.5 py-0.5 rounded bg-amber-950/50 border border-[#c8a96a]/35 text-[#d4bc89]">
                    NEXT: {nextDef.name.replace(/\s+(Short-Range\s+)?(SAM|Mobile\s+VSHORAD|VSHORAD)?\s*(Battery|Team|Regiment).*$/i, '')} @ L{nextDef.unlockAtLevel}
                    {nextMile ? ` • 🏆 CLEAR L${nextMile.unlockAtLevel - 1}: ${nextMile.name}` : ''}
                  </span>
                ) : null;
              })()}
            </div>
          </div>
        </div>

        {/* Chapter Filter Pills (Clean Wrapped Layout, Zero Horizontal Scrollbar) */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedChapterFilter(0)}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-mono font-bold border transition cursor-pointer ${
              selectedChapterFilter === 0
                ? 'bg-[#c8a96a] text-black border-[#d4bc89]'
                : 'bg-[#121417] text-zinc-300 border-white/10 hover:border-white/25'
            }`}
          >
            ALL (1–100)
          </button>
          {Array.from({ length: 10 }, (_, idx) => {
            const chNum = idx + 1;
            const first = CAMPAIGN_100_LEVELS[idx * 10];
            return (
              <button
                key={chNum}
                type="button"
                onClick={() => setSelectedChapterFilter(chNum)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-mono border transition cursor-pointer ${
                  selectedChapterFilter === chNum
                    ? 'bg-[#c8a96a] text-black border-[#d4bc89] font-bold'
                    : 'bg-[#121417] text-zinc-300 border-white/10 hover:border-white/25'
                }`}
              >
                CH {chNum}: {first.sectorCode}
              </button>
            );
          })}
        </div>

        {/* 100-Level Tile Board */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-5 gap-3">
          {filteredLevels.map((lvl) => {
            const unlocked = lvl.level <= progress.highestUnlocked;
            const rec = progress.records[lvl.level];
            const stars = rec?.stars || 0;
            const isNext = lvl.level === progress.highestUnlocked;

            return (
              <button
                key={lvl.level}
                type="button"
                disabled={!unlocked}
                onClick={() => handleEnterLevel(lvl)}
                className={`group relative text-left p-3.5 rounded-2xl border transition-all ${
                  !unlocked
                    ? 'bg-zinc-950/60 border-white/5 opacity-55 cursor-not-allowed'
                    : isNext
                    ? 'bg-gradient-to-b from-[#1a1814] to-[#111215] border-[#c8a96a] shadow-lg shadow-[#c8a96a]/15 hover:-translate-y-0.5 cursor-pointer'
                    : lvl.isBoss
                    ? 'bg-gradient-to-b from-[#201315] to-[#111215] border-red-500/45 hover:border-red-400 hover:-translate-y-0.5 cursor-pointer'
                    : 'bg-[#121417]/95 border-white/12 hover:border-[#c8a96a]/55 hover:-translate-y-0.5 cursor-pointer'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-black font-mono ${
                      !unlocked
                        ? 'bg-zinc-900 text-zinc-600'
                        : lvl.isBoss
                        ? 'bg-red-950 text-red-400 border border-red-500/40'
                        : isNext
                        ? 'bg-[#c8a96a] text-black'
                        : 'bg-zinc-900 text-[#d4bc89] border border-[#c8a96a]/30'
                    }`}
                  >
                    {lvl.level}
                  </span>
                  {!unlocked ? (
                    <span className="text-[10px] font-mono text-zinc-500">🔒 LOCKED</span>
                  ) : lvl.isBoss ? (
                    <span className="px-1.5 py-0.5 rounded bg-red-500/20 border border-red-500/40 text-[9px] font-mono font-bold text-red-300">
                      BOSS
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono text-zinc-400">{lvl.tierLabel}</span>
                  )}
                </div>

                <div className="text-xs font-bold text-white truncate">{lvl.airbaseName}</div>
                <div className="text-[10px] font-mono text-zinc-400 truncate mt-0.5">
                  {lvl.sectorCode} • {lvl.weather}
                </div>

                <div className="mt-2.5 pt-2 border-t border-white/8 flex items-center justify-between gap-1">
                  <StarRatingDisplay stars={stars} size="xs" />
                  <span className="text-[10px] font-mono font-bold text-zinc-300">
                    {rec ? `${rec.bestScore}%` : unlocked ? `$${lvl.defenderBudgetM}M` : '—'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // VIEW 2: ACTIVE LEVEL REAL-MAP BATTLEFIELD & STORE
  // --------------------------------------------------------------------------
  const totalIncomingEnemies = activeLevel.aiAttackPackage.reduce((s, p) => s + p.count, 0);

  return (
    <div className="max-w-[1440px] mx-auto px-4 py-4 space-y-3">
      {/* TOP BAR */}
      <div className="rounded-2xl bg-[#121417]/95 border border-white/12 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (rafRef.current) cancelAnimationFrame(rafRef.current);
              setActiveLevel(null);
              setBattlePhase('PREP');
            }}
            className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/15 text-xs font-mono text-zinc-200 cursor-pointer"
          >
            ← CAMPAIGN MAP
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-black text-white">{activeLevel.title}</span>
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-black border ${
                  assignedRole === 'DEFENDER'
                    ? 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40'
                    : 'bg-red-950/70 text-red-300 border-red-500/40'
                }`}
              >
                ROLE: {assignedRole} (RANDOM)
              </span>
              <span className="px-2 py-0.5 rounded-md bg-zinc-900 border border-white/10 text-[10px] font-mono text-amber-300">
                WX: {activeLevel.weather} {activeLevel.ecmLevel > 0 ? `• ECM ${(activeLevel.ecmLevel * 100).toFixed(0)}%` : ''}
              </span>
            </div>
            <div className="text-[11px] font-mono text-zinc-400 mt-0.5">
              {assignedRole === 'DEFENDER' ? activeLevel.tacticalBrief : activeLevel.attackerBrief}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="px-3.5 py-1.5 rounded-xl bg-black/60 border border-[#c8a96a]/40 text-right">
            <div className="text-[9px] font-mono text-[#c8a96a]">BUDGET LEFT</div>
            <div className="text-base font-black text-[#d4bc89] font-mono">${budgetLeft}M</div>
          </div>

          {battlePhase === 'PREP' && (
            <>
              <button
                type="button"
                onClick={handleAutoOutfitForce}
                className="px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-[#c8a96a]/40 text-xs font-mono font-bold text-[#d4bc89] cursor-pointer"
              >
                AUTO-DEPLOY
              </button>
              <button
                type="button"
                disabled={
                  assignedRole === 'DEFENDER'
                    ? deployedBatteries.length === 0
                    : queuedOffense.length === 0
                }
                onClick={handleStartBattle}
                className={`px-4 py-2 rounded-xl text-xs font-mono font-black tracking-wider border transition cursor-pointer ${
                  (assignedRole === 'DEFENDER' ? deployedBatteries.length : queuedOffense.length) === 0
                    ? 'bg-zinc-900 border-white/10 text-zinc-500 cursor-not-allowed'
                    : 'bg-gradient-to-b from-[#a32020] to-[#7c1616] hover:from-[#b92828] hover:to-[#901c1c] border-red-400/40 text-white shadow-lg shadow-red-950/60'
                }`}
              >
                ▶ LAUNCH ENGAGEMENT
              </button>
            </>
          )}

          {battlePhase === 'RUNNING' && (
            <div className="flex items-center gap-1 bg-zinc-950 border border-white/15 rounded-xl p-1">
              {([1, 2, 4] as const).map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSpeedMult(sp)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                    speedMult === sp ? 'bg-[#c8a96a] text-black' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {sp}x
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* MAIN WORKSPACE */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        {/* LEFT: STORE & ACTIVE FORCE DOCTRINE PANEL */}
        <div className="xl:col-span-4 rounded-2xl bg-[#121417]/95 border border-white/12 p-4 space-y-3 flex flex-col xl:h-[678px]">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <div>
              <div className="text-xs font-black font-mono text-white">
                {assignedRole === 'DEFENDER' ? 'IADS DEFENCE ARMORY' : 'OPFOR STRIKE ARMORY'}
              </div>
              <div className="text-[10px] font-mono text-zinc-400">
                {armoryView === 'UNLOCKED'
                  ? assignedRole === 'DEFENDER'
                    ? 'Arm unlocked gear & click map corridors'
                    : 'Unlocked munitions for this tier • Clear stages for more'
                  : 'Upcoming upgrades unlocked every 5 levels & 10-stage bosses'}
              </div>
            </div>
            <div className="flex items-center gap-1 bg-black/50 p-0.5 rounded-lg border border-white/10 shrink-0">
              <button
                type="button"
                onClick={() => setArmoryView('UNLOCKED')}
                className={`px-2 py-1 rounded text-[10px] font-mono cursor-pointer transition ${
                  armoryView === 'UNLOCKED'
                    ? 'bg-[#c8a96a] text-black font-bold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                ACTIVE
              </button>
              <button
                type="button"
                onClick={() => setArmoryView('ROADMAP')}
                className={`px-2 py-1 rounded text-[10px] font-mono cursor-pointer transition ${
                  armoryView === 'ROADMAP'
                    ? 'bg-red-950 text-red-200 border border-red-500/40 font-bold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                🔒 ROADMAP
              </button>
            </div>
          </div>

          {/* ATTACKER LAUNCH CONTROLS */}
          {assignedRole === 'ATTACKER' && battlePhase === 'PREP' && (
            <div className="p-2.5 rounded-xl bg-black/45 border border-red-500/25 space-y-2">
              <div className="text-[10px] font-mono text-red-300 flex items-center justify-between">
                <span>ORIGIN: {activeLaunchOrigin?.shortName || '—'}</span>
                <span>{Math.round(activeLaunchOrigin?.distToTargetKm || 0)} KM TO TARGET</span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {(['LOW_NOE', 'CRUISE', 'HIGH_LOFT'] as const).map((prof) => (
                  <button
                    key={prof}
                    type="button"
                    onClick={() => setSelectedProfile(prof)}
                    className={`py-1 rounded text-[9px] font-mono font-bold cursor-pointer border ${
                      selectedProfile === prof
                        ? 'bg-amber-950/80 border-[#c8a96a] text-[#d4bc89]'
                        : 'bg-zinc-900 border-white/10 text-zinc-400'
                    }`}
                  >
                    {prof === 'LOW_NOE' ? 'LOW NOE' : prof === 'HIGH_LOFT' ? 'HI LOFT' : 'CRUISE'}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-1">
                {([
                  [0, 'W1: +0s BAIT'],
                  [5, 'W2: +5s MAIN'],
                  [10, 'W3: +10s END'],
                ] as const).map(([delay, label]) => (
                  <button
                    key={delay}
                    type="button"
                    onClick={() => setSelectedWaveDelay(delay)}
                    className={`py-1 rounded text-[9px] font-mono cursor-pointer border ${
                      selectedWaveDelay === delay
                        ? 'bg-red-950/70 border-red-400 text-red-200 font-bold'
                        : 'bg-zinc-900 border-white/10 text-zinc-400'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Category Filters & Search */}
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1">
              {(assignedRole === 'DEFENDER'
                ? ['ALL', 'CIWS', 'SAM', 'RADAR']
                : ['ALL', 'DRONE', 'CRUISE', 'FIGHTER', 'BALLISTIC']
              ).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setStoreFilter(cat)}
                  className={`px-2 py-1 rounded-md text-[10px] font-mono cursor-pointer border ${
                    storeFilter === cat
                      ? 'bg-[#c8a96a] text-black border-[#d4bc89] font-bold'
                      : 'bg-zinc-950 text-zinc-400 border-white/10 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={storeSearch}
              onChange={(e) => setStoreSearch(e.target.value)}
              placeholder="Search weapon or radar..."
              className="w-full px-3 py-1.5 rounded-lg bg-black/50 border border-white/12 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#c8a96a]"
            />
          </div>

          {/* Scrollable Armory Store */}
          <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-2">
            {assignedRole === 'DEFENDER' ? (
              visibleDefenseItems.length === 0 ? (
                <div className="text-center py-6 text-xs font-mono text-zinc-500">
                  {armoryView === 'ROADMAP'
                    ? 'All defense systems unlocked!'
                    : 'No unlocked systems match filter. Check ROADMAP for upcoming tiers!'}
                </div>
              ) : (
                visibleDefenseItems.map((item) => {
                  const isUnlocked = item.unlockAtLevel <= unlockedTier;
                  const canAfford =
                    isUnlocked && budgetLeft + 0.001 >= item.batteryCost && battlePhase === 'PREP';
                  const isArmed = armedDefenseItem?.id === item.id;
                  const imgSrc = getEquipmentImageUrl(item.name, item.category, item.country);
                  return (
                    <div
                      key={item.id}
                      className={`p-2 rounded-xl border transition flex items-center gap-2.5 ${
                        !isUnlocked
                          ? 'bg-black/45 border-white/8 opacity-75'
                          : isArmed
                          ? 'bg-amber-950/35 border-[#c8a96a]'
                          : 'bg-zinc-950/85 border-white/10 hover:border-white/25'
                      }`}
                    >
                      <img
                        src={imgSrc}
                        alt={item.name}
                        className={`w-11 h-11 rounded-lg object-cover border border-white/10 shrink-0 bg-zinc-900 ${
                          !isUnlocked ? 'grayscale opacity-70' : ''
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-white truncate">{item.name}</span>
                          {item.isMilestoneReward && (
                            <span className="px-1 py-0.5 rounded bg-amber-500/15 border border-amber-500/35 text-[8px] font-mono font-bold text-[#d4bc89] shrink-0">
                              {item.unlockLabel}
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] font-mono text-zinc-400">
                          {item.roleType === 'RADAR'
                            ? `Rdr ${item.radarRange}km • +10% SAM Pk`
                            : `${item.range}km • ${item.defaultAmmo} msls • ${Math.round(item.accuracy * 100)}% Pk`}
                        </div>
                      </div>
                      {isUnlocked ? (
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <span className="text-[11px] font-mono font-bold text-[#d4bc89]">
                            ${item.batteryCost}M
                          </span>
                          <div className="flex gap-1">
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={() => setArmedDefenseItem(isArmed ? null : item)}
                              className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold border cursor-pointer ${
                                isArmed
                                  ? 'bg-[#c8a96a] text-black border-[#d4bc89]'
                                  : canAfford
                                  ? 'bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border-white/15'
                                  : 'bg-zinc-900 text-zinc-600 border-white/5 cursor-not-allowed'
                              }`}
                            >
                              {isArmed ? 'ARMED' : 'PLACE'}
                            </button>
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={() => handleQuickBuyDefense(item)}
                              className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold border cursor-pointer ${
                                canAfford
                                  ? 'bg-emerald-950/80 hover:bg-emerald-900 border-emerald-500/45 text-emerald-300'
                                  : 'bg-zinc-900 border-white/5 text-zinc-600 cursor-not-allowed'
                              }`}
                            >
                              +BUY
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="px-2 py-1 rounded-lg bg-zinc-900 border border-white/10 text-[9px] font-mono font-bold text-amber-400 shrink-0">
                          🔒 {item.unlockLabel}
                        </div>
                      )}
                    </div>
                  );
                })
              )
            ) : visibleOffenseItems.length === 0 ? (
              <div className="text-center py-6 text-xs font-mono text-zinc-500">
                {armoryView === 'ROADMAP'
                  ? 'All strike platforms unlocked!'
                  : 'No unlocked munitions match filter. Check 🔒 ROADMAP to preview Supersonic / Ballistic / Stealth tiers!'}
              </div>
            ) : (
              visibleOffenseItems.map((item) => {
                const isUnlocked = item.unlockAtLevel <= unlockedTier;
                const canAfford =
                  isUnlocked && budgetLeft + 0.001 >= item.cost && battlePhase === 'PREP';
                const distKm = activeLaunchOrigin?.distToTargetKm || 0;
                const outOfRange = distKm > item.maxRangeKm;
                const imgSrc = getEquipmentImageUrl(item.name, item.type, item.country);
                return (
                  <div
                    key={item.id}
                    className={`p-2 rounded-xl border transition flex items-center gap-2.5 ${
                      !isUnlocked
                        ? 'bg-black/45 border-white/8 opacity-75'
                        : 'bg-zinc-950/85 border-white/10 hover:border-white/25'
                    }`}
                  >
                    <img
                      src={imgSrc}
                      alt={item.name}
                      className={`w-11 h-11 rounded-lg object-cover border border-white/10 shrink-0 bg-zinc-900 ${
                        !isUnlocked ? 'grayscale opacity-70' : ''
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-white truncate">{item.name}</span>
                        {item.isMilestoneReward && (
                          <span className="px-1 py-0.5 rounded bg-amber-500/15 border border-amber-500/35 text-[8px] font-mono font-bold text-[#d4bc89] shrink-0">
                            {item.unlockLabel}
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] font-mono text-zinc-400">
                        M{item.speed} • Rng {item.maxRangeKm}km • RCS {item.rcs}
                      </div>
                      {isUnlocked && outOfRange && (
                        <div className="text-[9px] font-mono text-amber-400">
                          Out of range from {activeLaunchOrigin?.shortName} ({Math.round(distKm)}km)
                        </div>
                      )}
                    </div>
                    {isUnlocked ? (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => handleBuyOffense(item)}
                        className={`px-2.5 py-1.5 rounded-lg text-[10px] font-mono font-bold border shrink-0 cursor-pointer ${
                          canAfford
                            ? 'bg-red-950/75 hover:bg-red-900 border-red-500/45 text-red-200'
                            : 'bg-zinc-900 border-white/5 text-zinc-600 cursor-not-allowed'
                        }`}
                      >
                        ${item.cost}M +
                      </button>
                    ) : (
                      <div className="px-2 py-1 rounded-lg bg-zinc-900 border border-white/10 text-[9px] font-mono font-bold text-amber-400 shrink-0">
                        🔒 {item.unlockLabel}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Active Force Queue */}
          <div className="border-t border-white/10 pt-2.5 h-[146px] shrink-0 overflow-y-auto space-y-1.5">
            <div className="text-[10px] font-mono font-bold text-zinc-400 flex items-center justify-between">
              <span>
                {assignedRole === 'DEFENDER'
                  ? `DEPLOYED BATTERIES (${deployedBatteries.length})`
                  : `STRIKE PACKAGE (${queuedOffense.length})`}
              </span>
              {assignedRole === 'DEFENDER' && (
                <span className="text-[9px] text-amber-300">HVU = Save Ammo vs Decoys</span>
              )}
            </div>

            {assignedRole === 'DEFENDER' ? (
              deployedBatteries.length === 0 ? (
                <div className="text-[11px] font-mono text-zinc-500 py-1">
                  Click PLACE then tap map corridors, or click +BUY.
                </div>
              ) : (
                deployedBatteries.map((b) => (
                  <div
                    key={b.uid}
                    onClick={() => setSelectedBatteryUid(b.uid)}
                    className={`px-2 py-1 rounded-lg border text-[10px] font-mono flex items-center justify-between gap-1 cursor-pointer ${
                      selectedBatteryUid === b.uid
                        ? 'bg-amber-950/40 border-[#c8a96a]'
                        : 'bg-black/45 border-white/10'
                    }`}
                  >
                    <span className="truncate text-zinc-200">{b.item.name}</span>
                    {battlePhase === 'PREP' && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        {b.item.roleType !== 'RADAR' && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleDoctrine(b.uid);
                            }}
                            className={`px-1.5 py-0.5 rounded text-[9px] font-bold border ${
                              b.doctrine === 'HVU_ONLY'
                                ? 'bg-amber-950/80 border-amber-500/40 text-amber-300'
                                : 'bg-zinc-900 border-white/15 text-zinc-300'
                            }`}
                          >
                            {b.doctrine === 'HVU_ONLY' ? 'HVU' : 'AUTO'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRefundDefense(b.uid);
                          }}
                          className="text-red-400 hover:text-red-300 font-bold"
                        >
                          ✕
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )
            ) : queuedOffense.length === 0 ? (
              <div className="text-[11px] font-mono text-zinc-500 py-1">
                Add drones/swarms to Wave 1 bait &amp; cruise/ballistic strikes to Wave 2.
              </div>
            ) : (
              queuedOffense.map((o) => (
                <div
                  key={o.uid}
                  className="px-2 py-1 rounded-lg bg-black/45 border border-white/10 text-[10px] font-mono text-zinc-300 flex items-center justify-between gap-2"
                >
                  <span className="truncate">
                    [+{o.waveDelaySec}s·{o.launchName}] {o.item.name}
                  </span>
                  {battlePhase === 'PREP' && (
                    <button
                      type="button"
                      onClick={() => handleRefundOffense(o.uid)}
                      className="text-red-400 hover:text-red-300 font-bold cursor-pointer"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* RIGHT: REAL GEOSPATIAL THEATER MAP & LIVE TELEMETRY */}
        <div className="xl:col-span-8 flex flex-col gap-3 relative">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-xl bg-[#121417]/95 border border-white/10">
              <div className="text-[10px] font-mono text-zinc-400">MISSION SCORE</div>
              <div className="text-xl font-black font-mono text-[#d4bc89]">{hudStats.scorePct}%</div>
            </div>
            <div className="p-3 rounded-xl bg-[#121417]/95 border border-white/10">
              <div className="text-[10px] font-mono text-zinc-400">
                {assignedRole === 'DEFENDER' ? `${activeLevel.airbaseName} HP` : 'TARGET BASE HP'}
              </div>
              <div
                className={`text-xl font-black font-mono ${
                  hudStats.hqHpPct > 60
                    ? 'text-emerald-400'
                    : hudStats.hqHpPct > 30
                    ? 'text-amber-400'
                    : 'text-red-400'
                }`}
              >
                {hudStats.hqHpPct}%
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#121417]/95 border border-white/10">
              <div className="text-[10px] font-mono text-zinc-400">
                {assignedRole === 'DEFENDER' ? 'THREATS DOWN' : 'PASS / STAR GATE'}
              </div>
              <div className="text-xl font-black font-mono text-white">
                {assignedRole === 'DEFENDER'
                  ? `${hudStats.enemyNeutralized} / ${hudStats.enemyTotal || totalIncomingEnemies}`
                  : '≥ 30% (½★)'}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#121417]/95 border border-white/10">
              <div className="text-[10px] font-mono text-zinc-400">T+ CLOCK</div>
              <div className="text-xl font-black font-mono text-zinc-200">
                {hudStats.elapsedSec.toFixed(1)}s
              </div>
            </div>
          </div>

          <div className="relative">
            <CampaignRealMapView
              level={activeLevel}
              role={assignedRole}
              battlePhase={battlePhase}
              deployedBatteries={deployedBatteries}
              selectedBatteryUid={selectedBatteryUid}
              armedDefenseItem={armedDefenseItem}
              queuedOffense={queuedOffense}
              launchOrigins={launchOrigins}
              activeLaunchOriginId={activeLaunchOriginId}
              liveFlyers={liveFlyers}
              liveInterceptors={liveInterceptors}
              liveExplosions={liveExplosions}
              liveBatteriesSnapshot={liveBatteriesSnapshot}
              hqHpPct={hudStats.hqHpPct}
              radioFeed={radioFeed}
              onMapClickPlaceOrMove={handleMapClickPlaceOrMove}
              onSelectDeployedBattery={(uid) => {
                setArmedDefenseItem(null);
                setSelectedBatteryUid((prev) => (prev === uid ? null : uid));
              }}
              onSelectLaunchOrigin={(id) => setActiveLaunchOriginId(id)}
            />

            {/* DEBRIEF OVERLAY */}
            {battlePhase === 'DEBRIEF' && debriefResult && (
              <div className="absolute inset-0 z-[700] bg-black/80 backdrop-blur-md rounded-2xl flex items-center justify-center p-4">
                <div className="max-w-md w-full rounded-2xl bg-[#121417] border border-[#c8a96a]/45 p-6 text-center space-y-4 shadow-2xl">
                  <div className="flex justify-center">
                    <StarRatingDisplay stars={debriefResult.stars} size="lg" />
                  </div>
                  <div className="space-y-1">
                    <div
                      className={`text-xs font-mono font-bold uppercase ${
                        debriefResult.passed ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {debriefResult.label}
                    </div>
                    <div className="text-3xl font-black text-white font-mono">
                      {debriefResult.scorePct}% SCORE
                    </div>
                    <p className="text-xs text-zinc-400">
                      {debriefResult.passed
                        ? debriefResult.newlyUnlockedLevel
                          ? `Sector secured! Level ${debriefResult.newlyUnlockedLevel} is unlocked.`
                          : 'Level cleared! Optimize placement or salvo mix for 5 ★.'
                        : 'Under 30% minimum rating — Not permitted to advance. Re-plan your corridor defense or SEAD wave and retry!'}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1 text-left">
                    <div className="p-2 rounded-lg bg-black/50 border border-white/10">
                      <div className="text-[9px] font-mono text-zinc-500">AIRBASE HP</div>
                      <div className="text-sm font-black font-mono text-white">
                        {debriefResult.hqHpPct}%
                      </div>
                    </div>
                    <div className="p-2 rounded-lg bg-black/50 border border-white/10">
                      <div className="text-[9px] font-mono text-zinc-500">DOWNED</div>
                      <div className="text-sm font-black font-mono text-white">
                        {debriefResult.kills}/{debriefResult.totalUnits}
                      </div>
                    </div>
                    <div className="p-2 rounded-lg bg-black/50 border border-white/10">
                      <div className="text-[9px] font-mono text-zinc-500">RATING</div>
                      <div className="text-sm font-black font-mono text-[#d4bc89]">
                        {debriefResult.stars} ★
                      </div>
                    </div>
                  </div>

                  {debriefResult.passed &&
                    (debriefResult.newDefenseUnlocks.length > 0 ||
                      debriefResult.newOffenseUnlocks.length > 0) && (
                      <div className="p-3 rounded-xl bg-amber-950/40 border border-[#c8a96a]/45 text-left space-y-2">
                        <div className="text-[10px] font-mono font-bold text-[#d4bc89]">
                          🏆 NEW ARSENAL TIER UNLOCKED (LEVEL {debriefResult.newlyUnlockedLevel})
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {[...debriefResult.newDefenseUnlocks.slice(0, 2), ...debriefResult.newOffenseUnlocks.slice(0, 2)].map(
                            (u) => (
                              <div
                                key={u.id}
                                className="flex items-center gap-1.5 p-1 rounded-lg bg-black/50 border border-white/10"
                              >
                                <img
                                  src={getEquipmentImageUrl(u.name, 'category' in u ? u.category : u.type, u.country)}
                                  alt={u.name}
                                  className="w-6 h-6 rounded object-cover shrink-0"
                                />
                                <span className="text-[9px] font-mono text-white truncate">{u.name}</span>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    )}

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => handleEnterLevel(activeLevel)}
                      className="flex-1 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/15 text-xs font-mono font-bold text-white cursor-pointer"
                    >
                      RETRY LEVEL
                    </button>
                    {debriefResult.passed && activeLevel.level < 100 && (
                      <button
                        type="button"
                        onClick={() => handleEnterLevel(CAMPAIGN_100_LEVELS[activeLevel.level])}
                        className="flex-1 py-2.5 rounded-xl bg-gradient-to-b from-[#a32020] to-[#7c1616] hover:from-[#b92828] hover:to-[#901c1c] border border-red-400/35 text-xs font-mono font-black text-white cursor-pointer"
                      >
                        LEVEL {activeLevel.level + 1} →
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setActiveLevel(null);
                        setBattlePhase('PREP');
                      }}
                      className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/15 text-xs font-mono text-zinc-300 cursor-pointer"
                    >
                      MAP
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
