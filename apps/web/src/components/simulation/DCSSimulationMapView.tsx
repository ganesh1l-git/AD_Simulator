'use client';

import React, { useEffect, useRef, useState, useMemo } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { InspectorTarget } from './EquipmentInspector';

// ---------------------------------------------------------------------------
// DCS THEATER PRESETS: Authentic geopolitical sectors with realistic coordinates
// ---------------------------------------------------------------------------
export interface DCSTheater {
  id: string;
  name: string;
  code: string;
  center: [number, number]; // [lat, lng]
  zoom: number;
  bounds: {
    minLat: number;
    maxLat: number;
    minLng: number;
    maxLng: number;
  };
  hqCoord: [number, number];
  hqName: string;
  description: string;
}

export const DCS_THEATERS: DCSTheater[] = [
  {
    id: 'punjab_west',
    name: 'Western Front (Punjab / Lahore Axis)',
    code: 'WAC-SEC-01',
    center: [31.45, 75.25],
    zoom: 8,
    bounds: {
      minLat: 30.0,
      maxLat: 33.2,
      minLng: 73.2,
      maxLng: 77.5,
    },
    hqCoord: [31.25, 75.75], // Adampur / Halwara AFS
    hqName: 'Western Air Command Forward C2 (Adampur / Halwara)',
    description: 'High-density air defense corridor guarding Punjab plains and national transit arteries against supersonic incursions.',
  },
  {
    id: 'ladakh_lac',
    name: 'Northern LAC (Ladakh / Aksai Chin)',
    code: 'LAC-SEC-02',
    center: [34.15, 77.85],
    zoom: 8,
    bounds: {
      minLat: 33.0,
      maxLat: 35.8,
      minLng: 75.8,
      maxLng: 79.8,
    },
    hqCoord: [34.13, 77.55], // Leh AFS
    hqName: 'Air Force Station Leh / 14 Corps HQ',
    description: 'Extreme high-altitude battlefield with mountainous terrain radar shadows and strategic standoff corridors.',
  },
  {
    id: 'rajasthan_desert',
    name: 'Desert Sector (Rajasthan / Thar)',
    code: 'SWAC-SEC-03',
    center: [26.45, 72.40],
    zoom: 8,
    bounds: {
      minLat: 24.8,
      maxLat: 28.2,
      minLng: 70.0,
      maxLng: 74.8,
    },
    hqCoord: [26.25, 73.05], // Jodhpur AFS
    hqName: 'Jodhpur Air Base Strategic Direction Center',
    description: 'Wide open desert corridor ideal for supersonic low-level terrain masking and long-range standoff cruise missiles.',
  },
  {
    id: 'delhi_shield',
    name: 'National Capital Air Defense Shield (Delhi NCR)',
    code: 'CAP-SEC-04',
    center: [28.61, 77.20],
    zoom: 9,
    bounds: {
      minLat: 27.8,
      maxLat: 29.5,
      minLng: 76.2,
      maxLng: 78.4,
    },
    hqCoord: [28.58, 77.20], // Hindan / Subroto Park
    hqName: 'Air HQ Command & Control Fortress (Subroto Park)',
    description: 'Multi-tiered integrated missile umbrella protecting the national capital with layered S-400, MR-SAM, and QRSAM.',
  },
];

// ---------------------------------------------------------------------------
// DATA INTERFACES
// ---------------------------------------------------------------------------
export interface ThreatData {
  id: string;
  threat: {
    id?: string;
    name: string;
    type: string;
    speed: number;
    altitude: number;
    rcs?: number;
    cost?: number;
    country?: string;
  };
  x: number;
  y: number;
  currentAlt?: number;
  targetX?: number;
  targetY?: number;
  progress?: number;
  isDead?: boolean;
  isLeaked?: boolean;
  detected?: boolean;
  isReturning?: boolean;
  isPatrolling?: boolean;
  distanceToTarget?: number;
}

export interface DefenderData {
  id: string;
  system: {
    id: string;
    name: string;
    category: string;
    range: number; // in km
    altitude?: number;
    batteryCost: number;
    country?: string;
    missileName?: string;
    radarRange?: number;
  };
  x: number;
  y: number;
  missilesPurchased?: number | string;
  isDestroyed?: boolean;
  selectedMissile?: {
    name: string;
    range: number;
    speed?: number;
    cost?: number;
  };
}

export interface InterceptorData {
  id: string;
  targetId: string;
  startX: number;
  startY: number;
  x: number;
  y: number;
  alt?: number;
  progress: number;
  isDead: boolean;
  speed: number;
  color?: string;
}

export interface ExplosionData {
  id: string;
  x: number;
  y: number;
  createdAt: number;
}

export interface DCSSimulationMapViewProps {
  threats: ThreatData[];
  defenders: DefenderData[];
  interceptors: InterceptorData[];
  explosions?: ExplosionData[];
  simTime: number;
  isPlaying: boolean;
  simSpeed: number;
  weather?: string;
  ecm?: string;
  onSelectTarget: (target: InspectorTarget) => void;
}

// ---------------------------------------------------------------------------
// GEODESIC COORDINATE CONVERTER
// ---------------------------------------------------------------------------
// Converts simulation normalized 0..100 percentages to real theater (lat, lng)
function simToLatLng(simX: number, simY: number, theater: DCSTheater): [number, number] {
  const lng = theater.bounds.minLng + (simX / 100) * (theater.bounds.maxLng - theater.bounds.minLng);
  // simY: 0 is top (North), 100 is bottom (South)
  const lat = theater.bounds.maxLat - (simY / 100) * (theater.bounds.maxLat - theater.bounds.minLat);
  return [lat, lng];
}

// Computes bearing from point A to point B in degrees (0..360)
function computeBearing(from: [number, number], to: [number, number]): number {
  const [lat1, lon1] = from.map(deg => (deg * Math.PI) / 180);
  const [lat2, lon2] = to.map(deg => (deg * Math.PI) / 180);
  const dLon = lon2 - lon1;
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  const brng = (Math.atan2(y, x) * 180) / Math.PI;
  return (brng + 360) % 360;
}

export default function DCSSimulationMapView({
  threats,
  defenders,
  interceptors,
  explosions = [],
  simTime,
  isPlaying,
  simSpeed,
  weather = 'CLEAR',
  ecm = 'OFF',
  onSelectTarget,
}: DCSSimulationMapViewProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  // Layers
  const defendersLayerRef = useRef<L.LayerGroup | null>(null);
  const domesLayerRef = useRef<L.LayerGroup | null>(null);
  const threatsLayerRef = useRef<L.LayerGroup | null>(null);
  const interceptorsLayerRef = useRef<L.LayerGroup | null>(null);
  const effectsLayerRef = useRef<L.LayerGroup | null>(null);

  // State
  const [activeTheater, setActiveTheater] = useState<DCSTheater>(DCS_THEATERS[0]);
  const [tileProvider, setTileProvider] = useState<'dark' | 'satellite' | 'street'>('dark');
  const [showRmax, setShowRmax] = useState(true);
  const [showRne, setShowRne] = useState(true);
  const [showRmin, setShowRmin] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);

  // DCS Combat Radio & Kill Feed Event Log
  const [killFeed, setKillFeed] = useState<Array<{ id: string; time: number; text: string; type: 'KILL' | 'LAUNCH' | 'RWR' }>>([]);
  const previousDeadRef = useRef<Set<string>>(new Set());

  // Detect new kills to trigger DCS radio chatter
  useEffect(() => {
    threats.forEach(t => {
      if (t.isDead && !previousDeadRef.current.has(t.id)) {
        previousDeadRef.current.add(t.id);
        const killMsg = `💥 SPLASH ONE: ${t.threat.name} NEUTRALIZED (T+${simTime}s)`;
        setKillFeed(prev => [
          { id: `${t.id}-${Date.now()}`, time: simTime, text: killMsg, type: 'KILL' },
          ...prev.slice(0, 4),
        ]);
      }
    });
  }, [threats, simTime]);

  // 1. Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: activeTheater.center,
      zoom: activeTheater.zoom,
      zoomControl: false,
      attributionControl: false,
      minZoom: 6,
      maxZoom: 16,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // Default tile: Esri Dark Gray Canvas
    const darkTile = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 16 }
    );
    darkTile.addTo(map);
    tileLayerRef.current = darkTile;

    // Tactical Layer Groups
    domesLayerRef.current = L.layerGroup().addTo(map);
    defendersLayerRef.current = L.layerGroup().addTo(map);
    threatsLayerRef.current = L.layerGroup().addTo(map);
    interceptorsLayerRef.current = L.layerGroup().addTo(map);
    effectsLayerRef.current = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // 2. Handle Theater Change
  const handleSelectTheater = (theater: DCSTheater) => {
    setActiveTheater(theater);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(theater.center, theater.zoom, { duration: 1.2 });
    }
  };

  // 3. Handle Basemap Switcher
  useEffect(() => {
    if (!mapInstanceRef.current || !tileLayerRef.current) return;
    mapInstanceRef.current.removeLayer(tileLayerRef.current);

    let url = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}';
    let maxZ = 16;

    if (tileProvider === 'satellite') {
      url = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
      maxZ = 18;
    } else if (tileProvider === 'street') {
      url = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
      maxZ = 19;
    }

    const newLayer = L.tileLayer(url, { maxZoom: maxZ });
    newLayer.addTo(mapInstanceRef.current);
    tileLayerRef.current = newLayer;
  }, [tileProvider]);

  // 4. Render Defenders & Authentic DCS Weapon Engagement Zones (WEZ)
  useEffect(() => {
    if (!mapInstanceRef.current || !defendersLayerRef.current || !domesLayerRef.current) return;
    defendersLayerRef.current.clearLayers();
    domesLayerRef.current.clearLayers();

    // Render Theater Command HQ marker
    const hqLatLng = activeTheater.hqCoord;
    const hqIcon = L.divIcon({
      className: 'custom-leaflet-marker',
      html: `
        <div style="position: relative; display: flex; align-items: center; justify-content: center;">
          <div style="width: 24px; height: 24px; border-radius: 6px; background: rgba(14, 165, 233, 0.2); border: 1.5px solid #38bdf8; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 16px rgba(56, 189, 248, 0.5);">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.5">
              <polygon points="12 2 2 7 12 12 22 7 12 2" />
              <polyline points="2 17 12 22 22 17" />
              <polyline points="2 12 12 17 22 12" />
            </svg>
          </div>
          <div style="position: absolute; top: -16px; font-family: monospace; font-size: 9px; font-weight: 800; color: #38bdf8; text-shadow: 0 1px 3px #000; white-space: nowrap; pointer-events: none;">
            HQ ${activeTheater.code}
          </div>
        </div>
      `,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });
    const hqMarker = L.marker(hqLatLng, { icon: hqIcon }).addTo(defendersLayerRef.current);
    hqMarker.bindTooltip(activeTheater.hqName, { direction: 'top', className: 'tactical-tooltip' });

    // Render Each Placed Defender Battery
    defenders.forEach(battery => {
      const latlng = simToLatLng(battery.x, battery.y, activeTheater);
      const isRadar = battery.system.category === 'RADAR';
      const rangeKm = battery.selectedMissile?.range || battery.system.range || 70;
      const isSelected = selectedUnitId === battery.id;

      // Realistic DCS Engagement Ranges (in meters)
      const rMaxMeters = rangeKm * 1000;
      // DCS No-Escape Zone (Rne / Rtr) is physically ~55% of Rmax
      const rNeMeters = rMaxMeters * 0.55;
      // Minimum arming/engagement range (Rmin) ~2.5km to 5km
      const rMinMeters = Math.min(5000, rMaxMeters * 0.05);

      // Color scheme: Radars in Gold, Long Range in Cyan, Medium/Short in Emerald, Destroyed in Red
      const color = battery.isDestroyed
        ? '#ef4444'
        : isRadar
        ? '#fbbf24'
        : rangeKm >= 200
        ? '#38bdf8'
        : '#10b981';

      // 1. Rmax Ring (Maximum Aerodynamic Reach)
      if (showRmax && !battery.isDestroyed) {
        L.circle(latlng, {
          radius: rMaxMeters,
          color: color,
          weight: isSelected ? 2 : 1.2,
          opacity: isSelected ? 0.8 : 0.4,
          fillColor: color,
          fillOpacity: isSelected ? 0.08 : 0.03,
          dashArray: '6, 6',
        }).addTo(domesLayerRef.current!);
      }

      // 2. Rne (No-Escape Zone)
      if (showRne && !battery.isDestroyed && !isRadar) {
        L.circle(latlng, {
          radius: rNeMeters,
          color: color,
          weight: 1.5,
          opacity: 0.7,
          fillColor: color,
          fillOpacity: 0.05,
          dashArray: '3, 4',
        }).addTo(domesLayerRef.current!);
      }

      // 3. Rmin (Dead Zone)
      if (showRmin && !battery.isDestroyed && !isRadar) {
        L.circle(latlng, {
          radius: rMinMeters,
          color: '#f43f5e',
          weight: 1.2,
          opacity: 0.7,
          fillColor: '#f43f5e',
          fillOpacity: 0.1,
        }).addTo(domesLayerRef.current!);
      }

      // Battery Tactical Icon
      const iconHtml = `
        <div style="position: relative; display: flex; flex-direction: column; align-items: center;">
          <div style="
            width: 22px; height: 22px;
            transform: rotate(45deg);
            background: ${battery.isDestroyed ? 'rgba(239, 68, 68, 0.3)' : 'rgba(15, 23, 42, 0.8)'};
            border: 1.5px solid ${color};
            box-shadow: 0 0 12px ${color}88;
            display: flex; align-items: center; justify-content: center;
            cursor: pointer;
          ">
            <div style="
              transform: rotate(-45deg);
              font-size: 10px; line-height: 1;
              color: ${color}; font-weight: bold;
            ">
              ${isRadar ? '📡' : '🎯'}
            </div>
          </div>
          ${
            showLabels
              ? `<div style="
                  margin-top: 5px;
                  font-family: monospace; font-size: 9px; font-weight: 700;
                  color: ${color}; background: rgba(5, 8, 17, 0.85);
                  padding: 1px 4px; border-radius: 3px; border: 0.5px solid ${color}44;
                  white-space: nowrap; pointer-events: none;
                ">
                  ${battery.system.name.split(' ')[0]} [${rangeKm}km]
                </div>`
              : ''
          }
        </div>
      `;

      const marker = L.marker(latlng, {
        icon: L.divIcon({
          className: 'custom-leaflet-marker',
          html: iconHtml,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        }),
      }).addTo(defendersLayerRef.current!);

      marker.on('click', () => {
        setSelectedUnitId(battery.id);
        onSelectTarget({
          id: battery.id,
          name: battery.system.name,
          type: 'DEFENDER',
          category: battery.system.category,
          country: battery.system.country,
          range: rangeKm,
          cost: battery.system.batteryCost,
          ammo: Number(battery.missilesPurchased) || 0,
          missileName: battery.selectedMissile?.name || battery.system.missileName,
          status: battery.isDestroyed ? 'DESTROYED' : 'OPERATIONAL',
          description: `DCS WEZ Envelopes: Rmax: ${rangeKm}km | Rne: ${(rangeKm * 0.55).toFixed(0)}km | Rmin: ${Math.min(5, rangeKm * 0.05).toFixed(1)}km`,
        });
      });
    });
  }, [defenders, activeTheater, showRmax, showRne, showRmin, showLabels, selectedUnitId]);

  // 5. Render Inbound Threats (DCS Red Coalition Bogeys)
  useEffect(() => {
    if (!mapInstanceRef.current || !threatsLayerRef.current) return;
    threatsLayerRef.current.clearLayers();

    threats.forEach(t => {
      if (t.isDead || t.isLeaked) return;

      const currentLatLng = simToLatLng(t.x, t.y, activeTheater);
      const targetLatLng = simToLatLng(t.targetX ?? 50, t.targetY ?? 80, activeTheater);
      const heading = computeBearing(currentLatLng, targetLatLng);
      const altMeters = t.currentAlt ?? t.threat.altitude ?? 5000;
      const mach = t.threat.speed.toFixed(1);
      const isAircraft = t.threat.type === 'FIGHTER' || t.threat.type === 'UAV';

      // Velocity Vector Leader length in pixels (proportional to Mach)
      const leaderLength = Math.max(16, t.threat.speed * 12);

      // Check if target is currently under radar lock
      const isLocked = t.detected;

      const threatIconHtml = `
        <div style="position: relative; display: flex; flex-direction: column; align-items: center; cursor: pointer;">
          <!-- DCS Bogey Chevron -->
          <div style="
            width: 24px; height: 24px;
            display: flex; align-items: center; justify-content: center;
            transform: rotate(${heading}deg);
          ">
            <!-- Speed Leader Vector Line -->
            <div style="
              position: absolute;
              bottom: 12px;
              width: 1.5px;
              height: ${leaderLength}px;
              background: #ef4444;
              box-shadow: 0 0 6px #ef4444;
              transform-origin: bottom center;
            "></div>

            <!-- Bogey SVG Symbol -->
            <svg width="22" height="22" viewBox="0 0 24 24" fill="#ef4444" stroke="#ffffff" stroke-width="1">
              ${
                t.threat.type === 'CRUISE' || t.threat.type === 'BALLISTIC'
                  ? `<polygon points="12 2 16 14 12 11 8 14" />
                     <rect x="11" y="11" width="2" height="11" />`
                  : `<polygon points="12 2 22 20 12 16 2 20" />`
              }
            </svg>
          </div>

          <!-- Radar Lock Strobe -->
          ${
            isLocked
              ? `<div style="
                  position: absolute; top: -6px;
                  width: 32px; height: 32px; border-radius: 50%;
                  border: 1.5px dashed #f43f5e;
                  animation: spin 3s linear infinite;
                  box-shadow: 0 0 8px #f43f5e;
                "></div>`
              : ''
          }

          <!-- DCS Tactical Data Tag -->
          ${
            showLabels
              ? `<div style="
                  margin-top: 4px;
                  display: flex; flex-direction: column; align-items: center;
                  background: rgba(15, 23, 42, 0.9);
                  padding: 2px 6px; border-radius: 4px;
                  border: 0.5px solid #ef444488;
                  white-space: nowrap; pointer-events: none;
                  box-shadow: 0 2px 8px rgba(0,0,0,0.7);
                ">
                  <span style="font-family: monospace; font-size: 9px; font-weight: 800; color: #f87171;">
                    ${t.threat.name}
                  </span>
                  <span style="font-family: monospace; font-size: 8px; color: #94a3b8;">
                    M${mach} • FL${(altMeters / 30.48).toFixed(0)} (${(altMeters / 1000).toFixed(1)}km)
                  </span>
                </div>`
              : ''
          }
        </div>
      `;

      const marker = L.marker(currentLatLng, {
        icon: L.divIcon({
          className: 'custom-leaflet-marker',
          html: threatIconHtml,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        }),
      }).addTo(threatsLayerRef.current!);

      marker.on('click', () => {
        setSelectedUnitId(t.id);
        onSelectTarget({
          id: t.id,
          name: t.threat.name,
          type: 'THREAT',
          category: t.threat.type,
          country: t.threat.country,
          speed: t.threat.speed,
          altitude: altMeters,
          rcs: t.threat.rcs,
          cost: t.threat.cost,
          status: t.isReturning ? 'RETREATING (RTB)' : t.detected ? 'LOCKED BY RADAR' : 'INBOUND PENETRATION',
          description: `Ingress Vector: Heading ${heading.toFixed(0)}° | Slant Distance to Target: ${(t.distanceToTarget ?? 200).toFixed(0)}km | Altitude: ${altMeters}m AGL`,
        });
      });
    });
  }, [threats, activeTheater, showLabels]);

  // 6. Render SAM Interceptors & Terminal Proportional Navigation
  useEffect(() => {
    if (!mapInstanceRef.current || !interceptorsLayerRef.current) return;
    interceptorsLayerRef.current.clearLayers();

    interceptors.forEach(int => {
      if (int.isDead) return;

      const currentLatLng = simToLatLng(int.x, int.y, activeTheater);
      const targetThreat = threats.find(t => t.id === int.targetId);
      const targetLatLng = targetThreat ? simToLatLng(targetThreat.x, targetThreat.y, activeTheater) : currentLatLng;
      const heading = computeBearing(currentLatLng, targetLatLng);

      const interceptorHtml = `
        <div style="position: relative; display: flex; align-items: center; justify-content: center;">
          <!-- Supersonic Rocket Exhaust Flame -->
          <div style="
            position: absolute;
            width: 3px; height: 16px;
            background: linear-gradient(to top, rgba(255,255,255,0.9), #38bdf8, transparent);
            box-shadow: 0 0 10px #38bdf8;
            transform: rotate(${heading}deg);
            transform-origin: center bottom;
          "></div>

          <!-- Interceptor Missile Body -->
          <div style="
            width: 8px; height: 8px; border-radius: 50%;
            background: #ffffff;
            border: 1.5px solid #38bdf8;
            box-shadow: 0 0 12px #38bdf8;
          "></div>

          <!-- Active Seeker Ping Pulse -->
          <div style="
            position: absolute;
            width: 20px; height: 20px; border-radius: 50%;
            border: 1px solid #38bdf8;
            opacity: 0.8;
            animation: ping 1.2s cubic-bezier(0, 0, 0.2, 1) infinite;
          "></div>
        </div>
      `;

      L.marker(currentLatLng, {
        icon: L.divIcon({
          className: 'custom-leaflet-marker',
          html: interceptorHtml,
          iconSize: [16, 16],
          iconAnchor: [8, 8],
        }),
      }).addTo(interceptorsLayerRef.current!);
    });
  }, [interceptors, threats, activeTheater]);

  // 7. Render Kinetic Detonation Explosions on Map
  useEffect(() => {
    if (!mapInstanceRef.current || !effectsLayerRef.current) return;
    effectsLayerRef.current.clearLayers();

    const now = Date.now();
    explosions.forEach(exp => {
      const ageMs = now - exp.createdAt;
      if (ageMs > 2500) return; // Disappear after 2.5 seconds

      const latlng = simToLatLng(exp.x, exp.y, activeTheater);
      const blastRadius = 3000 + (ageMs / 2500) * 8000; // Physical blast wave in meters

      // Kinetic Shockwave Blast Ring
      L.circle(latlng, {
        radius: blastRadius,
        color: '#f97316',
        weight: 2,
        opacity: Math.max(0, 1 - ageMs / 2500),
        fillColor: '#facc15',
        fillOpacity: Math.max(0, 0.3 - ageMs / 2500),
      }).addTo(effectsLayerRef.current!);

      // Splash Callout Badge
      const splashHtml = `
        <div style="
          padding: 2px 8px; border-radius: 4px;
          background: rgba(239, 68, 68, 0.9);
          border: 1px solid #fecaca;
          color: white; font-family: monospace; font-size: 10px; font-weight: 900;
          letter-spacing: 0.5px; white-space: nowrap;
          box-shadow: 0 0 16px rgba(239, 68, 68, 0.8);
          animation: bounce 0.6s ease-out;
        ">
          💥 KINETIC HIT • TARGET SPLASHED
        </div>
      `;

      L.marker(latlng, {
        icon: L.divIcon({
          className: 'custom-leaflet-marker',
          html: splashHtml,
          iconSize: [180, 24],
          iconAnchor: [90, 12],
        }),
      }).addTo(effectsLayerRef.current!);
    });
  }, [explosions, activeTheater]);

  return (
    <div
      className={`relative w-full rounded-3xl overflow-hidden border border-white/10 bg-[#050811] shadow-[0_24px_54px_rgba(0,0,0,0.7)] select-none transition-all duration-300 ${
        isFullscreen ? 'fixed inset-4 z-50 rounded-2xl' : 'h-[560px]'
      }`}
    >
      {/* Real Map Canvas */}
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* TOP HEADER CONTROLS BAR */}
      <div className="absolute top-3 inset-x-3 z-[1000] flex items-center justify-between pointer-events-none gap-2 flex-wrap">
        {/* Left: Theater Selector & Status */}
        <div className="flex items-center gap-2 pointer-events-auto bg-slate-950/80 backdrop-blur-md p-1.5 px-3 rounded-full border border-white/15 shadow-xl">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span className="text-[11px] font-mono font-extrabold text-emerald-400 tracking-wider uppercase">
            DCS F10 BATTLESPACE
          </span>
          <div className="w-[1px] h-3.5 bg-white/20" />
          <select
            value={activeTheater.id}
            onChange={e => {
              const selected = DCS_THEATERS.find(t => t.id === e.target.value);
              if (selected) handleSelectTheater(selected);
            }}
            aria-label="Select DCS Theater Sector"
            className="bg-slate-900 text-xs font-mono font-bold text-slate-200 border border-white/10 rounded-lg px-2 py-1 outline-none cursor-pointer hover:border-sky-400/50"
          >
            {DCS_THEATERS.map(th => (
              <option key={th.id} value={th.id}>
                📍 {th.name}
              </option>
            ))}
          </select>
        </div>

        {/* Right: Map Layers & WEZ Rings Toggle */}
        <div className="flex items-center gap-1.5 pointer-events-auto bg-slate-950/80 backdrop-blur-md p-1.5 px-2.5 rounded-full border border-white/15 shadow-xl">
          {/* Basemap Switcher */}
          <div className="flex items-center p-0.5 bg-white/5 rounded-full border border-white/10 text-[10px] font-mono font-semibold">
            <button
              type="button"
              onClick={() => setTileProvider('dark')}
              className={`px-2 py-0.5 rounded-full transition-all cursor-pointer ${
                tileProvider === 'dark' ? 'bg-sky-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Dark C2
            </button>
            <button
              type="button"
              onClick={() => setTileProvider('satellite')}
              className={`px-2 py-0.5 rounded-full transition-all cursor-pointer ${
                tileProvider === 'satellite' ? 'bg-sky-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Satellite
            </button>
            <button
              type="button"
              onClick={() => setTileProvider('street')}
              className={`px-2 py-0.5 rounded-full transition-all cursor-pointer ${
                tileProvider === 'street' ? 'bg-sky-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Topo
            </button>
          </div>

          <div className="w-[1px] h-3.5 bg-white/20" />

          {/* WEZ Envelope Toggles */}
          <button
            type="button"
            onClick={() => setShowRmax(!showRmax)}
            className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold transition-all cursor-pointer ${
              showRmax
                ? 'bg-sky-500/20 text-sky-400 border border-sky-500/40 shadow-sm'
                : 'text-slate-500 hover:text-slate-300 border border-transparent'
            }`}
            title="Toggle Maximum Aerodynamic Range (Rmax)"
          >
            Rmax
          </button>
          <button
            type="button"
            onClick={() => setShowRne(!showRne)}
            className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold transition-all cursor-pointer ${
              showRne
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-sm'
                : 'text-slate-500 hover:text-slate-300 border border-transparent'
            }`}
            title="Toggle No-Escape Zone (Rne / Rtr)"
          >
            Rne
          </button>
          <button
            type="button"
            onClick={() => setShowRmin(!showRmin)}
            className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold transition-all cursor-pointer ${
              showRmin
                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 shadow-sm'
                : 'text-slate-500 hover:text-slate-300 border border-transparent'
            }`}
            title="Toggle Minimum Arming Range (Rmin)"
          >
            Rmin
          </button>
          <button
            type="button"
            onClick={() => setShowLabels(!showLabels)}
            className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold transition-all cursor-pointer ${
              showLabels
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-sm'
                : 'text-slate-500 hover:text-slate-300 border border-transparent'
            }`}
            title="Toggle Tactical Labels"
          >
            Labels
          </button>

          <div className="w-[1px] h-3.5 bg-white/20" />

          {/* Fullscreen Expand */}
          <button
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1 rounded-md text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 transition-all cursor-pointer"
            title={isFullscreen ? 'Exit Fullscreen' : 'Big Map Fullscreen'}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              {isFullscreen ? (
                <>
                  <polyline points="4 14 10 14 10 20" />
                  <polyline points="20 10 14 10 14 4" />
                  <line x1="14" y1="10" x2="21" y2="3" />
                  <line x1="3" y1="21" x2="10" y2="14" />
                </>
              ) : (
                <>
                  <polyline points="15 3 21 3 21 9" />
                  <polyline points="9 21 3 21 3 15" />
                  <line x1="21" y1="3" x2="14" y2="10" />
                  <line x1="3" y1="21" x2="10" y2="14" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* BOTTOM LEFT: DCS Tactical Radio & Interception Kill Feed */}
      <div className="absolute bottom-3 left-3 z-[1000] max-w-sm pointer-events-none flex flex-col gap-1.5">
        {killFeed.map(feed => (
          <div
            key={feed.id}
            className="animate-in fade-in slide-in-from-bottom-2 duration-200 pointer-events-auto bg-slate-950/85 backdrop-blur-md px-3 py-1.5 rounded-lg border border-rose-500/30 text-rose-300 text-[11px] font-mono font-bold shadow-2xl flex items-center gap-2"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping" />
            <span>{feed.text}</span>
          </div>
        ))}
      </div>

      {/* BOTTOM RIGHT: Real-Life DCS WEZ Legend Card */}
      <div className="absolute bottom-3 right-12 z-[1000] pointer-events-auto bg-slate-950/85 backdrop-blur-md px-3 py-2 rounded-xl border border-white/10 text-[10px] font-mono shadow-xl hidden sm:flex flex-col gap-1">
        <div className="text-slate-400 font-bold tracking-wider uppercase border-b border-white/10 pb-1 flex items-center justify-between gap-4">
          <span>DCS WEAPON ENVELOPES</span>
          <span className="text-sky-400">GEODESIC KM</span>
        </div>
        <div className="flex items-center gap-2 text-sky-300">
          <span className="w-3 h-0.5 border-b border-dashed border-sky-400" />
          <span>Rmax: Max Aerodynamic Range</span>
        </div>
        <div className="flex items-center gap-2 text-emerald-300">
          <span className="w-3 h-0.5 border-b border-dashed border-emerald-400" />
          <span>Rne: No-Escape Zone (Pk 85%+)</span>
        </div>
        <div className="flex items-center gap-2 text-rose-300">
          <span className="w-3 h-0.5 border-b border-rose-400" />
          <span>Rmin: Minimum Arming Gate</span>
        </div>
      </div>
    </div>
  );
}
