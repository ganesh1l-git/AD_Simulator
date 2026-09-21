// High-Precision Geopolitical & Strategic Defense Dataset for India Air Defense Strategy Map

export interface GeoPoint {
  lng: number;
  lat: number;
}

// Precise outline of India including Gujarat peninsulas, J&K/Ladakh, coastal contour, and Northeast Seven Sisters
export const INDIA_COAST_AND_BORDER: [number, number][] = [
  // Gujarat - Kutch & Sir Creek
  [68.16, 23.70], [68.50, 24.15], [69.20, 24.35], [70.10, 24.40], [71.15, 24.68],
  [71.80, 24.40], [71.20, 23.70], [70.50, 23.20], [69.80, 22.95], [69.20, 22.60],
  // Saurashtra Peninsula
  [68.95, 22.25], [69.40, 21.75], [70.20, 21.00], [70.90, 20.75], [71.50, 20.85],
  [72.10, 21.30], [72.35, 21.75], [72.75, 21.20], [72.85, 20.40],
  // Western Coast (Konkan & Malabar)
  [72.82, 19.30], [72.85, 18.95], [73.15, 17.80], [73.35, 16.90], [73.70, 15.80],
  [74.00, 14.90], [74.45, 14.10], [74.80, 13.30], [75.00, 12.60], [75.50, 11.80],
  [75.80, 11.20], [76.10, 10.50], [76.25, 9.80], [76.50, 9.20], [76.90, 8.50],
  // Southern Tip (Cape Comorin / Kanyakumari)
  [77.55, 8.08],
  // Eastern Coast (Coromandel to Bengal)
  [78.10, 8.75], [78.60, 9.15], [79.25, 9.30], [79.80, 10.30], [79.85, 11.20],
  [80.05, 12.40], [80.28, 13.10], [80.15, 14.20], [80.40, 15.30], [80.85, 16.00],
  [81.80, 16.40], [82.30, 16.95], [83.30, 17.75], [84.10, 18.50], [85.00, 19.40],
  [85.85, 19.85], [86.70, 20.75], [87.10, 21.40], [87.55, 21.65], [88.10, 21.60],
  // Bengal Delta & Bangladesh Border
  [88.80, 22.20], [88.95, 22.80], [88.65, 23.70], [88.35, 24.70], [88.00, 25.20],
  // Siliguri Corridor ("Chicken's Neck")
  [88.25, 26.20], [88.40, 26.70],
  // Sikkim
  [88.50, 27.15], [88.45, 27.80], [88.75, 28.10], [88.90, 27.70], [88.75, 27.10],
  // Assam North & Bhutan Border
  [89.80, 26.85], [91.00, 26.85], [91.80, 27.20],
  // Arunachal Pradesh (Himalayan Crest)
  [92.00, 27.60], [92.60, 28.00], [93.40, 28.40], [94.30, 28.80], [95.20, 29.20],
  [96.30, 29.00], [97.35, 28.30], // Easternmost extremity (Kibithu)
  // Myanmar Border (Patkai, Naga & Lushai Hills)
  [97.00, 27.40], [95.80, 26.50], [94.80, 25.40], [93.60, 24.20], [93.10, 23.20],
  [92.95, 22.00], // Southernmost Mizoram
  [92.40, 23.10], [91.50, 23.70], // Tripura
  [91.80, 24.80], [91.20, 25.20], [90.00, 25.50], // Meghalaya / Garo Hills
  [89.80, 25.90], [88.60, 26.20],
  // Nepal Border along Himalayan Foothills
  [88.10, 26.60], [86.50, 27.10], [84.80, 27.40], [83.50, 27.75], [81.50, 28.60],
  [80.30, 29.30], [80.20, 30.10], // Lipulekh Pass
  // Uttarakhand & Himachal Pradesh High Himalayas
  [79.50, 30.80], [78.80, 31.40], [78.10, 31.70], [77.50, 32.30], [77.00, 32.90],
  // Ladakh, Aksai Chin frontier & Siachen Karakoram
  [78.40, 33.40], [79.10, 34.00], [78.80, 34.80], [77.80, 35.50], // Daulat Beg Oldi
  [76.80, 35.60], // Indira Col / Siachen
  [75.80, 35.50], [74.80, 35.20], // Gilgit / Northern LOC
  // Line of Control & Jammu
  [74.20, 34.30], [74.00, 33.70], [74.45, 32.85],
  // Punjab International Border
  [74.90, 32.25], [74.70, 31.70], [74.50, 31.10], [74.20, 30.50],
  // Rajasthan Thar Desert Border
  [73.80, 29.90], [72.80, 28.80], [71.80, 27.90], [70.90, 27.20], [70.40, 26.60],
  [70.80, 25.80], [71.20, 25.10], [71.30, 24.60],
  // Connect back to Rann of Kutch starting point
  [68.16, 23.70]
];

// Major Indian Island Archipelagos
export const ANDAMAN_ISLANDS: [number, number][] = [
  [92.8, 13.2], [93.0, 12.8], [92.9, 12.0], [92.7, 11.6], [92.8, 13.2]
];

export const NICOBAR_ISLANDS: [number, number][] = [
  [93.8, 7.0], [93.9, 7.5], [93.7, 8.2], [93.5, 7.2], [93.8, 7.0]
];

export const LAKSHADWEEP_ISLANDS: [number, number][] = [
  [72.2, 10.9], [72.6, 10.5], [73.0, 8.3], [72.2, 10.9]
];

// Indian Air Force Operational Command Sectors
export interface IAFCommand {
  id: string;
  name: string;
  shortName: string;
  hq: string;
  color: string;
  centerLng: number;
  centerLat: number;
  description: string;
  aor: string;
}

export const IAF_COMMANDS: IAFCommand[] = [
  {
    id: 'WAC',
    name: 'Western Air Command',
    shortName: 'WAC',
    hq: 'Subroto Park, New Delhi',
    color: '#00f0ff',
    centerLng: 75.8,
    centerLat: 31.5,
    description: 'Premier operational command guarding northern & northwestern airspace from Siachen to Rajasthan.',
    aor: 'Jammu & Kashmir, Ladakh, Punjab, Haryana, Himachal Pradesh, Delhi NCR'
  },
  {
    id: 'SWAC',
    name: 'South Western Air Command',
    shortName: 'SWAC',
    hq: 'Gandhinagar, Gujarat',
    color: '#f59e0b',
    centerLng: 71.5,
    centerLat: 25.2,
    description: 'Air defense shield across Rajasthan desert and Gujarat maritime/air corridors.',
    aor: 'Rajasthan, Gujarat, Maharashtra, Goa'
  },
  {
    id: 'CAC',
    name: 'Central Air Command',
    shortName: 'CAC',
    hq: 'Bamrauli, Prayagraj',
    color: '#10b981',
    centerLng: 80.5,
    centerLat: 26.5,
    description: 'Strategic heartland air defense and deterrence command protecting central northern corridor.',
    aor: 'Uttar Pradesh, Madhya Pradesh, Uttarakhand, Bihar'
  },
  {
    id: 'EAC',
    name: 'Eastern Air Command',
    shortName: 'EAC',
    hq: 'Upper Shillong, Meghalaya',
    color: '#ec4899',
    centerLng: 92.5,
    centerLat: 26.0,
    description: 'High-altitude defense along Line of Actual Control (LAC) and Seven Sisters corridor.',
    aor: 'West Bengal, Sikkim, Assam, Arunachal Pradesh, Meghalaya, Nagaland, Manipur, Mizoram, Tripura'
  },
  {
    id: 'SAC',
    name: 'Southern Air Command',
    shortName: 'SAC',
    hq: 'Akkulam, Thiruvananthapuram',
    color: '#8b5cf6',
    centerLng: 78.5,
    centerLat: 13.5,
    description: 'Maritime strike and aerospace air-sea dominance across Indian Ocean, Arabian Sea & Bay of Bengal.',
    aor: 'Kerala, Tamil Nadu, Karnataka, Andhra Pradesh, Telangana, Lakshadweep'
  }
];

// Strategic Military Airbases of India
export interface StrategicAirbase {
  id: string;
  name: string;
  command: string;
  lat: number;
  lng: number;
  elevation: number; // meters
  squadrons: string;
  aircraft: string[];
  runways: string;
  status: 'OPTIMAL' | 'ELEVATED_ALERT' | 'STANDBY';
}

export const STRATEGIC_AIRBASES: StrategicAirbase[] = [
  // Western Command (WAC)
  { id: 'ambala', name: 'Ambala AFS', command: 'WAC', lat: 30.38, lng: 76.82, elevation: 272, squadrons: 'No. 17 (Golden Arrows), No. 5 (Tuskers)', aircraft: ['Rafale DH/EH', 'SEPECAT Jaguar'], runways: '12R/30L (3,000m)', status: 'OPTIMAL' },
  { id: 'halwara', name: 'Halwara AFS', command: 'WAC', lat: 30.75, lng: 75.63, elevation: 240, squadrons: 'No. 220 (Desert Tigers), No. 221 (Valiants)', aircraft: ['Su-30MKI'], runways: '13/31 (2,740m)', status: 'OPTIMAL' },
  { id: 'adampur', name: 'Adampur AFS', command: 'WAC', lat: 31.43, lng: 75.76, elevation: 236, squadrons: 'No. 47 (Black Archers), No. 223 (Tridents)', aircraft: ['MiG-29UPG'], runways: '13/31 (2,745m)', status: 'OPTIMAL' },
  { id: 'pathankot', name: 'Pathankot AFS', command: 'WAC', lat: 32.23, lng: 75.64, elevation: 310, squadrons: 'No. 26 (Warriors), No. 108 (Hawkeyes)', aircraft: ['MiG-21 Bison', 'AH-64E Apache'], runways: '01/19 (2,745m)', status: 'ELEVATED_ALERT' },
  { id: 'srinagar', name: 'Srinagar AFS', command: 'WAC', lat: 34.00, lng: 74.80, elevation: 1655, squadrons: 'No. 51 (Sword Arms)', aircraft: ['MiG-21 Bison', 'MiG-29UPG'], runways: '13/31 (3,685m)', status: 'ELEVATED_ALERT' },
  { id: 'leh', name: 'Leh Kushok Bakula AFS', command: 'WAC', lat: 34.14, lng: 77.55, elevation: 3256, squadrons: 'High-Altitude Fighter Detachments', aircraft: ['Su-30MKI', 'MiG-29UPG'], runways: '07/25 (2,750m)', status: 'ELEVATED_ALERT' },
  { id: 'bathinda', name: 'Bathinda AFS', command: 'WAC', lat: 30.26, lng: 74.75, elevation: 201, squadrons: 'No. 17 (Oorials)', aircraft: ['MiG-21 Bison', 'AWACS Detachment'], runways: '13/31 (2,800m)', status: 'OPTIMAL' },
  { id: 'sirsa', name: 'Sirsa AFS', command: 'WAC', lat: 29.58, lng: 75.03, elevation: 208, squadrons: 'No. 21 (Ankush)', aircraft: ['Su-30MKI'], runways: '05/23 (2,740m)', status: 'OPTIMAL' },

  // South Western Command (SWAC)
  { id: 'jodhpur', name: 'Jodhpur AFS', command: 'SWAC', lat: 26.25, lng: 73.05, elevation: 219, squadrons: 'No. 32 (Thunderbirds), No. 27 (Flaming Arrows)', aircraft: ['Su-30MKI'], runways: '05/23 (2,743m)', status: 'OPTIMAL' },
  { id: 'jaisalmer', name: 'Jaisalmer AFS', command: 'SWAC', lat: 26.89, lng: 70.86, elevation: 251, squadrons: 'Forward Tactical Operating Base', aircraft: ['Su-30MKI', 'Jaguar'], runways: '04/22 (2,743m)', status: 'OPTIMAL' },
  { id: 'uttarlai', name: 'Uttarlai (Barmer) AFS', command: 'SWAC', lat: 25.75, lng: 71.48, elevation: 152, squadrons: 'No. 4 (Oorials)', aircraft: ['MiG-21 Bison', 'Su-30MKI'], runways: '02/20 (2,743m)', status: 'OPTIMAL' },
  { id: 'nal', name: 'Nal (Bikaner) AFS', command: 'SWAC', lat: 28.07, lng: 73.21, elevation: 228, squadrons: 'Underground Hardened Bunkers', aircraft: ['MiG-21 Bison', 'Su-30MKI'], runways: '05/23 (2,745m)', status: 'OPTIMAL' },
  { id: 'bhuj', name: 'Bhuj AFS', command: 'SWAC', lat: 23.29, lng: 69.67, elevation: 82, squadrons: 'No. 27 (Flaming Arrows)', aircraft: ['MiG-29UPG', 'Su-30MKI'], runways: '05/23 (2,500m)', status: 'OPTIMAL' },
  { id: 'jamnagar', name: 'Jamnagar AFS', command: 'SWAC', lat: 22.48, lng: 70.01, elevation: 21, squadrons: 'No. 6 (Dragons), No. 28 (First Supersonics)', aircraft: ['Jaguar IM', 'MiG-29'], runways: '06/24 (2,514m)', status: 'OPTIMAL' },

  // Eastern Command (EAC)
  { id: 'hasimara', name: 'Hasimara AFS', command: 'EAC', lat: 26.70, lng: 89.37, elevation: 104, squadrons: 'No. 101 (Falcons)', aircraft: ['Rafale DH/EH'], runways: '11R/29L (2,740m)', status: 'OPTIMAL' },
  { id: 'tezpur', name: 'Tezpur AFS', command: 'EAC', lat: 26.71, lng: 92.78, elevation: 73, squadrons: 'No. 2 (Winged Arrows), No. 106 (Lynx)', aircraft: ['Su-30MKI'], runways: '04/22 (2,745m)', status: 'OPTIMAL' },
  { id: 'chabua', name: 'Chabua AFS', command: 'EAC', lat: 27.46, lng: 95.18, elevation: 107, squadrons: 'No. 102 (Trisonics)', aircraft: ['Su-30MKI'], runways: '05/23 (2,745m)', status: 'OPTIMAL' },
  { id: 'kalaikunda', name: 'Kalaikunda AFS', command: 'EAC', lat: 22.34, lng: 87.21, elevation: 60, squadrons: 'No. 18 (Flying Bullets)', aircraft: ['Su-30MKI', 'LCA Tejas Mk1'], runways: '13/31 (2,745m)', status: 'OPTIMAL' },

  // Central & Southern Command
  { id: 'gwalior', name: 'Maharajpur (Gwalior) AFS', command: 'CAC', lat: 26.29, lng: 78.23, elevation: 188, squadrons: 'Tactical Air Combat Development Est. (TACDE)', aircraft: ['Mirage 2000I/TI'], runways: '06/24 (2,743m)', status: 'OPTIMAL' },
  { id: 'bareilly', name: 'Bareilly AFS', command: 'CAC', lat: 28.42, lng: 79.45, elevation: 172, squadrons: 'No. 8 (Pursoots), No. 24 (Hawks)', aircraft: ['Su-30MKI'], runways: '11/29 (2,745m)', status: 'OPTIMAL' },
  { id: 'sulur', name: 'Sulur (Coimbatore) AFS', command: 'SAC', lat: 11.01, lng: 77.16, elevation: 381, squadrons: 'No. 45 (Flying Daggers)', aircraft: ['LCA Tejas Mk1'], runways: '05/23 (2,438m)', status: 'OPTIMAL' },
  { id: 'thanjavur', name: 'Thanjavur AFS', command: 'SAC', lat: 10.72, lng: 79.10, elevation: 77, squadrons: 'No. 222 (Tigersharks)', aircraft: ['Su-30MKI BrahMos-A'], runways: '14/32 (2,800m)', status: 'OPTIMAL' }
];

// Major Indian Army Corps HQs & Operational Cantts
export interface StrategicArmyBase {
  id: string;
  name: string;
  corps: string;
  role: string;
  command: string;
  lat: number;
  lng: number;
  elevation: number;
  adRegiment: string;
  adEquipment: string;
  status: 'OPTIMAL' | 'ELEVATED_ALERT' | 'STANDBY';
}

export const STRATEGIC_ARMY_BASES: StrategicArmyBase[] = [
  { id: 'corps-ix-pathankot', name: 'IX Corps HQ (Rising Star)', corps: 'IX Corps', role: 'Vanguard Strike Formation along Ravi & Chenab Axis', command: 'Western Command', lat: 32.20, lng: 75.60, elevation: 320, adRegiment: '416 Air Defence Brigade', adEquipment: 'Akash Weapon System, L-70 Bofors, Igla-S', status: 'ELEVATED_ALERT' },
  { id: 'corps-xi-jalandhar', name: 'XI Corps HQ (Vajra Corps)', corps: 'XI Corps', role: 'Defenders of Punjab & Gurdaspur-Firozpur Corridor', command: 'Western Command', lat: 31.32, lng: 75.57, elevation: 230, adRegiment: '517 Air Defence Brigade', adEquipment: 'Akash Prime, 2K22 Tunguska', status: 'OPTIMAL' },
  { id: 'corps-x-bathinda', name: 'X Corps HQ (Chetak Corps)', corps: 'X Corps', role: 'Strike Armor & Mechanized Operations (South Punjab/North Rajasthan)', command: 'South Western Command', lat: 30.21, lng: 74.94, elevation: 205, adRegiment: '618 Air Defence Brigade', adEquipment: 'Akash-1S, Kvadrat (SA-6), ZSU-23-4 Shilka', status: 'OPTIMAL' },
  { id: 'corps-xii-jodhpur', name: 'XII Corps HQ (Konark Corps)', corps: 'XII Corps', role: 'Thar Desert Sector Defense & Offense (Rajasthan/Rann of Kutch)', command: 'Southern Command', lat: 26.28, lng: 73.02, elevation: 231, adRegiment: '719 Air Defence Brigade', adEquipment: 'Akash Weapon System, Strela-10M', status: 'OPTIMAL' },
  { id: 'corps-xiv-leh', name: 'XIV Corps HQ (Fire & Fury)', corps: 'XIV Corps', role: 'High-Altitude Mountain Defense (Ladakh, Siachen, Kargil, LAC)', command: 'Northern Command', lat: 34.16, lng: 77.58, elevation: 3500, adRegiment: '820 Mountain Air Defence Group', adEquipment: 'Akash Prime (Cold-Weather), Igla-S MANPADS', status: 'ELEVATED_ALERT' },
  { id: 'corps-xv-srinagar', name: 'XV Corps HQ (Chinar Corps)', corps: 'XV Corps', role: 'Valley Defense, Counter-Infiltration & Line of Control', command: 'Northern Command', lat: 34.08, lng: 74.83, elevation: 1585, adRegiment: '921 Air Defence Regiment', adEquipment: 'Akash Weapon System, L-70 Upgraded', status: 'ELEVATED_ALERT' },
  { id: 'corps-xxxiii-siliguri', name: 'XXXIII Corps HQ (Trishakti)', corps: 'XXXIII Corps', role: 'Guardians of Siliguri Corridor ("Chicken\'s Neck") & Sikkim Border', command: 'Eastern Command', lat: 26.72, lng: 88.42, elevation: 122, adRegiment: '1022 Mountain AD Brigade', adEquipment: 'Akash Prime, Pechora (S-125), L-70', status: 'ELEVATED_ALERT' },
  { id: 'corps-iv-tezpur', name: 'IV Corps HQ (Gajraj Corps)', corps: 'IV Corps', role: 'Brahmaputra Valley & Western Arunachal LAC Defense', command: 'Eastern Command', lat: 26.63, lng: 92.79, elevation: 75, adRegiment: '1123 Mountain AD Brigade', adEquipment: 'Akash Weapon System, Igla-S', status: 'OPTIMAL' },
  { id: 'corps-i-mathura', name: 'I Corps HQ (Strike Corps)', corps: 'I Corps', role: 'Primary Strategic Strike Formation with Dual-Front Capability', command: 'Central/Northern Command', lat: 27.49, lng: 77.67, elevation: 174, adRegiment: '1224 Strike AD Division', adEquipment: 'Akash-NG, 2K22 Tunguska Gun-Missile System', status: 'OPTIMAL' },
  { id: 'command-northern-udhampur', name: 'Northern Command HQ', corps: 'Northern Command', role: 'Overall Operational Theater Command for J&K and Ladakh', command: 'Integrated C2', lat: 32.92, lng: 75.14, elevation: 755, adRegiment: 'HQ Air Defence Directorate', adEquipment: 'MR-SAM, Akash Prime, C4I Integration', status: 'ELEVATED_ALERT' }
];

// Integrated Air Defense Ground Environment System (IACCS) Placements
// Real-Life Placements Co-located at Airbases and Army Formations
export interface StrategicDefenceSystem {
  id: string;
  name: string;
  type: 'S400' | 'BARAK8' | 'AKASH' | 'SPYDER' | 'QRSAM' | 'BMD' | 'AESA_RADAR';
  category: 'LONG_RANGE' | 'MEDIUM_RANGE' | 'SHORT_RANGE' | 'RADAR' | 'STRATEGIC';
  lat: number;
  lng: number;
  rangeKm: number;
  maxAltM: number;
  color: string;
  radarBand: string;
  squadron: string;
  coLocatedBase: string;
  protectedAsset: string;
  operatorBranch: 'IAF' | 'ARMY' | 'NAVY' | 'JOINT';
  readyMissiles: number;
  command: string;
}

export const STRATEGIC_DEFENCE_SYSTEMS: StrategicDefenceSystem[] = [
  // S-400 Triumf Regiments (400km kinetic envelope, 91N6E Big Bird & 92N6E Grave Stone radars)
  {
    id: 's400-sq1-punjab',
    name: 'S-400 Sudarshan Reg 1 (Punjab Sector)',
    type: 'S400',
    category: 'LONG_RANGE',
    lat: 31.43,
    lng: 75.30,
    rangeKm: 400,
    maxAltM: 30000,
    color: '#ef4444',
    radarBand: 'S/X-Band 91N6E / 92N6E Grave Stone',
    squadron: 'IAF 1st Missile Air Defence Regiment',
    coLocatedBase: 'Adampur AFS & Halwara AFS Axis',
    protectedAsset: 'Punjab Airbase Cluster & XI/X Corps Mechanized Formations',
    operatorBranch: 'IAF',
    readyMissiles: 32,
    command: 'WAC'
  },
  {
    id: 's400-sq2-china-front',
    name: 'S-400 Reg 2 (Siliguri / Eastern LAC)',
    type: 'S400',
    category: 'LONG_RANGE',
    lat: 26.70,
    lng: 88.60,
    rangeKm: 400,
    maxAltM: 30000,
    color: '#ef4444',
    radarBand: 'S/X-Band 91N6E / 92N6E Grave Stone',
    squadron: 'IAF 2nd Missile Air Defence Regiment',
    coLocatedBase: 'Hasimara AFS & Siliguri Army Base',
    protectedAsset: 'Siliguri Corridor ("Chicken\'s Neck"), Hasimara Rafales & Sikkim Frontier',
    operatorBranch: 'IAF',
    readyMissiles: 32,
    command: 'EAC'
  },
  {
    id: 's400-sq3-rajasthan',
    name: 'S-400 Reg 3 (Western Desert Shield)',
    type: 'S400',
    category: 'LONG_RANGE',
    lat: 26.40,
    lng: 72.00,
    rangeKm: 400,
    maxAltM: 30000,
    color: '#ef4444',
    radarBand: 'S/X-Band 91N6E / 92N6E Grave Stone',
    squadron: 'IAF 3rd Missile Air Defence Regiment',
    coLocatedBase: 'Jodhpur AFS & Uttarlai AFS',
    protectedAsset: 'XII Corps Desert Strike Formations & Western Sector Airbases',
    operatorBranch: 'IAF',
    readyMissiles: 32,
    command: 'SWAC'
  },
  {
    id: 's400-sq4-ncr',
    name: 'S-400 Reg 4 (National Capital Region)',
    type: 'S400',
    category: 'LONG_RANGE',
    lat: 28.70,
    lng: 76.90,
    rangeKm: 400,
    maxAltM: 30000,
    color: '#ef4444',
    radarBand: 'S/X-Band 91N6E / 92N6E Grave Stone',
    squadron: 'IAF 4th Missile Air Defence Regiment',
    coLocatedBase: 'Ambala AFS & Hindon AFS Axis',
    protectedAsset: 'National Capital Region, NCA Strategic Bunkers & Central Airspace',
    operatorBranch: 'IAF',
    readyMissiles: 32,
    command: 'WAC'
  },
  {
    id: 's400-sq5-ladakh',
    name: 'S-400 Reg 5 (Northern Command / Ladakh)',
    type: 'S400',
    category: 'LONG_RANGE',
    lat: 33.50,
    lng: 76.80,
    rangeKm: 400,
    maxAltM: 30000,
    color: '#ef4444',
    radarBand: 'S/X-Band 91N6E / 92N6E Grave Stone',
    squadron: 'IAF 5th Missile Air Defence Regiment',
    coLocatedBase: 'Udhampur HQ & Leh Forward Axis',
    protectedAsset: 'XIV Corps (Ladakh/Siachen) & Kashmir Strategic Valley',
    operatorBranch: 'JOINT',
    readyMissiles: 32,
    command: 'WAC'
  },

  // Long-Range Strategic Early Warning Radars (Swordfish & Arudhra)
  {
    id: 'radar-swordfish-ncr',
    name: 'Swordfish Long-Range Tracking Radar (LRTR)',
    type: 'AESA_RADAR',
    category: 'RADAR',
    lat: 28.61,
    lng: 77.23,
    rangeKm: 800,
    maxAltM: 150000,
    color: '#00f0ff',
    radarBand: 'L-Band Active Phased Array (DRDO/Elta)',
    squadron: 'Ballistic Missile Early Warning Wing',
    coLocatedBase: 'NCR Strategic Air Surveillance Station',
    protectedAsset: 'BMD Phase-1 Exo/Endo Atmospheric Interceptor Grid',
    operatorBranch: 'JOINT',
    readyMissiles: 0,
    command: 'WAC'
  },
  {
    id: 'radar-arudhra-punjab',
    name: 'Arudhra 4D Active Phased Array Radar (Barnala)',
    type: 'AESA_RADAR',
    category: 'RADAR',
    lat: 31.60,
    lng: 75.00,
    rangeKm: 400,
    maxAltM: 50000,
    color: '#00f0ff',
    radarBand: 'S-Band 4D AESA Radar (BEL/DRDO)',
    squadron: 'IACCS Node Alpha',
    coLocatedBase: 'Barnala Air Surveillance Center',
    protectedAsset: 'Western Operational Airspace Radar Coverage',
    operatorBranch: 'IAF',
    readyMissiles: 0,
    command: 'WAC'
  },
  {
    id: 'radar-arudhra-gujarat',
    name: 'Arudhra 4D AESA Maritime-Air Radar (Naliya)',
    type: 'AESA_RADAR',
    category: 'RADAR',
    lat: 23.30,
    lng: 69.80,
    rangeKm: 400,
    maxAltM: 50000,
    color: '#00f0ff',
    radarBand: 'S-Band 4D AESA Radar (BEL/DRDO)',
    squadron: 'IACCS Node Bravo',
    coLocatedBase: 'Naliya AFS / Sir Creek Station',
    protectedAsset: 'Rann of Kutch & Gulf of Khambhat Littoral Airspace',
    operatorBranch: 'IAF',
    readyMissiles: 0,
    command: 'SWAC'
  },

  // Medium Range SAM Systems (Barak-8 / MR-SAM: 100km Range, MF-STAR AESA)
  {
    id: 'barak-ambala',
    name: 'MR-SAM Barak 8 (Ambala Airbase Shield)',
    type: 'BARAK8',
    category: 'MEDIUM_RANGE',
    lat: 30.38,
    lng: 76.82,
    rangeKm: 100,
    maxAltM: 20000,
    color: '#f59e0b',
    radarBand: 'EL/M-2248 MF-STAR S-Band AESA',
    squadron: 'IAF 501st Air Defence Sqdn',
    coLocatedBase: 'Ambala AFS',
    protectedAsset: 'No. 17 (Golden Arrows) Rafale & No. 5 Jaguar Fleets',
    operatorBranch: 'IAF',
    readyMissiles: 24,
    command: 'WAC'
  },
  {
    id: 'barak-hasimara',
    name: 'MR-SAM Barak 8 (Hasimara Airbase Shield)',
    type: 'BARAK8',
    category: 'MEDIUM_RANGE',
    lat: 26.70,
    lng: 89.37,
    rangeKm: 100,
    maxAltM: 20000,
    color: '#f59e0b',
    radarBand: 'EL/M-2248 MF-STAR S-Band AESA',
    squadron: 'IAF 502nd Air Defence Sqdn',
    coLocatedBase: 'Hasimara AFS',
    protectedAsset: 'No. 101 (Falcons) Rafale Fleet & Bhutan Border',
    operatorBranch: 'IAF',
    readyMissiles: 24,
    command: 'EAC'
  },
  {
    id: 'barak-halwara',
    name: 'MR-SAM Barak 8 (Halwara Airbase Shield)',
    type: 'BARAK8',
    category: 'MEDIUM_RANGE',
    lat: 30.75,
    lng: 75.63,
    rangeKm: 100,
    maxAltM: 20000,
    color: '#f59e0b',
    radarBand: 'EL/M-2248 MF-STAR S-Band AESA',
    squadron: 'IAF 503rd Air Defence Sqdn',
    coLocatedBase: 'Halwara AFS',
    protectedAsset: 'Su-30MKI Multi-Role Fighters & Central Punjab Airspace',
    operatorBranch: 'IAF',
    readyMissiles: 24,
    command: 'WAC'
  },
  {
    id: 'barak-adampur',
    name: 'MR-SAM Barak 8 (Adampur Airbase Shield)',
    type: 'BARAK8',
    category: 'MEDIUM_RANGE',
    lat: 31.43,
    lng: 75.76,
    rangeKm: 100,
    maxAltM: 20000,
    color: '#f59e0b',
    radarBand: 'EL/M-2248 MF-STAR S-Band AESA',
    squadron: 'IAF 504th Air Defence Sqdn',
    coLocatedBase: 'Adampur AFS',
    protectedAsset: 'MiG-29UPG Air Superiority Interceptors',
    operatorBranch: 'IAF',
    readyMissiles: 24,
    command: 'WAC'
  },
  {
    id: 'barak-jodhpur',
    name: 'MR-SAM Barak 8 (Jodhpur Airbase / XII Corps)',
    type: 'BARAK8',
    category: 'MEDIUM_RANGE',
    lat: 26.25,
    lng: 73.05,
    rangeKm: 100,
    maxAltM: 20000,
    color: '#f59e0b',
    radarBand: 'EL/M-2248 MF-STAR S-Band AESA',
    squadron: 'IAF 505th Air Defence Sqdn',
    coLocatedBase: 'Jodhpur AFS & XII Corps HQ',
    protectedAsset: 'Su-30MKI Squadron & Konark Desert Corps Formations',
    operatorBranch: 'JOINT',
    readyMissiles: 24,
    command: 'SWAC'
  },
  {
    id: 'barak-tezpur',
    name: 'MR-SAM Barak 8 (Tezpur Airbase / IV Corps)',
    type: 'BARAK8',
    category: 'MEDIUM_RANGE',
    lat: 26.71,
    lng: 92.78,
    rangeKm: 100,
    maxAltM: 20000,
    color: '#f59e0b',
    radarBand: 'EL/M-2248 MF-STAR S-Band AESA',
    squadron: 'IAF 506th Air Defence Sqdn',
    coLocatedBase: 'Tezpur AFS & IV Corps HQ',
    protectedAsset: 'Su-30MKI Wings & Eastern LAC Sector Defense',
    operatorBranch: 'JOINT',
    readyMissiles: 24,
    command: 'EAC'
  },
  {
    id: 'barak-gwalior',
    name: 'MR-SAM Barak 8 (Gwalior Mirage Hub)',
    type: 'BARAK8',
    category: 'MEDIUM_RANGE',
    lat: 26.29,
    lng: 78.23,
    rangeKm: 100,
    maxAltM: 20000,
    color: '#f59e0b',
    radarBand: 'EL/M-2248 MF-STAR S-Band AESA',
    squadron: 'IAF 507th Air Defence Sqdn',
    coLocatedBase: 'Maharajpur (Gwalior) AFS',
    protectedAsset: 'Mirage 2000 Precision Strike Fleets & TACDE',
    operatorBranch: 'IAF',
    readyMissiles: 24,
    command: 'CAC'
  },

  // Akash Prime & Akash 1S Batteries (Army Air Defence & IAF Airbase Defense)
  {
    id: 'akash-pathankot',
    name: 'Akash Prime (IX Corps / Pathankot Base)',
    type: 'AKASH',
    category: 'SHORT_RANGE',
    lat: 32.23,
    lng: 75.64,
    rangeKm: 80,
    maxAltM: 18000,
    color: '#10b981',
    radarBand: 'Rajendra 3D Passive Array C-Band',
    squadron: 'Indian Army 416 Air Defence Brigade',
    coLocatedBase: 'Pathankot AFS & IX Corps Base',
    protectedAsset: 'Rising Star Strike Corps & Forward Attack Helicopter Base',
    operatorBranch: 'ARMY',
    readyMissiles: 16,
    command: 'WAC'
  },
  {
    id: 'akash-bathinda',
    name: 'Akash 1S (X Corps / Bathinda Base)',
    type: 'AKASH',
    category: 'SHORT_RANGE',
    lat: 30.26,
    lng: 74.75,
    rangeKm: 80,
    maxAltM: 18000,
    color: '#10b981',
    radarBand: 'Rajendra 3D Passive Array C-Band',
    squadron: 'Indian Army 618 Air Defence Brigade',
    coLocatedBase: 'Bathinda AFS & X Chetak Corps',
    protectedAsset: 'Chetak Armor Formations & Bathinda Airfield',
    operatorBranch: 'ARMY',
    readyMissiles: 16,
    command: 'WAC'
  },
  {
    id: 'akash-srinagar',
    name: 'Akash Prime (XV Corps / Srinagar AFS)',
    type: 'AKASH',
    category: 'SHORT_RANGE',
    lat: 34.00,
    lng: 74.80,
    rangeKm: 80,
    maxAltM: 18000,
    color: '#10b981',
    radarBand: 'Rajendra 3D Passive Array C-Band',
    squadron: 'IAF Akash Air Defence Flight',
    coLocatedBase: 'Srinagar AFS & XV Chinar Corps',
    protectedAsset: 'Kashmir Valley Air Hub & Army Logistics Lifeline',
    operatorBranch: 'JOINT',
    readyMissiles: 16,
    command: 'WAC'
  },
  {
    id: 'akash-leh',
    name: 'Akash Prime High-Altitude (XIV Corps / Leh)',
    type: 'AKASH',
    category: 'SHORT_RANGE',
    lat: 34.14,
    lng: 77.55,
    rangeKm: 80,
    maxAltM: 18000,
    color: '#10b981',
    radarBand: 'Rajendra 3D High-Altitude Sensor Array',
    squadron: 'Indian Army 820 Mountain AD Group',
    coLocatedBase: 'Leh Kushok Bakula AFS & XIV Corps',
    protectedAsset: 'Ladakh Frontline Sector & Siachen Base Area',
    operatorBranch: 'ARMY',
    readyMissiles: 16,
    command: 'WAC'
  },
  {
    id: 'akash-bhuj',
    name: 'Akash 1S (Bhuj AFS & Kutch Military Sector)',
    type: 'AKASH',
    category: 'SHORT_RANGE',
    lat: 23.29,
    lng: 69.67,
    rangeKm: 80,
    maxAltM: 18000,
    color: '#10b981',
    radarBand: 'Rajendra 3D Passive Array C-Band',
    squadron: 'IAF Akash Sqdn 4',
    coLocatedBase: 'Bhuj AFS',
    protectedAsset: 'Kutch Littoral Corridor & Western Border Outposts',
    operatorBranch: 'IAF',
    readyMissiles: 16,
    command: 'SWAC'
  },
  {
    id: 'akash-jamnagar',
    name: 'Akash 1S (Jamnagar Base & Critical Infrastructure)',
    type: 'AKASH',
    category: 'SHORT_RANGE',
    lat: 22.48,
    lng: 70.01,
    rangeKm: 80,
    maxAltM: 18000,
    color: '#10b981',
    radarBand: 'Rajendra 3D Passive Array C-Band',
    squadron: 'IAF Akash Sqdn 5',
    coLocatedBase: 'Jamnagar AFS',
    protectedAsset: 'Jaguar Maritime Strike Squadron & Strategic Refining Assets',
    operatorBranch: 'IAF',
    readyMissiles: 16,
    command: 'SWAC'
  },
  {
    id: 'akash-siliguri',
    name: 'Akash Prime (XXXIII Corps / Siliguri Shield)',
    type: 'AKASH',
    category: 'SHORT_RANGE',
    lat: 26.72,
    lng: 88.42,
    rangeKm: 80,
    maxAltM: 18000,
    color: '#10b981',
    radarBand: 'Rajendra 3D Passive Array C-Band',
    squadron: 'Indian Army 1022 Mountain AD Brigade',
    coLocatedBase: 'Siliguri Military Base / Bagdogra AFS',
    protectedAsset: 'Trishakti Mountain Formations & Chicken\'s Neck Chokepoint',
    operatorBranch: 'ARMY',
    readyMissiles: 16,
    command: 'EAC'
  },
  {
    id: 'akash-delhi',
    name: 'Akash Prime (NCR Inner Air Defense Ring)',
    type: 'AKASH',
    category: 'SHORT_RANGE',
    lat: 28.60,
    lng: 77.20,
    rangeKm: 80,
    maxAltM: 18000,
    color: '#10b981',
    radarBand: 'Rajendra 3D Passive Array C-Band',
    squadron: 'IAF Akash Sqdn 7',
    coLocatedBase: 'New Delhi Military Area',
    protectedAsset: 'National Capital Vital Areas & Strategic Command Headquarters',
    operatorBranch: 'IAF',
    readyMissiles: 16,
    command: 'WAC'
  },
  {
    id: 'akash-mumbai',
    name: 'Akash 1S (Mumbai Naval Dockyard / INS Shikra)',
    type: 'AKASH',
    category: 'SHORT_RANGE',
    lat: 19.00,
    lng: 72.80,
    rangeKm: 80,
    maxAltM: 18000,
    color: '#10b981',
    radarBand: 'Rajendra 3D Passive Array C-Band',
    squadron: 'Joint Air Defence Unit',
    coLocatedBase: 'Mumbai Western Naval Command Dockyard',
    protectedAsset: 'Western Fleet Aircraft Carriers, Destroyers & Financial Hub',
    operatorBranch: 'NAVY',
    readyMissiles: 16,
    command: 'SWAC'
  }
];

// Strategic Metros & National Command Centers
export interface StrategicMetro {
  id: string;
  name: string;
  lat: number;
  lng: number;
  tier: 1 | 2;
  importance: string;
  population: string;
  color: string;
}

export const STRATEGIC_METROS: StrategicMetro[] = [
  { id: 'delhi', name: 'New Delhi (National Command Post)', lat: 28.61, lng: 77.21, tier: 1, importance: 'National Capital, Nuclear Command Authority (NCA)', population: '32M', color: '#ec4899' },
  { id: 'mumbai', name: 'Mumbai (Western Naval Command)', lat: 18.98, lng: 72.83, tier: 1, importance: 'Financial Hub & INS Shikra / Western Fleet Base', population: '21M', color: '#ec4899' },
  { id: 'bengaluru', name: 'Bengaluru (Aerospace & Space C2)', lat: 12.97, lng: 77.59, tier: 1, importance: 'ISRO Telemetry, DRDO & HAL Aerospace R&D', population: '13M', color: '#ec4899' },
  { id: 'kolkata', name: 'Kolkata (Eastern Gateway)', lat: 22.57, lng: 88.36, tier: 1, importance: 'Eastern Military Command Headquarters', population: '15M', color: '#ec4899' },
  { id: 'chennai', name: 'Chennai (Southern Maritime Hub)', lat: 13.08, lng: 80.27, tier: 1, importance: 'Coast Guard Eastern HQ, INS Adyar', population: '11M', color: '#ec4899' },
  { id: 'hyderabad', name: 'Hyderabad (Missile & Nuclear City)', lat: 17.38, lng: 78.48, tier: 2, importance: 'DRDO Missile Complex (ASL, DRDL, RCI)', population: '10M', color: '#a855f7' },
  { id: 'visakhapatnam', name: 'Visakhapatnam (Eastern Naval HQ)', lat: 17.68, lng: 83.21, tier: 2, importance: 'INS Varsha Strategic SSBN Submarine Base', population: '2.5M', color: '#a855f7' },
  { id: 'ahmedabad', name: 'Ahmedabad (SWAC Strategic Depth)', lat: 23.02, lng: 72.57, tier: 2, importance: 'Strategic Industrial Hub & Gandhinagar SWAC HQ', population: '8.5M', color: '#a855f7' }
];

// Physical Terrain Elevation Function (Smooth Organic Subcontinent Topography)
export function getTerrainElevation(lat: number, lng: number): number {
  // 1. Smooth Northern Himalayan & Karakoram Arc
  // Arc center line roughly from (35.5N, 74.5E) through (31.0N, 80.0E) to (27.5N, 93.0E)
  if (lat >= 26.5 && lat <= 37.5 && lng >= 72.5 && lng <= 96.0) {
    // Distance from the southern Himalayan front (~27.5N in east to ~31.5N in west)
    const frontLat = 27.5 + (93.0 - Math.min(93.0, Math.max(74.0, lng))) * 0.21;
    const distNorth = lat - frontLat;

    if (distNorth > 0) {
      // Smooth bell curve elevation from foothills up into the alpine range
      const spread = 5.5;
      const t = Math.min(1, distNorth / spread);
      // Smooth sinusoidal rise and gentle plateau settle
      const bell = Math.sin(t * Math.PI * 0.5);
      const alpineFactor = Math.pow(bell, 1.4);
      
      // Natural mountain ridge wavelets
      const wave = Math.sin(lat * 3.4 + lng * 2.1) * 0.025 + Math.cos(lng * 4.2) * 0.02;
      return 0.03 + alpineFactor * 0.36 + wave * alpineFactor;
    }
  }

  // 2. Western Ghats ridge along Konkan / Malabar Coast
  if (lat >= 8.5 && lat <= 20.0 && lng >= 73.0 && lng <= 76.5) {
    const latSpan = (lat - 8.5) / 11.5;
    const ghatProfile = Math.sin(latSpan * Math.PI) * Math.cos(((lng - 74.5) / 2.5) * (Math.PI / 2));
    if (ghatProfile > 0) {
      return 0.03 + ghatProfile * 0.10;
    }
  }

  // 3. Deccan Plateau (gentle elevation)
  if (lat >= 13.0 && lat <= 23.0 && lng >= 74.0 && lng <= 81.5) {
    return 0.05;
  }

  // 4. Thar Desert (gentle desert sand baseline)
  if (lat >= 24.0 && lat <= 29.0 && lng >= 69.5 && lng <= 74.0) {
    return 0.04;
  }

  // Coastal Plains & Sea level baseline
  return 0.02;
}

// Coordinate conversions
export function latLngTo2D(lat: number, lng: number): { x: number; y: number } {
  // Bounding box for India: lng [67, 98], lat [7, 37.5]
  const minLng = 67.0;
  const maxLng = 98.0;
  const minLat = 7.0;
  const maxLat = 37.5;

  const x = ((lng - minLng) / (maxLng - minLng)) * 100;
  const y = (1 - (lat - minLat) / (maxLat - minLat)) * 100;
  return { x, y };
}

export function latLngTo3D(lat: number, lng: number, scale: number = 0.38): [number, number, number] {
  // Center around India geographic centroid: lng ~79.0, lat ~22.0
  const centerLng = 79.0;
  const centerLat = 22.0;

  const x = (lng - centerLng) * scale;
  const z = -(lat - centerLat) * scale * 1.08;
  return [x, 0, z];
}

// Great Circle Distance calculation (Haversine formula in km)
export function haversineDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's mean radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}
