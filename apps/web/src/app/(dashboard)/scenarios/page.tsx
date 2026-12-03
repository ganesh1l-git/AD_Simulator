'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

interface ScenarioDef {
  id: string;
  name: string;
  region: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD' | 'EXTREME';
  description: string;
  budget: number;
  downloads: number;
  rating: number;
  author: string;
  date: string;
}

const DEMO_SCENARIOS: ScenarioDef[] = [
  {
    id: 'scen-1',
    name: 'Western Frontier Saturation',
    region: 'Punjab Sector',
    difficulty: 'HARD',
    description: 'Defend forward airfields against simultaneous drone swarms and 400km ballistic salvoes.',
    budget: 2800,
    downloads: 1245,
    rating: 4.8,
    author: 'AirCmd_Vikram',
    date: '2025-11-12',
  },
  {
    id: 'scen-2',
    name: 'Himalayan Stealth Shield',
    region: 'Ladakh LAC',
    difficulty: 'EXTREME',
    description: 'High-altitude stealth penetration under severe terrain radar masking and Mach-10 gliders.',
    budget: 3500,
    downloads: 892,
    rating: 4.9,
    author: 'TAC_Squadron9',
    date: '2026-01-20',
  },
  {
    id: 'scen-3',
    name: 'Littoral Sea-Skim Watch',
    region: 'Kutch Littoral',
    difficulty: 'MEDIUM',
    description: 'Combined Arudhra radar + Barak-8 naval barrier defeating sea-skimming anti-ship missiles.',
    budget: 1950,
    downloads: 678,
    rating: 4.6,
    author: 'WesternNavalC2',
    date: '2026-02-02',
  },
  {
    id: 'scen-4',
    name: 'NCR Inner Shield Grid',
    region: 'Capital Perimeter',
    difficulty: 'MEDIUM',
    description: 'Establish NASAMS-II + Akash Prime inner dome around strategic heartland bunkers.',
    budget: 2400,
    downloads: 1542,
    rating: 4.7,
    author: 'HQ_Defence',
    date: '2026-01-14',
  },
  {
    id: 'scen-5',
    name: 'Swarm Gauntlet Survival',
    region: 'Rajasthan Desert',
    difficulty: 'HARD',
    description: 'Neutralize 50+ low-RCS loitering munitions using C-RAM guns and SHORAD VSHORADS.',
    budget: 1400,
    downloads: 2110,
    rating: 4.9,
    author: 'Academy_AI',
    date: '2026-02-18',
  },
];

const STORAGE_KEY_SCENARIOS = 'iades_custom_scenarios_v2';

export default function ScenariosPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [tab, setTab] = useState<'BROWSE' | 'CREATE'>('BROWSE');
  const [scenarios, setScenarios] = useState<ScenarioDef[]>(DEMO_SCENARIOS);
  const [filterDiff, setFilterDiff] = useState<string>('ALL');
  const [statusMsg, setStatusMsg] = useState<string>('');

  // Custom Scenario Builder Form
  const [customName, setCustomName] = useState('Eastern Siliguri Fortress');
  const [customRegion, setCustomRegion] = useState('Siliguri Corridor');
  const [customDifficulty, setCustomDifficulty] = useState<ScenarioDef['difficulty']>('HARD');
  const [customBudget, setCustomBudget] = useState(2400);
  const [customDesc, setCustomDesc] = useState(
    'Multi-layer IADS exercise combining Akash Prime, Barak-8, and S-400 batteries.'
  );

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SCENARIOS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setScenarios([...parsed, ...DEMO_SCENARIOS]);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const persistCustom = (customOnly: ScenarioDef[]) => {
    try {
      localStorage.setItem(STORAGE_KEY_SCENARIOS, JSON.stringify(customOnly));
    } catch {
      // ignore
    }
  };

  const handlePlayScenario = (scen: ScenarioDef) => {
    try {
      localStorage.setItem('iades_active_scenario', JSON.stringify(scen));
    } catch {
      // ignore
    }
    router.push(`/simulation/new?scenario=${encodeURIComponent(scen.id)}&budget=${scen.budget}`);
  };

  const handleExportScenario = (scen: ScenarioDef) => {
    const blob = new Blob([JSON.stringify(scen, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${scen.id}-${scen.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg(`Exported "${scen.name}" JSON package.`);
  };

  const handleImportJson = async (file: File) => {
    try {
      const txt = await file.text();
      const parsed = JSON.parse(txt);
      const imported: ScenarioDef = {
        id: `custom-${Date.now()}`,
        name: String(parsed.name || file.name.replace(/\.json$/i, '')),
        region: String(parsed.region || 'Custom Sector'),
        difficulty: ['EASY', 'MEDIUM', 'HARD', 'EXTREME'].includes(parsed.difficulty)
          ? parsed.difficulty
          : 'HARD',
        description: String(parsed.description || 'Imported tactical JSON mission.'),
        budget: Number(parsed.budget || 2000),
        downloads: 1,
        rating: 5.0,
        author: 'Commander_Local',
        date: new Date().toISOString().slice(0, 10),
      };
      const updatedCustom = [
        imported,
        ...scenarios.filter((s) => s.id.startsWith('custom-')),
      ];
      persistCustom(updatedCustom);
      setScenarios([imported, ...scenarios]);
      setStatusMsg(`Imported "${imported.name}" successfully.`);
      setTab('BROWSE');
    } catch {
      setStatusMsg('Invalid JSON file format — check schema.');
    }
  };

  const handleSaveCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    const created: ScenarioDef = {
      id: `custom-${Date.now()}`,
      name: customName.trim(),
      region: customRegion.trim() || 'Custom Theater',
      difficulty: customDifficulty,
      description: customDesc.trim() || 'Custom commander briefing.',
      budget: Math.max(200, Number(customBudget) || 2000),
      downloads: 1,
      rating: 5.0,
      author: 'Commander_Local',
      date: new Date().toISOString().slice(0, 10),
    };
    const customOnly = [created, ...scenarios.filter((s) => s.id.startsWith('custom-'))];
    persistCustom(customOnly);
    setScenarios([created, ...scenarios]);
    setStatusMsg(`Saved scenario "${created.name}". Click PLAY to deploy.`);
    setTab('BROWSE');
  };

  const filteredScenarios = scenarios.filter(
    (s) => filterDiff === 'ALL' || s.difficulty === filterDiff
  );

  return (
    <div className="space-y-5 text-zinc-100">
      <div className="rounded-2xl bg-[#121417]/95 border border-[#c8a96a]/25 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Tactical Scenarios Workshop</h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Launch preset strategic defense/strike scenarios directly into 3D Simulation, export mission JSONs, or author your own operations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('BROWSE')}
            className={`px-4 py-2 rounded-xl font-mono text-xs font-bold border cursor-pointer ${
              tab === 'BROWSE'
                ? 'bg-[#c8a96a] text-[#0b0c0e] border-[#d4bc89]'
                : 'bg-[#181a1f] text-zinc-300 border-white/10'
            }`}
          >
            BROWSE ({scenarios.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('CREATE')}
            className={`px-4 py-2 rounded-xl font-mono text-xs font-bold border cursor-pointer ${
              tab === 'CREATE'
                ? 'bg-[#c8a96a] text-[#0b0c0e] border-[#d4bc89]'
                : 'bg-[#181a1f] text-zinc-300 border-white/10'
            }`}
          >
            + CREATE SCENARIO
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleImportJson(f);
            }}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 rounded-xl bg-[#181a1f] hover:bg-[#22252b] border border-[#c8a96a]/35 text-[#d4bc89] font-mono text-xs font-bold cursor-pointer"
          >
            IMPORT JSON
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="px-4 py-2 rounded-xl bg-emerald-500/12 border border-emerald-500/30 text-xs font-mono text-emerald-300">
          {statusMsg}
        </div>
      )}

      {tab === 'BROWSE' ? (
        <div className="space-y-4">
          <div className="flex items-center gap-1.5">
            {['ALL', 'EASY', 'MEDIUM', 'HARD', 'EXTREME'].map((df) => (
              <button
                key={df}
                type="button"
                onClick={() => setFilterDiff(df)}
                className={`px-3 py-1 rounded-lg font-mono text-xs border cursor-pointer ${
                  filterDiff === df
                    ? 'bg-[#c8a96a]/20 text-[#d4bc89] border-[#c8a96a]/50'
                    : 'bg-[#181a1f] text-zinc-400 border-white/10'
                }`}
              >
                {df}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredScenarios.map((scen) => (
              <div
                key={scen.id}
                className="rounded-2xl bg-[#121417]/95 border border-white/10 hover:border-[#c8a96a]/45 p-4 flex flex-col justify-between gap-4 transition-all"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono text-[#d4bc89] font-bold uppercase">
                      {scen.region}
                    </span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                        scen.difficulty === 'EXTREME'
                          ? 'bg-red-500/15 text-red-300 border-red-500/35'
                          : scen.difficulty === 'HARD'
                          ? 'bg-[#c8a96a]/15 text-[#d4bc89] border-[#c8a96a]/35'
                          : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                      }`}
                    >
                      {scen.difficulty}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white">{scen.name}</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">{scen.description}</p>
                </div>

                <div className="space-y-3 pt-2 border-t border-white/8">
                  <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                    <span>Budget: <strong className="text-[#d4bc89]">${scen.budget}M</strong></span>
                    <span>Author: {scen.author}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handlePlayScenario(scen)}
                      className="py-2 rounded-xl bg-gradient-to-b from-[#a32020] to-[#7c1616] hover:from-[#b92828] hover:to-[#901c1c] border border-red-400/35 text-white font-mono text-xs font-black cursor-pointer"
                    >
                      ▶ PLAY MISSION
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExportScenario(scen)}
                      className="py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/12 text-zinc-200 font-mono text-xs font-semibold cursor-pointer"
                    >
                      EXPORT JSON
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSaveCustom}
          className="max-w-2xl rounded-2xl bg-zinc-950/90 border border-white/12 p-6 space-y-4"
        >
          <h2 className="text-base font-bold text-white">Author New Tactical Scenario</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">Mission Name</label>
              <input
                type="text"
                required
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">Theater Region</label>
              <input
                type="text"
                required
                value={customRegion}
                onChange={(e) => setCustomRegion(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">Difficulty</label>
              <select
                value={customDifficulty}
                onChange={(e) => setCustomDifficulty(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-white/15 text-xs text-white"
              >
                <option value="EASY">EASY</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HARD">HARD</option>
                <option value="EXTREME">EXTREME</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">War Chest Budget ($M)</label>
              <input
                type="number"
                min={200}
                max={20000}
                value={customBudget}
                onChange={(e) => setCustomBudget(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">Briefing</label>
            <textarea
              rows={3}
              value={customDesc}
              onChange={(e) => setCustomDesc(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
            />
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#c8a96a] hover:bg-[#d4bc89] text-[#0b0c0e] font-mono text-xs font-black uppercase cursor-pointer"
          >
            SAVE SCENARIO TO WORKSHOP
          </button>
        </form>
      )}
    </div>
  );
}
