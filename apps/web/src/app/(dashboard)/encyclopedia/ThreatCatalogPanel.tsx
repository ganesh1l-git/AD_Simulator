'use client';

import { useState, useMemo } from 'react';
import {
  THREAT_CATALOG_ENRICHED,
  THREAT_TYPES,
  getThreatTypeColor,
  getThreatTypeLabel,
  getThreatScoreColor,
} from './threatCatalogData';

export default function ThreatCatalogPanel({ search }: { search: string }) {
  const [type, setType] = useState('');
  const [sortBy, setSortBy] = useState<'score' | 'speed' | 'range' | 'cost'>('score');

  const filtered = useMemo(() => {
    let result = [...THREAT_CATALOG_ENRICHED];
    if (type) result = result.filter(t => t.type === type);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(
        t => t.name.toLowerCase().includes(q) || t.country.toLowerCase().includes(q) || t.type.toLowerCase().includes(q)
      );
    }
    result.sort((a, b) => {
      if (sortBy === 'score') return b.score - a.score;
      if (sortBy === 'speed') return b.speed - a.speed;
      if (sortBy === 'range') return b.range - a.range;
      return b.cost - a.cost;
    });
    return result;
  }, [search, type, sortBy]);

  return (
    <div className="space-y-3">
      {/* Category Breakdown */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {THREAT_TYPES.filter(t => t.value).slice(0, 5).map(tt => {
          const count = THREAT_CATALOG_ENRICHED.filter(t => t.type === tt.value).length;
          return (
            <button
              key={tt.value}
              onClick={() => setType(type === tt.value ? '' : tt.value)}
              className={`card p-2.5 text-center transition-colors ${
                type === tt.value ? 'border-[#c8a96a] bg-[#c8a96a]/10' : ''
              }`}
            >
              <div className="text-lg font-bold font-mono" style={{ color: tt.color }}>
                {count}
              </div>
              <div className="text-[9px] text-[#64748b] font-mono uppercase tracking-[0.05em] mt-0.5">
                {tt.label.split(' ')[0]}
              </div>
            </button>
          );
        })}
      </div>

      {/* Filter Toolbar */}
      <div className="card p-3 flex flex-wrap items-center gap-3">
        <select
          value={type}
          onChange={e => setType(e.target.value)}
          className="input-field max-w-[190px] text-[11px] font-mono"
        >
          {THREAT_TYPES.map(t => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
        <select
          value={sortBy}
          onChange={e => setSortBy(e.target.value as any)}
          className="input-field max-w-[175px] text-[11px] font-mono"
        >
          <option value="score">Sort: Threat Index</option>
          <option value="speed">Sort: Velocity (Mach)</option>
          <option value="range">Sort: Strike Range (km)</option>
          <option value="cost">Sort: Unit Cost</option>
        </select>
        <span className="text-[10px] font-mono text-[#64748b] ml-auto uppercase">
          {filtered.length} threats indexed
        </span>
      </div>

      {/* Threat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map(threat => (
          <div key={threat.id} className="card perf-card p-3.5 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="text-[12px] font-bold text-white font-mono">{threat.name}</h3>
                  <p className="text-[10px] text-[#64748b] font-mono">{threat.country}</p>
                </div>
                <div
                  className="flex items-center px-1.5 py-0.5"
                  style={{
                    backgroundColor: `${getThreatScoreColor(threat.score)}15`,
                    border: `1px solid ${getThreatScoreColor(threat.score)}30`,
                  }}
                >
                  <span
                    className="text-xs font-bold font-mono"
                    style={{ color: getThreatScoreColor(threat.score) }}
                  >
                    {threat.score}
                  </span>
                </div>
              </div>

              <span
                className="badge text-[9px] mb-2.5"
                style={{
                  backgroundColor: `${getThreatTypeColor(threat.type)}15`,
                  color: getThreatTypeColor(threat.type),
                  border: `1px solid ${getThreatTypeColor(threat.type)}25`,
                }}
              >
                {getThreatTypeLabel(threat.type)}
              </span>

              <div className="grid grid-cols-3 gap-2 mt-2 text-[10px] font-mono border-t border-[rgba(148,163,184,0.06)] pt-2.5">
                <div>
                  <span className="text-[#475569] block text-[8px] uppercase">Velocity</span>
                  <div className="text-[#cbd5e1] font-semibold mt-0.5">M {threat.speed}</div>
                </div>
                <div>
                  <span className="text-[#475569] block text-[8px] uppercase">Strike Range</span>
                  <div className="text-[#d4bc89] font-semibold mt-0.5">{threat.range} km</div>
                </div>
                <div>
                  <span className="text-[#475569] block text-[8px] uppercase">RCS Profile</span>
                  <div className="text-[#cbd5e1] font-semibold mt-0.5">{threat.rcs} m²</div>
                </div>
                <div>
                  <span className="text-[#475569] block text-[8px] uppercase">Reach Tier</span>
                  <div className="text-[#cbd5e1] font-semibold mt-0.5 text-[9px] truncate">{threat.rangeClass}</div>
                </div>
                <div>
                  <span className="text-[#475569] block text-[8px] uppercase">Warhead</span>
                  <div className="text-[#cbd5e1] font-semibold mt-0.5">
                    {threat.warhead > 0 ? `${threat.warhead} kg` : 'N/A'}
                  </div>
                </div>
                <div>
                  <span className="text-[#475569] block text-[8px] uppercase">Unit Cost</span>
                  <div className="text-[#cbd5e1] font-semibold mt-0.5">${(threat.cost / 1000).toFixed(1)}M</div>
                </div>
              </div>
            </div>

            <div className="mt-3 border-t border-[rgba(148,163,184,0.06)] pt-2.5">
              <div className="flex justify-between text-[8px] font-mono mb-1">
                <span className="text-[#475569] uppercase">Threat Severity Profile</span>
                <span style={{ color: getThreatScoreColor(threat.score) }}>{threat.score}%</span>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${threat.score}%`, background: getThreatScoreColor(threat.score) }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
