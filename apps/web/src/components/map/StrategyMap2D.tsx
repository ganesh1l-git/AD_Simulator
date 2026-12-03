'use client';

import React, { useState, useMemo, useRef } from 'react';
import {
  INDIA_COAST_AND_BORDER,
  ANDAMAN_ISLANDS,
  NICOBAR_ISLANDS,
  LAKSHADWEEP_ISLANDS,
  STRATEGIC_AIRBASES,
  latLngTo2D,
  haversineDistanceKm
} from './IndiaGeoData';
import { FOREIGN_FORWARD_AIRBASES } from './OpenSourceTacticalFeed';

interface StrategyMap2DProps {
  countryFilter?: 'ALL' | 'IN' | 'PK' | 'CN';
  selectedEntity: any;
  onSelectEntity: (entity: any) => void;
  rulerActive: boolean;
}

export default function StrategyMap2D({
  countryFilter = 'ALL',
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
  const [hoveredBaseId, setHoveredBaseId] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  // SVG Polygon Points String for India (Map geometry untouched)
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

  const visibleForeignAirbases = useMemo(() => {
    return FOREIGN_FORWARD_AIRBASES.filter(
      b => countryFilter === 'ALL' || countryFilter === b.country
    );
  }, [countryFilter]);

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
      className={`w-full h-full relative bg-[#060c18] overflow-hidden select-none ${rulerActive ? 'cursor-crosshair' : isDragging ? 'cursor-grabbing' : 'cursor-grab'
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
            'radial-gradient(circle at 1px 1px, #f59e0b 1px, transparent 0)',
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
          className="w-full h-full overflow-visible"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <linearGradient id="indiaLandGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#141814" />
              <stop offset="50%" stopColor="#1c2219" />
              <stop offset="100%" stopColor="#101310" />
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
            stroke="#f59e0b"
            strokeWidth="0.45"
            strokeLinejoin="round"
            filter="url(#glow)"
            className="transition-colors"
          />

          {/* Islands */}
          <polygon points={andamanPoints} fill="#181c16" stroke="#f59e0b" strokeWidth="0.35" />
          <polygon points={nicobarPoints} fill="#181c16" stroke="#f59e0b" strokeWidth="0.35" />
          <polygon points={lakshadweepPoints} fill="#181c16" stroke="#f59e0b" strokeWidth="0.35" />

          {/* Indian Airbases (Emerald Green) */}
          {(countryFilter === 'ALL' || countryFilter === 'IN') &&
            STRATEGIC_AIRBASES.map(ab => {
              const { x, y } = latLngTo2D(ab.lat, ab.lng);
              const isSel = selectedEntity?.id === ab.id;
              const isHovered = hoveredBaseId === ab.id;

              return (
                <g
                  key={`ab-${ab.id}`}
                  data-airbase-id={ab.id}
                  data-country="IN"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectEntity(ab);
                  }}
                  onMouseEnter={() => setHoveredBaseId(ab.id)}
                  onMouseLeave={() => setHoveredBaseId(curr => (curr === ab.id ? null : curr))}
                  className="cursor-pointer group"
                >
                  <circle
                    cx={x}
                    cy={y}
                    r={isSel ? 0.85 : isHovered ? 0.72 : 0.56}
                    fill={isSel || isHovered ? '#4ade80' : '#16a34a'}
                    stroke="#ffffff"
                    strokeWidth={isSel ? '0.2' : '0.13'}
                  />
                  {(isSel || isHovered) && (
                    <text
                      x={x}
                      y={y - 1.1}
                      fill="#86efac"
                      stroke="#09090b"
                      strokeWidth="0.35"
                      paintOrder="stroke"
                      fontSize="1.05"
                      fontWeight="bold"
                      textAnchor="middle"
                      className="pointer-events-none"
                    >
                      {ab.name}
                    </text>
                  )}
                </g>
              );
            })}

          {/* Pakistan (Red) & China (Yellow) Airbases */}
          {visibleForeignAirbases.map(base => {
            const { x, y } = latLngTo2D(base.lat, base.lng);
            const isSel = selectedEntity?.id === base.id;
            const isHovered = hoveredBaseId === base.id;
            const isChina = base.country === 'CN';
            const fill = isSel || isHovered
              ? (isChina ? '#fde047' : '#f87171')
              : (isChina ? '#eab308' : '#dc2626');
            const labelFill = isChina ? '#fde047' : '#f87171';

            return (
              <g
                key={`foreign-${base.id}`}
                data-airbase-id={base.id}
                data-country={base.country}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectEntity(base);
                }}
                onMouseEnter={() => setHoveredBaseId(base.id)}
                onMouseLeave={() => setHoveredBaseId(curr => (curr === base.id ? null : curr))}
                className="cursor-pointer group"
              >
                <circle
                  cx={x}
                  cy={y}
                  r={isSel ? 0.85 : isHovered ? 0.72 : 0.56}
                  fill={fill}
                  stroke="#ffffff"
                  strokeWidth={isSel ? '0.2' : '0.13'}
                />
                {(isSel || isHovered) && (
                  <text
                    x={x}
                    y={y - 1.1}
                    fill={labelFill}
                    stroke="#020617"
                    strokeWidth="0.35"
                    paintOrder="stroke"
                    fontSize="1.05"
                    fontWeight="bold"
                    textAnchor="middle"
                    className="pointer-events-none"
                  >
                    {base.name} ({base.country})
                  </text>
                )}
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
