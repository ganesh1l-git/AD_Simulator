// Shared Geopolitical & Geodesic Physics Utilities for IADES Interactive Map & Simulation

export const FULL_THEATER_BOUNDS = {
  minLat: 22.0,
  maxLat: 37.2,
  minLng: 61.2,
  maxLng: 88.5,
};

// Accurate geo-fenced polygon covering Pakistan (Balochistan, Sindh, Punjab, KPK, GB/PoK)
export const PAKISTAN_TERRITORY_POLYGON: [number, number][] = [
  [23.75, 68.15], // Sir Creek / Indus Delta
  [24.85, 66.85], // Karachi coast
  [25.22, 64.60], // Ormara / Makran coast
  [25.12, 61.62], // Gwadar / Jiwani west coast
  [27.20, 62.65], // West Balochistan / Panjgur
  [29.45, 61.35], // Koh-i-Malik Siah tri-junction
  [29.85, 66.20], // Chaman / Spin Boldak axis
  [31.25, 67.65], // Zhob / Durand Line
  [32.65, 69.25], // South Waziristan
  [33.88, 69.85], // Kurram / Parachinar
  [34.12, 71.10], // Khyber Pass
  [35.25, 71.40], // Chitral West
  [36.85, 71.75], // Wakhan / Baroghil North
  [37.05, 73.60], // Gilgit-Baltistan North
  [36.95, 75.35], // Khunjerab Pass
  [35.75, 76.15], // Skardu / K2 West
  [34.95, 74.75], // Astore / Minimarg
  [34.35, 73.85], // Muzaffarabad / Neelum
  [33.15, 74.05], // Mirpur / Kotli
  [32.62, 74.52], // Sialkot Working Boundary
  [31.62, 74.56], // Wagah / Lahore
  [30.98, 74.38], // Kasur / Ferozepur
  [29.92, 73.28], // Bahawalnagar
  [28.35, 70.85], // Rahim Yar Khan / Sadiqabad
  [26.92, 69.52], // Ghotki / Thar West
  [25.35, 70.25], // Umerkot / Chhor
  [24.32, 70.95], // Nagarparkar SE Corner
  [24.08, 69.20], // Badin South
  [23.75, 68.15], // Close polygon
];

export function isPointInPakistan(lat: number, lng: number): boolean {
  let inside = false;
  const poly = PAKISTAN_TERRITORY_POLYGON;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];

    const intersect =
      yi > lng !== yj > lng &&
      lat < ((xj - xi) * (lng - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function interpolateLatLng(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
  fraction: number
): [number, number] {
  const t = Math.max(0, Math.min(1, fraction));
  return [lat1 + (lat2 - lat1) * t, lng1 + (lng2 - lng1) * t];
}

// Computes exact cutoff point when weapon's maxRangeKm is less than target distance
export function computeMaxReachLatLng(
  launchLat: number,
  launchLng: number,
  targetLat: number,
  targetLng: number,
  maxRangeKm: number
): {
  totalDistKm: number;
  inRange: boolean;
  effectiveEndKm: number;
  endLat: number;
  endLng: number;
} {
  const totalDistKm = Math.max(0.1, haversineKm(launchLat, launchLng, targetLat, targetLng));
  const inRange = maxRangeKm >= totalDistKm;
  const effectiveEndKm = inRange ? totalDistKm : maxRangeKm;
  const frac = effectiveEndKm / totalDistKm;
  const [endLat, endLng] = interpolateLatLng(launchLat, launchLng, targetLat, targetLng, frac);
  return { totalDistKm, inRange, effectiveEndKm, endLat, endLng };
}

export function latLngToLocalSim(
  lat: number,
  lng: number,
  anchorLat: number,
  anchorLng: number
): { x: number; y: number } {
  const dLatKm = (lat - anchorLat) * 111.0;
  const dLngKm = (lng - anchorLng) * 111.0 * Math.cos((anchorLat * Math.PI) / 180);
  return {
    x: 50 + dLngKm / 2.5,
    y: 80 - dLatKm / 2.5,
  };
}

// Convert local 3D sector (x,y in 0..100 centered around defended target base lat/lng) to real [lat, lng]
export function localSimOffsetToLatLng(
  simX: number,
  simY: number,
  anchorLat: number,
  anchorLng: number
): [number, number] {
  // 3D arena uses anchor at (50, 80); 1 sim unit = 2.5km
  const dLat = ((80 - simY) * 2.5) / 111.0;
  const dLng = ((simX - 50) * 2.5) / (111.0 * Math.cos((anchorLat * Math.PI) / 180));
  return [anchorLat + dLat, anchorLng + dLng];
}
