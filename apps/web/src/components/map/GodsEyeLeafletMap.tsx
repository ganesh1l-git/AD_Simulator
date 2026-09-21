'use client';

import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import L from 'leaflet';
import {
  STRATEGIC_AIRBASES,
  STRATEGIC_ARMY_BASES,
  STRATEGIC_DEFENCE_SYSTEMS,
  STRATEGIC_METROS,
  IAF_COMMANDS,
  StrategicAirbase,
  StrategicArmyBase,
  StrategicDefenceSystem,
  StrategicMetro,
  haversineDistanceKm
} from './IndiaGeoData';
import {
  INITIAL_AIRCRAFT_ROSTER,
  FOREIGN_FORWARD_AIRBASES,
  TacticalAircraft,
  ForeignAirbase
} from './OpenSourceTacticalFeed';
import CockpitHUD from './CockpitHUD';

export interface GodsEyeLeafletMapProps {
  showDomes: boolean;
  domeMode?: 'focus' | 'all' | 'off';
  showAirbases: boolean;
  showArmyBases: boolean;
  showSystems: boolean;
  showMetros: boolean;
  showCommands?: boolean;
  filterCategory: string;
  cameraPreset: 'national' | 'western' | 'northern' | 'eastern' | 'peninsular' | 'topdown';
  simIncursion: boolean;
  selectedEntity: any;
  onSelectEntity: (entity: any) => void;
  tileProvider?: 'satellite' | 'dark' | 'street';
  onSetTileProvider?: (provider: 'satellite' | 'dark' | 'street') => void;
  sensorMode?: 'normal' | 'nvg' | 'flir' | 'crt';
  onSetSensorMode?: (mode: 'normal' | 'nvg' | 'flir' | 'crt') => void;
  chaseAircraftId?: string | null;
  onSetChaseAircraftId?: (id: string | null) => void;
  rulerActive?: boolean;
}

// ----------------------------------------------------
// Custom SVG DivIcons to prevent congestion & clustering
// ----------------------------------------------------

function createFighterIcon(ac: TacticalAircraft, isSelected: boolean) {
  const isHostile = ac.country === 'PK' || ac.country === 'CN' || ac.type === 'BOGEY';
  const color = isHostile ? '#ef4444' : '#00f0ff';
  const stroke = isSelected ? '#ffffff' : color;
  const shadow = isSelected ? `drop-shadow(0 0 8px ${color})` : `drop-shadow(0 0 4px rgba(0,0,0,0.8))`;

  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div style="display: flex; flex-direction: column; align-items: center; pointer-events: auto; transform: translate(-50%, -50%);">
        <div style="
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          transform: rotate(${ac.headingDeg}deg);
          filter: ${shadow};
          transition: transform 0.15s ease-out;
        ">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="${color}" stroke="${stroke}" stroke-width="1.2">
            <!-- Sleek Jet Chevron -->
            <path d="M12 2 L16 11 L22 14 L16 16 L14 22 L12 18 L10 22 L8 16 L2 14 L8 11 Z" />
          </svg>
        </div>
        <div style="
          margin-top: -2px;
          background: rgba(8, 14, 28, 0.9);
          border: 1px solid ${isSelected ? '#00f0ff' : 'rgba(255,255,255,0.2)'};
          color: ${isHostile ? '#fca5a5' : '#7dd3fc'};
          font-family: monospace;
          font-size: 9px;
          font-weight: 700;
          padding: 1px 4px;
          border-radius: 4px;
          white-space: nowrap;
          box-shadow: 0 2px 6px rgba(0,0,0,0.8);
          pointer-events: none;
        ">
          ${ac.callsign} <span style="color: #94a3b8; font-weight: normal;">M${ac.mach}</span>
        </div>
      </div>
    `,
    iconSize: [32, 44],
    iconAnchor: [16, 22]
  });
}

function createDroneIcon(ac: TacticalAircraft, isSelected: boolean) {
  const color = '#2dd4bf';
  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div style="display: flex; flex-direction: column; align-items: center; pointer-events: auto; transform: translate(-50%, -50%);">
        <div style="
          width: 28px;
          height: 28px;
          display: flex;
          align-items: center;
          justify-content: center;
          transform: rotate(${ac.headingDeg}deg);
          filter: drop-shadow(0 0 6px ${color});
        ">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="${color}" stroke-width="2">
            <line x1="2" y1="12" x2="22" y2="12" />
            <circle cx="12" cy="12" r="3" fill="${color}" />
            <path d="M12 6 L12 18" />
            <path d="M7 8 L17 8" />
          </svg>
        </div>
        <div style="
          margin-top: -2px;
          background: rgba(8, 14, 28, 0.9);
          border: 1px solid ${isSelected ? '#2dd4bf' : 'rgba(45,212,191,0.3)'};
          color: #5eead4;
          font-family: monospace;
          font-size: 8px;
          padding: 1px 4px;
          border-radius: 4px;
          white-space: nowrap;
        ">
          🛰️ ${ac.callsign}
        </div>
      </div>
    `,
    iconSize: [28, 40],
    iconAnchor: [14, 20]
  });
}

function createAirlinerIcon(ac: TacticalAircraft) {
  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div style="display: flex; flex-direction: column; align-items: center; pointer-events: auto; transform: translate(-50%, -50%);">
        <div style="
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          transform: rotate(${ac.headingDeg}deg);
          filter: drop-shadow(0 0 4px rgba(0,0,0,0.8));
        ">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="#e2e8f0" stroke="#0f172a" stroke-width="1">
            <path d="M12 2 C11.5 2 11 2.5 11 3.5 L11 9 L2 14 L2 16 L11 13 L11 19 L8 21 L8 22 L12 21 L16 22 L16 21 L13 19 L13 13 L22 16 L22 14 L13 9 L13 3.5 C13 2.5 12.5 2 12 2 Z" />
          </svg>
        </div>
        <div style="
          background: rgba(15, 23, 42, 0.85);
          border: 1px solid rgba(255,255,255,0.15);
          color: #cbd5e1;
          font-family: monospace;
          font-size: 8px;
          padding: 1px 3px;
          border-radius: 3px;
          white-space: nowrap;
        ">
          ${ac.callsign}
        </div>
      </div>
    `,
    iconSize: [24, 36],
    iconAnchor: [12, 18]
  });
}

function createAirbaseIcon(ab: StrategicAirbase, isSelected: boolean) {
  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div style="
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: ${isSelected ? '#00f0ff' : 'rgba(2, 132, 199, 0.85)'};
        border: 2px solid ${isSelected ? '#ffffff' : '#38bdf8'};
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 0 ${isSelected ? '12px #00f0ff' : '6px rgba(2, 132, 199, 0.6)'};
        cursor: pointer;
        transform: translate(-50%, -50%);
        transition: all 0.2s ease;
      " title="${ab.name} (${ab.command})">
        <svg viewBox="0 0 24 24" width="10" height="10" fill="#ffffff">
          <path d="M12 2 L14 8 L20 10 L15 14 L16 20 L12 17 L8 20 L9 14 L4 10 L10 8 Z" />
        </svg>
      </div>
    `,
    iconSize: [18, 18],
    iconAnchor: [9, 9]
  });
}

function createForeignAirbaseIcon(base: ForeignAirbase, isSelected: boolean) {
  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div style="
        width: 16px;
        height: 16px;
        border-radius: 4px;
        background: rgba(220, 38, 38, 0.85);
        border: 2px solid ${isSelected ? '#ffffff' : '#f87171'};
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 0 8px rgba(239, 68, 68, 0.6);
        cursor: pointer;
        transform: translate(-50%, -50%);
      " title="${base.name} (${base.country})">
        <div style="width: 4px; height: 4px; border-radius: 50%; background: #ffffff;"></div>
      </div>
    `,
    iconSize: [16, 16],
    iconAnchor: [8, 8]
  });
}

function createArmyBaseIcon(army: StrategicArmyBase, isSelected: boolean) {
  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div style="
        width: 16px;
        height: 16px;
        background: rgba(217, 119, 6, 0.85);
        border: 2px solid ${isSelected ? '#ffffff' : '#fbbf24'};
        transform: translate(-50%, -50%) rotate(45deg);
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 0 6px rgba(245, 158, 11, 0.5);
        cursor: pointer;
      " title="${army.corps} - ${army.name}">
        <div style="width: 4px; height: 4px; background: #ffffff;"></div>
      </div>
    `,
    iconSize: [16, 16],
    iconAnchor: [8, 8]
  });
}

function createSAMIcon(sys: StrategicDefenceSystem, isSelected: boolean) {
  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div style="
        width: 22px;
        height: 22px;
        border-radius: 50%;
        background: rgba(8, 14, 28, 0.9);
        border: 2px solid ${sys.color};
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 0 ${isSelected ? '14px ' + sys.color : '6px ' + sys.color};
        cursor: pointer;
        transform: translate(-50%, -50%);
        transition: all 0.2s ease;
      ">
        <div style="width: 8px; height: 8px; border-radius: 50%; background: ${sys.color};"></div>
      </div>
    `,
    iconSize: [22, 22],
    iconAnchor: [11, 11]
  });
}

function createMissileIcon(label: string, isInterception = false) {
  const color = isInterception ? '#00f0ff' : '#ef4444';
  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div style="display: flex; flex-direction: column; align-items: center; pointer-events: auto; transform: translate(-50%, -50%);">
        <div style="
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: rgba(8, 14, 28, 0.95);
          border: 2px solid ${color};
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 0 12px ${color};
          animation: pulse 1s infinite;
        ">
          <span style="font-size: 11px;">🚀</span>
        </div>
        <div style="
          margin-top: 2px;
          background: rgba(8, 14, 28, 0.95);
          border: 1px solid ${color};
          color: ${color};
          font-family: monospace;
          font-size: 8px;
          font-weight: 700;
          padding: 1px 4px;
          border-radius: 4px;
          white-space: nowrap;
        ">
          ${label}
        </div>
      </div>
    `,
    iconSize: [24, 40],
    iconAnchor: [12, 20]
  });
}

// ----------------------------------------------------
// Main GodsEyeLeafletMap Component
// ----------------------------------------------------

export default function GodsEyeLeafletMap({
  showDomes,
  domeMode = 'focus',
  showAirbases,
  showArmyBases,
  showSystems,
  showMetros,
  showCommands = true,
  filterCategory,
  cameraPreset,
  simIncursion,
  selectedEntity,
  onSelectEntity,
  tileProvider = 'satellite',
  onSetTileProvider,
  sensorMode = 'normal',
  onSetSensorMode,
  chaseAircraftId = null,
  onSetChaseAircraftId,
  rulerActive = false
}: GodsEyeLeafletMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  // Layers storage
  const aircraftMarkersRef = useRef<{ [id: string]: L.Marker }>({});
  const baseMarkersRef = useRef<L.LayerGroup>(L.layerGroup());
  const samCirclesRef = useRef<L.LayerGroup>(L.layerGroup());
  const incursionGroupRef = useRef<L.LayerGroup>(L.layerGroup());
  const rulerGroupRef = useRef<L.LayerGroup>(L.layerGroup());

  // Aircraft State
  const [aircraftList, setAircraftList] = useState<TacticalAircraft[]>(INITIAL_AIRCRAFT_ROSTER);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Ruler state
  const [rulerPoints, setRulerPoints] = useState<L.LatLng[]>([]);

  // Filter systems
  const filteredSystems = useMemo(() => {
    if (filterCategory === 'ALL') return STRATEGIC_DEFENCE_SYSTEMS;
    return STRATEGIC_DEFENCE_SYSTEMS.filter(s => s.category === filterCategory);
  }, [filterCategory]);

  // 1. Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Center on India [lat: 22.0, lng: 79.0]
    const map = L.map(mapContainerRef.current, {
      center: [22.8, 79.2],
      zoom: 5,
      minZoom: 3,
      maxZoom: 18,
      zoomControl: false,
      attributionControl: false
    });

    mapInstanceRef.current = map;

    // Custom tactical zoom control on bottom-right
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // Attach Layer Groups
    baseMarkersRef.current.addTo(map);
    samCirclesRef.current.addTo(map);
    incursionGroupRef.current.addTo(map);
    rulerGroupRef.current.addTo(map);

    // Click handler for ruler distance measurement
    map.on('click', (e: L.LeafletMouseEvent) => {
      if (!rulerActive) return;
      setRulerPoints(prev => [...prev, e.latlng]);
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // 2. Tile Provider Swapper (Esri Satellite, CartoDB Dark, OpenStreetMap)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    let url = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
    let maxZoom = 18;

    if (tileProvider === 'dark') {
      url = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}';
      maxZoom = 16;
    } else if (tileProvider === 'street') {
      url = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
      maxZoom = 19;
    }

    const newLayer = L.tileLayer(url, { maxZoom, subdomains: 'abcd' });
    newLayer.addTo(map);
    tileLayerRef.current = newLayer;
  }, [tileProvider]);

  // 3. Camera Presets (flyTo smooth pan & zoom like Google Maps)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const presets: { [key: string]: { center: [number, number]; zoom: number } } = {
      national: { center: [22.8, 79.2], zoom: 5 },
      western: { center: [28.5, 73.0], zoom: 6 },
      northern: { center: [34.0, 76.5], zoom: 7 },
      eastern: { center: [25.5, 91.5], zoom: 6 },
      peninsular: { center: [13.5, 78.5], zoom: 6 },
      topdown: { center: [22.5, 79.0], zoom: 5 }
    };

    const target = presets[cameraPreset];
    if (target) {
      map.flyTo(target.center, target.zoom, { duration: 1.4 });
    }
  }, [cameraPreset]);

  // 4. Render Strategic Airbases, Army Cantts, and SAM Domes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    baseMarkersRef.current.clearLayers();
    samCirclesRef.current.clearLayers();

    // 4a. Forward IAF Airbases
    if (showAirbases) {
      STRATEGIC_AIRBASES.forEach(ab => {
        const isSelected = selectedEntity?.id === ab.id;
        const marker = L.marker([ab.lat, ab.lng], {
          icon: createAirbaseIcon(ab, isSelected),
          zIndexOffset: 100
        });

        // Click to inspect
        marker.on('click', () => onSelectEntity(ab));

        // Tooltip
        marker.bindTooltip(`
          <div style="font-family: monospace; font-size: 11px;">
            <b style="color: #38bdf8;">✈️ ${ab.name}</b><br/>
            <span style="color: #94a3b8;">${ab.command} • Elev: ${ab.elevation}m</span><br/>
            <span style="color: #cbd5e1;">Sqns: ${ab.squadrons.split(',')[0]}</span>
          </div>
        `, { className: 'tactical-popup', direction: 'top', offset: [0, -10] });

        baseMarkersRef.current.addLayer(marker);
      });

      // 4b. Neighboring Foreign Airbases (Pakistan & China)
      FOREIGN_FORWARD_AIRBASES.forEach(base => {
        const isSelected = selectedEntity?.id === base.id;
        const marker = L.marker([base.lat, base.lng], {
          icon: createForeignAirbaseIcon(base, isSelected),
          zIndexOffset: 90
        });

        marker.on('click', () => onSelectEntity(base));
        marker.bindTooltip(`
          <div style="font-family: monospace; font-size: 11px;">
            <b style="color: #f87171;">⚠️ ${base.name} (${base.country})</b><br/>
            <span style="color: #94a3b8;">${base.commandSector}</span><br/>
            <span style="color: #fca5a5;">Aircraft: ${base.aircraft.join(', ')}</span>
          </div>
        `, { className: 'tactical-popup', direction: 'top', offset: [0, -8] });

        baseMarkersRef.current.addLayer(marker);
      });
    }

    // 4c. Indian Army Corps Formations
    if (showArmyBases) {
      STRATEGIC_ARMY_BASES.forEach(army => {
        const isSelected = selectedEntity?.id === army.id;
        const marker = L.marker([army.lat, army.lng], {
          icon: createArmyBaseIcon(army, isSelected),
          zIndexOffset: 80
        });

        marker.on('click', () => onSelectEntity(army));
        marker.bindTooltip(`
          <div style="font-family: monospace; font-size: 11px;">
            <b style="color: #fbbf24;">🎖️ ${army.corps} - ${army.name}</b><br/>
            <span style="color: #94a3b8;">${army.role}</span><br/>
            <span style="color: #fde68a;">AD: ${army.adEquipment}</span>
          </div>
        `, { className: 'tactical-popup', direction: 'top', offset: [0, -8] });

        baseMarkersRef.current.addLayer(marker);
      });
    }

    // 4d. SAM Batteries & Real Geodesic Defense Envelopes
    if (showSystems) {
      filteredSystems.forEach(sys => {
        const isSelected = selectedEntity?.id === sys.id;
        const marker = L.marker([sys.lat, sys.lng], {
          icon: createSAMIcon(sys, isSelected),
          zIndexOffset: 110
        });

        marker.on('click', () => onSelectEntity(sys));
        marker.bindTooltip(`
          <div style="font-family: monospace; font-size: 11px;">
            <b style="color: ${sys.color};">🛡️ ${sys.name}</b><br/>
            <span style="color: #94a3b8;">${sys.operatorBranch} AD • Range: <b>${sys.rangeKm} km</b></span><br/>
            <span style="color: #cbd5e1;">Defends: ${sys.protectedAsset}</span>
          </div>
        `, { className: 'tactical-popup', direction: 'top', offset: [0, -12] });

        baseMarkersRef.current.addLayer(marker);

        // Precise Physical Geodesic Radius Circle in Meters (meter = km * 1000)
        // uncluttered: in focus mode only selected shows, in all mode delicate stroke
        if (showDomes && domeMode !== 'off') {
          const shouldShowDome = domeMode === 'all' || isSelected;
          if (shouldShowDome) {
            const circle = L.circle([sys.lat, sys.lng], {
              radius: sys.rangeKm * 1000,
              color: sys.color,
              weight: isSelected ? 2.5 : 1.2,
              opacity: isSelected ? 0.8 : 0.45,
              fillColor: sys.color,
              fillOpacity: isSelected ? 0.12 : 0.04,
              dashArray: isSelected ? undefined : '4, 6'
            });

            samCirclesRef.current.addLayer(circle);
          }
        }
      });
    }
  }, [showAirbases, showArmyBases, showSystems, showDomes, domeMode, filteredSystems, selectedEntity, onSelectEntity]);

  // 5. Continuous Live Aircraft Movement Loop
  useEffect(() => {
    const interval = setInterval(() => {
      setAircraftList(prev =>
        prev.map(ac => {
          if (!ac.flightPath || ac.flightPath.length < 2) return ac;
          const currentWaypoint = ac.flightPath[ac.pathIndex];
          const nextIndex = (ac.pathIndex + 1) % ac.flightPath.length;
          const nextWaypoint = ac.flightPath[nextIndex];

          const dLng = nextWaypoint[0] - ac.lng;
          const dLat = nextWaypoint[1] - ac.lat;
          const dist = Math.sqrt(dLng * dLng + dLat * dLat);

          if (dist < 0.12) {
            return { ...ac, pathIndex: nextIndex };
          }

          const step = (ac.speedKts / 3600) * 0.08;
          const newLng = ac.lng + (dLng / dist) * step;
          const newLat = ac.lat + (dLat / dist) * step;
          const headingDeg = (Math.atan2(dLng, dLat) * 180) / Math.PI;

          return {
            ...ac,
            lng: newLng,
            lat: newLat,
            headingDeg: (headingDeg + 360) % 360
          };
        })
      );
    }, 60);

    return () => clearInterval(interval);
  }, []);

  // 6. Update Aircraft Markers on Leaflet Map
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    aircraftList.forEach(ac => {
      const isSelected = selectedEntity?.id === ac.id || chaseAircraftId === ac.id;
      let icon = createAirlinerIcon(ac);
      if (ac.type === 'FIGHTER') icon = createFighterIcon(ac, isSelected);
      else if (ac.type === 'DRONE') icon = createDroneIcon(ac, isSelected);

      if (!aircraftMarkersRef.current[ac.id]) {
        const marker = L.marker([ac.lat, ac.lng], {
          icon,
          zIndexOffset: 300
        });

        marker.on('click', () => {
          onSelectEntity(ac);
          onSetChaseAircraftId?.(ac.id);
        });

        marker.addTo(map);
        aircraftMarkersRef.current[ac.id] = marker;
      } else {
        const marker = aircraftMarkersRef.current[ac.id];
        marker.setLatLng([ac.lat, ac.lng]);
        marker.setIcon(icon);
      }

      // If this aircraft is being chased/tracked, smoothly pan map with it!
      if (chaseAircraftId === ac.id) {
        map.panTo([ac.lat, ac.lng], { animate: true, duration: 0.1 });
      }
    });
  }, [aircraftList, selectedEntity, chaseAircraftId, onSelectEntity, onSetChaseAircraftId]);

  // 7. Tactical Incursion & Automated SAM Interception Animation
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    incursionGroupRef.current.clearLayers();
    if (!simIncursion) return;

    // Western Sector Supersonic Cruise Vector: Sargodha border -> Adampur S-400
    const origin: [number, number] = [32.0, 73.0];
    const target: [number, number] = [31.43, 75.76];

    // Flight Path Track Polyline
    const flightLine = L.polyline([origin, target], {
      color: '#ef4444',
      weight: 2,
      dashArray: '6, 6',
      opacity: 0.7
    }).addTo(incursionGroupRef.current);

    let progress = 0;
    let destroyed = false;
    let missileMarker: L.Marker | null = null;
    let interceptorMarker: L.Marker | null = null;
    let interceptorLine: L.Polyline | null = null;

    const anim = setInterval(() => {
      progress += 0.015;

      if (progress < 0.72 && !destroyed) {
        const curLat = origin[0] + (target[0] - origin[0]) * progress;
        const curLng = origin[1] + (target[1] - origin[1]) * progress;

        if (!missileMarker) {
          missileMarker = L.marker([curLat, curLng], {
            icon: createMissileIcon('HOSTILE M2.8 INBOUND', false),
            zIndexOffset: 500
          }).addTo(incursionGroupRef.current);
        } else {
          missileMarker.setLatLng([curLat, curLng]);
        }

        // Trigger S-400 Interceptor launch at 55% progress
        if (progress >= 0.50) {
          const iProgress = (progress - 0.50) / (0.72 - 0.50);
          const iLat = target[0] + (curLat - target[0]) * iProgress;
          const iLng = target[1] + (curLng - target[1]) * iProgress;

          if (!interceptorMarker) {
            interceptorMarker = L.marker([iLat, iLng], {
              icon: createMissileIcon('S-400 48N6DM', true),
              zIndexOffset: 510
            }).addTo(incursionGroupRef.current);

            interceptorLine = L.polyline([target, [iLat, iLng]], {
              color: '#00f0ff',
              weight: 2,
              dashArray: '3, 4'
            }).addTo(incursionGroupRef.current);
          } else {
            interceptorMarker.setLatLng([iLat, iLng]);
            interceptorLine?.setLatLngs([target, [iLat, iLng]]);
          }
        }
      } else if (progress >= 0.72 && !destroyed) {
        // Kinetic Interception Detonation!
        destroyed = true;
        const hitLat = origin[0] + (target[0] - origin[0]) * 0.72;
        const hitLng = origin[1] + (target[1] - origin[1]) * 0.72;

        if (missileMarker) incursionGroupRef.current.removeLayer(missileMarker);
        if (interceptorMarker) incursionGroupRef.current.removeLayer(interceptorMarker);

        // Explosion Shockwave Ring
        const expCircle = L.circle([hitLat, hitLng], {
          radius: 18000,
          color: '#00f0ff',
          fillColor: '#fbbf24',
          fillOpacity: 0.7,
          weight: 3
        }).addTo(incursionGroupRef.current);

        const expMarker = L.marker([hitLat, hitLng], {
          icon: L.divIcon({
            className: 'custom-leaflet-marker',
            html: `
              <div style="background: rgba(8, 14, 28, 0.95); border: 2px solid #00f0ff; color: #facc15; font-family: monospace; font-size: 10px; font-weight: 800; padding: 3px 8px; border-radius: 6px; white-space: nowrap; transform: translate(-50%, -50%); box-shadow: 0 0 20px #00f0ff;">
                💥 KINETIC HIT • THREAT DESTROYED
              </div>
            `,
            iconSize: [200, 30],
            iconAnchor: [100, 15]
          })
        }).addTo(incursionGroupRef.current);

        setTimeout(() => {
          incursionGroupRef.current.removeLayer(expCircle);
          incursionGroupRef.current.removeLayer(expMarker);
        }, 3500);
      }

      if (progress >= 1.0) {
        clearInterval(anim);
      }
    }, 60);

    return () => clearInterval(anim);
  }, [simIncursion]);

  // 8. Distance Measurement Ruler
  useEffect(() => {
    rulerGroupRef.current.clearLayers();
    if (!rulerActive || rulerPoints.length === 0) return;

    rulerPoints.forEach((pt, idx) => {
      L.circleMarker(pt, { radius: 5, color: '#f59e0b', fillOpacity: 1 }).addTo(rulerGroupRef.current);
      if (idx > 0) {
        const prev = rulerPoints[idx - 1];
        const distKm = haversineDistanceKm(prev.lat, prev.lng, pt.lat, pt.lng);
        L.polyline([prev, pt], { color: '#f59e0b', weight: 2, dashArray: '4, 4' }).addTo(rulerGroupRef.current);

        const mid: [number, number] = [(prev.lat + pt.lat) / 2, (prev.lng + pt.lng) / 2];
        L.marker(mid, {
          icon: L.divIcon({
            className: 'custom-leaflet-marker',
            html: `<div style="background: #0f172a; border: 1px solid #f59e0b; color: #fbbf24; font-family: monospace; font-size: 10px; padding: 1px 5px; border-radius: 4px; white-space: nowrap; transform: translate(-50%, -50%);">${distKm} km</div>`
          })
        }).addTo(rulerGroupRef.current);
      }
    });
  }, [rulerActive, rulerPoints]);

  // Selected Chase Aircraft
  const chaseAircraft = useMemo(() => {
    if (!chaseAircraftId) return null;
    return aircraftList.find(ac => ac.id === chaseAircraftId) || null;
  }, [chaseAircraftId, aircraftList]);

  // Sensor class for optics post-filter
  const sensorClass = useMemo(() => {
    if (sensorMode === 'nvg') return 'sensor-mode-nvg';
    if (sensorMode === 'flir') return 'sensor-mode-flir';
    if (sensorMode === 'crt') return 'sensor-mode-crt';
    return '';
  }, [sensorMode]);

  return (
    <div className={`w-full relative overflow-hidden select-none transition-all duration-300 ${
      isFullscreen ? 'fixed inset-0 z-50 bg-[#02060f]' : 'h-full rounded-2xl'
    } ${sensorClass}`}>
      {/* Cockpit HUD Overlay when Tracking an Aircraft */}
      {chaseAircraft && (
        <CockpitHUD
          aircraft={chaseAircraft}
          onExit={() => onSetChaseAircraftId?.(null)}
          sensorMode={sensorMode}
          onSetSensorMode={m => onSetSensorMode?.(m)}
          nearestTarget={{
            name: simIncursion ? 'HOSTILE MISSILE M2.8' : 'PAF FALCON-09',
            distanceKm: 38,
            bearingDeg: 290
          }}
        />
      )}

      {/* Top Floating VisionOS Status Bar */}
      <div className="absolute top-3.5 left-3.5 z-[1000] pointer-events-auto flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-sans font-medium px-3 py-1.5 rounded-full bg-slate-950/85 backdrop-blur-2xl border border-white/15 text-cyan-300 flex items-center gap-2 shadow-xl">
          <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#00f0ff] animate-pulse" />
          God's Eye View • Live Spatial Battlespace (Google Maps / Leaflet Engine)
        </span>

        {/* Tile Provider Switcher */}
        <div className="bg-slate-950/85 backdrop-blur-2xl border border-white/15 p-1 rounded-full flex items-center gap-1 shadow-xl">
          {[
            { id: 'satellite', label: '🛰️ Satellite' },
            { id: 'dark', label: '🌙 Dark C2' },
            { id: 'street', label: '🗺️ Map' }
          ].map(tp => (
            <button
              key={tp.id}
              onClick={() => onSetTileProvider?.(tp.id as any)}
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono transition-all ${
                tileProvider === tp.id
                  ? 'bg-cyan-500 text-white font-bold shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {tp.label}
            </button>
          ))}
        </div>

        {/* Fullscreen Toggle */}
        <button
          onClick={() => {
            setIsFullscreen(f => !f);
            setTimeout(() => {
              mapInstanceRef.current?.invalidateSize();
            }, 300);
          }}
          className="p-1.5 px-3 rounded-full bg-slate-950/85 backdrop-blur-2xl border border-white/15 text-slate-300 hover:text-white hover:bg-white/10 text-xs font-mono transition-all shadow-xl flex items-center gap-1.5"
          title="Toggle Fullscreen Map"
        >
          <span>{isFullscreen ? '↙️ Exit Fullscreen' : '↗️ Big Map View'}</span>
        </button>

        {rulerActive && (
          <button
            onClick={() => setRulerPoints([])}
            className="px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-mono hover:bg-amber-500/30"
          >
            Clear Ruler Points ({rulerPoints.length})
          </button>
        )}
      </div>

      {/* Main Leaflet Map Viewport Container */}
      <div
        ref={mapContainerRef}
        className="w-full h-full"
        style={{ minHeight: isFullscreen ? '100vh' : '740px' }}
      />
    </div>
  );
}
