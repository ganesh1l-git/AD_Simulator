'use client';

import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  TheaterNation,
  TheaterAirbase,
  NATION_META,
  INDIA_TERRITORY_POLYGON,
  PAKISTAN_TERRITORY_POLYGON,
  CHINA_TERRITORY_POLYGON,
  getAirbasesForNation,
  isPointInNation,
  getMatchupTheaterView,
  computeMaxReachLatLng,
} from './TheaterGeoUtils';

export interface PlannerAttackerUnit {
  id: string;
  name: string;
  type: string;
  maxRangeKm: number;
  speed: number;
  qty: number;
  launchLat: number;
  launchLng: number;
  launchLabel: string;
  targetBaseId: string;
  targetBaseName: string;
  targetLat: number;
  targetLng: number;
}

export interface PlannerDefenderUnit {
  id: string;
  name: string;
  category: string;
  rangeKm: number;
  lat: number;
  lng: number;
  stationedBaseId: string;
  stationedBaseName: string;
}

interface TheaterMapPlannerProps {
  mode: 'attacker' | 'defender';
  attackerNation?: TheaterNation;
  defenderNation?: TheaterNation;
  attackerUnits: PlannerAttackerUnit[];
  defenderUnits: PlannerDefenderUnit[];
  activeAttackerId?: string | null;
  activeDefenderId?: string | null;
  activeCatalogWeapon?: {
    name: string;
    maxRangeKm: number;
  } | null;
  onSelectAttackerUnit?: (id: string) => void;
  onPlaceOrMoveAttacker?: (coords: { lat: number; lng: number; label: string }) => void;
  onAssignAttackerTarget?: (base: TheaterAirbase) => void;
  onSelectDefenderUnit?: (id: string) => void;
  onDeployDefenderOnBase?: (base: TheaterAirbase) => void;
  onDeployDefenderAtCoord?: (coords: { lat: number; lng: number; label: string }) => void;
}

function getNationPolygon(nation: TheaterNation): [number, number][] {
  if (nation === 'pakistan') return PAKISTAN_TERRITORY_POLYGON;
  if (nation === 'china') return CHINA_TERRITORY_POLYGON;
  return INDIA_TERRITORY_POLYGON;
}

export default function TheaterMapPlanner({
  mode,
  attackerNation = 'pakistan',
  defenderNation = 'india',
  attackerUnits,
  defenderUnits,
  activeAttackerId,
  activeDefenderId,
  onSelectAttackerUnit,
  onPlaceOrMoveAttacker,
  onAssignAttackerTarget,
  onSelectDefenderUnit,
  onDeployDefenderOnBase,
  onDeployDefenderAtCoord,
}: TheaterMapPlannerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layersRef = useRef<{
    zone: L.LayerGroup;
    bases: L.LayerGroup;
    bgTraces: L.LayerGroup;
    activeVectors: L.LayerGroup;
    units: L.LayerGroup;
  } | null>(null);

  const [alertBanner, setAlertBanner] = useState<string | null>(null);
  const [tileMode, setTileMode] = useState<'dark' | 'satellite'>('dark');
  const [isExpanded, setIsExpanded] = useState(false);
  const tileRef = useRef<L.TileLayer | null>(null);

  // Initialize compact Leaflet Theater Map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialView = getMatchupTheaterView(attackerNation, defenderNation);
    const map = L.map(containerRef.current, {
      center: initialView.center,
      zoom: initialView.zoom,
      minZoom: 4,
      maxZoom: 14,
      zoomControl: false,
      attributionControl: false,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    const darkLayer = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 16 }
    ).addTo(map);
    tileRef.current = darkLayer;

    layersRef.current = {
      zone: L.layerGroup().addTo(map),
      bases: L.layerGroup().addTo(map),
      bgTraces: L.layerGroup().addTo(map),
      activeVectors: L.layerGroup().addTo(map),
      units: L.layerGroup().addTo(map),
    };

    mapRef.current = map;

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        map.invalidateSize({ animate: false });
      });
      ro.observe(containerRef.current);
    }

    return () => {
      ro?.disconnect();
      map.remove();
      mapRef.current = null;
      layersRef.current = null;
    };
  }, [mode]);

  // Refit map dimensions cleanly when toggled between half-size and expanded
  useEffect(() => {
    if (!mapRef.current) return;
    const t = setTimeout(() => {
      mapRef.current?.invalidateSize();
    }, 180);
    return () => clearTimeout(t);
  }, [isExpanded]);

  // Tile switcher
  useEffect(() => {
    if (!mapRef.current || !tileRef.current) return;
    mapRef.current.removeLayer(tileRef.current);
    const url =
      tileMode === 'satellite'
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
        : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}';
    const nextTile = L.tileLayer(url, { maxZoom: 16 }).addTo(mapRef.current);
    tileRef.current = nextTile;
  }, [tileMode]);

  // Re-center theater view smoothly when selected attacker or defender nation changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const view = getMatchupTheaterView(attackerNation, defenderNation);
    map.setView(view.center, view.zoom, { animate: true });
  }, [attackerNation, defenderNation]);

  // Background geo-fence check enforcing attacker placement inside attackerNation and AD placement inside defenderNation
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const handleClick = (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;
      const attMeta = NATION_META[attackerNation];
      const defMeta = NATION_META[defenderNation];

      if (mode === 'attacker') {
        if (!isPointInNation(lat, lng, attackerNation)) {
          setAlertBanner(`RESTRICTED: PLACE LAUNCH ORIGIN INSIDE ${attMeta.name.toUpperCase()}`);
          setTimeout(() => setAlertBanner(null), 2600);
          return;
        }
        setAlertBanner(null);
        onPlaceOrMoveAttacker?.({
          lat: Number(lat.toFixed(4)),
          lng: Number(lng.toFixed(4)),
          label: `${attMeta.shortCode} ${lat.toFixed(2)}°N, ${lng.toFixed(2)}°E`,
        });
      } else {
        if (!isPointInNation(lat, lng, defenderNation)) {
          setAlertBanner(`RESTRICTED: DEPLOY AIR DEFENCE INSIDE ${defMeta.name.toUpperCase()}`);
          setTimeout(() => setAlertBanner(null), 2600);
          return;
        }
        setAlertBanner(null);
        onDeployDefenderAtCoord?.({
          lat: Number(lat.toFixed(4)),
          lng: Number(lng.toFixed(4)),
          label: `${defMeta.shortCode} ${lat.toFixed(2)}°N, ${lng.toFixed(2)}°E`,
        });
      }
    };

    map.on('click', handleClick);
    return () => {
      map.off('click', handleClick);
    };
  }, [mode, attackerNation, defenderNation, onPlaceOrMoveAttacker, onDeployDefenderAtCoord]);

  // Render subtle background geofence, airbases, active highlight, & blended prior placements
  useEffect(() => {
    const groups = layersRef.current;
    if (!groups || !mapRef.current) return;
    groups.zone.clearLayers();
    groups.bases.clearLayers();
    groups.bgTraces.clearLayers();
    groups.activeVectors.clearLayers();
    groups.units.clearLayers();

    const attMeta = NATION_META[attackerNation];
    const defMeta = NATION_META[defenderNation];
    const attackerBases = getAirbasesForNation(attackerNation);
    const defenderBases = getAirbasesForNation(defenderNation);

    // 1) Subtle sovereign geofence borders indicating allowed Attacker & Defender deployment territories
    L.polygon(getNationPolygon(attackerNation), {
      color: '#ef4444',
      weight: mode === 'attacker' ? 1.1 : 0.6,
      opacity: mode === 'attacker' ? 0.32 : 0.14,
      dashArray: '4, 6',
      fillColor: '#ef4444',
      fillOpacity: mode === 'attacker' ? 0.03 : 0.01,
      interactive: false,
    }).addTo(groups.zone);

    L.polygon(getNationPolygon(defenderNation), {
      color: '#22c55e',
      weight: mode === 'defender' ? 1.2 : 0.7,
      opacity: mode === 'defender' ? 0.36 : 0.18,
      fillColor: '#22c55e',
      fillOpacity: mode === 'defender' ? 0.04 : 0.015,
      interactive: false,
    }).addTo(groups.zone);

    // 2) Attacker Country Airbases (Subtle clickable launch origins when planning attack)
    if (mode === 'attacker') {
      attackerBases.forEach(abase => {
        const shortName = abase.name.replace(/^(PAF Base|PLAAF)\s+/i, '').split(' ')[0];
        const html = `<div style="width:7px;height:7px;transform:rotate(45deg);background:rgba(127,29,29,0.62);border:1px solid rgba(248,113,113,0.58);cursor:pointer;"></div>`;
        const marker = L.marker([abase.lat, abase.lng], {
          icon: L.divIcon({ className: 'custom-leaflet-marker', html, iconSize: [10, 10], iconAnchor: [5, 5] }),
        }).addTo(groups.bases);

        marker.bindTooltip(`${attMeta.shortCode} Launch Site: ${abase.name}`, { direction: 'top' });
        marker.on('click', (ev) => {
          L.DomEvent.stopPropagation(ev);
          setAlertBanner(null);
          onPlaceOrMoveAttacker?.({ lat: abase.lat, lng: abase.lng, label: abase.name });
        });
      });
    }

    // 3) Defender Country Strategic Airbases (Clean compact dots; targets in attacker mode, AD sites in defender mode)
    const activeAttacker = attackerUnits.find(u => u.id === activeAttackerId);
    const activeDefender = defenderUnits.find(d => d.id === activeDefenderId);

    defenderBases.forEach(ab => {
      const stationedCount = defenderUnits.filter(d => d.stationedBaseId === ab.id).length;
      const isTargetedActive = mode === 'attacker' && activeAttacker?.targetBaseId === ab.id;
      const isStationedActive = mode === 'defender' && activeDefender?.stationedBaseId === ab.id;
      const showCompactBadge = isTargetedActive || isStationedActive;

      const dotColor = isTargetedActive ? '#ef4444' : stationedCount > 0 ? '#d4bc89' : '#22c55e';
      const html = `
        <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;">
          <div style="
            width:${showCompactBadge ? 13 : stationedCount > 0 ? 10 : 8}px;
            height:${showCompactBadge ? 13 : stationedCount > 0 ? 10 : 8}px;
            border-radius:50%;
            background:${isTargetedActive ? 'rgba(239,68,68,0.4)' : 'rgba(34,197,94,0.22)'};
            border:${showCompactBadge ? 2 : 1.5}px solid ${dotColor};
            opacity:${showCompactBadge || stationedCount > 0 ? 1 : 0.72};
          "></div>
          ${
            showCompactBadge
              ? `<span style="margin-top:2px;font-family:monospace;font-size:8px;font-weight:700;color:${dotColor};background:rgba(11,12,14,0.9);padding:0 3px;border-radius:2px;white-space:nowrap;">${ab.name.replace(/^(PAF Base|PLAAF)\s+/i, '').replace(' AFS', '')}</span>`
              : ''
          }
        </div>
      `;
      const marker = L.marker([ab.lat, ab.lng], {
        icon: L.divIcon({ className: 'custom-leaflet-marker', html, iconSize: [14, 14], iconAnchor: [7, 7] }),
      }).addTo(groups.bases);

      marker.bindTooltip(
        `${ab.name}${stationedCount > 0 ? ` (${stationedCount} AD stationed)` : ''}`,
        { direction: 'top' }
      );
      marker.on('click', (ev) => {
        L.DomEvent.stopPropagation(ev);
        setAlertBanner(null);
        if (mode === 'attacker') {
          onAssignAttackerTarget?.(ab);
        } else {
          onDeployDefenderOnBase?.(ab);
        }
      });
    });

    // 4) Weapon Vectors & Unit Pins (Active sharp foreground; previous units blend softly into background)
    if (mode === 'attacker') {
      attackerUnits.forEach(unit => {
        const isActive = unit.id === activeAttackerId;
        const reach = computeMaxReachLatLng(
          unit.launchLat,
          unit.launchLng,
          unit.targetLat,
          unit.targetLng,
          unit.maxRangeKm
        );

        if (!isActive) {
          // PREVIOUS PLACEMENT: softly blended into background (hairline vector, no range dome, no upright badge)
          L.polyline(
            [
              [unit.launchLat, unit.launchLng],
              [reach.endLat, reach.endLng],
            ],
            {
              color: '#64748b',
              weight: 0.9,
              opacity: 0.16,
              dashArray: '3, 5',
              interactive: false,
            }
          ).addTo(groups.bgTraces);

          const mutedHtml = `<div style="width:7px;height:7px;border-radius:50%;background:rgba(148,163,184,0.4);border:1px solid rgba(255,255,255,0.22);cursor:pointer;"></div>`;
          const bgMarker = L.marker([unit.launchLat, unit.launchLng], {
            icon: L.divIcon({ className: 'custom-leaflet-marker', html: mutedHtml, iconSize: [10, 10], iconAnchor: [5, 5] }),
            zIndexOffset: 100,
          }).addTo(groups.units);
          bgMarker.bindTooltip(`${unit.name} → ${unit.targetBaseName} (Click to edit)`, { direction: 'top' });
          bgMarker.on('click', (ev) => {
            L.DomEvent.stopPropagation(ev);
            onSelectAttackerUnit?.(unit.id);
          });
          return;
        }

        // ACTIVE PLACEMENT: Highlighted Range Circle + Active Trajectory + Cutoff Indicator
        L.circle([unit.launchLat, unit.launchLng], {
          radius: unit.maxRangeKm * 1000,
          color: '#f59e0b',
          weight: 1.8,
          opacity: 0.8,
          dashArray: '5, 4',
          fillColor: '#ef4444',
          fillOpacity: 0.06,
          interactive: false,
        }).addTo(groups.activeVectors);

        if (reach.inRange) {
          L.polyline(
            [
              [unit.launchLat, unit.launchLng],
              [unit.targetLat, unit.targetLng],
            ],
            { color: '#22c55e', weight: 2.2, opacity: 0.92, interactive: false }
          ).addTo(groups.activeVectors);
        } else {
          L.polyline(
            [
              [unit.launchLat, unit.launchLng],
              [reach.endLat, reach.endLng],
            ],
            { color: '#f59e0b', weight: 2.2, opacity: 0.92, interactive: false }
          ).addTo(groups.activeVectors);
          L.polyline(
            [
              [reach.endLat, reach.endLng],
              [unit.targetLat, unit.targetLng],
            ],
            { color: '#ef4444', weight: 1.2, dashArray: '4, 6', opacity: 0.5, interactive: false }
          ).addTo(groups.activeVectors);

          const cutoffHtml = `<div style="padding:1px 4px;background:rgba(120,53,15,0.92);border:1px solid #f59e0b;border-radius:3px;font-family:monospace;font-size:7.5px;color:#fde68a;white-space:nowrap;">✕ SHORT (${unit.maxRangeKm}km)</div>`;
          L.marker([reach.endLat, reach.endLng], {
            icon: L.divIcon({ className: 'custom-leaflet-marker', html: cutoffHtml, iconSize: [96, 16], iconAnchor: [48, 8] }),
            interactive: false,
          }).addTo(groups.activeVectors);
        }

        const unitHtml = `
          <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;">
            <div style="width:13px;height:13px;border-radius:50%;background:#ef4444;border:2px solid #fde68a;box-shadow:0 0 12px #ef4444;"></div>
            <div style="margin-top:2px;padding:1px 4px;border-radius:3px;background:rgba(14,16,20,0.94);border:1px solid #f59e0b;font-family:monospace;font-size:8px;font-weight:700;color:#fca5a5;white-space:nowrap;">
              ${unit.name.split(' ')[0]} x${unit.qty} • ${unit.maxRangeKm}km
            </div>
          </div>
        `;
        const uMarker = L.marker([unit.launchLat, unit.launchLng], {
          icon: L.divIcon({ className: 'custom-leaflet-marker', html: unitHtml, iconSize: [16, 16], iconAnchor: [8, 8] }),
          zIndexOffset: 500,
        }).addTo(groups.units);
        uMarker.on('click', (ev) => {
          L.DomEvent.stopPropagation(ev);
          onSelectAttackerUnit?.(unit.id);
        });
      });
    } else {
      // DEFENDER MODE: Active battery sharp; previous batteries blend quietly; Enemy strictly anonymous Red Dots
      defenderUnits.forEach(def => {
        const isActive = def.id === activeDefenderId;
        const isRadar = def.category === 'RADAR';
        const ringColor = isRadar ? '#f59e0b' : '#22c55e';

        L.circle([def.lat, def.lng], {
          radius: def.rangeKm * 1000,
          color: isActive ? ringColor : '#64748b',
          weight: isActive ? 2.0 : 0.8,
          opacity: isActive ? 0.85 : 0.14,
          dashArray: isRadar ? '3, 5' : undefined,
          fillColor: ringColor,
          fillOpacity: isActive ? 0.08 : 0,
          interactive: false,
        }).addTo(isActive ? groups.activeVectors : groups.bgTraces);

        const defHtml = isActive
          ? `
            <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;">
              <div style="width:12px;height:12px;transform:rotate(45deg);background:${ringColor};border:1.5px solid #ffffff;box-shadow:0 0 10px ${ringColor};"></div>
              <div style="margin-top:3px;padding:1px 4px;border-radius:3px;background:rgba(14,16,20,0.92);border:1px solid ${ringColor}88;font-family:monospace;font-size:8px;font-weight:700;color:${ringColor};white-space:nowrap;">
                ${def.name.split(' ')[0]} @ ${def.stationedBaseName.replace(' AFS', '')} [${def.rangeKm}km]
              </div>
            </div>
          `
          : `<div style="width:8px;height:8px;transform:rotate(45deg);background:${ringColor};opacity:0.45;border:1px solid rgba(255,255,255,0.4);cursor:pointer;"></div>`;

        const dMarker = L.marker([def.lat, def.lng], {
          icon: L.divIcon({ className: 'custom-leaflet-marker', html: defHtml, iconSize: [14, 14], iconAnchor: [7, 7] }),
          zIndexOffset: isActive ? 500 : 120,
        }).addTo(groups.units);
        dMarker.bindTooltip(`${def.name} @ ${def.stationedBaseName}`, { direction: 'top' });
        dMarker.on('click', (ev) => {
          L.DomEvent.stopPropagation(ev);
          onSelectDefenderUnit?.(def.id);
        });
      });

      // STRICT FOG-OF-WAR: Hostile placements shown ONLY as anonymous Red Dots
      attackerUnits.forEach(unit => {
        const dotHtml = `
          <div style="position:relative;display:flex;align-items:center;justify-content:center;">
            <div style="position:absolute;width:20px;height:20px;border-radius:50%;border:1px solid rgba(239,68,68,0.6);animation:ping 2s cubic-bezier(0,0,0.2,1) infinite;"></div>
            <div style="width:9px;height:9px;border-radius:50%;background:#ef4444;border:1.5px solid #fecaca;box-shadow:0 0 10px #ef4444;"></div>
          </div>
        `;
        const dotMarker = L.marker([unit.launchLat, unit.launchLng], {
          icon: L.divIcon({ className: 'custom-leaflet-marker', html: dotHtml, iconSize: [18, 18], iconAnchor: [9, 9] }),
        }).addTo(groups.units);

        dotMarker.bindTooltip('UNIDENTIFIED HOSTILE SIGNATURE • SPECS CONCEALED', { direction: 'top' });
      });
    }
  }, [
    mode,
    attackerNation,
    defenderNation,
    attackerUnits,
    defenderUnits,
    activeAttackerId,
    activeDefenderId,
    onSelectAttackerUnit,
    onPlaceOrMoveAttacker,
    onAssignAttackerTarget,
    onSelectDefenderUnit,
    onDeployDefenderOnBase,
  ]);

  const attMeta = NATION_META[attackerNation];
  const defMeta = NATION_META[defenderNation];

  return (
    <div
      className={`relative w-full rounded-xl overflow-hidden border border-white/10 bg-[#0b0c0e] select-none transition-all duration-200 ${
        isExpanded ? 'h-[660px]' : 'h-[calc(100vh-235px)] min-h-[420px] max-h-[610px]'
      }`}
    >
      <div ref={containerRef} className="w-full h-full" />

      {/* Compact Top HUD */}
      <div className="absolute top-2 inset-x-2 z-[1000] flex items-center justify-between gap-1.5 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-1.5 bg-zinc-950/90 border border-white/15 px-2 py-1 rounded-lg font-mono text-[9px]">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              mode === 'attacker' ? 'bg-red-500 animate-pulse' : 'bg-emerald-400 animate-pulse'
            }`}
          />
          <span className="font-bold text-zinc-100 uppercase tracking-wide">
            {mode === 'attacker'
              ? `${attMeta.shortCode} ORIGIN → ${defMeta.shortCode} TARGET`
              : `RED DOT RECON • ${defMeta.shortCode} DEPLOY`}
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() => setTileMode(m => (m === 'dark' ? 'satellite' : 'dark'))}
            className="bg-zinc-950/90 border border-white/15 px-2 py-0.5 rounded text-[9px] font-mono font-bold text-amber-300 hover:bg-zinc-900 cursor-pointer"
          >
            {tileMode === 'dark' ? 'SAT' : 'DARK'}
          </button>
          <button
            type="button"
            onClick={() => setIsExpanded(e => !e)}
            className="bg-zinc-950/90 border border-white/15 px-1.5 py-0.5 rounded text-[9px] font-mono text-zinc-300 hover:text-white cursor-pointer"
            title={isExpanded ? 'Shrink Map' : 'Expand Map'}
          >
            {isExpanded ? '⤡' : '⤢'}
          </button>
        </div>
      </div>

      {/* Silent Boundary Warning Toast */}
      {alertBanner && (
        <div className="absolute top-10 left-1/2 -translate-x-1/2 z-[1001] bg-red-950/95 border border-red-500 text-red-200 px-3 py-1 rounded-lg font-mono text-[9.5px] font-bold shadow-xl whitespace-nowrap">
          ⚠ {alertBanner}
        </div>
      )}

      {/* Ultra-compact Bottom Helper */}
      <div className="absolute bottom-1.5 left-2 z-[1000] pointer-events-none bg-zinc-950/85 border border-white/10 px-2 py-0.5 rounded font-mono text-[8.5px] text-zinc-300">
        {mode === 'attacker'
          ? `Click ${attMeta.name} = Launch • Click Green ${defMeta.shortCode} Base = Target`
          : `Click ${defMeta.name} or Green Base = Deploy AD • Red Dots = ${attMeta.shortCode} Hostile`}
      </div>
    </div>
  );
}
