'use client';

import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { STRATEGIC_AIRBASES } from '@/components/map/IndiaGeoData';
import { FOREIGN_FORWARD_AIRBASES } from '@/components/map/OpenSourceTacticalFeed';
import { haversineKm, interpolateLatLng } from '@/components/simulation/TheaterGeoUtils';
import type {
  AiDefenseEmplacement,
  CampaignEnemyUnit,
  CampaignLevel,
  CampaignRole,
  DefenseStoreItem,
  FireDoctrine,
  FlightProfile,
  OffenseStoreItem,
} from './Campaign100LevelsData';

export interface CampaignDeployedBattery {
  uid: string;
  item: DefenseStoreItem;
  lat: number;
  lng: number;
  ammo: number;
  maxAmmo: number;
  cooldown: number;
  hp: number;
  maxHp: number;
  doctrine: FireDoctrine;
  radarCued?: boolean;
}

export interface CampaignQueuedOffense {
  uid: string;
  item: OffenseStoreItem;
  launchId: string;
  launchName: string;
  launchLat: number;
  launchLng: number;
  profile: FlightProfile;
  waveDelaySec: number;
}

export interface LiveMapFlyer {
  uid: string;
  name: string;
  type: string;
  lat: number;
  lng: number;
  startLat: number;
  startLng: number;
  targetLat: number;
  targetLng: number;
  headingDeg: number;
  altitudeM: number;
  hp: number;
  maxHp: number;
  speedMach: number;
  flownKm: number;
  maxRangeKm: number;
  flightProfile: FlightProfile;
  isFriendly: boolean;
  detected: boolean;
  radarLocked: boolean;
  fellShort: boolean;
  color: string;
  alive: boolean;
}

export interface LiveMapInterceptor {
  uid: string;
  lat: number;
  lng: number;
  startLat: number;
  startLng: number;
  headingDeg: number;
  missileName: string;
  color: string;
  alive: boolean;
}

export interface LiveMapExplosion {
  id: string;
  lat: number;
  lng: number;
  radiusPx: number;
  alpha: number;
  color: string;
}

export interface LaunchOriginOption {
  id: string;
  name: string;
  shortName: string;
  lat: number;
  lng: number;
  isForwardStaging?: boolean;
  distToTargetKm: number;
}

interface CampaignRealMapViewProps {
  level: CampaignLevel;
  role: CampaignRole;
  battlePhase: 'PREP' | 'RUNNING' | 'DEBRIEF';
  deployedBatteries: CampaignDeployedBattery[];
  selectedBatteryUid: string | null;
  armedDefenseItem: DefenseStoreItem | null;
  queuedOffense: CampaignQueuedOffense[];
  launchOrigins: LaunchOriginOption[];
  activeLaunchOriginId: string;
  liveFlyers: LiveMapFlyer[];
  liveInterceptors: LiveMapInterceptor[];
  liveExplosions: LiveMapExplosion[];
  liveBatteriesSnapshot: CampaignDeployedBattery[];
  hqHpPct: number;
  radioFeed: { id: string; text: string; kind: 'KILL' | 'LOCK' | 'LAUNCH' | 'ALERT' }[];
  onMapClickPlaceOrMove: (lat: number, lng: number) => void;
  onSelectDeployedBattery: (uid: string) => void;
  onSelectLaunchOrigin: (originId: string) => void;
}

function computeCompassBearing(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = Math.PI / 180;
  const φ1 = lat1 * toRad;
  const φ2 = lat2 * toRad;
  const Δλ = (lng2 - lng1) * toRad;
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

function makeThreatSvgHtml(flyer: LiveMapFlyer): string {
  const t = flyer.type.toUpperCase();
  const rot = Math.round(flyer.headingDeg);
  const c = flyer.detected ? flyer.color || '#ef4444' : '#71717a';
  const ring = flyer.radarLocked
    ? 'box-shadow:0 0 10px rgba(245,158,11,0.75);border:1.5px solid #f59e0b;'
    : 'border:1px solid rgba(255,255,255,0.28);';

  let shape = '';
  if (t.includes('FIGHTER') || t.includes('BOMBER')) {
    shape = `<svg width="20" height="20" viewBox="0 0 24 24" style="transform:rotate(${rot}deg);"><path d="M12 2L14.5 9L22 14L22 16L14.5 13.5L14 19L17 21V22.5L12 21L7 22.5V21L10 19L9.5 13.5L2 16V14L9.5 9L12 2Z" fill="${c}" stroke="#09090b" stroke-width="1"/></svg>`;
  } else if (t.includes('BALLISTIC') || t.includes('HYPERSONIC')) {
    shape = `<svg width="18" height="18" viewBox="0 0 24 24" style="transform:rotate(${rot}deg);"><path d="M12 1L15 8V18L17 22H7L9 18V8L12 1Z" fill="#f59e0b" stroke="#09090b" stroke-width="1"/></svg>`;
  } else if (t.includes('UAV') || t.includes('DRONE') || t.includes('LOITER') || t.includes('SWARM')) {
    shape = `<svg width="17" height="17" viewBox="0 0 24 24" style="transform:rotate(${rot}deg);"><path d="M12 3L19 15L12 12.5L5 15L12 3Z" fill="${c}" stroke="#09090b" stroke-width="1"/></svg>`;
  } else {
    shape = `<svg width="18" height="18" viewBox="0 0 24 24" style="transform:rotate(${rot}deg);"><path d="M12 2L14 10L17 14H7L10 10L12 2Z" fill="${c}" stroke="#09090b" stroke-width="1"/></svg>`;
  }

  const hpPct = Math.max(0, Math.round((flyer.hp / Math.max(1, flyer.maxHp)) * 100));
  return `
    <div style="display:flex;flex-direction:column;align-items:center;pointer-events:none;opacity:${flyer.detected ? 1 : 0.65};">
      <div style="width:26px;height:26px;border-radius:9999px;background:rgba(11,12,14,0.82);${ring}display:flex;align-items:center;justify-content:center;">
        ${shape}
      </div>
      <div style="margin-top:2px;padding:1px 4px;border-radius:3px;background:rgba(9,9,11,0.85);color:#f4f4f5;font-size:9px;font-family:monospace;white-space:nowrap;border:1px solid rgba(255,255,255,0.12);">
        ${flyer.name.slice(0, 14)} ${flyer.radarLocked ? 'LOCK' : ''}
      </div>
      <div style="width:24px;height:2px;background:rgba(39,39,42,0.9);margin-top:1px;border-radius:2px;overflow:hidden;">
        <div style="width:${hpPct}%;height:100%;background:${c};"></div>
      </div>
    </div>
  `;
}

export default function CampaignRealMapView({
  level,
  role,
  battlePhase,
  deployedBatteries,
  selectedBatteryUid,
  armedDefenseItem,
  queuedOffense,
  launchOrigins,
  activeLaunchOriginId,
  liveFlyers,
  liveInterceptors,
  liveExplosions,
  liveBatteriesSnapshot,
  hqHpPct,
  radioFeed,
  onMapClickPlaceOrMove,
  onSelectDeployedBattery,
  onSelectLaunchOrigin,
}: CampaignRealMapViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileRef = useRef<L.TileLayer | null>(null);

  const layersRef = useRef<{
    corridors: L.LayerGroup;
    ranges: L.LayerGroup;
    bases: L.LayerGroup;
    units: L.LayerGroup;
    fx: L.LayerGroup;
  } | null>(null);

  // High-FPS persistent caches for active projectiles during RUNNING
  const flyerCacheRef = useRef<Map<string, { marker: L.Marker; trail: L.Polyline }>>(new Map());
  const interceptorCacheRef = useRef<Map<string, { marker: L.Marker; trail: L.Polyline }>>(new Map());
  const fxLayerRef = useRef<L.LayerGroup | null>(null);

  const [tileMode, setTileMode] = useState<'dark' | 'satellite' | 'topo'>('dark');
  const [showRmax, setShowRmax] = useState(true);
  const [showRne, setShowRne] = useState(true);
  const [showCorridors, setShowCorridors] = useState(true);

  const clickCbRef = useRef(onMapClickPlaceOrMove);
  clickCbRef.current = onMapClickPlaceOrMove;

  // 1. Initialize Leaflet Map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: level.mapCenter,
      zoom: level.mapZoom,
      minZoom: 4,
      maxZoom: 14,
      zoomControl: false,
      attributionControl: false,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    const tile = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 16 }
    ).addTo(map);
    tileRef.current = tile;

    const corridors = L.layerGroup().addTo(map);
    const ranges = L.layerGroup().addTo(map);
    const bases = L.layerGroup().addTo(map);
    const units = L.layerGroup().addTo(map);
    const fx = L.layerGroup().addTo(map);

    layersRef.current = { corridors, ranges, bases, units, fx };
    fxLayerRef.current = fx;
    mapRef.current = map;

    map.on('click', (e: L.LeafletMouseEvent) => {
      clickCbRef.current(
        Number(e.latlng.lat.toFixed(5)),
        Number(e.latlng.lng.toFixed(5))
      );
    });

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
      flyerCacheRef.current.clear();
      interceptorCacheRef.current.clear();
    };
  }, []);

  // Refocus camera smoothly whenever active level changes
  useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.flyTo(level.mapCenter, level.mapZoom, { duration: 0.75 });
  }, [level.level, level.mapCenter, level.mapZoom]);

  // Switch Basemap Tile
  useEffect(() => {
    if (!mapRef.current || !tileRef.current) return;
    mapRef.current.removeLayer(tileRef.current);
    const url =
      tileMode === 'satellite'
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
        : tileMode === 'topo'
        ? 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
        : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}';
    const next = L.tileLayer(url, { maxZoom: 16 }).addTo(mapRef.current);
    tileRef.current = next;
  }, [tileMode]);

  // Render Airbases, Corridors, and Static/Prep Defense Rings
  useEffect(() => {
    const groups = layersRef.current;
    if (!groups || !mapRef.current) return;

    groups.corridors.clearLayers();
    groups.ranges.clearLayers();
    groups.bases.clearLayers();
    groups.units.clearLayers();

    // 1. Muted Theater Background Airbases (low visual weight so mission bases pop cleanly)
    STRATEGIC_AIRBASES.forEach((base) => {
      const isTarget = base.id === level.targetBaseId;
      if (isTarget) return; // drawn prominently below
      L.circleMarker([base.lat, base.lng], {
        radius: 3.5,
        color: '#22c55e',
        weight: 1,
        opacity: 0.32,
        fillColor: '#16a34a',
        fillOpacity: 0.14,
      })
        .bindTooltip(`${base.name} (${base.command})`, { direction: 'top' })
        .addTo(groups.bases);
    });

    FOREIGN_FORWARD_AIRBASES.forEach((fb) => {
      const isActiveLaunch = level.launchBaseIds.includes(fb.id);
      if (isActiveLaunch) return; // drawn interactively below
      L.circleMarker([fb.lat, fb.lng], {
        radius: 3,
        color: fb.country === 'CN' ? '#eab308' : '#ef4444',
        weight: 1,
        opacity: 0.25,
        fillOpacity: 0.1,
      })
        .bindTooltip(`${fb.name}`, { direction: 'top' })
        .addTo(groups.bases);
    });

    // 2. Mission Contested Strategic Airbase (Emerald/Gold Objective)
    const hqColor = hqHpPct > 60 ? '#22c55e' : hqHpPct > 30 ? '#f59e0b' : '#ef4444';
    const targetIcon = L.divIcon({
      className: 'campaign-base-marker',
      html: `
        <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-82%);cursor:pointer;">
          <div style="margin-bottom:3px;padding:2px 6px;border-radius:4px;background:rgba(11,12,14,0.94);border:1px solid rgba(200,169,106,0.5);color:#f4f4f5;font-size:10px;font-family:monospace;font-weight:700;white-space:nowrap;">
            ${level.airbaseName} • ${hqHpPct}%
          </div>
          <div style="width:28px;height:28px;border-radius:8px;background:rgba(11,12,14,0.92);border:2px solid ${hqColor};box-shadow:0 0 18px ${hqColor}66;display:flex;align-items:center;justify-content:center;color:${hqColor};font-size:12px;font-weight:900;">★</div>
        </div>
      `,
      iconSize: [0, 0],
    });
    L.marker([level.targetLat, level.targetLng], { icon: targetIcon, zIndexOffset: 200 })
      .addTo(groups.bases);

    // 3. Opposing Launch Airbases (+ Forward Border Staging shown only in ATTACKER mode)
    launchOrigins.forEach((origin) => {
      if (role === 'DEFENDER' && origin.isForwardStaging) return;
      const isSelectedOrigin = role === 'ATTACKER' && origin.id === activeLaunchOriginId;
      const borderCol = isSelectedOrigin ? '#d4bc89' : origin.isForwardStaging ? '#f59e0b' : '#ef4444';
      const iconHtml = `
        <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);cursor:pointer;">
          <div style="width:${isSelectedOrigin ? 22 : 17}px;height:${isSelectedOrigin ? 22 : 17}px;transform:rotate(45deg);border-radius:3px;background:rgba(20,10,12,0.92);border:2px solid ${borderCol};box-shadow:0 0 ${isSelectedOrigin ? 16 : 8}px ${borderCol}66;display:flex;align-items:center;justify-content:center;">
            <div style="width:5px;height:5px;border-radius:9999px;background:${borderCol};"></div>
          </div>
          <div style="margin-top:4px;padding:1px 5px;border-radius:4px;background:rgba(11,12,14,0.88);border:1px solid ${borderCol}55;color:${isSelectedOrigin ? '#facc15' : '#fca5a5'};font-size:9px;font-family:monospace;white-space:nowrap;">
            ${origin.shortName} (${Math.round(origin.distToTargetKm)}km)
          </div>
        </div>
      `;
      const m = L.marker([origin.lat, origin.lng], {
        icon: L.divIcon({ className: 'campaign-launch-marker', html: iconHtml, iconSize: [0, 0] }),
        zIndexOffset: 150,
      }).addTo(groups.bases);
      if (role === 'ATTACKER' && battlePhase === 'PREP') {
        m.on('click', (e) => {
          L.DomEvent.stopPropagation(e);
          onSelectLaunchOrigin(origin.id);
        });
      }
    });

    // 4. Threat / Strike Corridors
    if (showCorridors) {
      if (role === 'DEFENDER') {
        // Group incoming enemy attacks by launch corridor so Defender sees tactical axes cleanly
        const axisMap = new Map<string, { lat: number; lng: number; labels: string[]; lowNoe: boolean }>();
        level.aiAttackPackage.forEach((pkg: CampaignEnemyUnit) => {
          const key = `${pkg.launchLat.toFixed(2)},${pkg.launchLng.toFixed(2)}`;
          const existing = axisMap.get(key) || {
            lat: pkg.launchLat,
            lng: pkg.launchLng,
            labels: [],
            lowNoe: false,
          };
          existing.labels.push(`${pkg.count}x ${pkg.name} [${pkg.flightProfile}]`);
          if (pkg.flightProfile === 'LOW_NOE') existing.lowNoe = true;
          axisMap.set(key, existing);
        });

        axisMap.forEach((axis) => {
          L.polyline(
            [
              [axis.lat, axis.lng],
              [level.targetLat, level.targetLng],
            ],
            {
              color: axis.lowNoe ? '#f59e0b' : '#ef4444',
              weight: battlePhase === 'PREP' ? 1.8 : 0.9,
              opacity: battlePhase === 'PREP' ? 0.55 : 0.22,
              dashArray: '6, 7',
            }
          )
            .bindTooltip(`THREAT AXIS: ${axis.labels.join(' | ')}`, { sticky: true })
            .addTo(groups.corridors);
        });
      } else {
        // ATTACKER: draw queued strike vectors + active launch preview line
        const selOrigin = launchOrigins.find((o) => o.id === activeLaunchOriginId);
        if (selOrigin && battlePhase === 'PREP') {
          L.polyline(
            [
              [selOrigin.lat, selOrigin.lng],
              [level.targetLat, level.targetLng],
            ],
            {
              color: '#d4bc89',
              weight: 1.5,
              opacity: 0.45,
              dashArray: '4, 6',
            }
          ).addTo(groups.corridors);
        }
        queuedOffense.forEach((q) => {
          const dist = haversineKm(q.launchLat, q.launchLng, level.targetLat, level.targetLng);
          const inRange = dist <= q.item.maxRangeKm;
          const midPt = inRange
            ? [level.targetLat, level.targetLng]
            : interpolateLatLng(q.launchLat, q.launchLng, level.targetLat, level.targetLng, q.item.maxRangeKm / Math.max(1, dist));
          const col = !inRange ? '#71717a' : q.profile === 'LOW_NOE' ? '#f59e0b' : q.profile === 'BALLISTIC' ? '#d4bc89' : '#ef4444';
          L.polyline([[q.launchLat, q.launchLng], midPt as [number, number]], {
            color: col,
            weight: battlePhase === 'PREP' ? 2.1 : 1,
            opacity: battlePhase === 'PREP' ? 0.72 : 0.25,
            dashArray: q.profile === 'LOW_NOE' ? '4, 5' : undefined,
          })
            .bindTooltip(
              `${q.item.name} (${q.profile}) • ${Math.round(dist)} km / Max ${q.item.maxRangeKm} km ${inRange ? 'IN RANGE' : 'SHORTFALL'}`,
              { sticky: true }
            )
            .addTo(groups.corridors);
        });
      }
    }

    // 5. Render Defense Batteries (Player units in DEFENDER, AI IADS Recon Rings in ATTACKER)
    const activeDefs =
      role === 'DEFENDER'
        ? battlePhase === 'PREP'
          ? deployedBatteries
          : liveBatteriesSnapshot
        : [];

    if (role === 'DEFENDER') {
      // Radar C2 datalink gold lines
      const radars = activeDefs.filter((b) => b.item.roleType === 'RADAR' && b.hp > 0);
      activeDefs.forEach((b) => {
        if (b.hp <= 0) return;
        const isRadar = b.item.roleType === 'RADAR';
        const isSelected = b.uid === selectedBatteryUid;
        const col = isRadar ? '#eab308' : b.item.roleType === 'CIWS' ? '#34d399' : '#22c55e';

        if (!isRadar) {
          const linkedRadar = radars.find(
            (r) => haversineKm(r.lat, r.lng, b.lat, b.lng) <= r.item.radarRange
          );
          if (linkedRadar) {
            L.polyline(
              [
                [linkedRadar.lat, linkedRadar.lng],
                [b.lat, b.lng],
              ],
              {
                color: '#d4bc89',
                weight: 1,
                opacity: 0.4,
                dashArray: '3, 5',
              }
            ).addTo(groups.corridors);
          }
        }

        if (showRmax) {
          L.circle([b.lat, b.lng], {
            radius: b.item.range * 1000,
            color: col,
            weight: isSelected ? 2 : 1,
            opacity: isSelected ? 0.72 : battlePhase === 'PREP' ? 0.35 : 0.16,
            fillColor: col,
            fillOpacity: isSelected ? 0.07 : battlePhase === 'PREP' ? 0.03 : 0.008,
            dashArray: isRadar ? '8, 6' : undefined,
          }).addTo(groups.ranges);
        }

        if (showRne && !isRadar) {
          L.circle([b.lat, b.lng], {
            radius: b.item.range * 550, // 55% No-Escape Zone
            color: col,
            weight: isSelected ? 1.5 : 0.8,
            opacity: isSelected ? 0.65 : battlePhase === 'PREP' ? 0.25 : 0.12,
            fillOpacity: 0,
            dashArray: '3, 4',
          }).addTo(groups.ranges);
        }

        const badge = isRadar
          ? 'RDR'
          : `${b.ammo}/${b.maxAmmo}`;
        const docBadge = !isRadar && b.doctrine === 'HVU_ONLY' ? ' [HVU]' : '';
        const unitIcon = L.divIcon({
          className: 'campaign-sam-marker',
          html: `
            <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);cursor:pointer;">
              <div style="width:22px;height:22px;border-radius:6px;background:rgba(11,12,14,0.92);border:2px solid ${isSelected ? '#d4bc89' : col};box-shadow:0 0 ${isSelected ? 14 : 8}px ${col}66;display:flex;align-items:center;justify-content:center;color:${col};font-size:10px;font-weight:900;">
                ${isRadar ? '📡' : '▲'}
              </div>
              <div style="margin-top:2px;padding:1px 5px;border-radius:3px;background:rgba(9,9,11,0.9);border:1px solid rgba(255,255,255,0.16);color:#e4e4e7;font-size:9px;font-family:monospace;white-space:nowrap;">
                ${b.item.name.slice(0, 12)} · ${badge}${docBadge}
              </div>
            </div>
          `,
          iconSize: [0, 0],
        });

        const marker = L.marker([b.lat, b.lng], {
          icon: unitIcon,
          zIndexOffset: isSelected ? 300 : 120,
        }).addTo(groups.units);
        marker.on('click', (e) => {
          L.DomEvent.stopPropagation(e);
          onSelectDeployedBattery(b.uid);
        });
      });

      // Preview cursor ring if an item is armed from Store
      if (armedDefenseItem && battlePhase === 'PREP') {
        L.circle([level.targetLat, level.targetLng], {
          radius: armedDefenseItem.range * 1000,
          color: '#d4bc89',
          weight: 1,
          opacity: 0.25,
          fillOpacity: 0,
          dashArray: '4, 6',
        }).addTo(groups.ranges);
      }
    } else {
      // ATTACKER: Show OPFOR IADS estimated coverage so player plans flanking/SEAD!
      level.aiDefenseGrid.forEach((ai: AiDefenseEmplacement) => {
        const isRadar = ai.roleType === 'RADAR';
        const col = isRadar ? '#eab308' : ai.roleType === 'CIWS' ? '#34d399' : '#22c55e';
        if (showRmax) {
          L.circle([ai.lat, ai.lng], {
            radius: ai.range * 1000,
            color: col,
            weight: 1.1,
            opacity: battlePhase === 'PREP' ? 0.32 : 0.16,
            fillColor: col,
            fillOpacity: battlePhase === 'PREP' ? 0.025 : 0.008,
            dashArray: '5, 5',
          }).addTo(groups.ranges);
        }
        const aiIcon = L.divIcon({
          className: 'campaign-ai-sam',
          html: `
            <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);">
              <div style="width:20px;height:20px;border-radius:5px;background:rgba(11,12,14,0.88);border:1.5px solid ${col};color:${col};font-size:10px;display:flex;align-items:center;justify-content:center;">
                ${isRadar ? '📡' : '▲'}
              </div>
              <div style="margin-top:2px;padding:1px 4px;border-radius:3px;background:rgba(9,9,11,0.82);color:#a1a1aa;font-size:8px;font-family:monospace;white-space:nowrap;">
                ${ai.name.slice(0, 14)}
              </div>
            </div>
          `,
          iconSize: [0, 0],
        });
        L.marker([ai.lat, ai.lng], { icon: aiIcon, zIndexOffset: 100 })
          .bindTooltip(`${ai.name} (${ai.roleType}) • Engagement Envelope: ${ai.range} km${ai.doctrine === 'HVU_ONLY' ? ' • HVU Filter' : ''}`)
          .addTo(groups.units);
      });
    }
  }, [
    level,
    role,
    battlePhase,
    deployedBatteries,
    liveBatteriesSnapshot,
    selectedBatteryUid,
    armedDefenseItem,
    queuedOffense,
    launchOrigins,
    activeLaunchOriginId,
    hqHpPct,
    showRmax,
    showRne,
    showCorridors,
    onSelectDeployedBattery,
    onSelectLaunchOrigin,
  ]);

  // 6. 60FPS Live Projectile & Interceptor Updater (Marker Caching, Zero Layer Clear!)
  useEffect(() => {
    const map = mapRef.current;
    const fxLayer = fxLayerRef.current;
    if (!map || !fxLayer) return;

    const flyerCache = flyerCacheRef.current;
    const activeFlyerIds = new Set<string>();

    liveFlyers.forEach((f) => {
      if (!f.alive) return;
      activeFlyerIds.add(f.uid);
      const cached = flyerCache.get(f.uid);
      const html = makeThreatSvgHtml(f);

      if (!cached) {
        const marker = L.marker([f.lat, f.lng], {
          icon: L.divIcon({ className: 'campaign-flyer', html, iconSize: [28, 38], iconAnchor: [14, 14] }),
          zIndexOffset: 400,
        }).addTo(map);
        const trail = L.polyline(
          [
            [f.startLat, f.startLng],
            [f.lat, f.lng],
          ],
          {
            color: f.radarLocked ? '#f59e0b' : f.color || '#ef4444',
            weight: f.radarLocked ? 2 : 1.3,
            opacity: 0.65,
            dashArray: f.flightProfile === 'LOW_NOE' ? '3, 5' : undefined,
          }
        ).addTo(map);
        flyerCache.set(f.uid, { marker, trail });
      } else {
        cached.marker.setLatLng([f.lat, f.lng]);
        cached.marker.setIcon(
          L.divIcon({ className: 'campaign-flyer', html, iconSize: [28, 38], iconAnchor: [14, 14] })
        );
        cached.trail.setLatLngs([
          [f.startLat, f.startLng],
          [f.lat, f.lng],
        ]);
      }
    });

    flyerCache.forEach((val, id) => {
      if (!activeFlyerIds.has(id)) {
        map.removeLayer(val.marker);
        map.removeLayer(val.trail);
        flyerCache.delete(id);
      }
    });

    // Interceptors
    const intCache = interceptorCacheRef.current;
    const activeIntIds = new Set<string>();

    liveInterceptors.forEach((ic) => {
      if (!ic.alive) return;
      activeIntIds.add(ic.uid);
      const heading = Math.round(ic.headingDeg);
      const iconHtml = `
        <div style="transform:rotate(${heading}deg);display:flex;align-items:center;justify-content:center;">
          <div style="width:4px;height:14px;border-radius:3px;background:#fef08a;box-shadow:0 0 8px #f59e0b;"></div>
        </div>
      `;
      const cached = intCache.get(ic.uid);
      if (!cached) {
        const marker = L.marker([ic.lat, ic.lng], {
          icon: L.divIcon({ className: 'campaign-int', html: iconHtml, iconSize: [14, 14], iconAnchor: [7, 7] }),
          zIndexOffset: 450,
        }).addTo(map);
        const trail = L.polyline(
          [
            [ic.startLat, ic.startLng],
            [ic.lat, ic.lng],
          ],
          {
            color: '#facc15',
            weight: 1.6,
            opacity: 0.72,
          }
        ).addTo(map);
        intCache.set(ic.uid, { marker, trail });
      } else {
        cached.marker.setLatLng([ic.lat, ic.lng]);
        cached.marker.setIcon(
          L.divIcon({ className: 'campaign-int', html: iconHtml, iconSize: [14, 14], iconAnchor: [7, 7] })
        );
        cached.trail.setLatLngs([
          [ic.startLat, ic.startLng],
          [ic.lat, ic.lng],
        ]);
      }
    });

    intCache.forEach((val, id) => {
      if (!activeIntIds.has(id)) {
        map.removeLayer(val.marker);
        map.removeLayer(val.trail);
        intCache.delete(id);
      }
    });

    // Explosions
    fxLayer.clearLayers();
    liveExplosions.forEach((ex) => {
      L.circleMarker([ex.lat, ex.lng], {
        radius: ex.radiusPx,
        color: ex.color,
        weight: 2,
        opacity: ex.alpha,
        fillColor: ex.color,
        fillOpacity: ex.alpha * 0.35,
      }).addTo(fxLayer);
    });
  }, [liveFlyers, liveInterceptors, liveExplosions]);

  return (
    <div className="relative w-full h-[520px] xl:h-[580px] rounded-2xl overflow-hidden border border-[#c8a96a]/30 bg-[#0b0c0e] shadow-2xl select-none">
      <div ref={containerRef} className="w-full h-full z-0" />

      {/* TOP LEFT MAP CONTROLS (NO BLUE COLORS) */}
      <div className="absolute top-3 left-3 z-[500] flex flex-wrap items-center gap-1.5 bg-[#0b0c0e]/90 border border-white/15 rounded-xl px-2.5 py-1.5 backdrop-blur-md">
        <span className="text-[10px] font-mono font-bold text-[#d4bc89] pr-1.5 border-r border-white/15">
          {level.sectorCode}
        </span>
        {(['dark', 'satellite', 'topo'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setTileMode(m)}
            className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase cursor-pointer transition ${
              tileMode === m
                ? 'bg-[#c8a96a] text-black font-black'
                : 'text-zinc-300 hover:text-white'
            }`}
          >
            {m === 'dark' ? 'Dark C2' : m === 'satellite' ? 'Sat' : 'Topo'}
          </button>
        ))}
        <span className="w-px h-3 bg-white/15 mx-0.5" />
        <button
          type="button"
          onClick={() => setShowRmax((v) => !v)}
          className={`px-2 py-0.5 rounded text-[10px] font-mono cursor-pointer border ${
            showRmax
              ? 'bg-amber-950/60 border-[#c8a96a]/50 text-[#d4bc89]'
              : 'bg-zinc-900/80 border-white/10 text-zinc-500'
          }`}
        >
          Rmax
        </button>
        <button
          type="button"
          onClick={() => setShowRne((v) => !v)}
          className={`px-2 py-0.5 rounded text-[10px] font-mono cursor-pointer border ${
            showRne
              ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300'
              : 'bg-zinc-900/80 border-white/10 text-zinc-500'
          }`}
        >
          Rne
        </button>
        <button
          type="button"
          onClick={() => setShowCorridors((v) => !v)}
          className={`px-2 py-0.5 rounded text-[10px] font-mono cursor-pointer border ${
            showCorridors
              ? 'bg-red-950/50 border-red-500/40 text-red-300'
              : 'bg-zinc-900/80 border-white/10 text-zinc-500'
          }`}
        >
          Axes
        </button>
        <button
          type="button"
          onClick={() => mapRef.current?.flyTo(level.mapCenter, level.mapZoom, { duration: 0.6 })}
          className="px-2 py-0.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-[10px] font-mono text-zinc-300 cursor-pointer"
        >
          Recenter
        </button>
      </div>

      {/* TOP RIGHT TACTICAL CURSOR INSTRUCTION PILL */}
      {battlePhase === 'PREP' && (
        <div className="absolute top-3 right-3 z-[500] max-w-xs px-3 py-1.5 rounded-xl bg-[#0b0c0e]/90 border border-[#c8a96a]/40 text-[10px] font-mono text-zinc-200 pointer-events-none backdrop-blur-md">
          {role === 'DEFENDER'
            ? armedDefenseItem
              ? `CLICK MAP TO DEPLOY: ${armedDefenseItem.name} (${armedDefenseItem.range}km)`
              : selectedBatteryUid
              ? 'CLICK MAP TO RELOCATE SELECTED BATTERY'
              : 'SELECT SYSTEM IN STORE -> CLICK MAP CORRIDORS TO DEPLOY'
            : `CLICK ANY RED/AMBER LAUNCH BASE ON MAP • ACTIVE: ${
                launchOrigins.find((o) => o.id === activeLaunchOriginId)?.shortName || 'SELECTED'
              }`}
        </div>
      )}

      {/* BOTTOM LEFT COMBAT RADIO FEED */}
      {radioFeed.length > 0 && (
        <div className="absolute bottom-3 left-3 z-[500] max-w-sm space-y-1 pointer-events-none">
          {radioFeed.slice(0, 4).map((msg) => (
            <div
              key={msg.id}
              className={`px-2.5 py-1 rounded-lg bg-[#0b0c0e]/85 border text-[10px] font-mono backdrop-blur-sm ${
                msg.kind === 'KILL'
                  ? 'border-emerald-500/40 text-emerald-300'
                  : msg.kind === 'LOCK'
                  ? 'border-amber-500/40 text-amber-300'
                  : msg.kind === 'ALERT'
                  ? 'border-red-500/50 text-red-300'
                  : 'border-white/15 text-zinc-300'
              }`}
            >
              {msg.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
