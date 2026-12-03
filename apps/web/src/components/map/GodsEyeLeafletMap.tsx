'use client';

import React, { useEffect, useRef, useState, useMemo } from 'react';
import L from 'leaflet';
import {
  STRATEGIC_AIRBASES,
  StrategicAirbase,
  haversineDistanceKm
} from './IndiaGeoData';
import {
  FOREIGN_FORWARD_AIRBASES,
  ForeignAirbase
} from './OpenSourceTacticalFeed';

export interface GodsEyeLeafletMapProps {
  countryFilter?: 'ALL' | 'IN' | 'PK' | 'CN';
  cameraPreset: 'national' | 'western' | 'northern' | 'eastern' | 'peninsular' | 'topdown';
  selectedEntity: any;
  onSelectEntity: (entity: any) => void;
  tileProvider?: 'satellite' | 'dark' | 'street';
  onSetTileProvider?: (provider: 'satellite' | 'dark' | 'street') => void;
  sensorMode?: 'normal' | 'nvg' | 'flir' | 'crt';
  rulerActive?: boolean;
}

// Country-coded airbase markers: India = Emerald Green, Pakistan = Red, China = Yellow
function createAirbaseIcon(ab: StrategicAirbase, isSelected: boolean) {
  const size = isSelected ? 18 : 13;
  const half = size / 2;
  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div style="
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        background: ${isSelected ? '#4ade80' : 'rgba(22, 163, 74, 0.94)'};
        border: 2px solid ${isSelected ? '#ffffff' : '#86efac'};
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 0 ${isSelected ? '14px #22c55e' : '6px rgba(34, 197, 94, 0.55)'};
        cursor: pointer;
        transform: translate(-50%, -50%);
        transition: all 0.2s ease;
      " data-country="IN" data-airbase-id="${ab.id}" title="${ab.name} (${ab.command})">
        <div style="width: ${isSelected ? 5 : 3}px; height: ${isSelected ? 5 : 3}px; border-radius: 50%; background: #ffffff;"></div>
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [half, half]
  });
}

function createForeignAirbaseIcon(base: ForeignAirbase, isSelected: boolean) {
  const isChina = base.country === 'CN';
  const fill = isSelected
    ? (isChina ? '#facc15' : '#ef4444')
    : (isChina ? 'rgba(234, 179, 8, 0.92)' : 'rgba(220, 38, 38, 0.92)');
  const border = isSelected ? '#ffffff' : (isChina ? '#fef08a' : '#f87171');
  const glow = isChina ? 'rgba(250, 204, 21, 0.65)' : 'rgba(239, 68, 68, 0.65)';
  const size = isSelected ? 18 : 13;
  const half = size / 2;

  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div style="
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        background: ${fill};
        border: 2px solid ${border};
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 0 ${isSelected ? '14px ' + glow : '6px ' + glow};
        cursor: pointer;
        transform: translate(-50%, -50%);
        transition: all 0.2s ease;
      " data-country="${base.country}" data-airbase-id="${base.id}" title="${base.name} (${base.country})">
        <div style="width: ${isSelected ? 5 : 3}px; height: ${isSelected ? 5 : 3}px; border-radius: 50%; background: #ffffff;"></div>
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [half, half]
  });
}

// ----------------------------------------------------
// Main GodsEyeLeafletMap Component
// ----------------------------------------------------

export default function GodsEyeLeafletMap({
  countryFilter = 'ALL',
  cameraPreset,
  selectedEntity,
  onSelectEntity,
  tileProvider = 'satellite',
  onSetTileProvider,
  sensorMode = 'normal',
  rulerActive = false
}: GodsEyeLeafletMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  const baseMarkersRef = useRef<L.LayerGroup>(L.layerGroup());
  const rulerGroupRef = useRef<L.LayerGroup>(L.layerGroup());

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [rulerPoints, setRulerPoints] = useState<L.LatLng[]>([]);

  // 1. Initialize Map (India bounds & tiles untouched)
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [22.8, 79.2],
      zoom: 5,
      minZoom: 3,
      maxZoom: 18,
      zoomControl: false,
      attributionControl: false,
      fadeAnimation: false,
      zoomAnimation: true,
    });

    mapInstanceRef.current = map;

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    baseMarkersRef.current.addTo(map);
    rulerGroupRef.current.addTo(map);

    // Automatically fix Leaflet tile sizing whenever parent layout changes or markers open drawers
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        map.invalidateSize({ animate: false });
      });
      ro.observe(mapContainerRef.current);
    }

    return () => {
      ro?.disconnect();
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Ruler click handler kept in sync with rulerActive prop
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const handleMapClick = (e: L.LeafletMouseEvent) => {
      if (!rulerActive) return;
      setRulerPoints(prev => [...prev, e.latlng]);
    };
    map.on('click', handleMapClick);
    return () => {
      map.off('click', handleMapClick);
    };
  }, [rulerActive]);

  // 2. Tile Provider Swapper (Reliable subdomains + zero missing d.tile black squares)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    let url = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
    let maxZoom = 18;
    let subdomains: string[] = [];

    if (tileProvider === 'dark') {
      url = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}';
      maxZoom = 16;
    } else if (tileProvider === 'street') {
      // Use Esri World_Street_Map (zero invalid 'd' subdomain failures or black holes on click)
      url = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}';
      maxZoom = 18;
    }

    const newLayer = L.tileLayer(url, {
      maxZoom,
      subdomains,
      keepBuffer: 6,
      updateWhenIdle: false,
    });
    newLayer.addTo(map);
    tileLayerRef.current = newLayer;
  }, [tileProvider]);

  // 3. Camera Presets
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const presets: { [key: string]: { center: [number, number]; zoom: number } } = {
      national: { center: [22.8, 79.2], zoom: 5 },
      western: { center: [29.5, 72.5], zoom: 6 },
      northern: { center: [34.5, 77.0], zoom: 6 },
      eastern: { center: [27.0, 91.5], zoom: 6 },
      peninsular: { center: [13.5, 78.5], zoom: 6 },
      topdown: { center: [22.5, 79.0], zoom: 5 }
    };

    const target = presets[cameraPreset];
    if (target) {
      map.flyTo(target.center, target.zoom, { duration: 1.4 });
    }
  }, [cameraPreset]);

  // 4. Render Only Airbases (India=Emerald, Pakistan=Red, China=Yellow)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    baseMarkersRef.current.clearLayers();

    // 4a. Indian Airbases (Emerald Green)
    if (countryFilter === 'ALL' || countryFilter === 'IN') {
      STRATEGIC_AIRBASES.forEach(ab => {
        const isSelected = selectedEntity?.id === ab.id;
        const marker = L.marker([ab.lat, ab.lng], {
          icon: createAirbaseIcon(ab, isSelected),
          zIndexOffset: isSelected ? 220 : 100
        });

        marker.on('click', () => onSelectEntity(ab));

        marker.bindTooltip(`
          <div style="font-family: monospace; font-size: 11px; max-width: 260px;">
            <b style="color: #4ade80;">${ab.name}</b>${ab.icao ? ` <span style="color:#a1a1aa;">(${ab.icao})</span>` : ''}<br/>
            <span style="color: #e4e4e7;">India • ${ab.location}</span><br/>
            <span style="color: #a1a1aa;">${ab.operator} • ${ab.command}</span><br/>
            <span style="color: #fbbf24;">AD: ${ab.airDefence.systems.slice(0, 2).join(', ')}</span>
          </div>
        `, { className: 'tactical-popup', direction: 'top', offset: [0, -10] });

        baseMarkersRef.current.addLayer(marker);
      });
    }

    // 4b. Pakistan (Red) & China (Yellow) Airbases
    FOREIGN_FORWARD_AIRBASES.forEach(base => {
      if (countryFilter !== 'ALL' && countryFilter !== base.country) return;
      const isSelected = selectedEntity?.id === base.id;
      const isChina = base.country === 'CN';
      const titleColor = isChina ? '#fde047' : '#f87171';
      const adColor = isChina ? '#fef08a' : '#fca5a5';
      const countryLabel = isChina ? 'China (PLAAF)' : 'Pakistan (PAF)';

      const marker = L.marker([base.lat, base.lng], {
        icon: createForeignAirbaseIcon(base, isSelected),
        zIndexOffset: isSelected ? 220 : 90
      });

      marker.on('click', () => onSelectEntity(base));
      marker.bindTooltip(`
        <div style="font-family: monospace; font-size: 11px; max-width: 260px;">
          <b style="color: ${titleColor};">✈️ ${base.name}</b>${base.icao ? ` <span style="color:#94a3b8;">(${base.icao})</span>` : ''}<br/>
          <span style="color: #cbd5e1;">${countryLabel} • ${base.location}</span><br/>
          <span style="color: ${adColor};">AD: ${base.airDefence.systems.slice(0, 2).join(', ')}</span>
        </div>
      `, { className: 'tactical-popup', direction: 'top', offset: [0, -8] });

      baseMarkersRef.current.addLayer(marker);
    });
  }, [countryFilter, selectedEntity, onSelectEntity]);

  // 5. Distance Measurement Ruler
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

  const sensorClass = useMemo(() => {
    if (sensorMode === 'nvg') return 'sensor-mode-nvg';
    if (sensorMode === 'flir') return 'sensor-mode-flir';
    if (sensorMode === 'crt') return 'sensor-mode-crt';
    return '';
  }, [sensorMode]);

  return (
    <div className={`w-full relative overflow-hidden select-none transition-all duration-300 ${isFullscreen ? 'fixed inset-0 z-50 bg-[#09090b]' : 'h-full rounded-2xl'
      } ${sensorClass}`}>
      {/* Top Floating Bar */}
      <div className="absolute top-3.5 left-3.5 z-[1000] pointer-events-auto flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-sans font-medium px-3 py-1.5 rounded-full bg-zinc-950/92 border border-amber-500/25 text-amber-300 flex items-center gap-2 shadow-xl">
          <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#22c55e]" />
          Military Airbases Map
        </span>

        {/* Tile Provider Switcher */}
        <div className="bg-zinc-950/92 border border-white/15 p-1 rounded-full flex items-center gap-1 shadow-xl">
          {[
            { id: 'satellite', label: 'Satellite' },
            { id: 'dark', label: 'Dark C2' },
            { id: 'street', label: 'Map' }
          ].map(tp => (
            <button
              key={tp.id}
              onClick={() => onSetTileProvider?.(tp.id as any)}
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono transition-all cursor-pointer ${tileProvider === tp.id
                ? 'bg-amber-500 text-zinc-950 font-bold shadow-md'
                : 'text-zinc-400 hover:text-white hover:bg-white/5'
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
          className="p-1.5 px-3 rounded-full bg-zinc-950/92 border border-white/15 text-zinc-300 hover:text-white hover:bg-white/10 text-xs font-mono transition-all shadow-xl flex items-center gap-1.5"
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
