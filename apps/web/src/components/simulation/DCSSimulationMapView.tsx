'use client';

import React, { useEffect, useRef, useState, useMemo } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { InspectorTarget } from './EquipmentInspector';
import { STRATEGIC_AIRBASES, StrategicAirbase } from '../map/IndiaGeoData';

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

import { haversineKm, localSimOffsetToLatLng } from './TheaterGeoUtils';

export const DCS_THEATERS: DCSTheater[] = [
  {
    id: 'full_theater',
    name: 'Full Strategic Theater (India–Pakistan Sector)',
    code: 'THEATER-ALL',
    center: [29.8, 72.5],
    zoom: 6,
    bounds: {
      minLat: 22.0,
      maxLat: 37.2,
      minLng: 61.2,
      maxLng: 82.0,
    },
    hqCoord: [31.25, 75.75],
    hqName: 'Western & Integrated Air Command Theater',
    description: 'Full cross-border theater linking forward Pakistani launch zones and Indian strategic airbase air-defence shields.',
  },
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
    color?: string;
  };
  x: number;
  y: number;
  lat?: number;
  lng?: number;
  targetLat?: number;
  targetLng?: number;
  targetBaseName?: string;
  maxRangeKm?: number;
  flownKm?: number;
  fellShort?: boolean;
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
  lat?: number;
  lng?: number;
  stationedBaseName?: string;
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
  lat?: number;
  lng?: number;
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
  lat?: number;
  lng?: number;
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
  targetAirbase?: StrategicAirbase | null;
  onSelectTarget: (target: InspectorTarget) => void;
}

// ---------------------------------------------------------------------------
// GEODESIC COORDINATE CONVERTER
// ---------------------------------------------------------------------------
// Converts simulation normalized 0..100 percentages to real theater (lat, lng)
export function simToLatLng(simX: number, simY: number, theater: DCSTheater = DCS_THEATERS[0]): [number, number] {
  const lng = theater.bounds.minLng + (simX / 100) * (theater.bounds.maxLng - theater.bounds.minLng);
  // simY: 0 is top (North), 100 is bottom (South)
  const lat = theater.bounds.maxLat - (simY / 100) * (theater.bounds.maxLat - theater.bounds.minLat);
  return [lat, lng];
}

// Converts real theater (lat, lng) to simulation normalized 0..100 percentages
export function latLngToSim(lat: number, lng: number, theater: DCSTheater = DCS_THEATERS[0]): { x: number; y: number } {
  const simX = ((lng - theater.bounds.minLng) / (theater.bounds.maxLng - theater.bounds.minLng)) * 100;
  const simY = ((theater.bounds.maxLat - lat) / (theater.bounds.maxLat - theater.bounds.minLat)) * 100;
  return {
    x: Math.max(15, Math.min(85, Math.round(simX * 10) / 10)),
    y: Math.max(45, Math.min(88, Math.round(simY * 10) / 10)),
  };
}

// Computes bearing from point A to point B in degrees (0..360)
export function computeBearing(from: [number, number], to: [number, number]): number {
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
  targetAirbase,
  onSelectTarget,
}: DCSSimulationMapViewProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  // Layers
  const airbasesLayerRef = useRef<L.LayerGroup | null>(null);
  const defendersLayerRef = useRef<L.LayerGroup | null>(null);
  const domesLayerRef = useRef<L.LayerGroup | null>(null);
  const threatsLayerRef = useRef<L.LayerGroup | null>(null);
  const interceptorsLayerRef = useRef<L.LayerGroup | null>(null);
  const effectsLayerRef = useRef<L.LayerGroup | null>(null);

  // Persistent Leaflet marker caches to eliminate DOM thrashing on live simulation ticks
  const threatCacheRef = useRef<Map<string, { marker: L.Marker; line?: L.Polyline; isLocked?: boolean; isReturning?: boolean; fellShort?: boolean }>>(new Map());
  const interceptorCacheRef = useRef<Map<string, L.Marker>>(new Map());

  // State
  const [activeTheater, setActiveTheater] = useState<DCSTheater>(DCS_THEATERS[0]);
  const [tileProvider, setTileProvider] = useState<'dark' | 'satellite' | 'street'>('dark');
  const [showRmax, setShowRmax] = useState(true);
  const [showRne, setShowRne] = useState(false);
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
      minZoom: 4,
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
    airbasesLayerRef.current = L.layerGroup().addTo(map);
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

    // Render muted background Theater Command HQ beacon (low contrast so live missiles stand out)
    const hqLatLng = activeTheater.hqCoord;
    const hqIcon = L.divIcon({
      className: 'custom-leaflet-marker',
      html: `
        <div style="opacity:0.42;display:flex;align-items:center;justify-content:center;">
          <div style="width:14px;height:14px;border-radius:4px;background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.45);"></div>
        </div>
      `,
      iconSize: [14, 14],
      iconAnchor: [7, 7],
    });
    const hqMarker = L.marker(hqLatLng, { icon: hqIcon, zIndexOffset: 20 }).addTo(defendersLayerRef.current);
    hqMarker.bindTooltip(activeTheater.hqName, { direction: 'top', className: 'tactical-tooltip' });

    // Render Each Placed Defender Battery
    defenders.forEach(battery => {
      const latlng: [number, number] =
        battery.lat !== undefined && battery.lng !== undefined
          ? [battery.lat, battery.lng]
          : targetAirbase
          ? localSimOffsetToLatLng(battery.x, battery.y, targetAirbase.lat, targetAirbase.lng)
          : simToLatLng(battery.x, battery.y, activeTheater);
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
        ? '#f59e0b'
        : '#22c55e';

      // 1. Rmax Ring (Subtle blended background outline so range color never washes out combat)
      if (showRmax && !battery.isDestroyed) {
        L.circle(latlng, {
          radius: rMaxMeters,
          color: color,
          weight: isSelected ? 1.8 : 0.85,
          opacity: isSelected ? 0.65 : 0.14,
          fillColor: color,
          fillOpacity: isSelected ? 0.04 : 0.008,
          dashArray: '6, 6',
        }).addTo(domesLayerRef.current!);
      }

      // 2. Rne (No-Escape Zone, ultra-subtle unless selected)
      if (showRne && !battery.isDestroyed && !isRadar) {
        L.circle(latlng, {
          radius: rNeMeters,
          color: color,
          weight: isSelected ? 1.4 : 0.75,
          opacity: isSelected ? 0.55 : 0.14,
          fillOpacity: 0,
          dashArray: '3, 5',
        }).addTo(domesLayerRef.current!);
      }

      // 3. Rmin (Dead Zone)
      if (showRmin && !battery.isDestroyed && !isRadar) {
        L.circle(latlng, {
          radius: rMinMeters,
          color: '#f43f5e',
          weight: 1.0,
          opacity: 0.45,
          fillColor: '#f43f5e',
          fillOpacity: 0.05,
        }).addTo(domesLayerRef.current!);
      }

      // Active Air Defence System Marker (Crisp emerald/gold diamond without noisy upright banner unless selected)
      const iconHtml = `
        <div style="position: relative; display: flex; flex-direction: column; align-items: center;">
          <div style="
            width: 18px; height: 18px;
            transform: rotate(45deg);
            background: ${battery.isDestroyed ? 'rgba(239, 68, 68, 0.3)' : 'rgba(12, 16, 22, 0.92)'};
            border: 2px solid ${color};
            box-shadow: 0 0 12px ${color};
            display: flex; align-items: center; justify-content: center;
            cursor: pointer;
          ">
            <div style="width:6px;height:6px;border-radius:50%;background:${color};"></div>
          </div>
          ${
            showLabels && isSelected
              ? `<div style="margin-top:5px;font-family:monospace;font-size:8.5px;font-weight:700;color:${color};background:rgba(10,12,16,0.92);padding:1px 4px;border-radius:3px;border:0.5px solid ${color}55;white-space:nowrap;pointer-events:none;">${battery.system.name.split(' ')[0]} [${rangeKm}km]</div>`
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
          status: battery.isDestroyed ? 'DESTROYED' : battery.stationedBaseName ? `STATIONED: ${battery.stationedBaseName}` : 'OPERATIONAL',
          description: `DCS WEZ Envelopes: Rmax: ${rangeKm}km | Rne: ${(rangeKm * 0.55).toFixed(0)}km | Rmin: ${Math.min(5, rangeKm * 0.05).toFixed(1)}km`,
        });
      });
    });
  }, [defenders, activeTheater, targetAirbase, showRmax, showRne, showRmin, showLabels, selectedUnitId]);

  // 4b. Render Strategic Airbases & Defended Target Reticle
  useEffect(() => {
    if (!mapInstanceRef.current || !airbasesLayerRef.current) return;
    airbasesLayerRef.current.clearLayers();

    // Airbases in or near active theater bounds
    const theaterAirbases = STRATEGIC_AIRBASES.filter(ab =>
      ab.lat >= activeTheater.bounds.minLat - 0.5 &&
      ab.lat <= activeTheater.bounds.maxLat + 0.5 &&
      ab.lng >= activeTheater.bounds.minLng - 0.5 &&
      ab.lng <= activeTheater.bounds.maxLng + 0.5
    );

    // Ensure targetAirbase is in the render list even if slightly outside bounds
    const airbasesToRender = [...theaterAirbases];
    if (targetAirbase && !airbasesToRender.some(ab => ab.id === targetAirbase.id)) {
      airbasesToRender.push(targetAirbase);
    }

    airbasesToRender.forEach(ab => {
      const isTarget = targetAirbase ? (targetAirbase.id === ab.id || targetAirbase.name === ab.name) : false;
      const isSelected = selectedUnitId === ab.id;

      const airbaseIconHtml = isTarget
        ? `
          <div style="position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; cursor: pointer;">
            <!-- Pulsing Alarm Warning Wave -->
            <div style="
              position: absolute;
              width: 44px; height: 44px; border-radius: 50%;
              border: 2px solid #ef4444;
              box-shadow: 0 0 16px #ef4444;
              animation: ping 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;
              pointer-events: none;
            "></div>

            <!-- Rotating Target Reticle Ring -->
            <div style="
              position: absolute;
              width: 32px; height: 32px; border-radius: 50%;
              border: 1.5px dashed #f87171;
              animation: spin 5s linear infinite;
              box-shadow: 0 0 12px rgba(239, 68, 68, 0.6);
              pointer-events: none;
            "></div>

            <!-- Core Target Airbase Beacon -->
            <div style="
              width: 24px; height: 24px; border-radius: 50%;
              background: rgba(220, 38, 38, 0.95);
              border: 2px solid #ffffff;
              display: flex; align-items: center; justify-content: center;
              box-shadow: 0 0 16px #ef4444;
              z-index: 2;
            ">
              <svg viewBox="0 0 24 24" width="12" height="12" fill="#ffffff">
                <path d="M12 2 L14 8 L20 10 L15 14 L16 20 L12 17 L8 20 L9 14 L4 10 L10 8 Z" />
              </svg>
            </div>

            <!-- Tactical Target Callout Badge -->
            <div style="
              margin-top: 6px;
              background: rgba(15, 23, 42, 0.95);
              border: 1px solid #ef4444;
              padding: 2px 6px;
              border-radius: 4px;
              box-shadow: 0 2px 10px rgba(0,0,0,0.8);
              white-space: nowrap;
              pointer-events: none;
              display: flex; flex-direction: column; align-items: center;
              z-index: 3;
            ">
              <span style="font-family: monospace; font-size: 8px; font-weight: 900; color: #fca5a5; letter-spacing: 0.5px;">
                🎯 DEFENDED TARGET
              </span>
              <span style="font-family: monospace; font-size: 10px; font-weight: 800; color: #ffffff;">
                ${ab.name}
              </span>
            </div>
          </div>
        `
        : `
          <div style="display:flex;align-items:center;justify-content:center;cursor:pointer;opacity:${isSelected ? 0.95 : 0.32};">
            <div style="
              width: 10px; height: 10px; border-radius: 50%;
              background: rgba(22, 163, 74, 0.55);
              border: 1.5px solid rgba(134, 239, 172, 0.85);
            "></div>
          </div>
        `;

      const marker = L.marker([ab.lat, ab.lng], {
        icon: L.divIcon({
          className: 'custom-leaflet-marker',
          html: airbaseIconHtml,
          iconSize: isTarget ? [44, 44] : [14, 14],
          iconAnchor: isTarget ? [22, 22] : [7, 7],
        }),
        zIndexOffset: isTarget ? 280 : 30,
      }).addTo(airbasesLayerRef.current!);

      marker.bindTooltip(`${ab.name} (${ab.command})`, { direction: 'top' });

      marker.on('click', () => {
        setSelectedUnitId(ab.id);
        onSelectTarget({
          id: ab.id,
          name: ab.name,
          type: 'DEFENDER',
          category: 'MILITARY_AIRBASE',
          country: 'India',
          status: isTarget ? 'DEFENDED TARGET UNDER ATTACK' : ab.status,
          description: `${ab.command} Air Base • Elev: ${ab.elevation}m • Squadrons: ${ab.squadrons} • Aircraft: ${ab.aircraft.join(', ')} • Runways: ${ab.runways}`,
        });
      });
    });
  }, [activeTheater, targetAirbase, showLabels, selectedUnitId]);

  // 5. Render Inbound Threats with In-Place Marker Pooling (Zero DOM Thrash)
  useEffect(() => {
    if (!mapInstanceRef.current || !threatsLayerRef.current) return;
    const layer = threatsLayerRef.current;
    const cache = threatCacheRef.current;
    const activeIds = new Set<string>();

    threats.forEach(t => {
      if (t.isDead || t.isLeaked) return;
      activeIds.add(t.id);

      const currentLatLng: [number, number] =
        t.lat !== undefined && t.lng !== undefined
          ? [t.lat, t.lng]
          : simToLatLng(t.x, t.y, activeTheater);
      const targetLatLng: [number, number] =
        t.targetLat !== undefined && t.targetLng !== undefined
          ? [t.targetLat, t.targetLng]
          : targetAirbase
          ? [targetAirbase.lat, targetAirbase.lng]
          : simToLatLng(t.targetX ?? 50, t.targetY ?? 80, activeTheater);

      const heading = computeBearing(currentLatLng, targetLatLng);
      const isLocked = !!t.detected;
      const isFellShort = !!t.fellShort;

      const existing = cache.get(t.id);
      if (
        existing &&
        existing.isLocked === isLocked &&
        existing.isReturning === !!t.isReturning &&
        existing.fellShort === isFellShort
      ) {
        existing.marker.setLatLng(currentLatLng);
        existing.line?.setLatLngs([currentLatLng, targetLatLng]);
        const el = existing.marker.getElement();
        const rotEl = el?.querySelector('[data-rotator="true"]') as HTMLElement | null;
        if (rotEl) rotEl.style.transform = `rotate(${heading}deg)`;
        return;
      }

      if (existing) {
        layer.removeLayer(existing.marker);
        if (existing.line) layer.removeLayer(existing.line);
        cache.delete(t.id);
      }

      const vectorLine = L.polyline([currentLatLng, targetLatLng], {
        color: isFellShort ? '#71717a' : '#ef4444',
        weight: 1.2,
        opacity: isFellShort ? 0.25 : 0.38,
        dashArray: '4, 6',
        interactive: false,
      }).addTo(layer);

      const leaderLength = isFellShort ? 0 : Math.max(14, t.threat.speed * 10);
      const threatColor = isFellShort ? '#a1a1aa' : t.isReturning ? '#94a3b8' : t.threat.color || '#ef4444';
      const threatType = t.threat.type || 'CRUISE';
      let bogeySvgContent = '';

      if (isFellShort) {
        bogeySvgContent = `
          <circle cx="12" cy="12" r="8" fill="none" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="3 2" />
          <line x1="7" y1="7" x2="17" y2="17" stroke="#f59e0b" stroke-width="2" />
          <line x1="17" y1="7" x2="7" y2="17" stroke="#f59e0b" stroke-width="2" />
        `;
      } else if (threatType === 'BALLISTIC') {
        bogeySvgContent = `<path d="M12 1 L13.8 5 L13.5 19 L15.5 22 L14 23 L12 21.5 L10 23 L8.5 22 L10.5 19 L10.2 5 Z" fill="${threatColor}" stroke="#ffffff" stroke-width="0.8" />`;
      } else if (threatType === 'CRUISE' || threatType === 'HYPERSONIC' || threatType === 'GLIDE_BOMB' || threatType === 'TACTICAL_MISSILE') {
        bogeySvgContent = `<path d="M12 1 L13.5 6 L13.5 10 L19 14 L18 15.5 L13.5 13.5 L13.5 19 L16 22 L14.5 22.5 L12 20.5 L9.5 22.5 L8 22 L10.5 19 L10.5 13.5 L6 15.5 L5 14 L10.5 10 L10.5 6 Z" fill="${threatColor}" stroke="#ffffff" stroke-width="0.8" />`;
      } else if (threatType === 'FIGHTER') {
        bogeySvgContent = `<path d="M12 2 L13.2 6 L14.5 9 L22 16 L20.5 17.5 L14.5 15.5 L14.5 18.5 L18 21.5 L16.5 22.5 L13.5 21 L12 21.8 L10.5 21 L7.5 22.5 L6 21.5 L9.5 18.5 L9.5 15.5 L3.5 17.5 L2 16 L9.5 9 L10.8 6 Z" fill="${threatColor}" stroke="#ffffff" stroke-width="0.8" /><circle cx="12" cy="7.5" r="1.2" fill="#f59e0b" />`;
      } else {
        bogeySvgContent = `<line x1="12" y1="2" x2="12" y2="22" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" /><line x1="2" y1="9" x2="22" y2="9" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" /><path d="M12 4 C13.2 4 14 6 14 9 C14 12 13.2 14 12 14 C10.8 14 10 12 10 9 C10 6 10.8 4 12 4 Z" fill="${threatColor}" stroke="#ffffff" stroke-width="0.8" />`;
      }

      const threatIconHtml = `
        <div style="position: relative; display: flex; flex-direction: column; align-items: center; cursor: pointer;">
          <div data-rotator="true" style="width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; transform: rotate(${heading}deg);">
            ${leaderLength > 0 ? `<div style="position: absolute; bottom: 12px; width: 1.5px; height: ${leaderLength}px; background: #ef4444; box-shadow: 0 0 6px #ef4444; transform-origin: bottom center;"></div>` : ''}
            <svg width="22" height="22" viewBox="0 0 24 24">${bogeySvgContent}</svg>
          </div>
          ${isLocked && !isFellShort ? `<div style="position: absolute; top: -6px; width: 32px; height: 32px; border-radius: 50%; border: 1.5px dashed #f43f5e; animation: spin 3s linear infinite;"></div>` : ''}
          ${
            showLabels
              ? `<div style="margin-top: 4px; background: rgba(14, 16, 20, 0.92); padding: 2px 6px; border-radius: 4px; border: 0.5px solid ${isFellShort ? '#f59e0b88' : '#ef444488'}; white-space: nowrap; pointer-events: none;">
                  <span style="font-family: monospace; font-size: 9px; font-weight: 800; color: ${isFellShort ? '#fbbf24' : '#f87171'};">
                    ${isFellShort ? `${t.threat.name.split(' ')[0]} [FELL SHORT]` : t.threat.name}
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
      }).addTo(layer);

      marker.on('click', () => {
        setSelectedUnitId(t.id);
        const remKm = Math.round(haversineKm(currentLatLng[0], currentLatLng[1], targetLatLng[0], targetLatLng[1]));
        onSelectTarget({
          id: t.id,
          name: t.threat.name,
          type: 'THREAT',
          category: t.threat.type,
          country: t.threat.country,
          speed: t.threat.speed,
          flownKm: t.flownKm,
          maxRangeKm: t.maxRangeKm,
          rcs: t.threat.rcs,
          cost: t.threat.cost,
          status: isFellShort
            ? 'RANGE EXHAUSTED (FELL SHORT)'
            : t.isReturning
            ? 'RETREATING (RTB)'
            : t.detected
            ? 'LOCKED BY RADAR'
            : 'INBOUND PENETRATION',
          description: `Heading ${heading.toFixed(0)}° • Range Flown: ${Math.round(t.flownKm ?? 0)} / ${t.maxRangeKm ?? '--'} km • To Target (${t.targetBaseName || 'Sector'}): ${remKm} km`,
        });
      });

      cache.set(t.id, {
        marker,
        line: vectorLine,
        isLocked,
        isReturning: !!t.isReturning,
        fellShort: isFellShort,
      });
    });

    cache.forEach((entry, id) => {
      if (!activeIds.has(id)) {
        layer.removeLayer(entry.marker);
        if (entry.line) layer.removeLayer(entry.line);
        cache.delete(id);
      }
    });
  }, [threats, activeTheater, showLabels, targetAirbase]);

  // 6. Render SAM Interceptors with In-Place Marker Pooling (Zero DOM Thrash)
  useEffect(() => {
    if (!mapInstanceRef.current || !interceptorsLayerRef.current) return;
    const layer = interceptorsLayerRef.current;
    const cache = interceptorCacheRef.current;
    const activeIds = new Set<string>();

    interceptors.forEach(int => {
      if (int.isDead) return;
      activeIds.add(int.id);

      const currentLatLng: [number, number] =
        int.lat !== undefined && int.lng !== undefined
          ? [int.lat, int.lng]
          : targetAirbase
          ? localSimOffsetToLatLng(int.x, int.y, targetAirbase.lat, targetAirbase.lng)
          : simToLatLng(int.x, int.y, activeTheater);

      const existing = cache.get(int.id);
      if (existing) {
        existing.setLatLng(currentLatLng);
        return;
      }

      const targetThreat = threats.find(t => t.id === int.targetId);
      const targetLatLng: [number, number] =
        targetThreat && targetThreat.lat !== undefined && targetThreat.lng !== undefined
          ? [targetThreat.lat, targetThreat.lng]
          : targetThreat
          ? simToLatLng(targetThreat.x, targetThreat.y, activeTheater)
          : currentLatLng;
      const heading = computeBearing(currentLatLng, targetLatLng);

      const interceptorHtml = `
        <div style="position: relative; display: flex; align-items: center; justify-content: center;">
          <div style="position: absolute; width: 3.5px; height: 22px; background: linear-gradient(to top, #ffffff, #bef264, #22c55e, transparent); box-shadow: 0 0 10px #bef264; transform: rotate(${heading}deg); transform-origin: center bottom;"></div>
          <div style="width: 10px; height: 10px; border-radius: 50%; background: #ffffff; border: 2px solid #22c55e; box-shadow: 0 0 14px #bef264, 0 0 6px #ffffff;"></div>
        </div>
      `;

      const marker = L.marker(currentLatLng, {
        icon: L.divIcon({
          className: 'custom-leaflet-marker',
          html: interceptorHtml,
          iconSize: [20, 20],
          iconAnchor: [10, 10],
        }),
        zIndexOffset: 800,
      }).addTo(layer);

      cache.set(int.id, marker);
    });

    cache.forEach((marker, id) => {
      if (!activeIds.has(id)) {
        layer.removeLayer(marker);
        cache.delete(id);
      }
    });
  }, [interceptors, threats, activeTheater, targetAirbase]);

  // 7. Render Kinetic Detonation Explosions on Map
  useEffect(() => {
    if (!mapInstanceRef.current || !effectsLayerRef.current) return;
    effectsLayerRef.current.clearLayers();

    const now = Date.now();
    explosions.forEach(exp => {
      if (!exp.createdAt) return;
      const ageMs = now - exp.createdAt;
      if (ageMs < 0 || ageMs > 1800) return; // Fade cleanly after 1.8s

      const latlng: [number, number] =
        exp.lat !== undefined && exp.lng !== undefined
          ? [exp.lat, exp.lng]
          : targetAirbase
          ? localSimOffsetToLatLng(exp.x, exp.y, targetAirbase.lat, targetAirbase.lng)
          : simToLatLng(exp.x, exp.y, activeTheater);
      const blastRadius = 2500 + (ageMs / 1800) * 6500;

      // Subtle translucent kinetic shockwave pulse
      L.circle(latlng, {
        radius: blastRadius,
        color: '#f59e0b',
        weight: 1.5,
        opacity: Math.max(0, 0.75 * (1 - ageMs / 1800)),
        fillColor: '#fbbf24',
        fillOpacity: Math.max(0, 0.16 * (1 - ageMs / 1800)),
      }).addTo(effectsLayerRef.current!);

      // Compact translucent splash tag (does not obscure sky or incoming salvo)
      const splashHtml = `
        <div style="
          padding: 1px 6px; border-radius: 3px;
          background: rgba(15, 23, 42, 0.78);
          border: 1px solid rgba(251, 191, 36, 0.55);
          color: #fde68a; font-family: monospace; font-size: 9px; font-weight: 800;
          letter-spacing: 0.4px; white-space: nowrap;
          box-shadow: 0 0 10px rgba(245, 158, 11, 0.35);
          opacity: ${Math.max(0.15, 1 - ageMs / 1800).toFixed(2)};
        ">
          SPLASH
        </div>
      `;

      L.marker(latlng, {
        icon: L.divIcon({
          className: 'custom-leaflet-marker',
          html: splashHtml,
          iconSize: [56, 18],
          iconAnchor: [28, 9],
        }),
      }).addTo(effectsLayerRef.current!);
    });
  }, [explosions, activeTheater, targetAirbase]);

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
            className="bg-zinc-900 text-xs font-mono font-bold text-zinc-200 border border-white/10 rounded-lg px-2 py-1 outline-none cursor-pointer hover:border-amber-400/50"
          >
            {DCS_THEATERS.map(th => (
              <option key={th.id} value={th.id}>
                {th.name}
              </option>
            ))}
          </select>
        </div>

        {/* Right: Map Layers & WEZ Rings Toggle */}
        <div className="flex items-center gap-1.5 pointer-events-auto bg-zinc-950/85 backdrop-blur-md p-1.5 px-2.5 rounded-full border border-white/15 shadow-xl">
          {/* Basemap Switcher */}
          <div className="flex items-center p-0.5 bg-white/5 rounded-full border border-white/10 text-[10px] font-mono font-semibold">
            <button
              type="button"
              onClick={() => setTileProvider('dark')}
              className={`px-2 py-0.5 rounded-full transition-all cursor-pointer ${
                tileProvider === 'dark' ? 'bg-amber-500 text-zinc-950 font-bold' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Dark C2
            </button>
            <button
              type="button"
              onClick={() => setTileProvider('satellite')}
              className={`px-2 py-0.5 rounded-full transition-all cursor-pointer ${
                tileProvider === 'satellite' ? 'bg-amber-500 text-zinc-950 font-bold' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Satellite
            </button>
            <button
              type="button"
              onClick={() => setTileProvider('street')}
              className={`px-2 py-0.5 rounded-full transition-all cursor-pointer ${
                tileProvider === 'street' ? 'bg-amber-500 text-zinc-950 font-bold' : 'text-zinc-400 hover:text-white'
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
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-sm'
                : 'text-zinc-500 hover:text-zinc-300 border border-transparent'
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
      <div className="absolute bottom-3 right-12 z-[1000] pointer-events-auto bg-zinc-950/90 backdrop-blur-md px-3 py-2 rounded-xl border border-white/10 text-[10px] font-mono shadow-xl hidden sm:flex flex-col gap-1">
        <div className="text-zinc-400 font-bold tracking-wider uppercase border-b border-white/10 pb-1 flex items-center justify-between gap-4">
          <span>DCS WEAPON ENVELOPES</span>
          <span className="text-amber-400">GEODESIC KM</span>
        </div>
        <div className="flex items-center gap-2 text-amber-300">
          <span className="w-3 h-0.5 border-b border-dashed border-amber-400" />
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
