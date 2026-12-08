// Shared Geopolitical & Geodesic Physics Utilities for IADES Interactive Map & Simulation
import { INDIA_COAST_AND_BORDER, STRATEGIC_AIRBASES } from '../map/IndiaGeoData';
import { FOREIGN_FORWARD_AIRBASES } from '../map/OpenSourceTacticalFeed';

export type TheaterNation = 'india' | 'pakistan' | 'china';

export interface TheaterAirbase {
  id: string;
  name: string;
  nation: TheaterNation;
  operator: string;
  command: string;
  location: string;
  lat: number;
  lng: number;
  elevation: number;
  squadrons: string;
  aircraft: string[];
  runways: string;
  summary: string;
}

export const NATION_META: Record<
  TheaterNation,
  {
    name: string;
    shortCode: string;
    flag: string;
    airForce: string;
    airbasesLabel: string;
    accentHex: string;
    territoryBounds: { center: [number, number]; zoom: number };
  }
> = {
  india: {
    name: 'India',
    shortCode: 'IND',
    flag: '🇮🇳',
    airForce: 'IAF / Indian Armed Forces',
    airbasesLabel: 'Indian Airbases',
    accentHex: '#22c55e',
    territoryBounds: { center: [28.6, 77.2], zoom: 5 },
  },
  pakistan: {
    name: 'Pakistan',
    shortCode: 'PAK',
    flag: '🇵🇰',
    airForce: 'PAF / Strategic Plans Div.',
    airbasesLabel: 'Pakistani Airbases',
    accentHex: '#10b981',
    territoryBounds: { center: [30.5, 70.0], zoom: 6 },
  },
  china: {
    name: 'China',
    shortCode: 'CHN',
    flag: '🇨🇳',
    airForce: 'PLAAF / PLA Rocket Force',
    airbasesLabel: 'Chinese PLAAF Bases',
    accentHex: '#f59e0b',
    territoryBounds: { center: [34.5, 86.0], zoom: 5 },
  },
};

export const FULL_THEATER_BOUNDS = {
  minLat: 6.5,
  maxLat: 45.0,
  minLng: 60.5,
  maxLng: 122.0,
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
  [35.15, 75.85], // Skardu South / Deosai (encloses PAF Skardu 35.34, 75.52)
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

// India mainland polygon ([lat, lng]) aligned so all 82 Indian airbases map cleanly inside India
export const INDIA_TERRITORY_POLYGON: [number, number][] = INDIA_COAST_AND_BORDER.map(([lng, lat]) => {
  // Trim NW LoC corner cleanly around Skardu (35.34, 75.52) while keeping Srinagar, Awantipur, Leh, Siachen inside India
  if (Math.abs(lng - 75.8) < 0.05 && Math.abs(lat - 35.5) < 0.05) return [34.9, 75.95];
  if (Math.abs(lng - 74.8) < 0.05 && Math.abs(lat - 35.2) < 0.05) return [34.55, 74.7];
  // Pad coastal/mountain border vertices slightly so coastal naval air stations & Siliguri/Tawang airbases remain inside
  if (Math.abs(lng - 69.8) < 0.05 && Math.abs(lat - 22.95) < 0.05) return [23.48, 69.80]; // Bhuj / Rann South
  if (Math.abs(lng - 69.2) < 0.05 && Math.abs(lat - 22.6) < 0.05) return [23.25, 68.55]; // Kutch/Naliya
  if (Math.abs(lng - 68.95) < 0.05 && Math.abs(lat - 22.25) < 0.05) return [22.25, 68.70]; // Okha/Jamnagar coast
  if (Math.abs(lng - 72.85) < 0.05 && Math.abs(lat - 20.4) < 0.05) return [20.4, 72.65]; // Daman
  if (Math.abs(lng - 72.85) < 0.05 && Math.abs(lat - 18.95) < 0.05) return [18.9, 72.65]; // INS Shikra (Mumbai)
  if (Math.abs(lng - 73.7) < 0.05 && Math.abs(lat - 15.8) < 0.05) return [15.4, 73.65]; // INS Hansa (Goa)
  if (Math.abs(lng - 76.9) < 0.05 && Math.abs(lat - 8.5) < 0.05) return [8.35, 76.75]; // Thiruvananthapuram
  if (Math.abs(lng - 88.25) < 0.05 && Math.abs(lat - 26.2) < 0.05) return [26.2, 88.05]; // Siliguri / Bagdogra
  if (Math.abs(lng - 88.4) < 0.05 && Math.abs(lat - 26.7) < 0.05) return [26.7, 88.12]; // Bagdogra West
  if (Math.abs(lng - 91.8) < 0.05 && Math.abs(lat - 27.2) < 0.05) return [27.68, 91.55]; // Tawang West Approach
  return [lat, lng];
});

// China Western Theater & Mainland polygon ([lat, lng]) excluding Pakistan GB & Indian Ladakh/Arunachal
export const CHINA_TERRITORY_POLYGON: [number, number][] = [
  [37.05, 74.90], // Khunjerab / Wakhan tri-border
  [36.95, 75.40],
  [35.75, 76.25], // North of K2 / Karakoram crest
  [35.55, 77.90], // North of DBO / Karakoram Pass
  [34.80, 79.15], // Aksai Chin eastern corridor
  [33.40, 79.25], // East of Pangong
  [32.10, 79.35], // Ngari Gunsa (80.05E) stays inside China, Leh (77.55E) outside
  [31.10, 79.85],
  [30.15, 80.35], // North of Lipulekh
  [29.10, 82.00], // Tibet / Nepal ridge
  [28.15, 86.50],
  [28.20, 88.85], // North of Sikkim
  [27.75, 91.95], // North of Tawang / Bhutan crest
  [28.95, 95.30], // North of Arunachal LAC
  [28.50, 97.60], // Tri-junction China-India-Myanmar
  [25.20, 98.50], // Yunnan
  [21.40, 101.20],
  [21.50, 108.50], // Guangxi Gulf
  [22.20, 114.50], // Guangdong coast
  [24.50, 119.50], // Fujian
  [31.20, 122.20], // Shanghai / East China
  [39.80, 124.20], // Liaodong
  [48.50, 127.00], // Heilongjiang / Inner Mongolia
  [47.50, 90.00],  // Altai
  [44.80, 80.10],  // Ili / Khorgos
  [41.50, 77.50],  // Tian Shan
  [39.50, 73.85],  // Pamir West (Kashgar 39.54, 76.02 inside)
  [37.05, 74.90],  // Close polygon
];

export function isPointInPolygon(lat: number, lng: number, poly: [number, number][]): boolean {
  let inside = false;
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

export function isPointInNation(lat: number, lng: number, nation: TheaterNation): boolean {
  if (nation === 'pakistan') {
    return isPointInPolygon(lat, lng, PAKISTAN_TERRITORY_POLYGON);
  }
  if (nation === 'china') {
    return isPointInPolygon(lat, lng, CHINA_TERRITORY_POLYGON);
  }
  // India: Mainland + Andaman & Nicobar + Lakshadweep island groups
  if (isPointInPolygon(lat, lng, INDIA_TERRITORY_POLYGON)) return true;
  if (lat >= 6.5 && lat <= 14.2 && lng >= 92.0 && lng <= 94.5) return true; // A&N Islands
  if (lat >= 8.0 && lat <= 12.2 && lng >= 71.4 && lng <= 74.0) return true; // Lakshadweep
  return false;
}

export function isPointInPakistan(lat: number, lng: number): boolean {
  return isPointInNation(lat, lng, 'pakistan');
}

const NORMALIZED_ALL_AIRBASES: TheaterAirbase[] = [
  ...STRATEGIC_AIRBASES.map((ab) => ({
    id: ab.id,
    name: ab.name,
    nation: 'india' as TheaterNation,
    operator: ab.operator,
    command: ab.command,
    location: `${ab.location}, ${ab.state}`,
    lat: ab.lat,
    lng: ab.lng,
    elevation: ab.elevation,
    squadrons: ab.squadrons,
    aircraft: ab.aircraft,
    runways: ab.runways,
    summary: ab.summary,
  })),
  ...FOREIGN_FORWARD_AIRBASES.map((fb) => ({
    id: fb.id,
    name: fb.name,
    nation: (fb.country === 'CN' ? 'china' : 'pakistan') as TheaterNation,
    operator: fb.operator,
    command: fb.commandSector,
    location: fb.location,
    lat: fb.lat,
    lng: fb.lng,
    elevation: fb.elevation,
    squadrons: fb.squadrons,
    aircraft: fb.aircraft,
    runways: fb.runways,
    summary: fb.summary,
  })),
];

export function getAllTheaterAirbases(): TheaterAirbase[] {
  return NORMALIZED_ALL_AIRBASES;
}

export function getAirbasesForNation(nation: TheaterNation): TheaterAirbase[] {
  const all = NORMALIZED_ALL_AIRBASES.filter((b) => b.nation === nation);
  if (nation === 'india') {
    // Prioritize northern/western strategic bases first so defaults start near Western/Northern sectors cleanly
    const priorityIds = new Set(['adampur', 'ambala', 'halwara', 'pathankot', 'srinagar', 'leh', 'jodhpur', 'bhuj', 'jamnagar', 'hasimara', 'tezpur', 'chabua']);
    const top = all.filter((b) => priorityIds.has(b.id));
    const rest = all.filter((b) => !priorityIds.has(b.id));
    return [...top, ...rest];
  }
  return all;
}

export function findTheaterAirbaseById(id?: string): TheaterAirbase | undefined {
  if (!id) return undefined;
  return NORMALIZED_ALL_AIRBASES.find((b) => b.id === id);
}

export function getMatchupTheaterView(
  attackerNation: TheaterNation,
  defenderNation: TheaterNation
): { center: [number, number]; zoom: number; label: string } {
  const pair = new Set([attackerNation, defenderNation]);
  if (pair.has('india') && pair.has('china')) {
    return { center: [32.0, 82.0], zoom: 5, label: 'India–China LAC & Tibetan Plateau Theater' };
  }
  if (pair.has('pakistan') && pair.has('china')) {
    return { center: [34.2, 76.5], zoom: 5, label: 'Pakistan–China Northern Karakorum Theater' };
  }
  return { center: [30.2, 72.8], zoom: 6, label: 'India–Pakistan Strategic Theater' };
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
