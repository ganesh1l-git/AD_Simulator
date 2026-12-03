'use client';

import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { calculateInterceptionProbability, calculateDetectionProbability } from '@iades/shared';
import {
  CAMPAIGN_100_LEVELS,
  DEFENSE_STORE_CATALOG,
  OFFENSE_STORE_CATALOG,
  STORAGE_KEY_CAMPAIGN_V2,
  computeStarRating,
  type CampaignLevel,
  type CampaignRole,
  type CampaignProgressState,
  type DefenseStoreItem,
  type OffenseStoreItem,
} from '@/components/campaign/Campaign100LevelsData';

// ----------------------------------------------------------------------------
// Crisp Half-Star Capable SVG Renderer (0, 0.5, 1, 2, 3, 4, 5 Stars)
// ----------------------------------------------------------------------------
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
          <svg
            key={idx}
            width={dim}
            height={dim}
            viewBox="0 0 24 24"
            className="shrink-0"
          >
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
              fill={
                isFull
                  ? '#c8a96a'
                  : isHalf
                  ? `url(#${uid}-${idx})`
                  : '#18181b'
              }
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

// Placed Defender Battery on Canvas
interface DeployedBattery {
  uid: string;
  item: DefenseStoreItem;
  xNorm: number; // 0..1
  yNorm: number; // 0..1
  ammo: number;
  cooldown: number;
  hp: number;
  maxHp: number;
}

// Placed / Launched Offense Strike Package on Canvas
interface QueuedOffenseUnit {
  uid: string;
  item: OffenseStoreItem;
  lane: 0 | 1 | 2; // 0 = North, 1 = Center, 2 = South
  waveIndex: number;
}

interface ActiveFlyer {
  uid: string;
  name: string;
  type: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  hp: number;
  maxHp: number;
  speedMach: number;
  rcs: number;
  color: string;
  isFriendly: boolean;
  detected: boolean;
  alive: boolean;
}

interface ActiveInterceptor {
  uid: string;
  x: number;
  y: number;
  targetUid: string;
  speedPx: number;
  accuracy: number;
  missileName: string;
  systemName: string;
  systemMaxRange: number;
  systemMinAlt: number;
  systemMaxAlt: number;
  color: string;
  alive: boolean;
}

interface ExplosionFx {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

export default function Campaign100Page() {
  const [progress, setProgress] = useState<CampaignProgressState>({
    highestUnlocked: 1,
    records: {},
  });
  const [selectedChapterFilter, setSelectedChapterFilter] = useState<number>(0); // 0 = All 100
  const [activeLevel, setActiveLevel] = useState<CampaignLevel | null>(null);
  const [assignedRole, setAssignedRole] = useState<CampaignRole>('DEFENDER');

  // Store & Deployment State for Active Level
  const [budgetLeft, setBudgetLeft] = useState<number>(0);
  const [deployedBatteries, setDeployedBatteries] = useState<DeployedBattery[]>([]);
  const [selectedBatteryIdToMove, setSelectedBatteryIdToMove] = useState<string | null>(null);
  const [queuedOffense, setQueuedOffense] = useState<QueuedOffenseUnit[]>([]);
  const [selectedLane, setSelectedLane] = useState<0 | 1 | 2>(1);
  const [storeFilter, setStoreFilter] = useState<string>('ALL');
  const [storeSearch, setStoreSearch] = useState<string>('');
  const [showAllCatalog, setShowAllCatalog] = useState<boolean>(false);

  // Simulation Runtime State
  const [battlePhase, setBattlePhase] = useState<'PREP' | 'RUNNING' | 'DEBRIEF'>('PREP');
  const [speedMult, setSpeedMult] = useState<1 | 2 | 4>(2);
  const [hudStats, setHudStats] = useState({
    elapsedSec: 0,
    scorePct: 0,
    hqHpPct: 100,
    enemyNeutralized: 0,
    enemyTotal: 0,
  });
  const [debriefResult, setDebriefResult] = useState<{
    scorePct: number;
    stars: number;
    label: string;
    passed: boolean;
    newlyUnlockedLevel: number | null;
  } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const battleSimRef = useRef<{
    flyers: ActiveFlyer[];
    interceptors: ActiveInterceptor[];
    explosions: ExplosionFx[];
    defBatteries: DeployedBattery[];
    hqHp: number;
    hqMaxHp: number;
    spawnQueue: { flyer: Omit<ActiveFlyer, 'alive' | 'detected'>; spawnAt: number }[];
    elapsedSec: number;
    radarSweepRad: number;
    kills: number;
    totalUnits: number;
    finished: boolean;
  } | null>(null);

  // Load persisted 100-level progression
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
      // Safe fallback to Level 1 unlocked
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

  // Enter Level -> Randomly Roll DEFENDER or ATTACKER (50/50)
  const handleEnterLevel = useCallback((lvl: CampaignLevel) => {
    const rolledRole: CampaignRole = Math.random() < 0.5 ? 'DEFENDER' : 'ATTACKER';
    setActiveLevel(lvl);
    setAssignedRole(rolledRole);
    setBudgetLeft(rolledRole === 'DEFENDER' ? lvl.defenderBudgetM : lvl.attackerBudgetM);
    setDeployedBatteries([]);
    setQueuedOffense([]);
    setSelectedBatteryIdToMove(null);
    setStoreFilter('ALL');
    setStoreSearch('');
    setShowAllCatalog(false);
    setBattlePhase('PREP');
    setDebriefResult(null);
    setHudStats({
      elapsedSec: 0,
      scorePct: 0,
      hqHpPct: 100,
      enemyNeutralized: 0,
      enemyTotal: 0,
    });
  }, []);

  // Filtered Store Items (preserving real catalog specs!)
  const visibleDefenseItems = useMemo(() => {
    const list = DEFENSE_STORE_CATALOG.filter((item) => {
      if (storeFilter !== 'ALL' && item.roleType !== storeFilter) return false;
      if (
        storeSearch.trim() &&
        !item.name.toLowerCase().includes(storeSearch.trim().toLowerCase()) &&
        !item.missileName.toLowerCase().includes(storeSearch.trim().toLowerCase())
      ) {
        return false;
      }
      if (!showAllCatalog && activeLevel && item.batteryCost > Math.max(budgetLeft * 1.35, 350)) {
        return false;
      }
      return true;
    }).sort((a, b) => a.batteryCost - b.batteryCost);
    return list;
  }, [storeFilter, storeSearch, showAllCatalog, activeLevel, budgetLeft]);

  const visibleOffenseItems = useMemo(() => {
    const list = OFFENSE_STORE_CATALOG.filter((item) => {
      if (storeFilter === 'FIGHTER' && !item.type.includes('FIGHTER') && !item.type.includes('BOMBER')) return false;
      if (storeFilter === 'CRUISE' && !item.type.includes('CRUISE')) return false;
      if (storeFilter === 'DRONE' && !item.type.includes('UAV') && !item.type.includes('DRONE') && !item.type.includes('LOITER')) return false;
      if (storeFilter === 'BALLISTIC' && !item.type.includes('BALLISTIC') && !item.type.includes('HYPERSONIC') && !item.type.includes('TACTICAL')) return false;
      if (
        storeSearch.trim() &&
        !item.name.toLowerCase().includes(storeSearch.trim().toLowerCase())
      ) {
        return false;
      }
      if (!showAllCatalog && item.cost > Math.max(budgetLeft * 1.4, 80)) {
        return false;
      }
      return true;
    }).sort((a, b) => a.cost - b.cost);
    return list;
  }, [storeFilter, storeSearch, showAllCatalog, budgetLeft]);

  // Buy & Deploy Store Item
  const handleBuyDefense = (item: DefenseStoreItem) => {
    if (battlePhase !== 'PREP' || budgetLeft < item.batteryCost) return;
    const count = deployedBatteries.length;
    const xNorm = item.roleType === 'RADAR' ? 0.64 + (count % 2) * 0.14 : 0.45 + (count % 3) * 0.14;
    const yNorm = 0.24 + ((count * 0.23) % 0.56);
    const created: DeployedBattery = {
      uid: `def-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      item,
      xNorm: Math.min(0.84, xNorm),
      yNorm: Math.min(0.84, yNorm),
      ammo: item.defaultAmmo,
      cooldown: 0,
      hp: 100,
      maxHp: 100,
    };
    setBudgetLeft((b) => Math.round((b - item.batteryCost) * 10) / 10);
    setDeployedBatteries((prev) => [...prev, created]);
    setSelectedBatteryIdToMove(created.uid);
  };

  const handleRefundDefense = (uid: string) => {
    if (battlePhase !== 'PREP') return;
    const found = deployedBatteries.find((d) => d.uid === uid);
    if (!found) return;
    setDeployedBatteries((prev) => prev.filter((d) => d.uid !== uid));
    setBudgetLeft((b) => Math.round((b + found.item.batteryCost) * 10) / 10);
    if (selectedBatteryIdToMove === uid) setSelectedBatteryIdToMove(null);
  };

  const handleBuyOffense = (item: OffenseStoreItem) => {
    if (battlePhase !== 'PREP' || budgetLeft < item.cost) return;
    const created: QueuedOffenseUnit = {
      uid: `off-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      item,
      lane: selectedLane,
      waveIndex: Math.floor(queuedOffense.length / 4),
    };
    setBudgetLeft((b) => Math.round((b - item.cost) * 10) / 10);
    setQueuedOffense((prev) => [...prev, created]);
  };

  const handleRefundOffense = (uid: string) => {
    if (battlePhase !== 'PREP') return;
    const found = queuedOffense.find((o) => o.uid === uid);
    if (!found) return;
    setQueuedOffense((prev) => prev.filter((o) => o.uid !== uid));
    setBudgetLeft((b) => Math.round((b + found.item.cost) * 10) / 10);
  };

  const handleAutoOutfitForce = () => {
    if (!activeLevel || battlePhase !== 'PREP') return;
    let remaining =
      assignedRole === 'DEFENDER' ? activeLevel.defenderBudgetM : activeLevel.attackerBudgetM;

    if (assignedRole === 'DEFENDER') {
      const picks: DeployedBattery[] = [];
      const sortedRadars = [...DEFENSE_STORE_CATALOG]
        .filter((d) => d.roleType === 'RADAR' && d.batteryCost <= remaining * 0.45)
        .sort((a, b) => b.radarRange - a.radarRange);
      const sortedSams = [...DEFENSE_STORE_CATALOG]
        .filter((d) => d.roleType !== 'RADAR')
        .sort((a, b) => a.batteryCost - b.batteryCost);

      if (sortedRadars.length > 0 && remaining >= sortedRadars[0].batteryCost) {
        const r = sortedRadars[0];
        remaining -= r.batteryCost;
        picks.push({
          uid: `auto-rad-${Date.now()}`,
          item: r,
          xNorm: 0.72,
          yNorm: 0.5,
          ammo: r.defaultAmmo,
          cooldown: 0,
          hp: 100,
          maxHp: 100,
        });
      }

      // Buy highest-tier affordable SAMs within remaining budget
      const samDescending = [...sortedSams].reverse();
      let safety = 0;
      while (remaining >= 20 && picks.length < 7 && safety < 20) {
        safety++;
        const affordable = samDescending.find((s) => s.batteryCost <= remaining);
        if (!affordable) break;
        remaining -= affordable.batteryCost;
        const idx = picks.length;
        picks.push({
          uid: `auto-sam-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          item: affordable,
          xNorm: 0.42 + (idx % 3) * 0.14,
          yNorm: 0.22 + ((idx * 0.24) % 0.6),
          ammo: affordable.defaultAmmo,
          cooldown: 0,
          hp: 100,
          maxHp: 100,
        });
      }
      setDeployedBatteries(picks);
      setBudgetLeft(Math.round(remaining * 10) / 10);
    } else {
      const picks: QueuedOffenseUnit[] = [];
      const sortedOff = [...OFFENSE_STORE_CATALOG].sort((a, b) => b.threatScore - a.threatScore);
      let safety = 0;
      while (remaining >= 10 && picks.length < 18 && safety < 30) {
        safety++;
        const affordable = sortedOff.find((o) => o.cost <= remaining);
        if (!affordable) break;
        remaining -= affordable.cost;
        const idx = picks.length;
        picks.push({
          uid: `auto-off-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          item: affordable,
          lane: (idx % 3) as 0 | 1 | 2,
          waveIndex: Math.floor(idx / 4),
        });
      }
      setQueuedOffense(picks);
      setBudgetLeft(Math.round(remaining * 10) / 10);
    }
  };

  // Start Live 60FPS Combat Simulation
  const handleStartBattle = () => {
    if (!activeLevel) return;
    if (assignedRole === 'DEFENDER' && deployedBatteries.length === 0) return;
    if (assignedRole === 'ATTACKER' && queuedOffense.length === 0) return;

    const width = 880;
    const height = 500;
    const hqX = width * 0.87;
    const hqY = height * 0.5;

    if (assignedRole === 'DEFENDER') {
      const spawnQueue: { flyer: Omit<ActiveFlyer, 'alive' | 'detected'>; spawnAt: number }[] = [];
      let totalEnemyCount = 0;

      for (const pkg of activeLevel.aiAttackPackage) {
        for (let k = 0; k < pkg.count; k++) {
          totalEnemyCount++;
          const ySpread = (0.14 + ((totalEnemyCount * 0.19) % 0.72)) * height;
          const xStart = -25 - (k % 3) * 18;
          const dx = hqX - xStart;
          const dy = hqY - ySpread;
          const dist = Math.hypot(dx, dy) || 1;
          // Calibrate pixel speed smoothly based on Mach
          const pxPerSec = Math.min(185, Math.max(46, 36 + pkg.speedMach * 14));
          spawnQueue.push({
            spawnAt: pkg.delaySec + k * 0.9,
            flyer: {
              uid: `hostile-${totalEnemyCount}-${Math.random().toString(36).slice(2, 6)}`,
              name: pkg.name,
              type: pkg.type,
              x: xStart,
              y: ySpread,
              vx: (dx / dist) * pxPerSec,
              vy: (dy / dist) * pxPerSec,
              targetX: hqX,
              targetY: hqY,
              hp: pkg.hp,
              maxHp: pkg.hp,
              speedMach: pkg.speedMach,
              rcs: pkg.rcs,
              color: pkg.color,
              isFriendly: false,
            },
          });
        }
      }

      battleSimRef.current = {
        flyers: [],
        interceptors: [],
        explosions: [],
        defBatteries: deployedBatteries.map((b) => ({ ...b })),
        hqHp: activeLevel.targetBaseHp,
        hqMaxHp: activeLevel.targetBaseHp,
        spawnQueue,
        elapsedSec: 0,
        radarSweepRad: 0,
        kills: 0,
        totalUnits: totalEnemyCount,
        finished: false,
      };
    } else {
      // ATTACKER ROLE: AI populates IADS defense grid guarding HQ, Player sends strike package
      const aiBatteries: DeployedBattery[] = activeLevel.aiDefenseGrid.map((node, idx) => ({
        uid: `opfor-def-${idx}`,
        item: {
          id: `ai-${idx}`,
          name: node.name,
          category: node.roleType === 'RADAR' ? 'RADAR' : 'SAM',
          batteryCost: 100,
          missileCost: 2,
          missileName: node.roleType === 'RADAR' ? 'Sensor' : 'HQ-9B',
          range: node.range,
          radarRange: node.radarRange,
          defaultAmmo: node.ammo,
          minAlt: 10,
          maxAlt: 35000,
          accuracy: node.accuracy,
          speed: node.speed,
          color: '#ef4444',
          roleType: node.roleType,
        },
        xNorm: node.xNorm,
        yNorm: node.yNorm,
        ammo: node.ammo,
        cooldown: 0,
        hp: 100,
        maxHp: 100,
      }));

      const spawnQueue: { flyer: Omit<ActiveFlyer, 'alive' | 'detected'>; spawnAt: number }[] = [];
      queuedOffense.forEach((u, idx) => {
        const laneY = u.lane === 0 ? height * 0.18 : u.lane === 2 ? height * 0.82 : height * 0.5;
        const yJitter = ((idx % 3) - 1) * 26;
        const yStart = Math.max(40, Math.min(height - 40, laneY + yJitter));
        const xStart = 32;
        const dx = hqX - xStart;
        const dy = hqY - yStart;
        const dist = Math.hypot(dx, dy) || 1;
        const pxPerSec = Math.min(200, Math.max(52, 42 + u.item.speed * 15));

        spawnQueue.push({
          spawnAt: 0.6 + u.waveIndex * 2.2 + (idx % 4) * 0.55,
          flyer: {
            uid: u.uid,
            name: u.item.name,
            type: u.item.type,
            x: xStart,
            y: yStart,
            vx: (dx / dist) * pxPerSec,
            vy: (dy / dist) * pxPerSec,
            targetX: hqX,
            targetY: hqY,
            hp: u.item.hp,
            maxHp: u.item.hp,
            speedMach: u.item.speed,
            rcs: u.item.rcs,
            color: '#22c55e',
            isFriendly: true,
          },
        });
      });

      battleSimRef.current = {
        flyers: [],
        interceptors: [],
        explosions: [],
        defBatteries: aiBatteries,
        hqHp: activeLevel.targetBaseHp,
        hqMaxHp: activeLevel.targetBaseHp,
        spawnQueue,
        elapsedSec: 0,
        radarSweepRad: 0,
        kills: 0,
        totalUnits: queuedOffense.length,
        finished: false,
      };
    }

    setBattlePhase('RUNNING');
  };

  // Finish Level, Evaluate Exact Star Thresholds, Unlock Next Level only if >= 30%
  const finalizeMission = useCallback(
    (finalScorePct: number) => {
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
      });
      setBattlePhase('DEBRIEF');
    },
    [activeLevel, assignedRole, progress, saveProgress]
  );

  // 60FPS HTML5 Canvas Simulation & Prep Map Loop
  useEffect(() => {
    if (!activeLevel) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let lastTs = performance.now();
    let lastHudSync = 0;
    let active = true;

    const renderFrame = (now: number) => {
      if (!active) return;
      const rawDt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const dt = battlePhase === 'RUNNING' ? rawDt * speedMult : rawDt;

      const W = canvas.width;
      const H = canvas.height;
      const hqX = W * 0.87;
      const hqY = H * 0.5;

      // Clear obsidian military radar grid
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, W, H);

      // Topographic range & grid lines (zero blue: amber/olive zinc)
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= W; x += 55) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y <= H; y += 55) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      // Draw range arcs around HQ
      [140, 280, 440, 620].forEach((r) => {
        ctx.strokeStyle = 'rgba(113, 113, 122, 0.16)';
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.arc(hqX, hqY, r, Math.PI * 0.5, Math.PI * 1.5);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      if (battlePhase === 'PREP') {
        // Draw interactive tactical deployment state
        if (assignedRole === 'DEFENDER') {
          deployedBatteries.forEach((b) => {
            const bx = b.xNorm * W;
            const by = b.yNorm * H;
            const rangePx = Math.min(260, Math.max(48, b.item.range * 0.72));
            const isSel = selectedBatteryIdToMove === b.uid;

            ctx.fillStyle = b.item.roleType === 'RADAR' ? 'rgba(234, 179, 8, 0.08)' : 'rgba(34, 197, 94, 0.08)';
            ctx.beginPath();
            ctx.arc(bx, by, rangePx, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = isSel ? '#f59e0b' : b.item.roleType === 'RADAR' ? 'rgba(234,179,8,0.45)' : 'rgba(34,197,94,0.45)';
            ctx.lineWidth = isSel ? 2 : 1.2;
            ctx.beginPath();
            ctx.arc(bx, by, rangePx, 0, Math.PI * 2);
            ctx.stroke();

            // Unit icon dot
            ctx.fillStyle = b.item.roleType === 'RADAR' ? '#eab308' : '#22c55e';
            ctx.beginPath();
            ctx.arc(bx, by, 7, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fafafa';
            ctx.font = 'bold 10px monospace';
            ctx.fillText(b.item.name.slice(0, 14), bx - 22, by - 12);
          });

          // Draw anticipated incoming threat vectors from left
          [0.24, 0.5, 0.76].forEach((yF) => {
            ctx.strokeStyle = 'rgba(239, 68, 68, 0.35)';
            ctx.setLineDash([6, 6]);
            ctx.beginPath();
            ctx.moveTo(24, H * yF);
            ctx.lineTo(hqX - 24, hqY);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = '#ef4444';
            ctx.font = 'bold 10px monospace';
            ctx.fillText('OPFOR INBOUND', 14, H * yF - 6);
          });
        } else {
          // Attacker Prep View: show OPFOR AI defenses + selected Strike Lanes
          const lanes = [
            { id: 0, label: 'NORTH HIGH-ALT', y: H * 0.18 },
            { id: 1, label: 'CENTER DIRECT', y: H * 0.5 },
            { id: 2, label: 'SOUTH LOW-ALT', y: H * 0.82 },
          ];
          lanes.forEach((ln) => {
            const countInLane = queuedOffense.filter((q) => q.lane === ln.id).length;
            const activeLane = selectedLane === ln.id;
            ctx.strokeStyle = activeLane ? '#f59e0b' : 'rgba(34, 197, 94, 0.35)';
            ctx.lineWidth = activeLane ? 2.5 : 1.2;
            ctx.setLineDash([8, 5]);
            ctx.beginPath();
            ctx.moveTo(42, ln.y);
            ctx.lineTo(hqX - 18, hqY);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = activeLane ? '#fbbf24' : '#4ade80';
            ctx.font = 'bold 10px monospace';
            ctx.fillText(`${ln.label} (${countInLane} UNITS)`, 14, ln.y - 10);
          });

          activeLevel.aiDefenseGrid.forEach((ai) => {
            const ax = ai.xNorm * W;
            const ay = ai.yNorm * H;
            const rangePx = Math.min(210, Math.max(44, ai.range * 0.55));
            ctx.fillStyle = 'rgba(239, 68, 68, 0.08)';
            ctx.beginPath();
            ctx.arc(ax, ay, rangePx, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = 'rgba(239, 68, 68, 0.45)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(ax, ay, rangePx, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = '#ef4444';
            ctx.beginPath();
            ctx.arc(ax, ay, 6, 0, Math.PI * 2);
            ctx.fill();
          });
        }

        // Draw Primary Command HQ
        ctx.fillStyle = assignedRole === 'DEFENDER' ? '#22c55e' : '#dc2626';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.rect(hqX - 16, hqY - 16, 32, 32);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(assignedRole === 'DEFENDER' ? 'ALLIED HQ' : 'OPFOR HQ', hqX - 28, hqY + 28);
      } else if (battleSimRef.current) {
        // LIVE COMBAT TICK + RENDER
        const sim = battleSimRef.current;
        sim.elapsedSec += dt;
        sim.radarSweepRad += dt * 1.9;

        // Spawn scheduled flyers
        for (let i = sim.spawnQueue.length - 1; i >= 0; i--) {
          if (sim.elapsedSec >= sim.spawnQueue[i].spawnAt) {
            sim.flyers.push({
              ...sim.spawnQueue[i].flyer,
              detected: sim.spawnQueue[i].flyer.isFriendly,
              alive: true,
            });
            sim.spawnQueue.splice(i, 1);
          }
        }

        // Render defending batteries + radar sweeps
        sim.defBatteries.forEach((bat) => {
          if (bat.hp <= 0) return;
          const bx = bat.xNorm * W;
          const by = bat.yNorm * H;
          const rangePx = Math.min(250, Math.max(48, bat.item.range * 0.68));
          const radarPx = Math.min(340, Math.max(80, bat.item.radarRange * 0.65));

          // Radar sweep cone
          if (bat.item.roleType === 'RADAR' || assignedRole === 'DEFENDER') {
            ctx.fillStyle = assignedRole === 'DEFENDER' ? 'rgba(245, 158, 11, 0.08)' : 'rgba(239, 68, 68, 0.07)';
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.arc(bx, by, radarPx, sim.radarSweepRad, sim.radarSweepRad + 0.45);
            ctx.closePath();
            ctx.fill();
          }

          ctx.strokeStyle = assignedRole === 'DEFENDER' ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(bx, by, rangePx, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = assignedRole === 'DEFENDER' ? (bat.item.roleType === 'RADAR' ? '#eab308' : '#22c55e') : '#ef4444';
          ctx.beginPath();
          ctx.arc(bx, by, 6.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#d4d4d8';
          ctx.font = '9px monospace';
          ctx.fillText(`${bat.item.name.slice(0, 11)} [${bat.ammo}]`, bx - 24, by - 11);

          // Targeting + interceptor firing logic using @iades/shared probabilities!
          bat.cooldown = Math.max(0, bat.cooldown - dt);
          if (bat.item.roleType !== 'RADAR' && bat.ammo > 0 && bat.cooldown <= 0) {
            const target = sim.flyers.find(
              (f) => f.alive && Math.hypot(f.x - bx, f.y - by) <= rangePx
            );
            if (target) {
              const detProb = calculateDetectionProbability({
                radarPower: 1500,
                antennaGain: 42,
                targetRCS: target.rcs,
                range: Math.max(10, Math.hypot(target.x - bx, target.y - by) * 0.5),
                detectionThreshold: 0.25,
                weather: 'CLEAR',
                ecmLevel: 0.12,
                altitude: 9000,
                radarMaxRange: bat.item.radarRange,
              });
              if (Math.random() <= Math.max(0.35, detProb)) {
                target.detected = true;
                bat.ammo -= 1;
                bat.cooldown = bat.item.roleType === 'CIWS' ? 0.42 : 1.05;

                sim.interceptors.push({
                  uid: `sam-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  x: bx,
                  y: by,
                  targetUid: target.uid,
                  speedPx: Math.min(340, Math.max(150, bat.item.speed * 28)),
                  accuracy: bat.item.accuracy,
                  missileName: bat.item.missileName,
                  systemName: bat.item.name,
                  systemMaxRange: bat.item.range,
                  systemMinAlt: bat.item.minAlt,
                  systemMaxAlt: bat.item.maxAlt,
                  color: assignedRole === 'DEFENDER' ? '#fbbf24' : '#fb7185',
                  alive: true,
                });
              }
            }
          }
        });

        // Move Flyers & Handle Impact
        sim.flyers.forEach((f) => {
          if (!f.alive) return;
          f.x += f.vx * dt;
          f.y += f.vy * dt;

          // If Attacker player flyer passes near enemy battery, suppress it!
          if (assignedRole === 'ATTACKER' && f.type.includes('CRUISE')) {
            const hitBat = sim.defBatteries.find((b) => b.hp > 0 && Math.hypot(b.xNorm * W - f.x, b.yNorm * H - f.y) < 18);
            if (hitBat) {
              hitBat.hp = Math.max(0, hitBat.hp - 60);
              sim.explosions.push({ x: f.x, y: f.y, radius: 3, maxRadius: 26, alpha: 1, color: '#f59e0b' });
            }
          }

          // Reached HQ Target
          if (Math.hypot(f.x - hqX, f.y - hqY) <= 22) {
            f.alive = false;
            const dmg = assignedRole === 'DEFENDER'
              ? Math.max(8, Math.round(90 / Math.max(3, sim.totalUnits)))
              : Math.max(12, Math.round(f.hp * 0.42));
            sim.hqHp = Math.max(0, sim.hqHp - dmg);
            sim.explosions.push({
              x: hqX,
              y: hqY,
              radius: 5,
              maxRadius: 34,
              alpha: 1,
              color: '#dc2626',
            });
          } else {
            // Draw realistic swept delta flyer vector on canvas
            const ang = Math.atan2(f.vy, f.vx);
            ctx.save();
            ctx.translate(f.x, f.y);
            ctx.rotate(ang);
            ctx.fillStyle = f.color;
            ctx.beginPath();
            ctx.moveTo(10, 0);
            ctx.lineTo(-7, 6);
            ctx.lineTo(-4, 0);
            ctx.lineTo(-7, -6);
            ctx.closePath();
            ctx.fill();
            ctx.restore();

            ctx.fillStyle = '#e4e4e7';
            ctx.font = '8px monospace';
            ctx.fillText(f.name.slice(0, 12), f.x - 16, f.y - 9);
          }
        });

        // Move SAM Interceptors & Evaluate @iades/shared Intercept Probability
        sim.interceptors.forEach((m) => {
          if (!m.alive) return;
          const target = sim.flyers.find((f) => f.uid === m.targetUid && f.alive);
          if (!target) {
            m.alive = false;
            return;
          }
          const dx = target.x - m.x;
          const dy = target.y - m.y;
          const dist = Math.hypot(dx, dy);
          if (dist <= 11) {
            m.alive = false;
            const pk = calculateInterceptionProbability({
              baseAccuracy: m.accuracy,
              targetSpeed: target.speedMach,
              interceptorSpeed: m.speedPx / 32,
              targetAltitude: 9000,
              systemMinAlt: m.systemMinAlt,
              systemMaxAlt: m.systemMaxAlt,
              targetRCS: target.rcs,
              weather: 'CLEAR',
              ecmLevel: 0.1,
              range: Math.max(8, dist * 2),
              systemMaxRange: m.systemMaxRange,
              targetType: target.type,
              systemName: m.systemName,
              missileName: m.missileName,
            });
            if (Math.random() <= Math.max(0.28, pk)) {
              target.hp -= 65;
              if (target.hp <= 0) {
                target.alive = false;
                sim.kills += 1;
              }
              sim.explosions.push({
                x: target.x,
                y: target.y,
                radius: 3,
                maxRadius: 24,
                alpha: 1,
                color: '#f59e0b',
              });
            }
          } else {
            m.x += (dx / dist) * m.speedPx * dt;
            m.y += (dy / dist) * m.speedPx * dt;
            ctx.strokeStyle = m.color;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(m.x, m.y);
            ctx.lineTo(m.x - (dx / dist) * 12, m.y - (dy / dist) * 12);
            ctx.stroke();
            ctx.fillStyle = '#fef3c7';
            ctx.beginPath();
            ctx.arc(m.x, m.y, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        });

        // Render Explosions
        for (let i = sim.explosions.length - 1; i >= 0; i--) {
          const ex = sim.explosions[i];
          ex.radius += dt * 45;
          ex.alpha -= dt * 1.45;
          if (ex.alpha <= 0) {
            sim.explosions.splice(i, 1);
          } else {
            ctx.strokeStyle = ex.color;
            ctx.globalAlpha = Math.max(0, ex.alpha);
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(ex.x, ex.y, ex.radius, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }

        // Draw HQ + Health Bar
        const hqPct = (sim.hqHp / sim.hqMaxHp) * 100;
        ctx.fillStyle = assignedRole === 'DEFENDER' ? '#22c55e' : '#dc2626';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.rect(hqX - 16, hqY - 16, 32, 32);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#18181b';
        ctx.fillRect(hqX - 24, hqY - 26, 48, 6);
        ctx.fillStyle = hqPct > 50 ? '#22c55e' : hqPct > 25 ? '#f59e0b' : '#dc2626';
        ctx.fillRect(hqX - 24, hqY - 26, (48 * hqPct) / 100, 6);

        // Compute Live Projected Score %
        const currentScore =
          assignedRole === 'DEFENDER'
            ? (sim.kills / Math.max(1, sim.totalUnits)) * 60 + hqPct * 0.4
            : (100 - hqPct) * 0.78 +
              ((sim.defBatteries.filter((b) => b.hp <= 0).length /
                Math.max(1, sim.defBatteries.length)) *
                22);

        if (now - lastHudSync > 140) {
          lastHudSync = now;
          setHudStats({
            elapsedSec: sim.elapsedSec,
            scorePct: Math.min(100, Math.round(currentScore)),
            hqHpPct: Math.round(hqPct),
            enemyNeutralized: sim.kills,
            enemyTotal: sim.totalUnits,
          });
        }

        const aliveFlyers = sim.flyers.filter((f) => f.alive).length;
        const allResolved = sim.spawnQueue.length === 0 && aliveFlyers === 0;
        if (!sim.finished && (allResolved || sim.hqHp <= 0 || sim.elapsedSec > 48)) {
          sim.finished = true;
          const finalPct =
            assignedRole === 'DEFENDER'
              ? sim.hqHp <= 0
                ? Math.min(25, Math.round((sim.kills / Math.max(1, sim.totalUnits)) * 35))
                : Math.round((sim.kills / Math.max(1, sim.totalUnits)) * 65 + hqPct * 0.35)
              : sim.hqHp <= 0
              ? 100
              : Math.round(currentScore);
          finalizeMission(finalPct);
        }
      }

      rafRef.current = requestAnimationFrame(renderFrame);
    };

    rafRef.current = requestAnimationFrame(renderFrame);
    return () => {
      active = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [activeLevel, assignedRole, battlePhase, deployedBatteries, queuedOffense, selectedBatteryIdToMove, selectedLane, speedMult, finalizeMission]);

  // Allow clicking canvas to reposition selected DEFENDER battery in PREP phase
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (battlePhase !== 'PREP' || assignedRole !== 'DEFENDER' || !selectedBatteryIdToMove) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const xNorm = Math.min(0.84, Math.max(0.14, (e.clientX - rect.left) / rect.width));
    const yNorm = Math.min(0.88, Math.max(0.12, (e.clientY - rect.top) / rect.height));
    setDeployedBatteries((prev) =>
      prev.map((b) => (b.uid === selectedBatteryIdToMove ? { ...b, xNorm, yNorm } : b))
    );
  };

  // Visible chapters for Candy-Crush S-Curve map
  const visibleLevels = useMemo(() => {
    if (selectedChapterFilter === 0) return CAMPAIGN_100_LEVELS;
    return CAMPAIGN_100_LEVELS.filter((l) => l.chapter === selectedChapterFilter);
  }, [selectedChapterFilter]);

  const frontierLevel = useMemo(
    () => CAMPAIGN_100_LEVELS[Math.max(0, Math.min(99, progress.highestUnlocked - 1))],
    [progress.highestUnlocked]
  );

  // ============================================================================
  // RENDER VIEW 1: 100-LEVEL CANDY-CRUSH PROGRESSION MAP
  // ============================================================================
  if (!activeLevel) {
    // Group levels into serpentine rows of 5 for true Candy-Crush winding node feel
    const rows: CampaignLevel[][] = [];
    for (let i = 0; i < visibleLevels.length; i += 5) {
      const slice = visibleLevels.slice(i, i + 5);
      rows.push(Math.floor(i / 5) % 2 === 1 ? [...slice].reverse() : slice);
    }

    return (
      <div className="min-h-[calc(100vh-3.5rem)] bg-[#0b0c0e] text-zinc-100 p-4 md:p-6 space-y-5">
        {/* Top Command Header */}
        <div className="rounded-2xl bg-[#121417]/95 border border-[#c8a96a]/25 p-5 shadow-2xl flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-[#c8a96a]/15 border border-[#c8a96a]/40 text-[10px] font-mono font-bold text-[#d4bc89] uppercase">
                100-STAGE TACTICAL CAMPAIGN
              </span>
              <span className="text-[11px] font-mono text-emerald-400 font-semibold">
                RANDOM DEFENDER / ATTACKER ROLES
              </span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-white">
              National Air Defence Escalation Map (Levels 1 – 100)
            </h1>
            <p className="text-xs text-zinc-400 max-w-2xl">
              Each operation randomly assigns you as Defender or Attacker. Purchase gear from the store within budget, win at least 30% (½ ★) to unlock the next level, or master 100% for 5 ★.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-center">
              <div className="text-[10px] font-mono text-zinc-400 uppercase">Total Stars</div>
              <div className="text-lg font-black text-[#d4bc89] font-mono">{totalStars} / 500 ★</div>
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-center">
              <div className="text-[10px] font-mono text-zinc-400 uppercase">Cleared</div>
              <div className="text-lg font-black text-emerald-400 font-mono">{completedCount} / 100</div>
            </div>
            <button
              type="button"
              onClick={() => handleEnterLevel(frontierLevel)}
              className="px-5 py-3 rounded-xl bg-gradient-to-b from-[#a32020] to-[#7c1616] hover:from-[#b92828] hover:to-[#901c1c] border border-red-400/35 text-white font-mono text-xs font-extrabold tracking-wider uppercase shadow-[0_8px_22px_rgba(153,27,27,0.4)] cursor-pointer transition-all"
            >
              PLAY FRONTIER LVL {frontierLevel.level} →
            </button>
          </div>
        </div>

        {/* Star Grading Rule Legend */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {[
            { pct: '100%', stars: '5 ★', cls: 'border-[#c8a96a]/50 text-[#e4cf9f] bg-[#c8a96a]/15' },
            { pct: '≥ 90%', stars: '4 ★', cls: 'border-[#c8a96a]/35 text-[#d4bc89] bg-[#16181d]' },
            { pct: '≥ 75%', stars: '3 ★', cls: 'border-emerald-500/35 text-emerald-300 bg-[#16181d]' },
            { pct: '≥ 60%', stars: '2 ★', cls: 'border-emerald-500/25 text-emerald-300 bg-[#16181d]' },
            { pct: '≥ 50%', stars: '1 ★', cls: 'border-zinc-700 text-zinc-200 bg-[#16181d]' },
            { pct: '≥ 30%', stars: '½ ★ PASS', cls: 'border-[#a6894e]/45 text-[#c8a96a] bg-[#16181d]' },
            { pct: '< 30%', stars: 'LOCKED (FAIL)', cls: 'border-red-500/45 text-red-400 bg-red-950/30' },
          ].map((rule) => (
            <div key={rule.pct} className={`px-3 py-2 rounded-xl border text-center font-mono ${rule.cls}`}>
              <div className="text-[10px] opacity-80">{rule.pct}</div>
              <div className="text-xs font-bold">{rule.stars}</div>
            </div>
          ))}
        </div>

        {/* Sector Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedChapterFilter(0)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold whitespace-nowrap cursor-pointer border ${
              selectedChapterFilter === 0
                ? 'bg-[#c8a96a]/20 text-[#d4bc89] border-[#c8a96a]/50'
                : 'bg-[#16181d] text-zinc-400 border-white/10 hover:text-white'
            }`}
          >
            All 100 Levels
          </button>
          {Array.from({ length: 10 }, (_, idx) => {
            const ch = idx + 1;
            const chStart = idx * 10 + 1;
            const chEnd = ch * 10;
            const chStars = CAMPAIGN_100_LEVELS.slice(idx * 10, idx * 10 + 10).reduce(
              (acc, l) => acc + (progress.records[l.level]?.stars || 0),
              0
            );
            return (
              <button
                key={ch}
                type="button"
                onClick={() => setSelectedChapterFilter(ch)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold whitespace-nowrap cursor-pointer border ${
                  selectedChapterFilter === ch
                    ? 'bg-[#c8a96a]/20 text-[#d4bc89] border-[#c8a96a]/50'
                    : 'bg-[#16181d] text-zinc-400 border-white/10 hover:text-white'
                }`}
              >
                S{ch} ({chStart}-{chEnd}) • {chStars}★
              </button>
            );
          })}
        </div>

        {/* Candy-Crush S-Curve Serpentine Node Map */}
        <div className="space-y-4">
          {rows.map((rowLevels, rIdx) => {
            const chapterHeader =
              rowLevels[0] && rowLevels.some((l) => l.level % 10 === 1)
                ? CAMPAIGN_100_LEVELS.find((l) => l.level === Math.floor((rowLevels[0].level - 1) / 10) * 10 + 1)
                : null;
            return (
              <div key={`row-${rIdx}`} className="space-y-3">
                {chapterHeader && (
                  <div className="flex items-center gap-3 pt-2">
                    <div className="px-3 py-1 rounded-full bg-[#c8a96a]/15 border border-[#c8a96a]/35 text-[11px] font-mono font-bold text-[#d4bc89] uppercase">
                      {chapterHeader.sectorCode} • {chapterHeader.chapterName}
                    </div>
                    <div className="flex-1 h-px bg-white/10" />
                  </div>
                )}

                <div className="relative grid grid-cols-2 sm:grid-cols-5 gap-3 p-3 rounded-2xl bg-[#121417]/80 border border-white/8">
                  {rowLevels.map((lvl) => {
                    const rec = progress.records[lvl.level];
                    const unlocked = lvl.level <= progress.highestUnlocked;
                    const isFrontier = lvl.level === progress.highestUnlocked;
                    return (
                      <button
                        key={lvl.level}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => handleEnterLevel(lvl)}
                        className={`relative p-3 rounded-2xl border text-left transition-all flex flex-col justify-between gap-2 ${
                          !unlocked
                            ? 'bg-zinc-900/40 border-zinc-800/80 opacity-55 cursor-not-allowed'
                            : isFrontier
                            ? 'bg-gradient-to-br from-[#c8a96a]/20 to-[#181a1f] border-[#c8a96a]/70 shadow-[0_0_24px_rgba(200,169,106,0.18)] cursor-pointer hover:scale-[1.02]'
                            : lvl.isBoss
                            ? 'bg-gradient-to-br from-red-950/45 to-[#121417] border-red-500/45 cursor-pointer hover:border-[#c8a96a]'
                            : 'bg-[#16181d]/90 border-white/12 cursor-pointer hover:border-[#c8a96a]/60 hover:bg-[#1b1e24]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-mono text-xs font-black ${
                              !unlocked
                                ? 'bg-zinc-800 text-zinc-500'
                                : isFrontier
                                ? 'bg-[#c8a96a] text-[#0b0c0e]'
                                : lvl.isBoss
                                ? 'bg-[#991b1b] text-white'
                                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            }`}
                          >
                            {lvl.level}
                          </span>
                          {!unlocked ? (
                            <span className="text-[10px] font-mono text-zinc-500 px-1.5 py-0.5 rounded bg-black/50 border border-zinc-800">
                              LOCKED
                            </span>
                          ) : (
                            <span className="text-[9.5px] font-mono font-bold px-1.5 py-0.5 rounded bg-black/45 border border-white/10 text-[#d4bc89]">
                              {lvl.isBoss ? 'BOSS' : lvl.tierLabel}
                            </span>
                          )}
                        </div>

                        <div>
                          <div className="text-xs font-bold text-white truncate">{lvl.title}</div>
                          <div className="text-[10px] font-mono text-zinc-400 truncate">
                            {lvl.airbaseName} • Diff {lvl.difficultyRating}/10
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-1 border-t border-white/8">
                          <StarRatingDisplay stars={rec?.stars || 0} size="sm" />
                          <span className="text-[10px] font-mono text-zinc-400">
                            {rec ? `${rec.bestScore}%` : unlocked ? 'READY' : '--'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ============================================================================
  // RENDER VIEW 2: IN-LEVEL TACTICAL STORE + 60FPS BATTLE STAGE
  // ============================================================================
  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[#0b0c0e] text-zinc-100 p-4 flex flex-col gap-4">
      {/* Top Level Control & Role Header */}
      <div className="rounded-2xl bg-[#121417]/95 border border-[#c8a96a]/25 p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveLevel(null);
              setBattlePhase('PREP');
            }}
            className="px-3 py-1.5 rounded-lg bg-[#181a1f] hover:bg-[#22252b] border border-white/12 text-xs font-mono text-zinc-300 cursor-pointer"
          >
            ← LEVEL MAP
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-[#d4bc89]">
                LEVEL {activeLevel.level} / 100
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-black border ${
                  assignedRole === 'DEFENDER'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50'
                    : 'bg-red-500/20 text-red-300 border-red-400/50'
                }`}
              >
                RANDOM ROLE: {assignedRole === 'DEFENDER' ? 'DEFENDER (AIR SHIELD)' : 'ATTACKER (OFFENSIVE RAID)'}
              </span>
            </div>
            <h2 className="text-base font-extrabold text-white">
              {activeLevel.title} — {activeLevel.airbaseName}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-xl bg-black/60 border border-[#c8a96a]/35">
            <div className="text-[9px] font-mono text-zinc-400 uppercase">Store Budget</div>
            <div className="text-sm font-black font-mono text-[#d4bc89]">${budgetLeft}M</div>
          </div>

          {battlePhase === 'PREP' && (
            <>
              <button
                type="button"
                onClick={handleAutoOutfitForce}
                className="px-3 py-2 rounded-xl bg-[#181a1f] hover:bg-[#22252b] border border-[#c8a96a]/35 text-xs font-mono text-[#d4bc89] cursor-pointer"
              >
                AUTO-BUY LOADOUT
              </button>
              <button
                type="button"
                onClick={handleStartBattle}
                disabled={
                  assignedRole === 'DEFENDER'
                    ? deployedBatteries.length === 0
                    : queuedOffense.length === 0
                }
                className="px-5 py-2.5 rounded-xl bg-gradient-to-b from-[#a32020] to-[#7c1616] hover:from-[#b92828] hover:to-[#901c1c] border border-red-400/35 disabled:opacity-40 text-white font-mono text-xs font-extrabold tracking-wider uppercase cursor-pointer"
              >
                {assignedRole === 'DEFENDER' ? 'ENGAGE DEFENSE' : 'LAUNCH STRIKE'}
              </button>
            </>
          )}

          {battlePhase === 'RUNNING' && (
            <div className="flex items-center gap-1.5">
              {([1, 2, 4] as const).map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSpeedMult(sp)}
                  className={`px-2.5 py-1.5 rounded-lg font-mono text-xs cursor-pointer border ${
                    speedMult === sp
                      ? 'bg-[#c8a96a] text-[#0b0c0e] border-[#d4bc89] font-bold'
                      : 'bg-[#181a1f] text-zinc-300 border-white/10'
                  }`}
                >
                  {sp}x
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Split: Left Equipment Store + Right 60FPS Radar Battlefield */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 flex-1">
        {/* LEFT: REAL EQUIPMENT STORE */}
        <div className="xl:col-span-4 rounded-2xl bg-[#121417]/95 border border-white/10 p-3.5 flex flex-col gap-3 max-h-[620px]">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-mono font-bold text-[#d4bc89] uppercase">
              {assignedRole === 'DEFENDER'
                ? 'Air Defence Store (76 Catalog)'
                : 'Offensive Strike Store (139 Catalog)'}
            </h3>
            <button
              type="button"
              onClick={() => setShowAllCatalog((v) => !v)}
              className="text-[10px] font-mono text-zinc-400 hover:text-[#d4bc89] cursor-pointer underline"
            >
              {showAllCatalog ? 'Affordable Only' : 'Show Full Catalog'}
            </button>
          </div>

          {/* Search & Category Filter */}
          <div className="space-y-2">
            <input
              type="text"
              value={storeSearch}
              onChange={(e) => setStoreSearch(e.target.value)}
              placeholder="Search equipment..."
              className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-white/12 text-xs text-white focus:outline-none focus:border-[#c8a96a]"
            />
            <div className="flex flex-wrap gap-1">
              {(assignedRole === 'DEFENDER'
                ? ['ALL', 'RADAR', 'SAM', 'CIWS']
                : ['ALL', 'FIGHTER', 'CRUISE', 'DRONE', 'BALLISTIC']
              ).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setStoreFilter(cat)}
                  className={`px-2 py-1 rounded text-[10px] font-mono cursor-pointer border ${
                    storeFilter === cat
                      ? 'bg-[#c8a96a]/20 text-[#d4bc89] border-[#c8a96a]/50'
                      : 'bg-[#181a1f] text-zinc-400 border-white/10'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {assignedRole === 'ATTACKER' && battlePhase === 'PREP' && (
            <div className="p-2 rounded-xl bg-black/50 border border-white/10 space-y-1">
              <div className="text-[10px] font-mono text-zinc-400">SELECT ATTACK VECTOR BEFORE BUYING:</div>
              <div className="grid grid-cols-3 gap-1">
                {[
                  { id: 0 as const, label: 'North High' },
                  { id: 1 as const, label: 'Center Direct' },
                  { id: 2 as const, label: 'South Low' },
                ].map((ln) => (
                  <button
                    key={ln.id}
                    type="button"
                    onClick={() => setSelectedLane(ln.id)}
                    className={`py-1 rounded text-[10px] font-mono cursor-pointer border ${
                      selectedLane === ln.id
                        ? 'bg-[#c8a96a]/20 text-[#e4cf9f] border-[#c8a96a]'
                        : 'bg-[#181a1f] text-zinc-400 border-white/10'
                    }`}
                  >
                    {ln.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Store Catalog Scroll List */}
          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
            {assignedRole === 'DEFENDER'
              ? visibleDefenseItems.slice(0, 45).map((item) => {
                  const canAfford = budgetLeft >= item.batteryCost;
                  return (
                    <div
                      key={item.id}
                      className="p-2 rounded-xl bg-white/[0.03] border border-white/8 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{item.name}</div>
                        <div className="text-[10px] font-mono text-zinc-400 truncate">
                          {item.roleType} • Rng {item.range}km • Pk {Math.round(item.accuracy * 100)}%
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!canAfford || battlePhase !== 'PREP'}
                        onClick={() => handleBuyDefense(item)}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-white font-mono text-[10.5px] font-bold shrink-0 cursor-pointer"
                      >
                        BUY ${item.batteryCost}M
                      </button>
                    </div>
                  );
                })
              : visibleOffenseItems.slice(0, 50).map((item) => {
                  const canAfford = budgetLeft >= item.cost;
                  return (
                    <div
                      key={item.id}
                      className="p-2 rounded-xl bg-white/[0.03] border border-white/8 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{item.name}</div>
                        <div className="text-[10px] font-mono text-zinc-400 truncate">
                          {item.type} • M{item.speed} • RCS {item.rcs}m²
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!canAfford || battlePhase !== 'PREP'}
                        onClick={() => handleBuyOffense(item)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#991b1b] hover:bg-[#b91c1c] disabled:bg-zinc-800 disabled:text-zinc-500 text-white font-mono text-[10.5px] font-bold shrink-0 cursor-pointer"
                      >
                        BUY ${item.cost}M
                      </button>
                    </div>
                  );
                })}
          </div>

          {/* Active Purchased Cart */}
          <div className="pt-2 border-t border-white/10 space-y-1 max-h-36 overflow-y-auto">
            <div className="text-[10px] font-mono text-zinc-400 uppercase">
              Deployed Assets ({assignedRole === 'DEFENDER' ? deployedBatteries.length : queuedOffense.length})
            </div>
            {assignedRole === 'DEFENDER'
              ? deployedBatteries.map((b) => (
                  <div
                    key={b.uid}
                    onClick={() => setSelectedBatteryIdToMove(b.uid)}
                    className={`px-2 py-1 rounded-lg border text-[10px] font-mono flex items-center justify-between cursor-pointer ${
                      selectedBatteryIdToMove === b.uid
                        ? 'bg-[#c8a96a]/15 border-[#c8a96a]/50 text-[#e4cf9f]'
                        : 'bg-black/40 border-white/8 text-zinc-300'
                    }`}
                  >
                    <span className="truncate">{b.item.name} (Click map to move)</span>
                    {battlePhase === 'PREP' && (
                      <button
                        type="button"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          handleRefundDefense(b.uid);
                        }}
                        className="text-red-400 hover:text-red-300 ml-2 shrink-0 cursor-pointer"
                      >
                        REFUND
                      </button>
                    )}
                  </div>
                ))
              : queuedOffense.map((o) => (
                  <div
                    key={o.uid}
                    className="px-2 py-1 rounded-lg bg-black/40 border border-white/8 text-[10px] font-mono text-zinc-300 flex items-center justify-between"
                  >
                    <span className="truncate">
                      [L{o.lane + 1}] {o.item.name}
                    </span>
                    {battlePhase === 'PREP' && (
                      <button
                        type="button"
                        onClick={() => handleRefundOffense(o.uid)}
                        className="text-red-400 hover:text-red-300 ml-2 shrink-0 cursor-pointer"
                      >
                        REFUND
                      </button>
                    )}
                  </div>
                ))}
          </div>
        </div>

        {/* RIGHT: TACTICAL BATTLEFIELD CANVAS & LIVE METRICS */}
        <div className="xl:col-span-8 flex flex-col gap-3">
          {/* Live Telemetry Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-xl bg-[#121417]/95 border border-white/10">
              <div className="text-[10px] font-mono text-zinc-400">MISSION SCORE</div>
              <div className="text-xl font-black font-mono text-[#d4bc89]">
                {hudStats.scorePct}%
              </div>
            </div>
            <div className="p-3 rounded-xl bg-zinc-950/90 border border-white/10">
              <div className="text-[10px] font-mono text-zinc-400">
                {assignedRole === 'DEFENDER' ? 'ALLIED HQ HP' : 'OPFOR HQ HP'}
              </div>
              <div className="text-xl font-black font-mono text-emerald-400">
                {hudStats.hqHpPct}%
              </div>
            </div>
            <div className="p-3 rounded-xl bg-zinc-950/90 border border-white/10">
              <div className="text-[10px] font-mono text-zinc-400">
                {assignedRole === 'DEFENDER' ? 'THREATS DOWN' : 'PASS GATE'}
              </div>
              <div className="text-xl font-black font-mono text-white">
                {assignedRole === 'DEFENDER'
                  ? `${hudStats.enemyNeutralized} / ${hudStats.enemyTotal || activeLevel.aiAttackPackage.reduce((s, a) => s + a.count, 0)}`
                  : '≥ 30% (½★)'}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-zinc-950/90 border border-white/10">
              <div className="text-[10px] font-mono text-zinc-400">ELAPSED TIME</div>
              <div className="text-xl font-black font-mono text-zinc-200">
                {hudStats.elapsedSec.toFixed(1)}s
              </div>
            </div>
          </div>

          {/* 60FPS HTML5 Radar Engagement Field */}
          <div className="relative rounded-2xl overflow-hidden border border-[#c8a96a]/25 bg-[#0b0c0e] shadow-2xl">
            <canvas
              ref={canvasRef}
              width={880}
              height={500}
              onClick={handleCanvasClick}
              className="w-full h-auto block cursor-crosshair"
            />

            {/* DEBRIEF MODAL OVERLAY */}
            {battlePhase === 'DEBRIEF' && debriefResult && (
              <div className="absolute inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
                <div className="max-w-md w-full rounded-2xl bg-[#121417] border border-[#c8a96a]/40 p-6 text-center space-y-4 shadow-2xl">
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
                          ? `Sector cleared! Level ${debriefResult.newlyUnlockedLevel} is now unlocked.`
                          : 'Level cleared! Advance or optimize loadout for 5 ★.'
                        : 'Under 30% minimum rating — Not permitted to advance to the next level. Adjust your store purchases and retry!'}
                    </p>
                  </div>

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
