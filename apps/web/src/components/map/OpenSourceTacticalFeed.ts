// Open-Source Tactical Geospatial & Telemetry Feed for AD Simulator
// Inspired by God's Eye View (bilawalsidhu/gods-eye-view) with ADS-B, CelesTrak, and OSINT defense data

export interface TacticalAircraft {
  id: string;
  callsign: string;
  type: 'FIGHTER' | 'DRONE' | 'AIRLINER' | 'TRANSPORT' | 'BOGEY' | 'INTERCEPTOR';
  modelName: string;
  country: 'IN' | 'PK' | 'CN' | 'CIVIL';
  operator: string;
  lat: number;
  lng: number;
  altitudeM: number;
  speedKts: number;
  headingDeg: number;
  flightPath: [number, number][]; // [lng, lat]
  pathIndex: number;
  targetId?: string;
  status: 'ACTIVE' | 'SCRAMBLED' | 'ENGAGING' | 'RTB' | 'DESTROYED';
  originBase?: string;
  mach: number;
  squawk?: string;
}

export interface TacticalSatellite {
  id: string;
  name: string;
  noradId: number;
  type: 'OPTICAL' | 'RADAR_SAR' | 'SIGINT' | 'SPACE_STATION';
  altitudeKm: number;
  inclinationDeg: number;
  periodMin: number;
  lat: number;
  lng: number;
  orbitalSpeedKmS: number;
  swathWidthKm: number;
  orbitPath: [number, number][];
  currentT: number;
}

export interface ForeignAirbase {
  id: string;
  name: string;
  country: 'PK' | 'CN';
  lat: number;
  lng: number;
  elevation: number;
  squadrons: string;
  aircraft: string[];
  runways: string;
  commandSector: string;
}

// OSINT Geolocated Airbases for Neighboring Sectors
export const FOREIGN_FORWARD_AIRBASES: ForeignAirbase[] = [
  // Pakistan Air Force Forward Operating Bases
  {
    id: 'paf-sargodha',
    name: 'PAF Base Mushaf (Sargodha)',
    country: 'PK',
    lat: 32.05,
    lng: 72.67,
    elevation: 187,
    squadrons: 'Combat Commanders School (CCS), No. 9 (Griffins)',
    aircraft: ['F-16A/B Block 15', 'JF-17 Block 3'],
    runways: '05L/23R (2,800m)',
    commandSector: 'Central Air Command'
  },
  {
    id: 'paf-skardu',
    name: 'PAF Base Qadri (Skardu)',
    country: 'PK',
    lat: 35.33,
    lng: 75.54,
    elevation: 2230,
    squadrons: 'Forward Mountain Operational Detachments',
    aircraft: ['JF-17 Thunder', 'Mirage III Rose'],
    runways: '14/32 (3,650m)',
    commandSector: 'Northern Air Command'
  },
  {
    id: 'paf-minhas',
    name: 'PAF Base Minhas (Kamra)',
    country: 'PK',
    lat: 33.87,
    lng: 72.40,
    elevation: 312,
    squadrons: 'Pakistan Aeronautical Complex / No. 14 (Tail Choppers)',
    aircraft: ['JF-17 Block 2/3', 'Saab 2000 Erieye AEW&C'],
    runways: '10/28 (3,000m)',
    commandSector: 'Northern Air Command'
  },
  {
    id: 'paf-shahbaz',
    name: 'PAF Base Shahbaz (Jacobabad)',
    country: 'PK',
    lat: 28.28,
    lng: 68.45,
    elevation: 55,
    squadrons: 'No. 5 (Falcons)',
    aircraft: ['F-16C/D Block 52+'],
    runways: '09/27 (3,050m)',
    commandSector: 'Southern Air Command'
  },

  // China PLAAF Forward High-Altitude Airbases (Western Theater Command)
  {
    id: 'plaaf-hotan',
    name: 'Hotan Airbase (Xinjiang)',
    country: 'CN',
    lat: 37.04,
    lng: 79.86,
    elevation: 1424,
    squadrons: '37th Air Division Forward Detachments',
    aircraft: ['J-20 Stealth', 'J-16 Flanker', 'J-11B'],
    runways: '11/29 (3,200m)',
    commandSector: 'PLAAF Western Theater Command'
  },
  {
    id: 'plaaf-ngari',
    name: 'Ngari Gunsa Airbase (Ali / Tibet)',
    country: 'CN',
    lat: 32.10,
    lng: 80.05,
    elevation: 4274,
    squadrons: 'Dual-Use High-Altitude Forward Interceptor Wing',
    aircraft: ['J-11B', 'J-16', 'Wing Loong II UAV'],
    runways: '15/33 (4,500m)',
    commandSector: 'Tibet Military District'
  },
  {
    id: 'plaaf-shigatse',
    name: 'Shigatse Peace Airport (Tibet)',
    country: 'CN',
    lat: 29.35,
    lng: 89.31,
    elevation: 3782,
    squadrons: 'South Tibet LAC Air Defense Wing',
    aircraft: ['J-20 Stealth', 'J-10C Vigorous Dragon', 'WZ-7 Soaring Dragon'],
    runways: '09/27 (5,000m)',
    commandSector: 'PLAAF Western Theater Command'
  },
  {
    id: 'plaaf-kashgar',
    name: 'Kashgar Airfield (Xinjiang)',
    country: 'CN',
    lat: 39.54,
    lng: 76.02,
    elevation: 1380,
    squadrons: 'Long-Range Bomber & Interceptor Brigades',
    aircraft: ['H-6K Bomber', 'J-16 Flanker'],
    runways: '08/26 (3,200m)',
    commandSector: 'PLAAF Western Theater Command'
  }
];

// Open-Source Reconnaissance Satellites (CelesTrak / ISRO / NORAD orbital data)
export const TACTICAL_SATELLITES: TacticalSatellite[] = [
  {
    id: 'cartosat-3',
    name: 'CARTOSAT-3 (ISRO Optical Recon)',
    noradId: 44804,
    type: 'OPTICAL',
    altitudeKm: 505,
    inclinationDeg: 97.5,
    periodMin: 94.7,
    lat: 24.5,
    lng: 78.2,
    orbitalSpeedKmS: 7.6,
    swathWidthKm: 16,
    currentT: 0.15,
    orbitPath: generateOrbitalPath(505, 97.5, 78.2)
  },
  {
    id: 'risat-2br1',
    name: 'RISAT-2BR1 (All-Weather X-SAR Recon)',
    noradId: 44857,
    type: 'RADAR_SAR',
    altitudeKm: 576,
    inclinationDeg: 37.0,
    periodMin: 96.1,
    lat: 18.2,
    lng: 83.5,
    orbitalSpeedKmS: 7.55,
    swathWidthKm: 30,
    currentT: 0.42,
    orbitPath: generateOrbitalPath(576, 37.0, 83.5)
  },
  {
    id: 'emisat',
    name: 'EMISAT (Electronic Intelligence / ELINT)',
    noradId: 44114,
    type: 'SIGINT',
    altitudeKm: 748,
    inclinationDeg: 98.4,
    periodMin: 99.8,
    lat: 12.0,
    lng: 75.0,
    orbitalSpeedKmS: 7.45,
    swathWidthKm: 120,
    currentT: 0.78,
    orbitPath: generateOrbitalPath(748, 98.4, 75.0)
  },
  {
    id: 'iss',
    name: 'ISS (International Space Station)',
    noradId: 25544,
    type: 'SPACE_STATION',
    altitudeKm: 420,
    inclinationDeg: 51.6,
    periodMin: 92.9,
    lat: 28.5,
    lng: 72.0,
    orbitalSpeedKmS: 7.66,
    swathWidthKm: 300,
    currentT: 0.62,
    orbitPath: generateOrbitalPath(420, 51.6, 72.0)
  }
];

// Helper to generate orbital ground track for satellite
function generateOrbitalPath(altitudeKm: number, inclinationDeg: number, ascendingNodeLng: number): [number, number][] {
  const points: [number, number][] = [];
  const incRad = (inclinationDeg * Math.PI) / 180;
  const numSteps = 72;

  for (let i = 0; i <= numSteps; i++) {
    const u = (i / numSteps) * Math.PI * 2; // argument of latitude
    const latRad = Math.asin(Math.sin(incRad) * Math.sin(u));
    const lat = (latRad * 180) / Math.PI;

    // Node rotation with Earth rotation shift
    const dLng = (Math.atan2(Math.cos(incRad) * Math.sin(u), Math.cos(u)) * 180) / Math.PI;
    const earthShift = (i / numSteps) * 24; // Earth rotation shift
    let lng = (ascendingNodeLng + dLng - earthShift) % 360;
    if (lng > 180) lng -= 360;
    if (lng < -180) lng += 360;

    points.push([lng, lat]);
  }
  return points;
}

// Initial Tactical Aircraft & ADS-B Roster
export const INITIAL_AIRCRAFT_ROSTER: TacticalAircraft[] = [
  // 1. IAF Su-30MKI Combat Air Patrol - Halwara/Punjab corridor
  {
    id: 'ac-iaf-su30-01',
    callsign: 'TUSKER-01',
    type: 'FIGHTER',
    modelName: 'Su-30MKI Flanker-H',
    country: 'IN',
    operator: 'Indian Air Force (No. 220 Sqn)',
    lat: 30.9,
    lng: 75.8,
    altitudeM: 9200,
    speedKts: 520,
    headingDeg: 310,
    mach: 1.45,
    squawk: '7721',
    originBase: 'Halwara AFS',
    status: 'ACTIVE',
    pathIndex: 0,
    flightPath: [
      [75.63, 30.75],
      [75.10, 31.30],
      [74.60, 31.80],
      [74.40, 32.20],
      [75.00, 32.40],
      [75.80, 31.50],
      [75.63, 30.75]
    ]
  },

  // 2. IAF Rafale Combat Air Patrol - Ambala to Ladakh LAC
  {
    id: 'ac-iaf-rafale-01',
    callsign: 'GOLDEN-01',
    type: 'FIGHTER',
    modelName: 'Dassault Rafale EH',
    country: 'IN',
    operator: 'Indian Air Force (No. 17 Golden Arrows)',
    lat: 33.2,
    lng: 77.2,
    altitudeM: 11500,
    speedKts: 580,
    headingDeg: 45,
    mach: 1.6,
    squawk: '7717',
    originBase: 'Ambala AFS',
    status: 'ACTIVE',
    pathIndex: 0,
    flightPath: [
      [76.82, 30.38],
      [77.10, 32.10],
      [77.55, 34.14],
      [78.40, 34.60],
      [78.80, 33.90],
      [77.80, 32.80],
      [76.82, 30.38]
    ]
  },

  // 3. IAF Tejas LCA - Sulur Peninsular Patrol
  {
    id: 'ac-iaf-tejas-01',
    callsign: 'DAGGER-03',
    type: 'FIGHTER',
    modelName: 'HAL Tejas Mk1A',
    country: 'IN',
    operator: 'Indian Air Force (No. 45 Flying Daggers)',
    lat: 11.2,
    lng: 77.3,
    altitudeM: 8500,
    speedKts: 480,
    headingDeg: 120,
    mach: 1.1,
    squawk: '7745',
    originBase: 'Sulur AFS',
    status: 'ACTIVE',
    pathIndex: 0,
    flightPath: [
      [77.16, 11.01],
      [78.00, 11.50],
      [79.10, 10.72],
      [78.50, 9.80],
      [77.50, 10.20],
      [77.16, 11.01]
    ]
  },

  // 4. IAF MQ-9B SeaGuardian / Predator Drone - Arabian Sea Surveillance
  {
    id: 'ac-iaf-drone-01',
    callsign: 'GUARDIAN-01',
    type: 'DRONE',
    modelName: 'MQ-9B SeaGuardian UAV',
    country: 'IN',
    operator: 'Indian Navy / IAF Joint Surveillance',
    lat: 20.8,
    lng: 70.4,
    altitudeM: 14000,
    speedKts: 210,
    headingDeg: 240,
    mach: 0.35,
    squawk: '7100',
    originBase: 'INS Hansa / Bhuj',
    status: 'ACTIVE',
    pathIndex: 0,
    flightPath: [
      [70.01, 22.48],
      [69.20, 21.80],
      [68.50, 20.50],
      [69.80, 19.80],
      [71.20, 20.20],
      [70.01, 22.48]
    ]
  },

  // 5. IAF Heron TP High-Altitude Mountain Recon - Ladakh Border Corridor
  {
    id: 'ac-iaf-drone-02',
    callsign: 'HERON-LADAKH',
    type: 'DRONE',
    modelName: 'IAI Heron TP MALE UAV',
    country: 'IN',
    operator: 'Army Aviation / Air Force Recon',
    lat: 34.5,
    lng: 77.9,
    altitudeM: 12500,
    speedKts: 180,
    headingDeg: 350,
    mach: 0.28,
    squawk: '7104',
    originBase: 'Leh Kushok Bakula AFS',
    status: 'ACTIVE',
    pathIndex: 0,
    flightPath: [
      [77.55, 34.14],
      [78.10, 34.80],
      [78.50, 35.20],
      [77.80, 35.40],
      [77.20, 34.80],
      [77.55, 34.14]
    ]
  },

  // 6. Civilian Commercial Flight (OpenSky ADS-B) - Air India AIC-101 (Delhi -> Dubai)
  {
    id: 'ac-civ-aic101',
    callsign: 'AIC-101',
    type: 'AIRLINER',
    modelName: 'Boeing 787-8 Dreamliner',
    country: 'CIVIL',
    operator: 'Air India',
    lat: 27.2,
    lng: 74.5,
    altitudeM: 11000,
    speedKts: 470,
    headingDeg: 255,
    mach: 0.82,
    squawk: '4210',
    originBase: 'DEL (IGI New Delhi)',
    status: 'ACTIVE',
    pathIndex: 0,
    flightPath: [
      [77.10, 28.55], // Delhi
      [75.20, 27.80],
      [73.50, 26.90],
      [71.20, 25.80],
      [68.50, 24.80],
      [64.00, 23.50],
      [55.36, 25.25]  // Dubai
    ]
  },

  // 7. Civilian Commercial Flight - IndiGo IGO-442 (Mumbai -> Srinagar)
  {
    id: 'ac-civ-igo442',
    callsign: 'IGO-442',
    type: 'AIRLINER',
    modelName: 'Airbus A321neo',
    country: 'CIVIL',
    operator: 'IndiGo Airlines',
    lat: 26.5,
    lng: 75.2,
    altitudeM: 10500,
    speedKts: 450,
    headingDeg: 355,
    mach: 0.78,
    squawk: '3152',
    originBase: 'BOM (Chhatrapati Shivaji Mumbai)',
    status: 'ACTIVE',
    pathIndex: 0,
    flightPath: [
      [72.87, 19.09], // Mumbai
      [73.80, 22.40],
      [75.20, 26.50],
      [76.80, 30.50],
      [75.50, 32.80],
      [74.80, 34.00]  // Srinagar
    ]
  },

  // 8. PAF Fighter Patrol (Opposing Force Recon) - Sargodha to Skardu
  {
    id: 'ac-paf-f16-01',
    callsign: 'FALCON-09',
    type: 'FIGHTER',
    modelName: 'Lockheed Martin F-16C Block 52+',
    country: 'PK',
    operator: 'Pakistan Air Force (No. 5 Sqn)',
    lat: 33.1,
    lng: 73.5,
    altitudeM: 10200,
    speedKts: 540,
    headingDeg: 30,
    mach: 1.5,
    squawk: '6211',
    originBase: 'PAF Base Mushaf (Sargodha)',
    status: 'ACTIVE',
    pathIndex: 0,
    flightPath: [
      [72.67, 32.05],
      [73.20, 32.80],
      [74.10, 33.60],
      [74.50, 34.40],
      [73.80, 34.00],
      [72.67, 32.05]
    ]
  },

  // 9. PLAAF J-20 Stealth Patrol (High-Altitude Tibet Sector)
  {
    id: 'ac-plaaf-j20-01',
    callsign: 'DRAGON-01',
    type: 'FIGHTER',
    modelName: 'Chengdu J-20 Mighty Dragon',
    country: 'CN',
    operator: 'PLA Air Force (Western Theater Command)',
    lat: 33.5,
    lng: 81.2,
    altitudeM: 15500,
    speedKts: 620,
    headingDeg: 290,
    mach: 1.8,
    squawk: '0000',
    originBase: 'Ngari Gunsa Airbase',
    status: 'ACTIVE',
    pathIndex: 0,
    flightPath: [
      [80.05, 32.10],
      [81.50, 33.20],
      [82.80, 34.00],
      [81.20, 34.50],
      [79.80, 33.50],
      [80.05, 32.10]
    ]
  }
];

// Tactical Incursion Scenarios
export interface IncursionScenario {
  id: string;
  name: string;
  threatType: 'BALLISTIC' | 'CRUISE' | 'STEALTH_STRIKE';
  originLat: number;
  originLng: number;
  targetLat: number;
  targetLng: number;
  targetName: string;
  speedMach: number;
  maxAltM: number;
  missileModel: string;
  description: string;
}

export const INCURSION_SCENARIOS: IncursionScenario[] = [
  {
    id: 'western-supersonic-cruise',
    name: 'Western Sector Supersonic Cruise Strike',
    threatType: 'CRUISE',
    originLat: 31.8,
    originLng: 73.2,
    targetLat: 31.43,
    targetLng: 75.76,
    targetName: 'Adampur AFS & S-400 Battery',
    speedMach: 2.8,
    maxAltM: 4500,
    missileModel: 'Babur-3 / Raad-II Supersonic Incursion',
    description: 'Low-radar cross-section terrain-hugging cruise missile inbound from Western border sector.'
  },
  {
    id: 'northern-hypersonic-ballistic',
    name: 'Northern LAC High-Altitude Ballistic Arc',
    threatType: 'BALLISTIC',
    originLat: 35.8,
    originLng: 79.2,
    targetLat: 34.14,
    targetLng: 77.55,
    targetName: 'Leh Kushok Bakula & High-Altitude C2',
    speedMach: 5.5,
    maxAltM: 48000,
    missileModel: 'DF-21D Medium-Range Ballistic Inbound',
    description: 'Sub-orbital parabolic ballistic missile trajectory descending at Mach 5.5 over Karakoram range.'
  },
  {
    id: 'maritime-anti-ship',
    name: 'Arabian Sea Maritime Standoff Salvo',
    threatType: 'CRUISE',
    originLat: 22.0,
    originLng: 66.5,
    targetLat: 22.48,
    targetLng: 70.01,
    targetName: 'Jamnagar Naval/Air Enclave & Oil Terminals',
    speedMach: 2.2,
    maxAltM: 1200,
    missileModel: 'Sea-Skimming Multi-Axis Anti-Ship Strike',
    description: 'Low-altitude sea-skimming anti-ship cruise missile vector aiming for peninsular infrastructure.'
  }
];

// Calculate 3D sphere coordinate from latitude/longitude
export function latLngToSpherePosition(lat: number, lng: number, radius: number = 20): [number, number, number] {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return [x, y, z];
}
