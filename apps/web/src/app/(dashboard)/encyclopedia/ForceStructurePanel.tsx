'use client';

import { useState } from 'react';
import { INVENTORY_DATA } from '../structure/inventory_db';

const COUNTRIES_LIST = [
  { code: 'india', name: 'India', flag: '🇮🇳' },
  { code: 'pakistan', name: 'Pakistan', flag: '🇵🇰' },
  { code: 'usa', name: 'USA', flag: '🇺🇸' },
  { code: 'china', name: 'China', flag: '🇨🇳' },
  { code: 'russia', name: 'Russia', flag: '🇷🇺' },
  { code: 'japan', name: 'Japan', flag: '🇯🇵' },
  { code: 'south_korea', name: 'South Korea', flag: '🇰🇷' },
  { code: 'uk', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'france', name: 'France', flag: '🇫🇷' },
  { code: 'germany', name: 'Germany', flag: '🇩🇪' },
  { code: 'israel', name: 'Israel', flag: '🇮🇱' },
];

const TECHNICAL_MANUAL_SECTIONS = [
  { title: '1. Jet Engine Turbofan Thermodynamics', body: 'Low-bypass turbofan engines pass a small portion of air around the combustor to combine with hot exhaust gases. Engaging the afterburner injects fuel directly into the exhaust stream, delivering supersonic dash thrust at high fuel burn.' },
  { title: '2. Active Electronically Scanned Arrays (AESA)', body: 'AESA radars use thousands of solid-state T/R modules on a fixed array to steer beams electronically in microseconds, track dozens of targets concurrently, and hop frequencies across wide spectra to defeat jamming.' },
  { title: '3. Passive Electronically Scanned Arrays (PESA)', body: 'Single-transmitter phased array antennas shift signal phase across radiating elements. Simpler than AESA but emits on a single frequency per dwell.' },
  { title: '4. Infrared Search and Track (IRST)', body: 'Passive electro-optical sensors detect thermal signatures from engine plumes and aerodynamic skin friction without emitting RF energy, keeping fighters dark against RWR systems.' },
  { title: '5. Radar Cross Section (RCS) Shaping', body: 'Stealth airframes align edge angles to scatter radar pulses away from the emitter while radar-absorbent composites convert RF energy into heat, sharply compressing lock ranges.' },
  { title: '6. Identification Friend or Foe (IFF)', body: 'Encrypted challenge-response transponders verify friendly tracks automatically in command-and-control networks before fire-control weapons release.' },
  { title: '7. Tactical Data Links & Sensor Fusion', body: 'Secure digital datalinks fuse AEW&C, fighter, and ground radar tracks into a unified theater air picture, enabling passive SAMs to launch before lighting fire-control illuminators.' },
  { title: '8. Proportional Navigation (PN)', body: 'Guidance laws command missile lateral acceleration proportional to the angular rotation rate of the target line-of-sight vector for zero-miss intercept geometry.' },
  { title: '9. Kalman Filtering & Prediction', body: 'Recursive state estimators fuse noisy radar returns with kinematic motion models to predict target maneuver vectors and compute intercept lead points.' },
  { title: '10. Electronic Countermeasures (ECM)', body: 'DRFM jammers sample adversary radar pulses, alter phase or timing signatures, and retransmit false range/velocity gates to break tracking locks.' },
  { title: '11. Electronic Counter-Countermeasures (ECCM)', body: 'Frequency agility, sidelobe blanking, and waveform coding allow modern air defence radars to burn through hostile barrage and deception jamming.' },
  { title: '12. Vertical Cold & Hot Launch Systems', body: 'Cold-launch canisters eject interceptors via gas generator prior to booster ignition; hot-launch cells route exhaust through armoured plenum deflectors for rapid salvos.' },
  { title: '13. Kinetic Hit-To-Kill (HTK) vs Blast-Frag', body: 'Hit-to-kill interceptors eliminate heavy ballistic warheads via direct collision using DACS thrusters; blast-fragmentation warheads deploy proximity-fuzed pre-fragmented rings.' },
  { title: '14. Anti-Radiation Homing (SEAD)', body: 'Anti-radiation seekers passively home onto hostile surveillance and fire-control radar transmissions to suppress integrated air defence emitters.' },
];

export default function ForceStructurePanel({ search }: { search: string }) {
  const [subView, setSubView] = useState<'inventory' | 'ops_manual'>('inventory');
  const [selectedCountry, setSelectedCountry] = useState<string>('india');

  const q = search.trim().toLowerCase();
  const countryItems = (INVENTORY_DATA[selectedCountry] || []).filter(item =>
    !q ||
    item.name.toLowerCase().includes(q) ||
    item.category.toLowerCase().includes(q) ||
    item.variants.some(v => v.toLowerCase().includes(q))
  );

  const manualItems = TECHNICAL_MANUAL_SECTIONS.filter(
    s => !q || s.title.toLowerCase().includes(q) || s.body.toLowerCase().includes(q)
  );

  return (
    <div className="space-y-3">
      {/* Sub-mode switcher: Inventory vs Engineering Reference (Force Commands & Concepts removed) */}
      <div className="card p-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <button
            onClick={() => setSubView('inventory')}
            className={`px-3 py-1.5 text-[10px] font-mono font-bold uppercase tracking-wider transition-colors ${
              subView === 'inventory'
                ? 'bg-[#c8a96a]/15 text-[#d4bc89] border border-[#c8a96a]/40'
                : 'text-[#64748b] hover:text-[#94a3b8]'
            }`}
          >
            Fleet Inventory & Readiness ({(INVENTORY_DATA[selectedCountry] || []).length} Assets)
          </button>
          <button
            onClick={() => setSubView('ops_manual')}
            className={`px-3 py-1.5 text-[10px] font-mono font-bold uppercase tracking-wider transition-colors ${
              subView === 'ops_manual'
                ? 'bg-[#c8a96a]/15 text-[#d4bc89] border border-[#c8a96a]/40'
                : 'text-[#64748b] hover:text-[#94a3b8]'
            }`}
          >
            Guidance & Sensor Reference
          </button>
        </div>
        <span className="text-[10px] font-mono text-[#64748b]">
          Operational OrBat Fleet Audit • 11 Nations
        </span>
      </div>

      {subView === 'ops_manual' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 font-mono text-[10.5px]">
          {manualItems.map(sec => (
            <div key={sec.title} className="card perf-card p-4 space-y-2">
              <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#d4bc89]">
                {sec.title}
              </h3>
              <p className="text-[#94a3b8] leading-relaxed font-sans text-[11px]">{sec.body}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-3">
          {/* Country List */}
          <div className="space-y-1.5 lg:col-span-1">
            <span className="text-[8px] font-mono text-[#64748b] uppercase tracking-[0.06em] px-1 block">
              SELECT AUDIT COUNTRY
            </span>
            <div className="flex flex-col gap-1.5">
              {COUNTRIES_LIST.map(c => (
                <button
                  key={c.code}
                  onClick={() => setSelectedCountry(c.code)}
                  className={`card p-2.5 text-left flex items-center justify-between gap-2 transition-colors ${
                    selectedCountry === c.code
                      ? 'border-[#c8a96a] bg-[#c8a96a]/10 font-bold text-white'
                      : 'text-[#94a3b8] hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2 text-[11px] font-mono tracking-wider">
                    <span>{c.flag}</span>
                    <span>{c.name.toUpperCase()}</span>
                  </span>
                  <span className="text-[9px] font-mono text-[#64748b]">
                    {(INVENTORY_DATA[c.code] || []).length}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Hardware Audit Cards */}
          <div className="lg:col-span-3 space-y-3">
            {countryItems.length > 0 ? (
              countryItems.map((item, idx) => (
                <div key={`${item.name}-${idx}`} className="card perf-card p-4 space-y-3 relative">
                  {item.isEstimated && (
                    <span className="absolute top-3 right-3 text-[8px] font-mono font-bold text-[#d4bc89] border border-[#c8a96a]/30 px-1.5 py-0.5 bg-[#c8a96a]/10">
                      ESTIMATED DATA
                    </span>
                  )}

                  <div>
                    <h3 className="text-[13px] font-bold text-white font-mono uppercase tracking-wider">
                      {item.name}
                    </h3>
                    <p className="text-[10px] text-[#64748b] font-mono mt-0.5">{item.category}</p>
                  </div>

                  {/* Operational Stats */}
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5 text-[10px] font-mono bg-[#0b0c0e] border border-[rgba(148,163,184,0.06)] p-3">
                    <div>
                      <span className="text-[#475569] block text-[8px] uppercase">Delivered</span>
                      <span className="text-[#cbd5e1] font-bold mt-0.5">{item.manufactured} units</span>
                    </div>
                    <div>
                      <span className="text-[#475569] block text-[8px] uppercase">Active Status</span>
                      <span className="text-[#4ade80] font-bold mt-0.5">{item.active} active</span>
                    </div>
                    <div>
                      <span className="text-[#475569] block text-[8px] uppercase">Losses</span>
                      <span className="text-[#dc2626] font-bold mt-0.5">{item.accidents} lost</span>
                    </div>
                    <div>
                      <span className="text-[#475569] block text-[8px] uppercase">Retired</span>
                      <span className="text-[#64748b] font-bold mt-0.5">{item.retired} units</span>
                    </div>
                    <div>
                      <span className="text-[#475569] block text-[8px] uppercase">On Order</span>
                      <span className="text-[#d4bc89] font-bold mt-0.5">{item.ordered} units</span>
                    </div>
                  </div>

                  {(item.mtow || item.thrust || item.payloadCapacity) && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[10px] font-mono bg-[#0b0c0e] border border-[rgba(148,163,184,0.06)] p-3">
                      {item.mtow && (
                        <div>
                          <span className="text-[#475569] block text-[8px] uppercase">MTOW</span>
                          <span className="text-[#cbd5e1] font-bold mt-0.5">{item.mtow}</span>
                        </div>
                      )}
                      {item.payloadCapacity && (
                        <div>
                          <span className="text-[#475569] block text-[8px] uppercase">Max Payload</span>
                          <span className="text-[#cbd5e1] font-bold mt-0.5">{item.payloadCapacity}</span>
                        </div>
                      )}
                      {item.thrust && (
                        <div>
                          <span className="text-[#475569] block text-[8px] uppercase">Thrust</span>
                          <span className="text-[#cbd5e1] font-bold mt-0.5">{item.thrust}</span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 text-[10px] font-mono">
                    {Object.entries(item.stats).map(([k, v]) => (
                      <div key={k}>
                        <span className="text-[#475569] block text-[8px] uppercase">{k}</span>
                        <span className="text-[#cbd5e1] font-medium mt-0.5">{v}</span>
                      </div>
                    ))}
                  </div>

                  {item.samMissiles && item.samMissiles.length > 0 && (
                    <div className="border-t border-[rgba(148,163,184,0.06)] pt-3 space-y-2">
                      <span className="text-[8px] font-mono text-[#d4bc89] uppercase font-bold block">
                        INTERCEPTOR MISSILE SPECIFICATIONS
                      </span>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left font-mono text-[9.5px] border-collapse">
                          <thead>
                            <tr className="border-b border-[rgba(148,163,184,0.08)] text-[#64748b]">
                              <th className="pb-1.5 font-bold uppercase text-[7.5px] pr-2">Missile</th>
                              <th className="pb-1.5 font-bold uppercase text-[7.5px] pr-2">Range</th>
                              <th className="pb-1.5 font-bold uppercase text-[7.5px] pr-2">Seeker</th>
                              <th className="pb-1.5 font-bold uppercase text-[7.5px] pr-2">Speed</th>
                              <th className="pb-1.5 font-bold uppercase text-[7.5px]">Guidance</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[rgba(148,163,184,0.04)] text-[#cbd5e1]">
                            {item.samMissiles.map((missile, mIdx) => (
                              <tr key={mIdx}>
                                <td className="py-1.5 font-bold text-white pr-2">{missile.name}</td>
                                <td className="py-1.5 pr-2">{missile.range}</td>
                                <td className="py-1.5 text-[#d4bc89] pr-2">{missile.seeker}</td>
                                <td className="py-1.5 text-[#4ade80] pr-2">{missile.speed}</td>
                                <td className="py-1.5 text-[#94a3b8]">{missile.guidance}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {item.weapons && (
                    <div className="border-t border-[rgba(148,163,184,0.06)] pt-3 space-y-2">
                      <span className="text-[8px] font-mono text-white uppercase font-bold block">
                        Weapon Carriage Specifications
                      </span>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[9px] font-mono">
                        {Object.entries(item.weapons).map(([categoryKey, weaponList]) => {
                          if (!weaponList || (weaponList as string[]).length === 0) return null;
                          return (
                            <div key={categoryKey} className="p-2 bg-[#0b0c0e] border border-[rgba(148,163,184,0.04)]">
                              <span className="text-[#d4bc89] font-bold uppercase text-[7.5px] block border-b border-[rgba(148,163,184,0.04)] pb-0.5 mb-1">
                                {categoryKey}
                              </span>
                              <ul className="space-y-0.5 text-[#94a3b8] font-sans list-none">
                                {(weaponList as string[]).map((w, wIdx) => (
                                  <li key={wIdx} className="truncate" title={w}>• {w}</li>
                                ))}
                              </ul>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[10px] border-t border-[rgba(148,163,184,0.06)] pt-3 font-mono">
                    <div>
                      <span className="text-[#475569] block text-[8px] uppercase font-bold text-white">OPERATIONAL HISTORY</span>
                      <p className="text-[#94a3b8] leading-relaxed mt-1 font-sans text-[10.5px]">{item.operationalHistory}</p>
                    </div>
                    <div>
                      <span className="text-[#475569] block text-[8px] uppercase font-bold text-white">COMBAT RECORD</span>
                      <p className="text-[#94a3b8] leading-relaxed mt-1 font-sans text-[10.5px]">{item.combatRecord}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="card p-8 text-center text-[#64748b] font-mono text-[11px]">
                No fleet hardware entries match the current country/filter.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
