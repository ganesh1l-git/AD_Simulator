'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import mergedDefenders from '../simulation/new/merged_defence_catalog.json';
import mergedAttackers from '../simulation/new/merged_threat_catalog.json';
import { getEquipmentImageUrl } from './equipmentImages';
import { getThreatRealRangeKm } from './threatCatalogData';
import { resolveSystemNarrative } from './systemNarratives';
import ForceStructurePanel from './ForceStructurePanel';
import ThreatCatalogPanel from './ThreatCatalogPanel';

const COUNTRY_FILTER_META: { code: string; name: string; flag: string }[] = [
  { code: 'india', name: 'India', flag: '🇮🇳' },
  { code: 'pakistan', name: 'Pakistan', flag: '🇵🇰' },
  { code: 'usa', name: 'USA', flag: '🇺🇸' },
  { code: 'china', name: 'China', flag: '🇨🇳' },
  { code: 'russia', name: 'Russia', flag: '🇷🇺' },
  { code: 'israel', name: 'Israel', flag: '🇮🇱' },
  { code: 'uk', name: 'UK', flag: '🇬🇧' },
  { code: 'france', name: 'France', flag: '🇫🇷' },
  { code: 'germany', name: 'Germany', flag: '🇩🇪' },
  { code: 'japan', name: 'Japan', flag: '🇯🇵' },
  { code: 'south_korea', name: 'South Korea', flag: '🇰🇷' },
  { code: 'generic', name: 'Generic', flag: '🌐' },
];

const getCountryName = (c: string): string => {
  const mapping: Record<string, string> = {
    'india': 'India',
    'pakistan': 'Pakistan',
    'usa': 'USA',
    'china': 'China',
    'russia': 'Russia',
    'japan': 'Japan',
    'south_korea': 'South Korea',
    'uk': 'UK',
    'france': 'France',
    'germany': 'Germany',
    'israel': 'Israel',
    'generic': 'Generic'
  };
  return mapping[c.toLowerCase()] || c.charAt(0).toUpperCase() + c.slice(1);
};

const getCategoryLabel = (cat: string): string => {
  return cat.replace('_', ' ');
};

export default function EncyclopediaPage() {
  const [activeTab, setActiveTab] = useState<'defenders' | 'attackers' | 'structure' | 'threats' | 'munitions'>('defenders');
  const [search, setSearch] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [selectedItem, setSelectedItem] = useState<any | null>(null);
  const [selectedMunition, setSelectedMunition] = useState<any | null>(null);
  const [imgErrors, setImgErrors] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    if (tab === 'defenders' || tab === 'attackers' || tab === 'structure' || tab === 'threats' || tab === 'munitions') {
      setActiveTab(tab);
    }
  }, []);

  const handleImgError = useCallback((name: string) => {
    setImgErrors(prev => {
      const next = new Set(prev);
      next.add(name);
      return next;
    });
  }, []);

  // 1. Process and Merge Defenders
  const defendersList = useMemo(() => {
    return mergedDefenders.map((sys: any) => {
      const details = resolveSystemNarrative(sys.name, sys.country, sys.category, {
        rangeKm: sys.range,
        ammo: sys.defaultAmmo,
        radarRangeKm: sys.radarRange,
      });

      const missiles = (sys.missileOptions || []).map((m: any) => ({
        name: m.name,
        type: sys.missileName === m.name ? 'Primary Interceptor' : 'Secondary Interceptor',
        range: `${m.range} km`,
        speed: `Mach ${m.speed}`,
        cost: `$${m.cost} Million`,
        guidance: sys.category === 'RADAR' ? 'N/A' : (m.range > 100 ? 'Active Radar / Inerital' : 'Active/Passive RF Homing'),
        accuracy: `${Math.round(m.accuracy * 100)}%`,
        warhead: m.range > 200 ? '180 kg Blast-Frag' : '60 kg HE-Frag',
        description: m.description
      }));

      const composition = (sys.composition || []).map((c: any) => ({
        name: c.name,
        type: c.type,
        qty: `${c.qty} units`,
        description: `Dedicated tactical component of the ${sys.name} regiment.`
      }));

      return {
        id: sys.id,
        name: sys.name,
        category: getCategoryLabel(sys.category),
        rawCategory: sys.category,
        rawCountry: (sys.country || 'generic').toLowerCase(),
        country: getCountryName(sys.country),
        cost: `$${sys.batteryCost}M (Battery Base)`,
        description: details.description,
        history: details.history,
        achievements: details.achievements,
        breakthrough: details.breakthrough,
        isIndian: sys.country === 'india',
        composition,
        missiles
      };
    });
  }, []);

  // 2. Process and Merge Attackers (Threat platforms)
  const attackersList = useMemo(() => {
    return mergedAttackers.map((t: any) => {
      const realRangeKm = getThreatRealRangeKm(t.name, t.type);
      const details = resolveSystemNarrative(t.name, t.country, t.type, {
        rangeKm: realRangeKm,
        speedMach: t.speed,
      });

      const payloadCarriage = (t.weaponsCatalog || []).map((w: any) => 
        `${w.name} (Max: ${w.maxQty} units, Range: ${w.range}km, Mach ${w.speed})`
      );

      return {
        id: t.id,
        name: t.name,
        category: t.type,
        rawCategory: t.type,
        rawCountry: (t.country || 'generic').toLowerCase(),
        country: getCountryName(t.country),
        cost: `$${t.cost}M (Base Unit)`,
        description: details.description,
        history: details.history,
        achievements: details.achievements,
        breakthrough: details.breakthrough,
        speed: `Mach ${t.speed}`,
        rcsProfile: `${t.rcs} m²`,
        range: `${realRangeKm} km`,
        payloadCapacity: t.maxSlots ? `${t.maxSlots} Payload Slots` : 'Internal Payload Only',
        payloadCarriage: payloadCarriage.length > 0 ? payloadCarriage : ['N/A (Built-in Warhead / Munition)'],
        guidance: t.type === 'BALLISTIC' ? 'INS + Satellite Guidance' : 'Laser / EO Tracker / Radar Terminal',
        warhead: t.type === 'BALLISTIC' ? '500 - 1000 kg warhead capability' : '200 - 450 kg warhead capability',
        isIndian: t.country === 'india'
      };
    });
  }, []);

  // 3. Process and Merge Munitions
  const munitionsList = useMemo(() => {
    const list: any[] = [];
    const names = new Set<string>();

    // Extract interceptor missiles
    mergedDefenders.forEach((sys: any) => {
      (sys.missileOptions || []).forEach((m: any) => {
        if (!names.has(m.name)) {
          names.add(m.name);
          list.push({
            name: m.name,
            type: `${sys.name.split(' ')[0]} Interceptor`,
            range: `${m.range} km`,
            speed: `Mach ${m.speed}`,
            cost: `$${m.cost}M`,
            guidance: m.range > 100 ? 'Active Radar + INS' : 'Active RF / IR Terminal Homing',
            accuracy: `${Math.round(m.accuracy * 100)}%`,
            warhead: m.range > 200 ? '180 kg Blast-Frag' : '60 kg HE-Frag',
            description: m.description || `High-speed surface-to-air interceptor.`
          });
        }
      });
    });

    // Extract payloads carried by aircraft
    mergedAttackers.forEach((t: any) => {
      (t.weaponsCatalog || []).forEach((w: any) => {
        if (!names.has(w.name)) {
          names.add(w.name);
          list.push({
            name: w.name,
            type: `${t.name.split(' ')[0]} Payload`,
            range: `${w.range} km`,
            speed: `Mach ${w.speed}`,
            cost: `$${w.cost}M`,
            guidance: w.name.includes('AMRAAM') || w.name.includes('PL-15') ? 'AESA Radar Active Seeker' : 'Laser / GPS + INS',
            accuracy: `${Math.round(w.accuracy * 100)}%`,
            warhead: w.range > 100 ? '250 kg HE' : '45 kg HE-Frag',
            description: `Air-launched tactical strike weapon carried by ${t.name}.`
          });
        }
      });
    });

    return list;
  }, []);

  const activeCatalogCountryOptions = useMemo(() => {
    const source = activeTab === 'defenders' ? defendersList : activeTab === 'attackers' ? attackersList : [];
    const counts = new Map<string, number>();
    source.forEach(item => {
      counts.set(item.rawCountry, (counts.get(item.rawCountry) || 0) + 1);
    });
    const knownCodes = new Set(COUNTRY_FILTER_META.map(c => c.code));
    const options = COUNTRY_FILTER_META
      .filter(c => (counts.get(c.code) || 0) > 0)
      .map(c => ({ ...c, count: counts.get(c.code) || 0 }));
    counts.forEach((count, code) => {
      if (!knownCodes.has(code)) {
        options.push({ code, name: getCountryName(code), flag: '🏳️', count });
      }
    });
    return { total: source.length, options };
  }, [activeTab, defendersList, attackersList]);

  const filteredDefenders = useMemo(() => {
    const q = search.toLowerCase();
    return defendersList.filter(sys =>
      (selectedCountry === 'all' || sys.rawCountry === selectedCountry) &&
      (sys.name.toLowerCase().includes(q) ||
        sys.country.toLowerCase().includes(q) ||
        sys.category.toLowerCase().includes(q))
    );
  }, [search, selectedCountry, defendersList]);

  const filteredAttackers = useMemo(() => {
    const q = search.toLowerCase();
    return attackersList.filter(sys =>
      (selectedCountry === 'all' || sys.rawCountry === selectedCountry) &&
      (sys.name.toLowerCase().includes(q) ||
        sys.country.toLowerCase().includes(q) ||
        sys.category.toLowerCase().includes(q))
    );
  }, [search, selectedCountry, attackersList]);

  const filteredMunitions = useMemo(() => {
    const q = search.toLowerCase();
    return munitionsList.filter(m => 
      m.name.toLowerCase().includes(q) || 
      m.type.toLowerCase().includes(q) ||
      m.guidance.toLowerCase().includes(q)
    );
  }, [search, munitionsList]);

  return (
    <div className="space-y-4">
      {/* Header Panel */}
      <div className="card p-4">
        <h1 className="text-base font-bold text-[#cbd5e1] tracking-wide uppercase font-mono">Military Encyclopedia</h1>
        <p className="text-[11px] text-[#475569] font-mono mt-0.5">
          Comprehensive defense intelligence registry — hardware assets, specifications, operational histories, and engineering breakthroughs
        </p>
      </div>

      {/* Tabs and Search */}
      <div className="card p-3 flex flex-wrap gap-3 items-center justify-between">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'defenders', label: 'DEFENDER SYSTEMS' },
            { id: 'attackers', label: 'ATTACKER PLATFORMS' },
            { id: 'structure', label: 'FORCE STRUCTURE' },
            { id: 'threats', label: 'THREAT CATALOG' },
            { id: 'munitions', label: 'MUNITIONS & PAYLOADS' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                setSearch('');
                setSelectedCountry('all');
              }}
              className={`px-3 py-1.5 text-[11px] font-mono font-bold transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#c8a96a]/15 text-[#d4bc89] border border-[#c8a96a]/40'
                  : 'text-[#64748b] hover:text-[#94a3b8]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder={`Filter ${activeTab} database...`}
          className="input-field max-w-xs text-[11px] py-1.5 font-mono"
        />
      </div>

      {/* COUNTRY FILTER BAR FOR DEFENDERS & ATTACKERS */}
      {(activeTab === 'defenders' || activeTab === 'attackers') && (
        <div className="card p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[9px] font-mono text-[#64748b] uppercase tracking-[0.06em]">
              FILTER BY NATION ({activeTab === 'defenders' ? filteredDefenders.length : filteredAttackers.length} SYSTEMS DISPLAYED)
            </span>
            {(selectedCountry !== 'all' || search.trim() !== '') && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCountry('all');
                  setSearch('');
                }}
                className="text-[9px] font-mono font-bold text-[#94a3b8] hover:text-white uppercase tracking-wider px-2 py-0.5 border border-[rgba(148,163,184,0.2)] hover:border-[rgba(148,163,184,0.4)] transition-colors"
              >
                Reset Filter
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCountry('all')}
              className={`px-2.5 py-1 text-[10px] font-mono font-bold transition-colors flex items-center gap-1.5 border ${
                selectedCountry === 'all'
                  ? activeTab === 'attackers'
                    ? 'bg-[#dc2626]/15 text-[#f87171] border-[#dc2626]/45'
                    : 'bg-[#c8a96a]/15 text-[#d4bc89] border-[#c8a96a]/45'
                  : 'bg-[#0b0c0e] text-[#64748b] border-[rgba(148,163,184,0.12)] hover:text-[#cbd5e1] hover:border-[rgba(148,163,184,0.28)]'
              }`}
            >
              <span>ALL COUNTRIES</span>
              <span className="text-[9px] opacity-80">{activeCatalogCountryOptions.total}</span>
            </button>
            {activeCatalogCountryOptions.options.map(c => {
              const isSelected = selectedCountry === c.code;
              return (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => setSelectedCountry(isSelected ? 'all' : c.code)}
                  className={`px-2.5 py-1 text-[10px] font-mono font-bold transition-colors flex items-center gap-1.5 border ${
                    isSelected
                      ? activeTab === 'attackers'
                        ? 'bg-[#dc2626]/15 text-[#f87171] border-[#dc2626]/45'
                        : 'bg-[#c8a96a]/15 text-[#d4bc89] border-[#c8a96a]/45'
                      : 'bg-[#0b0c0e] text-[#94a3b8] border-[rgba(148,163,184,0.12)] hover:text-white hover:border-[rgba(148,163,184,0.28)]'
                  }`}
                >
                  <span>{c.flag}</span>
                  <span>{c.name.toUpperCase()}</span>
                  <span className="text-[9px] opacity-70">{c.count}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* DEFENDERS TAB */}
      {activeTab === 'defenders' && (
        filteredDefenders.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredDefenders.map(sys => (
            <div
              key={sys.id}
              onClick={() => setSelectedItem(sys)}
              className="card perf-card card-interactive p-0 flex flex-col justify-between hover:border-[#c8a96a]/35 overflow-hidden"
            >
              {/* Equipment Image */}
              <div className="relative w-full h-[160px] bg-[#0b0c0e] overflow-hidden">
                {!imgErrors.has(sys.id || sys.name) ? (
                  <img
                    src={getEquipmentImageUrl(sys.name, sys.rawCategory, sys.country)}
                    alt={sys.name}
                    className="w-full h-full object-contain p-1.5 transition-transform duration-500 hover:scale-105"
                    onError={() => handleImgError(sys.id || sys.name)}
                    decoding="async"
                  />
                ) : (
                  <img
                    src={getEquipmentImageUrl('', sys.rawCategory)}
                    alt={sys.name}
                    className="w-full h-full object-contain p-1.5"
                    decoding="async"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0c0eee] via-transparent to-transparent" />
                <span className="absolute top-2 right-2 badge badge-green text-[9px]">{sys.category}</span>
                {sys.isIndian && (
                  <span className="absolute top-2 left-2 px-1.5 py-0.5 text-[8px] font-mono font-bold bg-[#c8a96a]/15 text-[#d4bc89] border border-[#c8a96a]/35">
                    🇮🇳 INDIAN
                  </span>
                )}
              </div>
              <div className="p-4 flex flex-col flex-1 justify-between">
                <div>
                  <h3 className="text-[12px] font-bold text-white font-mono mb-1">{sys.name}</h3>
                  <div className="text-[10px] text-[#64748b] font-mono mb-2">{sys.country} • Cost: {sys.cost}</div>
                  <p className="text-[11px] text-[#94a3b8] line-clamp-2 mb-3 leading-relaxed font-sans">{sys.description}</p>
                </div>
                <button className="w-full py-1.5 bg-[#181a1f] text-[#d4bc89] text-[9px] font-mono font-bold tracking-wider hover:bg-[#c8a96a]/15 border border-[#c8a96a]/25">
                  VIEW SPECIFICATIONS & COMPOSITION
                </button>
              </div>
            </div>
          ))}
        </div>
        ) : (
          <div className="card p-8 text-center text-[11px] font-mono text-[#64748b] space-y-2">
            <div>No air defence systems match the selected nation or search filter.</div>
            <button
              type="button"
              onClick={() => { setSelectedCountry('all'); setSearch(''); }}
              className="px-3 py-1 bg-[#181a1f] text-[#d4bc89] border border-[#c8a96a]/30 text-[10px] font-bold"
            >
              SHOW ALL DEFENDER SYSTEMS
            </button>
          </div>
        )
      )}

      {/* ATTACKERS TAB */}
      {activeTab === 'attackers' && (
        filteredAttackers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredAttackers.map(sys => (
            <div
              key={sys.id}
              onClick={() => setSelectedItem(sys)}
              className="card perf-card card-interactive p-0 flex flex-col justify-between hover:border-[rgba(220,38,38,0.2)] overflow-hidden"
            >
              {/* Equipment Image */}
              <div className="relative w-full h-[160px] bg-[#0b0c0e] overflow-hidden">
                {!imgErrors.has(sys.id || sys.name) ? (
                  <img
                    src={getEquipmentImageUrl(sys.name, sys.rawCategory, sys.country)}
                    alt={sys.name}
                    className="w-full h-full object-contain p-1.5 transition-transform duration-500 hover:scale-105"
                    onError={() => handleImgError(sys.id || sys.name)}
                    decoding="async"
                  />
                ) : (
                  <img
                    src={getEquipmentImageUrl('', sys.rawCategory)}
                    alt={sys.name}
                    className="w-full h-full object-contain p-1.5"
                    decoding="async"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0c0eee] via-transparent to-transparent" />
                <span className="absolute top-2 right-2 badge badge-red text-[9px]">{sys.category}</span>
                {sys.isIndian && (
                  <span className="absolute top-2 left-2 px-1.5 py-0.5 text-[8px] font-mono font-bold bg-[#c8a96a]/15 text-[#d4bc89] border border-[#c8a96a]/35">
                    🇮🇳 INDIAN
                  </span>
                )}
              </div>
              <div className="p-4 flex flex-col flex-1 justify-between">
                <div>
                  <h3 className="text-[12px] font-bold text-white font-mono mb-1">{sys.name}</h3>
                  <div className="text-[10px] text-[#64748b] font-mono mb-2">{sys.country} • Max Velocity: {sys.speed}</div>
                  <p className="text-[11px] text-[#94a3b8] line-clamp-2 mb-3 leading-relaxed font-sans">{sys.description}</p>
                </div>
                <button className="w-full py-1.5 bg-[#18181b] text-[#dc2626] text-[9px] font-mono font-bold tracking-wider hover:bg-[rgba(220,38,38,0.06)] border border-[rgba(220,38,38,0.12)]">
                  VIEW PLATFORM CARRIAGE DETAILS
                </button>
              </div>
            </div>
          ))}
        </div>
        ) : (
          <div className="card p-8 text-center text-[11px] font-mono text-[#64748b] space-y-2">
            <div>No offensive platforms or missiles match the selected nation or search filter.</div>
            <button
              type="button"
              onClick={() => { setSelectedCountry('all'); setSearch(''); }}
              className="px-3 py-1 bg-[#18181b] text-[#f87171] border border-[#dc2626]/30 text-[10px] font-bold"
            >
              SHOW ALL ATTACKER PLATFORMS
            </button>
          </div>
        )
      )}

      {/* MUNITIONS TAB */}
      {activeTab === 'munitions' && (
        <div className="card overflow-hidden">
          <table className="data-table">
            <thead>
              <tr>
                <th>Designation</th>
                <th>Classification</th>
                <th>Velocity</th>
                <th>Range Envelope</th>
                <th>Guidance Type</th>
                <th>Accuracy</th>
                <th>Est. Unit Cost</th>
              </tr>
            </thead>
            <tbody>
              {filteredMunitions.map((m, i) => (
                <tr key={i} className="hover:bg-[rgba(148,163,184,0.02)] cursor-pointer" onClick={() => setSelectedMunition(m)}>
                  <td className="font-bold text-white font-mono">{m.name}</td>
                  <td><span className="badge badge-amber text-[9px]">{m.type}</span></td>
                  <td className="font-mono text-[11px]">{m.speed}</td>
                  <td className="font-mono text-[11px]">{m.range}</td>
                  <td className="text-[11px] text-[#94a3b8] font-mono">{m.guidance}</td>
                  <td className="font-mono text-[#4ade80] text-[11px] font-bold">{m.accuracy}</td>
                  <td className="font-mono text-[#d4bc89] text-[11px] font-bold">{m.cost}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* FORCE STRUCTURE TAB */}
      {activeTab === 'structure' && <ForceStructurePanel search={search} />}

      {/* THREAT CATALOG TAB */}
      {activeTab === 'threats' && <ThreatCatalogPanel search={search} />}

      {/* DETAILED DIALOG MODAL */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedItem(null)}>
          <div className="card p-0 max-w-2xl w-full max-h-[85vh] overflow-y-auto animate-fade-in-up" onClick={e => e.stopPropagation()}>
            {/* Hero Image */}
            <div className="relative w-full h-[220px] bg-[#0b0c0e] overflow-hidden">
              {!imgErrors.has((selectedItem.id || selectedItem.name) + '_modal') ? (
                <img
                  src={getEquipmentImageUrl(selectedItem.name, selectedItem.rawCategory, selectedItem.country)}
                  alt={selectedItem.name}
                  className="w-full h-full object-contain p-2"
                  onError={() => handleImgError((selectedItem.id || selectedItem.name) + '_modal')}
                  decoding="async"
                />
              ) : (
                <img
                  src={getEquipmentImageUrl('', selectedItem.rawCategory)}
                  alt={selectedItem.name}
                  className="w-full h-full object-contain p-2"
                  decoding="async"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0c0e] via-[#0b0c0e66] to-transparent" />
              <button
                onClick={() => setSelectedItem(null)}
                className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center bg-black/50 backdrop-blur-sm text-[#94a3b8] hover:text-white hover:bg-black/70 transition-colors font-mono text-sm rounded-sm border border-[rgba(148,163,184,0.1)]"
              >
                ✕
              </button>
              <div className="absolute bottom-3 left-4 right-4">
                <h2 className="text-[16px] font-bold text-white font-mono uppercase tracking-wider drop-shadow-lg">{selectedItem.name}</h2>
                <p className="text-[10px] text-[#94a3b8] font-mono mt-0.5 drop-shadow-lg">{selectedItem.country} • Est. Cost: {selectedItem.cost}</p>
              </div>
            </div>

            <div className="p-5 space-y-4">
            {/* Description */}
            <div>
              <span className="text-[9px] font-mono text-[#475569] uppercase tracking-[0.05em]">SYSTEM DESCRIPTION</span>
              <p className="text-[11px] text-[#cbd5e1] leading-relaxed mt-1 font-sans">{selectedItem.description}</p>
            </div>

            {/* Flight parameters for attackers */}
            {selectedItem.speed && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-[#0b0c0e] border border-[rgba(148,163,184,0.06)] p-3 font-mono text-[10px]">
                {[
                  ['Maximum Speed', selectedItem.speed],
                  ['RCS Signature', selectedItem.rcsProfile ?? 'N/A'],
                  ['Operational Range', selectedItem.range ?? 'N/A'],
                  ['Payload Capacity', selectedItem.payloadCapacity ?? 'N/A']
                ].map(([label, val]) => (
                  <div key={label}>
                    <div className="text-[8px] text-[#475569] uppercase tracking-[0.05em]">{label}</div>
                    <div className="text-[#cbd5e1] font-bold mt-0.5">{val}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Operational History, Breakthroughs, and Achievements */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono text-[10px] border-t border-[rgba(148,163,184,0.04)] pt-3">
              <div>
                <div className="text-[8px] text-[#475569] uppercase tracking-[0.05em] font-bold text-white">OPERATIONAL HISTORY</div>
                <p className="text-[#94a3b8] leading-relaxed mt-1 text-[9px] font-sans">{selectedItem.history}</p>
              </div>
              <div>
                <div className="text-[8px] text-[#475569] uppercase tracking-[0.05em] font-bold text-white">OPERATIONAL ACHIEVEMENTS</div>
                <p className="text-[#94a3b8] leading-relaxed mt-1 text-[9px] font-sans">{selectedItem.achievements}</p>
              </div>
              <div>
                <div className="text-[8px] text-[#475569] uppercase tracking-[0.05em] font-bold text-white">TECHNICAL BREAKTHROUGH</div>
                <p className="text-[#94a3b8] leading-relaxed mt-1 text-[9px] font-sans">{selectedItem.breakthrough}</p>
              </div>
            </div>

            {/* Composition Section */}
            {selectedItem.composition && selectedItem.composition.length > 0 && (
              <div className="space-y-1.5 border-t border-[rgba(148,163,184,0.04)] pt-3 font-mono text-[10px]">
                <h4 className="text-[8px] text-[#475569] uppercase tracking-[0.05em] font-bold text-white">Regiment / Battery System Composition</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {selectedItem.composition.map((comp: any, i: number) => (
                    <div key={i} className="p-2 bg-[#0b0c0e] border border-[rgba(148,163,184,0.06)]">
                      <div className="flex justify-between items-center font-bold text-[#cbd5e1]">
                        <span>{comp.name}</span>
                        <span className="text-[#4ade80]">{comp.qty}</span>
                      </div>
                      <div className="text-[9px] text-[#64748b] mt-0.5">{comp.type}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Ammo options */}
            {selectedItem.missiles && selectedItem.missiles.length > 0 && (
              <div className="space-y-1.5 border-t border-[rgba(148,163,184,0.04)] pt-3 font-mono text-[10px]">
                <h4 className="text-[8px] text-[#475569] uppercase tracking-[0.05em] font-bold text-white">Canisterized Interceptor Ammo Configurations</h4>
                <div className="space-y-2">
                  {selectedItem.missiles.map((mis: any, i: number) => (
                    <div key={i} className="p-2 bg-[#0b0c0e] border border-[rgba(148,163,184,0.06)]">
                      <div className="flex justify-between text-[#cbd5e1] font-bold mb-1">
                        <span>{mis.name} — {mis.type}</span>
                        <span className="text-[#d4bc89]">{mis.cost}</span>
                      </div>
                      <div className="grid grid-cols-4 gap-2 text-[9px] text-[#64748b] mb-1.5">
                        <div>Range: <span className="text-[#cbd5e1]">{mis.range}</span></div>
                        <div>Velocity: <span className="text-[#cbd5e1]">{mis.speed}</span></div>
                        <div>Guidance: <span className="text-[#cbd5e1] truncate">{mis.guidance}</span></div>
                        <div>Accuracy: <span className="text-[#4ade80] font-bold">{mis.accuracy}</span></div>
                      </div>
                      <p className="text-[9px] text-[#94a3b8] font-sans leading-relaxed border-t border-[rgba(148,163,184,0.03)] pt-1">{mis.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Payload carriage specifications for combat aircraft */}
            {selectedItem.payloadCarriage && selectedItem.payloadCarriage.length > 0 && selectedItem.payloadCarriage[0] !== 'N/A' && (
              <div className="space-y-1.5 border-t border-[rgba(148,163,184,0.04)] pt-3 font-mono text-[10px]">
                <h4 className="text-[8px] text-[#475569] uppercase tracking-[0.05em] font-bold text-[#dc2626]">Combat Weapon Carriage Specifications</h4>
                <ul className="list-disc pl-4 space-y-0.5 text-[#cbd5e1] text-[9px]">
                  {selectedItem.payloadCarriage.map((payload: string, i: number) => (
                    <li key={i}>{payload}</li>
                  ))}
                </ul>
              </div>
            )}
            </div>
          </div>
        </div>
      )}

      {/* MUNITIONS DETAIL DIALOG MODAL */}
      {selectedMunition && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedMunition(null)}>
          <div className="card p-5 max-w-md w-full animate-fade-in-up space-y-4" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-start border-b border-[rgba(148,163,184,0.08)] pb-2">
              <div>
                <h2 className="text-[13px] font-bold text-white font-mono uppercase tracking-wider">{selectedMunition.name}</h2>
                <p className="text-[10px] text-[#64748b] font-mono mt-0.5">{selectedMunition.type}</p>
              </div>
              <button onClick={() => setSelectedMunition(null)} className="text-[#64748b] hover:text-white font-mono text-sm">✕</button>
            </div>

            <div className="grid grid-cols-2 gap-3 font-mono text-[10px] bg-[#0b0c0e] border border-[rgba(148,163,184,0.06)] p-3">
              <div>
                <span className="text-[#475569] block text-[8px] uppercase tracking-[0.05em]">Velocity</span>
                <span className="text-[#cbd5e1] font-bold mt-0.5">{selectedMunition.speed}</span>
              </div>
              <div>
                <span className="text-[#475569] block text-[8px] uppercase tracking-[0.05em]">Target Envelope</span>
                <span className="text-[#cbd5e1] font-bold mt-0.5">{selectedMunition.range}</span>
              </div>
              <div>
                <span className="text-[#475569] block text-[8px] uppercase tracking-[0.05em]">Guidance Seeker</span>
                <span className="text-[#cbd5e1] font-bold mt-0.5 truncate">{selectedMunition.guidance}</span>
              </div>
              <div>
                <span className="text-[#475569] block text-[8px] uppercase tracking-[0.05em]">Kill Probability</span>
                <span className="text-[#4ade80] font-bold mt-0.5">{selectedMunition.accuracy}</span>
              </div>
              <div>
                <span className="text-[#475569] block text-[8px] uppercase tracking-[0.05em]">Warhead Capacity</span>
                <span className="text-[#cbd5e1] font-bold mt-0.5">{selectedMunition.warhead}</span>
              </div>
              <div>
                <span className="text-[#475569] block text-[8px] uppercase tracking-[0.05em]">Estimated Unit Cost</span>
                <span className="text-[#d4bc89] font-bold mt-0.5">{selectedMunition.cost}</span>
              </div>
            </div>

            <div>
              <span className="text-[8px] font-mono text-[#475569] uppercase tracking-[0.05em]">TACTICAL NOTES & ROLE</span>
              <p className="text-[11px] text-[#cbd5e1] leading-relaxed mt-1 font-sans">{selectedMunition.description}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
