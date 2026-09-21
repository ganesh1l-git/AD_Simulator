'use client';

import React, { useState, useMemo, useRef } from 'react';
import {
  INDIA_COAST_AND_BORDER,
  ANDAMAN_ISLANDS,
  NICOBAR_ISLANDS,
  LAKSHADWEEP_ISLANDS,
  IAF_COMMANDS,
  STRATEGIC_AIRBASES,
  STRATEGIC_ARMY_BASES,
  STRATEGIC_DEFENCE_SYSTEMS,
  STRATEGIC_METROS,
  StrategicAirbase,
  StrategicArmyBase,
  StrategicDefenceSystem,
  StrategicMetro,
  latLngTo2D,
  haversineDistanceKm
} from './IndiaGeoData';

interface StrategyMap2DProps {
  showDomes: boolean;
  showAirbases: boolean;
  showArmyBases?: boolean;
  showSystems: boolean;
  showMetros: boolean;
  showCommands: boolean;
  filterCategory: string;
  selectedEntity: any;
  onSelectEntity: (entity: any) => void;
  rulerActive: boolean;
}

export default function StrategyMap2D({
  showDomes,
  showAirbases,
  showArmyBases = true,
  showSystems,
  showMetros,
  showCommands,
  filterCategory,
  selectedEntity,
  onSelectEntity,
  rulerActive
}: StrategyMap2DProps) {
  // Zoom & Pan
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Distance Measurement Ruler
  const [rulerPoints, setRulerPoints] = useState<{ lat: number; lng: number; x: number; y: number }[]>([]);
  const [hoverCoord, setHoverCoord] = useState<{ lat: number; lng: number; x: number; y: number } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  // SVG Polygon Points String for India
  const indiaPolygonPoints = useMemo(() => {
    return INDIA_COAST_AND_BORDER.map(([lng, lat]) => {
      const { x, y } = latLngTo2D(lat, lng);
      return `${x},${y}`;
    }).join(' ');
  }, []);

  const andamanPoints = useMemo(() => {
    return ANDAMAN_ISLANDS.map(([lng, lat]) => {
      const { x, y } = latLngTo2D(lat, lng);
      return `${x},${y}`;
    }).join(' ');
  }, []);

  const nicobarPoints = useMemo(() => {
    return NICOBAR_ISLANDS.map(([lng, lat]) => {
      const { x, y } = latLngTo2D(lat, lng);
      return `${x},${y}`;
    }).join(' ');
  }, []);

  const lakshadweepPoints = useMemo(() => {
    return LAKSHADWEEP_ISLANDS.map(([lng, lat]) => {
      const { x, y } = latLngTo2D(lat, lng);
      return `${x},${y}`;
    }).join(' ');
  }, []);

  const filteredSystems = useMemo(() => {
    if (filterCategory === 'ALL') return STRATEGIC_DEFENCE_SYSTEMS;
    return STRATEGIC_DEFENCE_SYSTEMS.filter(s => s.category === filterCategory);
  }, [filterCategory]);

  // Convert SVG coordinate percentage to approximate Lat/Lng
  const svgCoordToLatLng = (pctX: number, pctY: number) => {
    const lng = 67.0 + (pctX / 100) * (98.0 - 67.0);
    const lat = 7.0 + (1 - pctY / 100) * (37.5 - 7.0);
    return { lat, lng };
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (rulerActive) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && !rulerActive) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }

    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const rawX = (e.clientX - rect.left - pan.x) / zoom;
      const rawY = (e.clientY - rect.top - pan.y) / zoom;
      const pctX = (rawX / rect.width) * 100;
      const pctY = (rawY / rect.height) * 100;
      const { lat, lng } = svgCoordToLatLng(pctX, pctY);
      setHoverCoord({ lat, lng, x: pctX, y: pctY });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMapClick = (e: React.MouseEvent) => {
    if (!rulerActive) return;
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const rawX = (e.clientX - rect.left - pan.x) / zoom;
      const rawY = (e.clientY - rect.top - pan.y) / zoom;
      const pctX = (rawX / rect.width) * 100;
      const pctY = (rawY / rect.height) * 100;
      const { lat, lng } = svgCoordToLatLng(pctX, pctY);

      if (rulerPoints.length >= 2) {
        setRulerPoints([{ lat, lng, x: pctX, y: pctY }]);
      } else {
        setRulerPoints(prev => [...prev, { lat, lng, x: pctX, y: pctY }]);
      }
    }
  };

  const measuredDistance = useMemo(() => {
    if (rulerPoints.length === 2) {
      return haversineDistanceKm(
        rulerPoints[0].lat,
        rulerPoints[0].lng,
        rulerPoints[1].lat,
        rulerPoints[1].lng
      );
    }
    return null;
  }, [rulerPoints]);

  return (
    <div
      ref={containerRef}
      className={`w-full h-full relative bg-[#060c18] overflow-hidden select-none ${
        rulerActive ? 'cursor-crosshair' : isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onClick={handleMapClick}
    >
      {/* Background Graticule Grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, #38bdf8 1px, transparent 0)',
          backgroundSize: '24px 24px'
        }}
      />

      {/* Transform Container */}
      <div
        className="w-full h-full transform transition-transform duration-75 origin-center"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`
        }}
      >
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            {/* Gradients */}
            <linearGradient id="indiaLandGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0a1628" />
              <stop offset="50%" stopColor="#0c1d36" />
              <stop offset="100%" stopColor="#081424" />
            </linearGradient>

            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="0.4" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* National Boundary of India */}
          <polygon
            points={indiaPolygonPoints}
            fill="url(#indiaLandGradient)"
            stroke="#00f0ff"
            strokeWidth="0.45"
            strokeLinejoin="round"
            filter="url(#glow)"
            className="transition-colors"
          />

          {/* Islands */}
          <polygon points={andamanPoints} fill="#0c1d36" stroke="#00f0ff" strokeWidth="0.35" />
          <polygon points={nicobarPoints} fill="#0c1d36" stroke="#00f0ff" strokeWidth="0.35" />
          <polygon points={lakshadweepPoints} fill="#0c1d36" stroke="#00f0ff" strokeWidth="0.35" />

          {/* Operational Air Command HQ Sectors */}
          {showCommands &&
            IAF_COMMANDS.map(cmd => {
              const { x, y } = latLngTo2D(cmd.centerLat, cmd.centerLng);
              return (
                <g key={cmd.id} className="cursor-pointer">
                  <circle
                    cx={x}
                    cy={y}
                    r="4.5"
                    fill={cmd.color}
                    fillOpacity="0.08"
                    stroke={cmd.color}
                    strokeWidth="0.25"
                    strokeDasharray="0.8,0.5"
                  />
                  <text
                    x={x}
                    y={y}
                    fill={cmd.color}
                    fontSize="1.4"
                    fontWeight="bold"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="font-mono opacity-80"
                  >
                    {cmd.shortName}
                  </text>
                </g>
              );
            })}

          {/* Defense System Coverage Domes (2D Planimetric Rings) */}
          {showDomes &&
            filteredSystems.map(sys => {
              const { x, y } = latLngTo2D(sys.lat, sys.lng);
              // Scaled radius: 400km roughly 7.5% of map width
              const radiusPct = (sys.rangeKm / 400) * 8.2;
              const isSel = selectedEntity?.id === sys.id;

              return (
                <g key={`dome-${sys.id}`}>
                  {/* Outer Coverage Perimeter */}
                  <circle
                    cx={x}
                    cy={y}
                    r={radiusPct}
                    fill={sys.color}
                    fillOpacity={isSel ? 0.16 : 0.05}
                    stroke={sys.color}
                    strokeWidth={isSel ? 0.4 : 0.2}
                    strokeDasharray={sys.category === 'RADAR' ? '1,1' : 'none'}
                  />
                  {/* Subtle Concentric Distance Ring */}
                  <circle
                    cx={x}
                    cy={y}
                    r={radiusPct * 0.5}
                    fill="none"
                    stroke={sys.color}
                    strokeWidth="0.12"
                    strokeOpacity="0.3"
                  />
                </g>
              );
            })}

          {/* Defense System Stations */}
          {showSystems &&
            filteredSystems.map(sys => {
              const { x, y } = latLngTo2D(sys.lat, sys.lng);
              const isSel = selectedEntity?.id === sys.id;

              return (
                <g
                  key={`marker-${sys.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectEntity(sys);
                  }}
                  className="cursor-pointer group"
                >
                  <circle
                    cx={x}
                    cy={y}
                    r={isSel ? 1.0 : 0.65}
                    fill={sys.color}
                    stroke="#ffffff"
                    strokeWidth="0.2"
                    className="transition-all duration-200 group-hover:scale-125"
                  />
                  <text
                    x={x + 1.2}
                    y={y + 0.3}
                    fill="#e2e8f0"
                    fontSize="1.1"
                    fontWeight="500"
                    className="font-mono pointer-events-none opacity-85 group-hover:opacity-100"
                  >
                    {sys.name.split(' ')[0]}
                  </text>
                </g>
              );
            })}

          {/* Strategic Airbases */}
          {showAirbases &&
            STRATEGIC_AIRBASES.map(ab => {
              const { x, y } = latLngTo2D(ab.lat, ab.lng);
              const isSel = selectedEntity?.id === ab.id;

              return (
                <g
                  key={`ab-${ab.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectEntity(ab);
                  }}
                  className="cursor-pointer group"
                >
                  {/* Runway Symbol (Angled Pill) */}
                  <rect
                    x={x - 0.7}
                    y={y - 0.25}
                    width="1.4"
                    height="0.5"
                    transform={`rotate(-25 ${x} ${y})`}
                    fill={isSel ? '#38bdf8' : '#0284c7'}
                    stroke="#ffffff"
                    strokeWidth="0.15"
                    rx="0.15"
                  />
                  <text
                    x={x}
                    y={y - 1.0}
                    fill="#38bdf8"
                    fontSize="1.0"
                    fontWeight="bold"
                    textAnchor="middle"
                    className="pointer-events-none opacity-80 group-hover:opacity-100"
                  >
                    {ab.name.split(' ')[0]}
                  </text>
                </g>
              );
            })}

          {/* Strategic Army Bases (Corps Formations) */}
          {showArmyBases &&
            STRATEGIC_ARMY_BASES.map(army => {
              const { x, y } = latLngTo2D(army.lat, army.lng);
              const isSel = selectedEntity?.id === army.id;

              return (
                <g
                  key={`army-${army.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectEntity(army);
                  }}
                  className="cursor-pointer group"
                >
                  {/* Tactical Diamond Command Badge */}
                  <polygon
                    points={`${x},${y - 0.7} ${x + 0.6},${y} ${x},${y + 0.7} ${x - 0.6},${y}`}
                    fill={isSel ? '#f59e0b' : '#b45309'}
                    stroke="#fde68a"
                    strokeWidth="0.16"
                    className="transition-all group-hover:scale-125"
                  />
                  <text
                    x={x}
                    y={y + 1.5}
                    fill="#f59e0b"
                    fontSize="0.95"
                    fontWeight="bold"
                    textAnchor="middle"
                    className="pointer-events-none opacity-85 group-hover:opacity-100 font-mono"
                  >
                    {army.corps}
                  </text>
                </g>
              );
            })}

          {/* Strategic Metros */}
          {showMetros &&
            STRATEGIC_METROS.map(m => {
              const { x, y } = latLngTo2D(m.lat, m.lng);
              const isSel = selectedEntity?.id === m.id;

              return (
                <g
                  key={`metro-${m.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectEntity(m);
                  }}
                  className="cursor-pointer group"
                >
                  <rect
                    x={x - 0.5}
                    y={y - 0.5}
                    width="1.0"
                    height="1.0"
                    fill={m.color}
                    stroke="#ffffff"
                    strokeWidth="0.18"
                    transform={`rotate(45 ${x} ${y})`}
                    className="transition-all group-hover:scale-125"
                  />
                  <text
                    x={x}
                    y={y + 1.6}
                    fill="#f472b6"
                    fontSize="1.1"
                    fontWeight="bold"
                    textAnchor="middle"
                    className="pointer-events-none"
                  >
                    {m.name.split(' ')[0]}
                  </text>
                </g>
              );
            })}

          {/* Distance Ruler Line & Points */}
          {rulerPoints.map((pt, i) => (
            <circle
              key={`ruler-pt-${i}`}
              cx={pt.x}
              cy={pt.y}
              r="0.8"
              fill="#fbbf24"
              stroke="#0f172a"
              strokeWidth="0.25"
            />
          ))}

          {rulerPoints.length === 2 && (
            <g>
              <line
                x1={rulerPoints[0].x}
                y1={rulerPoints[0].y}
                x2={rulerPoints[1].x}
                y2={rulerPoints[1].y}
                stroke="#fbbf24"
                strokeWidth="0.35"
                strokeDasharray="0.8,0.4"
              />
              {/* Midpoint Label with Distance */}
              <text
                x={(rulerPoints[0].x + rulerPoints[1].x) / 2}
                y={(rulerPoints[0].y + rulerPoints[1].y) / 2 - 1.2}
                fill="#fbbf24"
                fontSize="1.6"
                fontWeight="bold"
                textAnchor="middle"
                className="font-mono bg-black"
              >
                {measuredDistance} km
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Floating HUD Controls */}
      <div className="absolute top-4 right-4 flex flex-col gap-2 z-20">
        <button
          onClick={() => setZoom(z => Math.min(3.5, z + 0.35))}
          className="w-8 h-8 rounded-xl bg-slate-900/80 border border-white/10 text-white font-bold hover:bg-slate-800 transition flex items-center justify-center text-sm shadow-lg backdrop-blur-md"
          title="Zoom In"
        >
          +
        </button>
        <button
          onClick={() => setZoom(z => Math.max(0.8, z - 0.35))}
          className="w-8 h-8 rounded-xl bg-slate-900/80 border border-white/10 text-white font-bold hover:bg-slate-800 transition flex items-center justify-center text-sm shadow-lg backdrop-blur-md"
          title="Zoom Out"
        >
          -
        </button>
        <button
          onClick={() => {
            setZoom(1);
            setPan({ x: 0, y: 0 });
            setRulerPoints([]);
          }}
          className="w-8 h-8 rounded-xl bg-slate-900/80 border border-white/10 text-white hover:bg-slate-800 transition flex items-center justify-center text-[10px] font-mono shadow-lg backdrop-blur-md"
          title="Reset View"
        >
          1:1
        </button>
      </div>

      {/* Real-time Coordinate & Measurement HUD */}
      <div className="absolute bottom-4 left-4 z-20 flex items-center gap-3">
        <div className="px-3 py-1.5 rounded-xl bg-slate-900/85 border border-white/10 backdrop-blur-md text-[11px] font-mono text-slate-300 flex items-center gap-2 shadow-lg">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>LAT: {hoverCoord ? hoverCoord.lat.toFixed(2) + '°N' : '22.00°N'}</span>
          <span className="text-slate-600">|</span>
          <span>LNG: {hoverCoord ? hoverCoord.lng.toFixed(2) + '°E' : '79.00°E'}</span>
        </div>

        {rulerActive && (
          <div className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 backdrop-blur-md text-[11px] font-mono text-amber-300 flex items-center gap-2">
            <span>Ruler: {rulerPoints.length === 0 ? 'Click first waypoint' : rulerPoints.length === 1 ? 'Click second waypoint' : `${measuredDistance} km`}</span>
          </div>
        )}
      </div>
    </div>
  );
}
