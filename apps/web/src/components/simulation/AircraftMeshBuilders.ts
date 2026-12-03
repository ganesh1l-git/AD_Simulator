'use client';

import * as THREE from 'three';

export interface FuselageStation {
  /** Longitudinal position (+Z is nose forward, -Z is tail aft) */
  z: number;
  /** Vertical camber centerline */
  yCenter: number;
  /** Half-width in X */
  rx: number;
  /** Dorsal height above yCenter */
  ryTop: number;
  /** Ventral depth below yCenter */
  ryBot: number;
  /** 2 = ellipse, >2 = boxier chined stealth cross-section, <2 = diamond */
  superExp?: number;
  /** 0 = smooth ellipse, >0 = sharp horizontal side chine edge */
  chineSharpness?: number;
  /** Optional twin engine nacelle hump amplitude */
  twinHump?: number;
}

export interface WingSpanStation {
  x: number;
  y: number;
  zFront: number;
  zBack: number;
  thicknessRatio: number;
  camber?: number;
}

export interface FinHeightStation {
  y: number;
  zFront: number;
  zBack: number;
  thicknessRatio: number;
}

/**
 * Catmull-Rom cubic spline scalar helper with endpoint clamping so nosecone and aft plane
 * transition smoothly without polygonal kinks or overshoot.
 */
function catmullScalar(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

/**
 * Subdivides coarse aerospace cross-section stations via cubic Catmull-Rom splines
 * while tightly clamping sharp tip ends to avoid negative radius artifacts.
 */
function interpolateFuselageStations(
  stations: FuselageStation[],
  subdivsPerSeg = 3
): FuselageStation[] {
  const sorted = [...stations].sort((a, b) => a.z - b.z);
  if (sorted.length < 3) return sorted;

  const out: FuselageStation[] = [];
  for (let i = 0; i < sorted.length - 1; i++) {
    const s0 = sorted[Math.max(0, i - 1)];
    const s1 = sorted[i];
    const s2 = sorted[i + 1];
    const s3 = sorted[Math.min(sorted.length - 1, i + 2)];

    const steps = i === sorted.length - 2 ? subdivsPerSeg + 1 : subdivsPerSeg;
    for (let k = 0; k < steps; k++) {
      const t = k / subdivsPerSeg;
      if (t >= 1 && i < sorted.length - 2) continue;
      const tc = Math.min(1, t);
      out.push({
        z: catmullScalar(s0.z, s1.z, s2.z, s3.z, tc),
        yCenter: catmullScalar(s0.yCenter, s1.yCenter, s2.yCenter, s3.yCenter, tc),
        rx: Math.max(0.004, catmullScalar(s0.rx, s1.rx, s2.rx, s3.rx, tc)),
        ryTop: Math.max(0.004, catmullScalar(s0.ryTop, s1.ryTop, s2.ryTop, s3.ryTop, tc)),
        ryBot: Math.max(0.004, catmullScalar(s0.ryBot, s1.ryBot, s2.ryBot, s3.ryBot, tc)),
        superExp: Math.max(1.4, catmullScalar(s0.superExp ?? 2, s1.superExp ?? 2, s2.superExp ?? 2, s3.superExp ?? 2, tc)),
        chineSharpness: Math.max(0, catmullScalar(s0.chineSharpness ?? 0, s1.chineSharpness ?? 0, s2.chineSharpness ?? 0, s3.chineSharpness ?? 0, tc)),
        twinHump: Math.max(0, catmullScalar(s0.twinHump ?? 0, s1.twinHump ?? 0, s2.twinHump ?? 0, s3.twinHump ?? 0, tc)),
      });
    }
  }
  // Guarantee exact final nose tip station
  out[out.length - 1] = sorted[sorted.length - 1];
  return out;
}

/**
 * Smooth multi-station spline-lofted aerospace fuselage BufferGeometry.
 */
export function createLoftedFuselageGeometry(
  rawStations: FuselageStation[],
  radialSegments = 48,
  splineSubdivs = 3
): THREE.BufferGeometry {
  const ordered = splineSubdivs > 1 ? interpolateFuselageStations(rawStations, splineSubdivs) : [...rawStations].sort((a, b) => a.z - b.z);
  const ringCount = ordered.length;
  const cols = radialSegments + 1;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const minZ = ordered[0].z;
  const maxZ = ordered[ringCount - 1].z;
  const zSpan = Math.max(0.001, maxZ - minZ);

  for (let i = 0; i < ringCount; i++) {
    const st = ordered[i];
    const p = st.superExp ?? 2.0;
    const chine = st.chineSharpness ?? 0;
    const hump = st.twinHump ?? 0;
    const uCoord = (st.z - minZ) / zSpan;

    for (let j = 0; j <= radialSegments; j++) {
      const frac = j / radialSegments;
      const theta = frac * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      const signX = cosT >= 0 ? 1 : -1;
      const signY = sinT >= 0 ? 1 : -1;
      const absCos = Math.abs(cosT);
      const absSin = Math.abs(sinT);

      const exp = 2.0 / p;
      let x = st.rx * signX * Math.pow(absCos, exp);
      const baseRy = sinT >= 0 ? st.ryTop : st.ryBot;
      let y = st.yCenter + baseRy * signY * Math.pow(absSin, exp);

      if (chine > 0) {
        const chinePull = Math.exp(-Math.pow(absSin * 4.5, 2));
        x += signX * st.rx * 0.14 * chine * chinePull;
        if (sinT < 0) {
          y += Math.abs(sinT) * baseRy * 0.14 * chine;
        }
      }

      if (hump > 0) {
        const twinWave = Math.cos(Math.PI * 2 * Math.min(1, Math.abs(cosT)) * 0.92);
        const sideRidge = Math.max(0, -twinWave);
        y += signY * hump * sideRidge * 0.65;
      }

      positions.push(x, y, st.z);
      uvs.push(uCoord, frac);
    }
  }

  for (let i = 0; i < ringCount - 1; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const v00 = i * cols + j;
      const v01 = i * cols + (j + 1);
      const v10 = (i + 1) * cols + j;
      const v11 = (i + 1) * cols + (j + 1);
      indices.push(v00, v01, v11);
      indices.push(v00, v11, v10);
    }
  }

  const aftCenterIdx = positions.length / 3;
  const aftSt = ordered[0];
  positions.push(0, aftSt.yCenter, aftSt.z);
  uvs.push(0, 0.5);
  for (let j = 0; j < radialSegments; j++) {
    indices.push(aftCenterIdx, j + 1, j);
  }

  const noseCenterIdx = positions.length / 3;
  const noseSt = ordered[ringCount - 1];
  const noseRingStart = (ringCount - 1) * cols;
  positions.push(0, noseSt.yCenter, noseSt.z + 0.01);
  uvs.push(1, 0.5);
  for (let j = 0; j < radialSegments; j++) {
    indices.push(noseCenterIdx, noseRingStart + j, noseRingStart + j + 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  // Weld seam vertex normals (j = 0 and j = radialSegments) for seamless fuselage highlights
  const norm = geo.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < ringCount; i++) {
    const idxA = i * cols;
    const idxB = i * cols + radialSegments;
    const nx = (norm.getX(idxA) + norm.getX(idxB)) * 0.5;
    const ny = (norm.getY(idxA) + norm.getY(idxB)) * 0.5;
    const nz = (norm.getZ(idxA) + norm.getZ(idxB)) * 0.5;
    const len = Math.hypot(nx, ny, nz) || 1;
    norm.setXYZ(idxA, nx / len, ny / len, nz / len);
    norm.setXYZ(idxB, nx / len, ny / len, nz / len);
  }
  norm.needsUpdate = true;

  return geo;
}

function sampleAirfoilSection(
  tNorm: number,
  chord: number,
  thicknessRatio: number,
  camber: number
): { xc: number; yc: number } {
  const isUpper = tNorm <= 0.5;
  const s = isUpper ? 1.0 - tNorm * 2.0 : (tNorm - 0.5) * 2.0;
  const xFrac = 0.5 * (1 - Math.cos(s * Math.PI));

  const t = thicknessRatio;
  const yt =
    5 *
    t *
    chord *
    (0.2969 * Math.sqrt(Math.max(0, xFrac)) -
      0.126 * xFrac -
      0.3516 * xFrac * xFrac +
      0.2843 * Math.pow(xFrac, 3) -
      0.1015 * Math.pow(xFrac, 4));

  const ycMean = camber * chord * 4 * xFrac * (1 - xFrac);
  return {
    xc: xFrac,
    yc: ycMean + (isUpper ? yt : -yt * 0.72),
  };
}

export function createSweptWingGeometry(
  stations: WingSpanStation[],
  mirrorLeft = false,
  chordSegments = 22
): THREE.BufferGeometry {
  const ordered = [...stations].sort((a, b) => a.x - b.x);
  const perimCount = chordSegments * 2 + 1;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const minX = ordered[0].x;
  const maxX = ordered[ordered.length - 1].x;
  const span = Math.max(0.001, maxX - minX);

  for (let i = 0; i < ordered.length; i++) {
    const st = ordered[i];
    const chord = Math.max(0.05, st.zFront - st.zBack);
    const camber = st.camber ?? 0.012;
    const spanFrac = (st.x - minX) / span;

    for (let j = 0; j < perimCount; j++) {
      const tNorm = j / (perimCount - 1);
      const { xc, yc } = sampleAirfoilSection(tNorm, chord, st.thicknessRatio, camber);
      const z = st.zFront - xc * chord;
      const x = mirrorLeft ? -st.x : st.x;
      const y = st.y + yc;
      positions.push(x, y, z);
      uvs.push(spanFrac, xc);
    }
  }

  for (let i = 0; i < ordered.length - 1; i++) {
    for (let j = 0; j < perimCount - 1; j++) {
      const v00 = i * perimCount + j;
      const v01 = i * perimCount + (j + 1);
      const v10 = (i + 1) * perimCount + j;
      const v11 = (i + 1) * perimCount + (j + 1);
      if (!mirrorLeft) {
        indices.push(v00, v01, v11);
        indices.push(v00, v11, v10);
      } else {
        indices.push(v00, v11, v01);
        indices.push(v00, v10, v11);
      }
    }
  }

  const tipStation = ordered[ordered.length - 1];
  const tipRingStart = (ordered.length - 1) * perimCount;
  const tipMidZ = (tipStation.zFront + tipStation.zBack) * 0.5;
  const tipCenterIdx = positions.length / 3;
  positions.push(mirrorLeft ? -tipStation.x : tipStation.x, tipStation.y, tipMidZ);
  uvs.push(1, 0.5);
  for (let j = 0; j < perimCount - 1; j++) {
    if (!mirrorLeft) {
      indices.push(tipCenterIdx, tipRingStart + j, tipRingStart + j + 1);
    } else {
      indices.push(tipCenterIdx, tipRingStart + j + 1, tipRingStart + j);
    }
  }

  const rootStation = ordered[0];
  const rootMidZ = (rootStation.zFront + rootStation.zBack) * 0.5;
  const rootCenterIdx = positions.length / 3;
  positions.push(mirrorLeft ? -rootStation.x : rootStation.x, rootStation.y, rootMidZ);
  uvs.push(0, 0.5);
  for (let j = 0; j < perimCount - 1; j++) {
    if (!mirrorLeft) {
      indices.push(rootCenterIdx, j + 1, j);
    } else {
      indices.push(rootCenterIdx, j, j + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function createSweptFinGeometry(
  stations: FinHeightStation[],
  chordSegments = 18
): THREE.BufferGeometry {
  const ordered = [...stations].sort((a, b) => a.y - b.y);
  const perimCount = chordSegments * 2 + 1;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const minY = ordered[0].y;
  const maxY = ordered[ordered.length - 1].y;
  const heightSpan = Math.max(0.001, maxY - minY);

  for (let i = 0; i < ordered.length; i++) {
    const st = ordered[i];
    const chord = Math.max(0.04, st.zFront - st.zBack);
    const hFrac = (st.y - minY) / heightSpan;

    for (let j = 0; j < perimCount; j++) {
      const tNorm = j / (perimCount - 1);
      const { xc, yc } = sampleAirfoilSection(tNorm, chord, st.thicknessRatio, 0);
      const x = tNorm <= 0.5 ? Math.abs(yc) : -Math.abs(yc);
      const z = st.zFront - xc * chord;
      positions.push(x, st.y, z);
      uvs.push(hFrac, xc);
    }
  }

  for (let i = 0; i < ordered.length - 1; i++) {
    for (let j = 0; j < perimCount - 1; j++) {
      const v00 = i * perimCount + j;
      const v01 = i * perimCount + (j + 1);
      const v10 = (i + 1) * perimCount + j;
      const v11 = (i + 1) * perimCount + (j + 1);
      indices.push(v00, v11, v01);
      indices.push(v00, v10, v11);
    }
  }

  const tipSt = ordered[ordered.length - 1];
  const tipRing = (ordered.length - 1) * perimCount;
  const tipIdx = positions.length / 3;
  positions.push(0, tipSt.y, (tipSt.zFront + tipSt.zBack) * 0.5);
  uvs.push(1, 0.5);
  for (let j = 0; j < perimCount - 1; j++) {
    indices.push(tipIdx, tipRing + j + 1, tipRing + j);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function createFlushCanopyGeometry({
  zStart,
  zEnd,
  maxWidth,
  maxHeight,
  baseY,
  peakBias = 0.44,
  twoSeat = false,
}: {
  zStart: number;
  zEnd: number;
  maxWidth: number;
  maxHeight: number;
  baseY: number;
  peakBias?: number;
  twoSeat?: boolean;
}): THREE.BufferGeometry {
  const zStations = 26;
  const arcSegs = 20;
  const cols = arcSegs + 1;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= zStations; i++) {
    const t = i / zStations;
    const z = zEnd + (zStart - zEnd) * t;

    const profileT = Math.pow(Math.sin(t * Math.PI), 0.72);
    const twoSeatStretch = twoSeat ? 1 + 0.14 * Math.sin(t * Math.PI * 2) : 1;
    const peakShift = Math.pow(Math.max(0, 1 - Math.abs(t - peakBias) * 1.15), 1.4);

    const w = maxWidth * (0.24 + 0.76 * Math.sin(Math.pow(t, 0.85) * Math.PI));
    const h = maxHeight * profileT * twoSeatStretch * (0.85 + 0.25 * peakShift);

    for (let j = 0; j <= arcSegs; j++) {
      const frac = j / arcSegs;
      const theta = frac * Math.PI;
      const x = w * Math.cos(theta);
      const y = baseY - 0.03 + (h + 0.03) * Math.pow(Math.sin(theta), 0.85);
      positions.push(x, y, z);
      uvs.push(t, frac);
    }
  }

  for (let i = 0; i < zStations; i++) {
    for (let j = 0; j < arcSegs; j++) {
      const v00 = i * cols + j;
      const v01 = i * cols + (j + 1);
      const v10 = (i + 1) * cols + j;
      const v11 = (i + 1) * cols + (j + 1);
      indices.push(v00, v01, v11);
      indices.push(v00, v11, v10);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function createIntakeLoftGeometry({
  sideSign,
  width,
  height,
  length,
  caretSweep = 0.12,
}: {
  sideSign: 1 | -1;
  width: number;
  height: number;
  length: number;
  caretSweep?: number;
}): THREE.BufferGeometry {
  const stations: FuselageStation[] = [
    {
      z: -length * 0.56,
      yCenter: 0,
      rx: width * 0.34,
      ryTop: height * 0.35,
      ryBot: height * 0.35,
      superExp: 2.3,
    },
    {
      z: -length * 0.18,
      yCenter: 0,
      rx: width * 0.48,
      ryTop: height * 0.49,
      ryBot: height * 0.48,
      superExp: 2.8,
    },
    {
      z: length * 0.32,
      yCenter: 0.01,
      rx: width * 0.52,
      ryTop: height * 0.52,
      ryBot: height * 0.5,
      superExp: 3.1,
    },
    {
      z: length * 0.5,
      yCenter: 0.015,
      rx: width * 0.5,
      ryTop: height * 0.5,
      ryBot: height * 0.48,
      superExp: 3.2,
    },
  ];
  const geo = createLoftedFuselageGeometry(stations, 28, 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (z > length * 0.24) {
      const zShift =
        (y / Math.max(0.05, height)) * caretSweep -
        ((x * sideSign) / Math.max(0.05, width)) * (caretSweep * 0.65);
      pos.setZ(i, z + zShift);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

const skinTextureCache = new Map<string, THREE.CanvasTexture>();

/**
 * Generates high-resolution 1024x1024 military aircraft livery & panel/rivet texture:
 * Satin gunship grey/olive air-superiority finish with crisp etched panels,
 * oil weathering, maintenance hatch stencils, walkway lines, and subtle splinter facets.
 */
export function getAircraftSkinTexture(
  baseHex: string,
  accentHex: string,
  style: 'gunship' | 'splinter' | 'flanker' | 'stealth' = 'gunship'
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const key = `v3|${baseHex}|${accentHex}|${style}`;
  const cached = skinTextureCache.get(key);
  if (cached) return cached;

  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Anodized aerospace base coat
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  // Seamless periodic panel shading (avoids mid-fuselage tiling step boundaries)
  const flowGrad = ctx.createLinearGradient(0, 0, size, 0);
  flowGrad.addColorStop(0, 'rgba(255,255,255,0.03)');
  flowGrad.addColorStop(0.5, 'rgba(0,0,0,0.05)');
  flowGrad.addColorStop(1, 'rgba(255,255,255,0.03)');
  ctx.fillStyle = flowGrad;
  ctx.fillRect(0, 0, size, size);

  // Authentic tactical air-superiority matte tonal camo (subtle low-contrast patterns)
  if (style === 'stealth' || style === 'splinter' || style === 'flanker') {
    ctx.fillStyle = accentHex;
    ctx.globalAlpha = style === 'stealth' ? 0.25 : 0.16;
    const polys = [
      [30, 70, 290, 35, 360, 260, 95, 290],
      [480, 150, 820, 90, 900, 360, 560, 410],
      [160, 520, 450, 460, 510, 730, 210, 790],
      [600, 610, 940, 560, 990, 860, 680, 910],
    ];
    for (const p of polys) {
      ctx.beginPath();
      ctx.moveTo(p[0], p[1]);
      ctx.lineTo(p[2], p[3]);
      ctx.lineTo(p[4], p[5]);
      ctx.lineTo(p[6], p[7]);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Fine recessed structural aircraft panel seams
  ctx.strokeStyle = 'rgba(10, 11, 14, 0.24)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i <= size; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  // Subtle highlight edge beside panel joints for specular depth
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.lineWidth = 1;
  for (let i = 2; i <= size; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
  }

  // Staggered inspection panels & flush avionics doors
  for (let y = 40; y < size; y += 256) {
    for (let x = 40; x < size; x += 256) {
      ctx.fillStyle = 'rgba(0,0,0,0.06)';
      ctx.fillRect(x, y, 72, 46);
      ctx.strokeStyle = 'rgba(15, 16, 20, 0.28)';
      ctx.strokeRect(x, y, 72, 46);
      // Fastener corner dots
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(x + 4, y + 4, 2, 2);
      ctx.fillRect(x + 66, y + 4, 2, 2);
      ctx.fillRect(x + 4, y + 40, 2, 2);
      ctx.fillRect(x + 66, y + 40, 2, 2);
    }
  }

  // Subtle low-visibility "NO STEP" wing walkway trim line
  ctx.strokeStyle = 'rgba(185, 28, 28, 0.28)';
  ctx.setLineDash([12, 8]);
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, 320);
  ctx.lineTo(size, 320);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 704);
  ctx.lineTo(size, 704);
  ctx.stroke();
  ctx.setLineDash([]);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  skinTextureCache.set(key, tex);
  return tex;
}

const radarGridTexCache: { tex?: THREE.CanvasTexture } = {};

export function getAesaArrayTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  if (radarGridTexCache.tex) return radarGridTexCache.tex;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#18191c';
  ctx.fillRect(0, 0, size, size);

  for (let y = 12; y < size - 8; y += 14) {
    for (let x = 12; x < size - 8; x += 14) {
      const dx = x - size / 2;
      const dy = y - size / 2;
      if (Math.hypot(dx, dy) > 108) continue;
      ctx.fillStyle = '#8b734b';
      ctx.fillRect(x - 3, y - 3, 6, 6);
      ctx.fillStyle = '#d4bc89';
      ctx.fillRect(x - 1, y - 1, 2, 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  radarGridTexCache.tex = tex;
  return tex;
}
