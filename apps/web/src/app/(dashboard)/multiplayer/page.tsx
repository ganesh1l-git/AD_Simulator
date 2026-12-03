'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { connectSocket, disconnectSocket } from '@/lib/socket';
import {
  DEFENSE_STORE_CATALOG,
  OFFENSE_STORE_CATALOG,
} from '@/components/campaign/Campaign100LevelsData';
import { calculateInterceptionProbability } from '@iades/shared';

interface RoomEntry {
  id: string;
  name: string;
  mode: '1V1' | '2V2' | '5V5';
  players: number;
  maxPlayers: number;
  status: 'WAITING' | 'IN_GAME';
  pingMs: number;
}

const DEFAULT_ROOMS: RoomEntry[] = [
  { id: 'ALPHA7', name: 'Punjab Corridor 1v1', mode: '1V1', players: 1, maxPlayers: 2, status: 'WAITING', pingMs: 18 },
  { id: 'BRAVO3', name: 'Ladakh Coalition 2v2', mode: '2V2', players: 2, maxPlayers: 4, status: 'WAITING', pingMs: 26 },
  { id: 'SIKKIM9', name: 'Siliguri Shield 5v5', mode: '5V5', players: 6, maxPlayers: 10, status: 'WAITING', pingMs: 32 },
];

export default function MultiplayerPage() {
  const [socketConnected, setSocketConnected] = useState(false);
  const [rooms, setRooms] = useState<RoomEntry[]>(DEFAULT_ROOMS);
  const [activeRoom, setActiveRoom] = useState<{
    roomCode: string;
    name: string;
    mode: string;
    role: 'DEFENDER' | 'ATTACKER';
    ready: boolean;
  } | null>(null);

  const [newRoomName, setNewRoomName] = useState('Western Sector Skirmish');
  const [newRoomMode, setNewRoomMode] = useState<'1V1' | '2V2' | '5V5'>('1V1');
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [statusNote, setStatusNote] = useState<string>('');

  // Live Match Chat & Arena State
  const [chatLog, setChatLog] = useState<{ sender: string; text: string; time: string }[]>([]);
  const [chatDraft, setChatDraft] = useState('');
  const [inArena, setInArena] = useState(false);
  const [budgetM, setBudgetM] = useState(1400);
  const [myScore, setMyScore] = useState(0);
  const [aiScore, setAiScore] = useState(0);
  const [enemyBaseHp, setEnemyBaseHp] = useState(100);
  const [myBaseHp, setMyBaseHp] = useState(100);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const arenaRef = useRef<{
    alliedSam: { x: number; y: number; name: string; range: number; acc: number; cd: number }[];
    hostileSam: { x: number; y: number; name: string; range: number; acc: number; cd: number }[];
    missiles: { x: number; y: number; vx: number; vy: number; fromPlayer: boolean; name: string; speedMach: number; hp: number }[];
    interceptors: { x: number; y: number; tx: number; ty: number; speed: number; fromPlayer: boolean; acc: number; alive: boolean }[];
    blasts: { x: number; y: number; r: number; alpha: number; color: string }[];
    aiTick: number;
  }>({
    alliedSam: [
      { x: 145, y: 145, name: 'S-400 Regiment', range: 170, acc: 0.85, cd: 0 },
      { x: 170, y: 290, name: 'Akash Prime', range: 120, acc: 0.78, cd: 0 },
    ],
    hostileSam: [
      { x: 675, y: 145, name: 'HQ-9P Battery', range: 160, acc: 0.72, cd: 0 },
      { x: 650, y: 290, name: 'LY-80 Battery', range: 115, acc: 0.68, cd: 0 },
    ],
    missiles: [],
    interceptors: [],
    blasts: [],
    aiTick: 0,
  });

  useEffect(() => {
    const sock = connectSocket();
    const onConnect = () => setSocketConnected(true);
    const onDisconnect = () => setSocketConnected(false);

    const onLobbyUpdate = (payload: any) => {
      if (payload?.roomCode) {
        setActiveRoom((prev) => ({
          roomCode: payload.roomCode,
          name: payload.name || prev?.name || `Room ${payload.roomCode}`,
          mode: payload.mode || prev?.mode || '1V1',
          role: prev?.role || 'DEFENDER',
          ready: prev?.ready || false,
        }));
      }
    };

    const onChat = (msg: any) => {
      if (!msg?.message) return;
      setChatLog((prev) => [
        ...prev.slice(-24),
        {
          sender: String(msg.sender || 'Commander').slice(0, 10),
          text: String(msg.message),
          time: new Date().toLocaleTimeString([], { hour12: false, minute: '2-digit', second: '2-digit' }),
        },
      ]);
    };

    const onThreatLaunched = (data: any) => {
      const a = arenaRef.current;
      a.missiles.push({
        x: 740,
        y: 90 + Math.random() * 240,
        vx: -115,
        vy: 0,
        fromPlayer: false,
        name: data?.threatId || 'OPFOR Salvo',
        speedMach: 3.2,
        hp: 65,
      });
    };

    sock.on('connect', onConnect);
    sock.on('disconnect', onDisconnect);
    sock.on('lobby:update', onLobbyUpdate);
    sock.on('chat:message', onChat);
    sock.on('game:threat_launched', onThreatLaunched);

    return () => {
      sock.off('connect', onConnect);
      sock.off('disconnect', onDisconnect);
      sock.off('lobby:update', onLobbyUpdate);
      sock.off('chat:message', onChat);
      sock.off('game:threat_launched', onThreatLaunched);
      disconnectSocket();
    };
  }, []);

  const enterMatchRoom = useCallback(
    (code: string, name: string, mode: string, role: 'DEFENDER' | 'ATTACKER' = 'DEFENDER') => {
      setActiveRoom({ roomCode: code, name, mode, role, ready: false });
      setStatusNote(`Connected to C2 Room ${code}`);
      setInArena(false);
      setMyBaseHp(100);
      setEnemyBaseHp(100);
      setMyScore(0);
      setAiScore(0);
      setBudgetM(1400);
      setChatLog([
        {
          sender: 'C2-NET',
          text: `Joined tactical war room ${code} (${mode}). Toggle READY or launch live arena.`,
          time: new Date().toLocaleTimeString([], { hour12: false, minute: '2-digit', second: '2-digit' }),
        },
      ]);
    },
    []
  );

  const handleCreateRoom = () => {
    const cleanName = newRoomName.trim() || 'Tactical Operations';
    const generatedCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    const sock = connectSocket();
    sock.emit('lobby:create', { name: cleanName, mode: newRoomMode, scenarioId: 'custom' });

    const newEntry: RoomEntry = {
      id: generatedCode,
      name: cleanName,
      mode: newRoomMode,
      players: 1,
      maxPlayers: newRoomMode === '1V1' ? 2 : newRoomMode === '2V2' ? 4 : 10,
      status: 'WAITING',
      pingMs: 14,
    };
    setRooms((prev) => [newEntry, ...prev]);
    enterMatchRoom(generatedCode, cleanName, newRoomMode);
  };

  const handleJoinRoom = (room: RoomEntry, role: 'DEFENDER' | 'ATTACKER' = 'DEFENDER') => {
    const sock = connectSocket();
    sock.emit('lobby:join', room.id);
    enterMatchRoom(room.id, room.name, room.mode, role);
  };

  const handleJoinByCode = () => {
    const code = joinCodeInput.trim().toUpperCase();
    if (!code) return;
    const existing = rooms.find((r) => r.id === code);
    if (existing) {
      handleJoinRoom(existing);
    } else {
      const sock = connectSocket();
      sock.emit('lobby:join', code);
      enterMatchRoom(code, `Private Lobby ${code}`, '1V1');
    }
    setJoinCodeInput('');
  };

  const handleToggleReady = () => {
    if (!activeRoom) return;
    const sock = connectSocket();
    sock.emit('lobby:ready', activeRoom.roomCode);
    setActiveRoom((prev) => (prev ? { ...prev, ready: !prev.ready } : null));
  };

  const handleLeaveRoom = () => {
    if (activeRoom) {
      connectSocket().emit('lobby:leave', activeRoom.roomCode);
    }
    setActiveRoom(null);
    setInArena(false);
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatDraft.trim() || !activeRoom) return;
    const msg = chatDraft.trim();
    connectSocket().emit('chat:message', { roomCode: activeRoom.roomCode, message: msg });
    setChatLog((prev) => [
      ...prev.slice(-24),
      {
        sender: 'YOU',
        text: msg,
        time: new Date().toLocaleTimeString([], { hour12: false, minute: '2-digit', second: '2-digit' }),
      },
    ]);
    setChatDraft('');
  };

  const handleDeployDefenseInMatch = (sysIdx: number) => {
    const item = DEFENSE_STORE_CATALOG[sysIdx % DEFENSE_STORE_CATALOG.length];
    if (!item || budgetM < item.batteryCost) return;
    setBudgetM((b) => Math.max(0, b - item.batteryCost));
    const x = 110 + Math.random() * 140;
    const y = 70 + Math.random() * 280;
    arenaRef.current.alliedSam.push({
      x,
      y,
      name: item.name.slice(0, 14),
      range: Math.min(200, Math.max(85, item.range * 0.55)),
      acc: item.accuracy,
      cd: 0,
    });
    if (activeRoom) {
      connectSocket().emit('game:place_system', {
        roomCode: activeRoom.roomCode,
        systemId: item.id,
        x,
        y,
      });
    }
  };

  const handleLaunchSalvoInMatch = (offIdx: number) => {
    const item = OFFENSE_STORE_CATALOG[offIdx % OFFENSE_STORE_CATALOG.length];
    if (!item || budgetM < item.cost) return;
    setBudgetM((b) => Math.max(0, b - item.cost));
    const startY = 85 + Math.random() * 250;
    const targetY = 210;
    const targetX = 765;
    const dx = targetX - 75;
    const dy = targetY - startY;
    const dist = Math.hypot(dx, dy) || 1;
    const spd = Math.min(200, 75 + item.speed * 14);
    arenaRef.current.missiles.push({
      x: 75,
      y: startY,
      vx: (dx / dist) * spd,
      vy: (dy / dist) * spd,
      fromPlayer: true,
      name: item.name,
      speedMach: item.speed,
      hp: item.hp,
    });
    if (activeRoom) {
      connectSocket().emit('game:launch_threat', {
        roomCode: activeRoom.roomCode,
        threatId: item.id,
        entryPoint: { x: 75, y: startY },
      });
    }
  };

  // Live 60fps C2 Arena Loop when launched
  useEffect(() => {
    if (!inArena) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let last = performance.now();
    let syncTs = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const a = arenaRef.current;
      const W = canvas.width;
      const H = canvas.height;

      a.aiTick += dt;
      // AI Challenger launches periodic counter-salvo
      if (a.aiTick > 3.4) {
        a.aiTick = 0;
        const y0 = 70 + Math.random() * 280;
        const dx = 65 - 755;
        const dy = 210 - y0;
        const d = Math.hypot(dx, dy) || 1;
        a.missiles.push({
          x: 755,
          y: y0,
          vx: (dx / d) * 110,
          vy: (dy / d) * 110,
          fromPlayer: false,
          name: 'OPFOR Strike',
          speedMach: 2.8,
          hp: 60,
        });
      }

      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(245,158,11,0.08)';
      for (let gx = 0; gx <= W; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = 0; gy <= H; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }

      // HQ Bases
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(42, 194, 32, 32);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(746, 194, 32, 32);

      // SAM batteries shoot incoming opposing missiles
      [...a.alliedSam.map((s) => ({ ...s, friendly: true })), ...a.hostileSam.map((s) => ({ ...s, friendly: false }))].forEach(
        (bat, idx) => {
          const orig = bat.friendly ? a.alliedSam[idx] : a.hostileSam[idx - a.alliedSam.length];
          if (orig) orig.cd = Math.max(0, orig.cd - dt);

          ctx.strokeStyle = bat.friendly ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)';
          ctx.beginPath();
          ctx.arc(bat.x, bat.y, bat.range, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = bat.friendly ? '#22c55e' : '#ef4444';
          ctx.beginPath();
          ctx.arc(bat.x, bat.y, 6, 0, Math.PI * 2);
          ctx.fill();

          if (orig && orig.cd <= 0) {
            const target = a.missiles.find(
              (m) => m.hp > 0 && m.fromPlayer !== bat.friendly && Math.hypot(m.x - bat.x, m.y - bat.y) <= bat.range
            );
            if (target) {
              orig.cd = 1.1;
              a.interceptors.push({
                x: bat.x,
                y: bat.y,
                tx: target.x,
                ty: target.y,
                speed: 240,
                fromPlayer: bat.friendly,
                acc: bat.acc,
                alive: true,
              });
            }
          }
        }
      );

      // Move Missiles
      a.missiles.forEach((m) => {
        if (m.hp <= 0) return;
        m.x += m.vx * dt;
        m.y += m.vy * dt;

        // Check intercept collisions
        a.interceptors.forEach((ic) => {
          if (ic.alive && ic.fromPlayer !== m.fromPlayer && Math.hypot(ic.x - m.x, ic.y - m.y) < 12) {
            ic.alive = false;
            const pk = calculateInterceptionProbability({
              baseAccuracy: ic.acc,
              targetSpeed: m.speedMach,
              interceptorSpeed: 6,
              targetAltitude: 8000,
              systemMinAlt: 10,
              systemMaxAlt: 25000,
              targetRCS: 0.4,
              weather: 'CLEAR',
              ecmLevel: 0.1,
              range: 40,
              systemMaxRange: 180,
              targetType: 'CRUISE',
            });
            if (Math.random() <= Math.max(0.35, pk)) {
              m.hp = 0;
              a.blasts.push({ x: m.x, y: m.y, r: 4, alpha: 1, color: '#f59e0b' });
              if (ic.fromPlayer) setMyScore((s) => s + 25);
              else setAiScore((s) => s + 25);
            }
          }
        });

        // Base impacts
        if (m.hp > 0 && m.fromPlayer && m.x >= 742) {
          m.hp = 0;
          a.blasts.push({ x: 760, y: 210, r: 6, alpha: 1, color: '#22c55e' });
          setEnemyBaseHp((h) => Math.max(0, h - 12));
          setMyScore((s) => s + 100);
        } else if (m.hp > 0 && !m.fromPlayer && m.x <= 78) {
          m.hp = 0;
          a.blasts.push({ x: 60, y: 210, r: 6, alpha: 1, color: '#dc2626' });
          setMyBaseHp((h) => Math.max(0, h - 12));
          setAiScore((s) => s + 100);
        } else if (m.hp > 0) {
          ctx.fillStyle = m.fromPlayer ? '#fbbf24' : '#ef4444';
          ctx.beginPath();
          ctx.arc(m.x, m.y, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Move Interceptors
      a.interceptors.forEach((ic) => {
        if (!ic.alive) return;
        const dx = ic.tx - ic.x;
        const dy = ic.ty - ic.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 6) {
          ic.alive = false;
        } else {
          ic.x += (dx / dist) * ic.speed * dt;
          ic.y += (dy / dist) * ic.speed * dt;
          ctx.fillStyle = ic.fromPlayer ? '#4ade80' : '#f87171';
          ctx.beginPath();
          ctx.arc(ic.x, ic.y, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      for (let i = a.blasts.length - 1; i >= 0; i--) {
        const b = a.blasts[i];
        b.r += dt * 42;
        b.alpha -= dt * 1.5;
        if (b.alpha <= 0) a.blasts.splice(i, 1);
        else {
          ctx.strokeStyle = b.color;
          ctx.globalAlpha = b.alpha;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }

      if (now - syncTs > 350 && activeRoom) {
        syncTs = now;
        connectSocket().emit('game:state_update', { roomCode: activeRoom.roomCode, score: myScore });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inArena, activeRoom, myScore]);

  return (
    <div className="space-y-5 text-zinc-100">
      {/* Header Banner */}
      <div className="rounded-2xl bg-[#121417]/95 border border-[#c8a96a]/25 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                socketConnected ? 'bg-emerald-400 shadow-[0_0_8px_#22c55e]' : 'bg-[#c8a96a]'
              }`}
            />
            <span className="text-[11px] font-mono font-bold text-[#d4bc89] uppercase tracking-wider">
              {socketConnected ? 'SOCKET.IO C2 SERVER LIVE' : 'LOCAL C2 SKIRMISH NODE ACTIVE'}
            </span>
          </div>
          <h1 className="text-2xl font-black text-white">Multiplayer Command &amp; Control Lobby</h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Create or join a live combat room, coordinate via Socket.IO command chat, deploy SAM shields, and launch competitive strikes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={joinCodeInput}
            onChange={(e) => setJoinCodeInput(e.target.value)}
            placeholder="Room code (e.g. ALPHA7)"
            className="px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs font-mono text-white uppercase focus:outline-none focus:border-[#c8a96a]"
          />
          <button
            type="button"
            onClick={handleJoinByCode}
            className="px-4 py-2 rounded-xl bg-[#c8a96a] hover:bg-[#d4bc89] text-[#0b0c0e] font-mono text-xs font-extrabold cursor-pointer"
          >
            JOIN BY CODE
          </button>
        </div>
      </div>

      {statusNote && (
        <div className="px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-mono text-emerald-300">
          {statusNote}
        </div>
      )}

      {/* Room View or Server Browser */}
      {activeRoom ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* Left Room Control & Tactical Actions */}
          <div className="xl:col-span-4 rounded-2xl bg-[#121417]/95 border border-white/12 p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <div className="text-[10px] font-mono text-[#d4bc89]">ROOM CODE: {activeRoom.roomCode}</div>
                <div className="text-base font-bold text-white">{activeRoom.name}</div>
              </div>
              <button
                type="button"
                onClick={handleLeaveRoom}
                className="px-3 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-500/40 text-red-300 text-xs font-mono cursor-pointer"
              >
                LEAVE
              </button>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-black/50 border border-white/10">
              <div>
                <div className="text-[10px] font-mono text-zinc-400">OPERATIONAL BUDGET</div>
                <div className="text-lg font-black text-[#d4bc89] font-mono">${budgetM}M</div>
              </div>
              <button
                type="button"
                onClick={handleToggleReady}
                className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold border cursor-pointer ${
                  activeRoom.ready
                    ? 'bg-emerald-500 text-zinc-950 border-emerald-400'
                    : 'bg-[#181a1f] text-zinc-200 border-white/15 hover:border-[#c8a96a]'
                }`}
              >
                {activeRoom.ready ? 'READY CHECKED ✓' : 'MARK READY'}
              </button>
            </div>

            {!inArena ? (
              <button
                type="button"
                onClick={() => setInArena(true)}
                className="w-full py-3 rounded-xl bg-gradient-to-b from-[#a32020] to-[#7c1616] hover:from-[#b92828] hover:to-[#901c1c] border border-red-400/35 text-white font-mono text-xs font-black tracking-wider uppercase cursor-pointer"
              >
                LAUNCH LIVE MULTIPLAYER ARENA →
              </button>
            ) : (
              <div className="space-y-2">
                <div className="text-[10px] font-mono text-emerald-400 uppercase font-bold">
                  Deploy Defenses / Launch Salvos
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleDeployDefenseInMatch(0)}
                    className="p-2 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-[10px] font-mono text-emerald-200 cursor-pointer"
                  >
                    + Deploy SAM Battery
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLaunchSalvoInMatch(0)}
                    className="p-2 rounded-lg bg-[#c8a96a]/15 hover:bg-[#c8a96a]/25 border border-[#c8a96a]/35 text-[10px] font-mono text-[#e4cf9f] cursor-pointer"
                  >
                    Launch Ballistic Strike
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLaunchSalvoInMatch(4)}
                    className="p-2 rounded-lg bg-[#991b1b]/20 hover:bg-[#991b1b]/35 border border-red-500/35 text-[10px] font-mono text-red-200 cursor-pointer"
                  >
                    Launch Cruise Salvo
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLaunchSalvoInMatch(12)}
                    className="p-2 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-500/35 text-[10px] font-mono text-red-200 cursor-pointer"
                  >
                    Launch Fighter Raid
                  </button>
                </div>
              </div>
            )}

            {/* Live Room Comms */}
            <div className="rounded-xl bg-black/50 border border-white/10 p-3 space-y-2">
              <div className="text-[10px] font-mono text-zinc-400 uppercase">Encrypted C2 Channel</div>
              <div className="h-36 overflow-y-auto space-y-1 text-[11px] font-mono pr-1">
                {chatLog.map((c, idx) => (
                  <div key={idx}>
                    <span className="text-zinc-500">[{c.time}] </span>
                    <span className="text-[#d4bc89] font-bold">{c.sender}: </span>
                    <span className="text-zinc-200">{c.text}</span>
                  </div>
                ))}
              </div>
              <form onSubmit={handleSendChat} className="flex gap-1.5">
                <input
                  type="text"
                  value={chatDraft}
                  onChange={(e) => setChatDraft(e.target.value)}
                  placeholder="Transmit order..."
                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#181a1f] border border-white/10 text-xs text-white focus:outline-none focus:border-[#c8a96a]"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-[#c8a96a] hover:bg-[#d4bc89] text-[#0b0c0e] font-mono text-xs font-bold cursor-pointer"
                >
                  SEND
                </button>
              </form>
            </div>
          </div>

          {/* Right Live Arena Canvas */}
          <div className="xl:col-span-8 rounded-2xl bg-[#121417]/95 border border-[#c8a96a]/25 p-4 flex flex-col gap-3">
            <div className="grid grid-cols-4 gap-2 text-center font-mono">
              <div className="p-2 rounded-xl bg-black/50 border border-white/10">
                <div className="text-[9px] text-zinc-400">ALLIED BASE HP</div>
                <div className="text-lg font-black text-emerald-400">{myBaseHp}%</div>
              </div>
              <div className="p-2 rounded-xl bg-black/50 border border-white/10">
                <div className="text-[9px] text-zinc-400">ALLIED SCORE</div>
                <div className="text-lg font-black text-[#d4bc89]">{myScore}</div>
              </div>
              <div className="p-2 rounded-xl bg-black/50 border border-white/10">
                <div className="text-[9px] text-zinc-400">OPFOR BASE HP</div>
                <div className="text-lg font-black text-red-400">{enemyBaseHp}%</div>
              </div>
              <div className="p-2 rounded-xl bg-black/50 border border-white/10">
                <div className="text-[9px] text-zinc-400">OPFOR SCORE</div>
                <div className="text-lg font-black text-zinc-200">{aiScore}</div>
              </div>
            </div>

            {inArena ? (
              <canvas
                ref={canvasRef}
                width={820}
                height={420}
                className="w-full h-auto rounded-xl border border-white/10 bg-[#0b0c0e]"
              />
            ) : (
              <div className="flex-1 min-h-[360px] rounded-xl bg-black/45 border border-white/10 flex flex-col items-center justify-center p-6 text-center space-y-3">
                <div className="text-sm font-mono font-bold text-[#d4bc89]">
                  WAITING TO LAUNCH C2 ENGAGEMENT
                </div>
                <p className="text-xs text-zinc-400 max-w-md">
                  Click &ldquo;Launch Live Multiplayer Arena&rdquo; on the left to deploy SAM batteries and exchange real-time ballistic/cruise strikes.
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Active Rooms Browser */}
          <div className="lg:col-span-8 rounded-2xl bg-[#121417]/95 border border-white/10 p-4 space-y-3">
            <h2 className="text-xs font-mono font-bold text-[#d4bc89] uppercase tracking-wider">
              Active Tactical Operations Rooms
            </h2>
            <div className="space-y-2">
              {rooms.map((rm) => (
                <div
                  key={rm.id}
                  className="p-3.5 rounded-xl bg-black/45 border border-white/8 hover:border-[#c8a96a]/35 flex flex-wrap items-center justify-between gap-3 transition-all"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#c8a96a]/15 text-[#d4bc89] border border-[#c8a96a]/30">
                        {rm.id}
                      </span>
                      <span className="text-sm font-bold text-white">{rm.name}</span>
                    </div>
                    <div className="text-[11px] font-mono text-zinc-400 mt-1">
                      Mode: {rm.mode} • Players: {rm.players}/{rm.maxPlayers} • Ping: {rm.pingMs} ms
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleJoinRoom(rm, 'DEFENDER')}
                      className="px-3.5 py-1.5 rounded-lg bg-[#3b6638] hover:bg-[#4b8047] text-white font-mono text-xs font-bold cursor-pointer"
                    >
                      JOIN DEFEND
                    </button>
                    <button
                      type="button"
                      onClick={() => handleJoinRoom(rm, 'ATTACKER')}
                      className="px-3.5 py-1.5 rounded-lg bg-[#991b1b] hover:bg-[#b91c1c] text-white font-mono text-xs font-bold cursor-pointer"
                    >
                      JOIN ATTACK
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Create Custom Match */}
          <div className="lg:col-span-4 rounded-2xl bg-[#121417]/95 border border-white/10 p-4 space-y-3">
            <h2 className="text-xs font-mono font-bold text-[#d4bc89] uppercase tracking-wider">
              Host New Combat Room
            </h2>
            <div className="space-y-2.5">
              <div>
                <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                  Operation Name
                </label>
                <input
                  type="text"
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/12 text-xs text-white focus:outline-none focus:border-[#c8a96a]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                  Combat Scale
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['1V1', '2V2', '5V5'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setNewRoomMode(m)}
                      className={`py-2 rounded-lg font-mono text-xs font-bold border cursor-pointer ${
                        newRoomMode === m
                          ? 'bg-[#c8a96a] text-[#0b0c0e] border-[#d4bc89]'
                          : 'bg-[#181a1f] text-zinc-400 border-white/10'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={handleCreateRoom}
                className="w-full py-2.5 rounded-xl bg-gradient-to-b from-[#a32020] to-[#7c1616] hover:from-[#b92828] hover:to-[#901c1c] border border-red-400/35 text-white font-mono text-xs font-black uppercase cursor-pointer"
              >
                CREATE &amp; OPEN ROOM
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
