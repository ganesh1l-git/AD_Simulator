import mergedThreats from '../simulation/new/merged_threat_catalog.json';

// Real-world strike ranges (km) and warhead weights (kg) for theater threat platforms
export const REAL_WORLD_SPECS: Record<string, { range: number; warhead: number }> = {
  'Shaheen-III': { range: 2750, warhead: 500 },
  'Ghauri-II': { range: 1800, warhead: 700 },
  'Babur-3': { range: 450, warhead: 300 },
  "Ra'ad-II ALCM": { range: 600, warhead: 250 },
  'JF-17 Thunder Block III': { range: 1350, warhead: 1200 },
  'JF-17 Thunder Block II': { range: 1350, warhead: 1200 },
  'J-10C (Educational Reference)': { range: 1850, warhead: 1000 },
  'Nasr (Hatf-IX)': { range: 90, warhead: 150 },
  'Shahpar-2': { range: 1000, warhead: 120 },
  'Burraq UAV': { range: 1000, warhead: 100 },
  'Akinci UCAV (PAF)': { range: 7500, warhead: 1350 },
  'Bayraktar TB2 (UCAV)': { range: 300, warhead: 150 },
  'Mirage III (PAF)': { range: 1200, warhead: 1000 },
  'Mirage 5 (PAF)': { range: 1300, warhead: 1200 },
  'Ababeel': { range: 2200, warhead: 1500 },
  'Ghaznavi': { range: 290, warhead: 500 },
  'Harbah': { range: 750, warhead: 300 },
  'Fateh-1': { range: 140, warhead: 150 },
  'Fateh-2': { range: 250, warhead: 200 },
  'Fateh-3': { range: 450, warhead: 240 },
  'Fateh-4': { range: 750, warhead: 330 },
  'F-16C/D Block 52+ (PAF)': { range: 1750, warhead: 5400 },
  'Taimoor ALCM': { range: 290, warhead: 200 },
  'DF-21D (Educational Reference)': { range: 1770, warhead: 600 },
  'CJ-20 ALCM (Educational Reference)': { range: 2000, warhead: 500 },
  'Wing Loong II': { range: 1500, warhead: 480 },
  'H-6K (Educational Reference)': { range: 6000, warhead: 12000 },
  'CM-302': { range: 290, warhead: 250 },
  'CH-901': { range: 15, warhead: 3.5 },
  'C-802AK': { range: 180, warhead: 165 },
  'C-705KD': { range: 140, warhead: 130 },
  'DF-41 Heavy ICBM': { range: 13000, warhead: 2500 },
  'DF-100 Supersonic LACM': { range: 1500, warhead: 500 },
  'JH-7A': { range: 3100, warhead: 6500 },
  'H-6K Strategic Bomber': { range: 6000, warhead: 12000 },
  'H-6N': { range: 6500, warhead: 15000 },
  'J-8II': { range: 1000, warhead: 2000 },
  'J-11B': { range: 3500, warhead: 4000 },
  'J-15 Flying Shark': { range: 3500, warhead: 4500 },
  'J-35': { range: 2000, warhead: 2000 },
  'Su-35S Flanker-E (Chinese)': { range: 3600, warhead: 8000 },
  'J-20 Mighty Dragon': { range: 3400, warhead: 2500 },
  'J-16': { range: 3900, warhead: 6000 },
  'BrahMos Land-Attack': { range: 450, warhead: 300 },
  'Nirbhay': { range: 1000, warhead: 450 },
  'Agni-P (Agni-Prime)': { range: 2000, warhead: 1000 },
  'Pralay': { range: 500, warhead: 400 },
  'Su-30MKI': { range: 3000, warhead: 8000 },
  'Rafale': { range: 3700, warhead: 6000 },
  'Mirage 2000I': { range: 1550, warhead: 6300 },
  'Tapas BH-201': { range: 1000, warhead: 350 },
  'Archer ALFA': { range: 250, warhead: 50 },
  'Pinaka Guided Rocket': { range: 90, warhead: 100 },
  'ALS-50 Loitering Munition': { range: 50, warhead: 6 },
  'Agni-I': { range: 900, warhead: 1000 },
  'Agni-II': { range: 3000, warhead: 1000 },
  'Agni-III': { range: 5000, warhead: 1500 },
  'Agni-IV': { range: 4000, warhead: 1000 },
  'Agni-V': { range: 8000, warhead: 1500 },
  'Prithvi-I': { range: 150, warhead: 1000 },
  'Prithvi-II': { range: 350, warhead: 500 },
  'Prithvi-III': { range: 600, warhead: 1000 },
  'Prahaar': { range: 150, warhead: 200 },
  'Pragati': { range: 170, warhead: 200 },
  'Suryastra Heavy MLRS': { range: 120, warhead: 150 },
  'MiG-29UPG': { range: 2100, warhead: 4000 },
  'Jaguar IS': { range: 1600, warhead: 4500 },
  'MQ-9 Reaper (India)': { range: 1900, warhead: 1700 },
  'IAI Heron TP (India)': { range: 1000, warhead: 450 },
  'IAI Harop (India)': { range: 200, warhead: 23 },
  'Minuteman III ICBM': { range: 13000, warhead: 1000 },
  'PrSM Tactical Missile': { range: 500, warhead: 91 },
  'F-16C/D Fighting Falcon (USA)': { range: 1500, warhead: 5000 },
  'F-15C/D Eagle': { range: 1900, warhead: 0 },
  'F-15E Strike Eagle': { range: 3900, warhead: 10400 },
  'F-15EX Eagle II': { range: 3900, warhead: 13300 },
  'F/A-18E/F Super Hornet': { range: 2300, warhead: 8000 },
  'A-10C Warthog': { range: 1300, warhead: 7200 },
  'B-1B Lancer': { range: 9400, warhead: 34000 },
  'B-2A Spirit': { range: 11000, warhead: 23000 },
  'B-52H Stratofortress': { range: 16000, warhead: 32000 },
  'F-35A Lightning II (USA)': { range: 2200, warhead: 8100 },
  'F-22 Raptor (USA)': { range: 2000, warhead: 2000 },
  '3M22 Zircon Hypersonic LACM': { range: 1000, warhead: 400 },
  'Tu-160M White Swan Bomber': { range: 12300, warhead: 40000 },
  'Su-34 Fullback': { range: 4000, warhead: 12000 },
  'MiG-31K Foxhound-D': { range: 2000, warhead: 800 },
  'Tu-22M3 Backfire': { range: 6800, warhead: 24000 },
  'Tu-95MS Bear': { range: 15000, warhead: 20000 },
  'MiG-29SMT Fulcrum-E': { range: 1800, warhead: 4500 },
  'MiG-35 Fulcrum-F': { range: 2000, warhead: 6000 },
  'Su-27S Flanker-B': { range: 3500, warhead: 4430 },
  'Su-30SM Flanker-H': { range: 3000, warhead: 8000 },
  'MiG-31 Foxhound': { range: 1450, warhead: 0 },
  'Su-35S Flanker-E': { range: 3600, warhead: 8000 },
  'Su-57 Felon': { range: 3500, warhead: 6000 },
  'Type-88 SSM Coastal Launcher': { range: 180, warhead: 225 },
  'Type-93 ASM Airborne ALCM': { range: 170, warhead: 200 },
  'F-15J Eagle (JASDF)': { range: 1900, warhead: 0 },
  'F-15DJ Eagle (JASDF Trainer)': { range: 1900, warhead: 0 },
  'F-35A Lightning II (JASDF)': { range: 2200, warhead: 8100 },
  'F-35B Lightning II (JASDF STOVL)': { range: 1670, warhead: 6800 },
  'F-2A Viper Zero (JASDF)': { range: 830, warhead: 6000 },
  'RQ-4B Global Hawk (JASDF)': { range: 22000, warhead: 0 },
  'Hyunmoo-5 Heavy Ballistic': { range: 300, warhead: 8000 },
  'Hyunmoo-3C LACM': { range: 1500, warhead: 500 },
  'FA-50 Block 20 / FA-50PL': { range: 1800, warhead: 4500 },
  'KF-21 Boramae (ROKAF)': { range: 2900, warhead: 7700 },
  'F-15K Slam Eagle (ROKAF)': { range: 3800, warhead: 10400 },
  'RQ-4 Block 30 Global Hawk (ROKAF)': { range: 22000, warhead: 0 },
  'SPEAR 3 Standoff ALCM': { range: 140, warhead: 40 },
  'Protector RG Mk1 (GA-ASI MQ-9B)': { range: 11000, warhead: 1000 },
  'Eurofighter Typhoon FGR4 (RAF)': { range: 2900, warhead: 7500 },
  'F-35B Lightning II (RAF)': { range: 1670, warhead: 6800 },
  'MQ-9A Reaper (RAF)': { range: 1850, warhead: 1700 },
  'SCALP Naval (MdCN)': { range: 1400, warhead: 500 },
  'AASM Hammer 1000 Glide Bomb': { range: 70, warhead: 1000 },
  'Rafale C (French Air Force)': { range: 3700, warhead: 9500 },
  'Rafale M (French Navy)': { range: 3700, warhead: 9500 },
  'Mirage 2000-5F (French Air Force)': { range: 1550, warhead: 6300 },
  'nEUROn UCAV (Stealth Drone)': { range: 2100, warhead: 500 },
  'DeepStrike Missile (Standalone)': { range: 500, warhead: 200 },
  'Eurofighter Typhoon (Luftwaffe)': { range: 2900, warhead: 7500 },
  'Panavia Tornado IDS (Luftwaffe)': { range: 1390, warhead: 9000 },
  'Heron TP (Luftwaffe UAV)': { range: 1000, warhead: 450 },
  'Su-24M2 Fencer': { range: 2775, warhead: 8000 },
  'Su-25SM3 Frogfoot': { range: 1000, warhead: 4400 },
  'Yak-130 Mitten': { range: 2100, warhead: 3000 },
  'Iskander-M (9M723)': { range: 500, warhead: 700 },
  'Iskander-K (9M728 GLCM)': { range: 1500, warhead: 480 },
  'Oreshnik IRBM (Hypersonic MIRV)': { range: 5500, warhead: 1500 },
  'RS-24 Yars ICBM': { range: 12000, warhead: 1500 },
  'RS-28 Sarmat Heavy ICBM': { range: 18000, warhead: 10000 },
  'RT-2PM2 Topol-M ICBM': { range: 11000, warhead: 1200 },
  'Kh-59MK2 (X-59 Standoff ALCM)': { range: 290, warhead: 320 },
  '3M-14 Kalibr LACM': { range: 2500, warhead: 450 },
  'Kh-47M2 Kinzhal ALBM': { range: 2000, warhead: 500 },
  'Kh-101 (X-101 Stealth ALCM)': { range: 4500, warhead: 400 },
  'P-800 Oniks (3M55) Supersonic': { range: 600, warhead: 300 },
  'Kh-22 / X-22 Burya Supersonic': { range: 600, warhead: 950 },
  'Kh-55SM (X-55 Strategic ALCM)': { range: 2500, warhead: 410 },
  'Dan-T / Dan-M Jet Strike Drone': { range: 680, warhead: 40 },
  'S8000 Banderol Cruise Munition': { range: 500, warhead: 115 },
  'Geran-1 (Shahed-131)': { range: 900, warhead: 15 },
  'Geran-2 (Shahed-136)': { range: 2000, warhead: 50 },
  'Geran-3 Jet OWA Drone': { range: 1200, warhead: 50 },
  'Geran-4 Heavy Turbojet Drone': { range: 1500, warhead: 90 },
  'Geran-5 Stealth Jet Loitering': { range: 1800, warhead: 90 },
  'FC-1 Xiaolong': { range: 1350, warhead: 3600 },
  'JL-10 (L-15 Falcon)': { range: 1600, warhead: 3000 },
  'DF-12 (M20 SRBM)': { range: 280, warhead: 480 },
  'DF-15B SRBM': { range: 800, warhead: 600 },
  'DF-16 MRBM': { range: 1200, warhead: 1000 },
  'DF-17 Hypersonic Glide': { range: 2500, warhead: 500 },
  'DF-26 IRBM (Guam Express)': { range: 4000, warhead: 1800 },
  'DF-31AG ICBM': { range: 11200, warhead: 1750 },
  'HN-1 LACM': { range: 600, warhead: 400 },
  'HN-2 LACM': { range: 1800, warhead: 400 },
  'HN-3 Strategic LACM': { range: 3000, warhead: 400 },
  'YJ-18 Dual-Speed Cruise': { range: 540, warhead: 300 },
  'CJ-100 Strategic Supersonic Cruise': { range: 2000, warhead: 500 },
  'CJ-10A (KD-10 Stealth LACM)': { range: 1500, warhead: 500 },
  'CJ-20A Air-Launched Cruise': { range: 2000, warhead: 500 },
  'CM-98 Stealth Standoff Cruise': { range: 300, warhead: 300 },
  'PHL-16 (Type 16 / BRE10) Heavy MLRS': { range: 500, warhead: 480 },
  'PCL-191 Modular Rocket System': { range: 500, warhead: 400 },
  'PHL-03 300mm Heavy MLRS': { range: 150, warhead: 235 },
  'ASN-301 / Feilong-300A Anti-Radiation Drone': { range: 290, warhead: 30 },
  'Feilong-300D Heavy Loitering Strike': { range: 1000, warhead: 50 },
  'Sunflower 200 Long-Range OWA': { range: 2000, warhead: 40 },
  'A140 Guided Tactical Rocket': { range: 140, warhead: 150 },
  'A900 Long-Range Precision Missile': { range: 280, warhead: 250 },
  'AGM-158B JASSM-ER (Standalone)': { range: 925, warhead: 450 },
  'AGM-158C LRASM (Standalone)': { range: 560, warhead: 454 },
  'BGM-109 Tomahawk Block V': { range: 1600, warhead: 450 },
  'MGM-140 ATACMS Block IVA': { range: 300, warhead: 227 },
  'LRHW Dark Eagle (Hypersonic)': { range: 2775, warhead: 500 },
  'ET-LDHCM Hypersonic (Project Vishnu)': { range: 1500, warhead: 500 },
  'Dhvani HGV (Hypersonic Glide)': { range: 2000, warhead: 500 },
  'KAL Supersonic Long-Range Strike': { range: 800, warhead: 300 },
  'Sheshnaag-150 Swarm Loitering': { range: 1000, warhead: 40 },
  'F-35I Adir Stealth Strike (IAF)': { range: 2200, warhead: 8100 },
  "F-15I Ra'am Strike Eagle (IAF)": { range: 3900, warhead: 10400 },
  'F-16I Sufa Strike Fighter (IAF)': { range: 2100, warhead: 5400 },
  'Jericho III IRBM/ICBM': { range: 6500, warhead: 1000 },
  'Rampage Aeroballistic Missile': { range: 250, warhead: 150 },
  'Delilah Loitering Cruise Missile': { range: 250, warhead: 30 },
  'IAI Harop Loitering Munition (IDF)': { range: 1000, warhead: 23 },
  'Shaheen-II MRBM': { range: 2000, warhead: 700 },
  'Abdali (Hatf-II) SRBM': { range: 180, warhead: 500 },
  'Shahpar-III MALE UCAV': { range: 1500, warhead: 530 },
  'Storm Shadow ALCM (RAF)': { range: 560, warhead: 450 },
  'Brimstone 3 Precision Strike': { range: 60, warhead: 6.3 },
  'Trident II D5 SLBM (UK)': { range: 12000, warhead: 2800 },
  'SCALP-EG Stealth Cruise Missile': { range: 560, warhead: 450 },
  'ASMPA-R Supersonic Strategic ALCM': { range: 600, warhead: 300 },
  'Exocet MM40 Block 3C': { range: 200, warhead: 165 },
  'Taurus KEPD 350M (Luftwaffe)': { range: 500, warhead: 481 },
  'F-35A Lightning II (Luftwaffe)': { range: 2200, warhead: 8100 },
  'RBS-15 Mk3 Surface/Air Standoff': { range: 250, warhead: 200 },
  'Type 12 SSM-ER (Standoff Cruise)': { range: 1000, warhead: 250 },
  'HVGP Block 1 Hypersonic Glide': { range: 900, warhead: 400 },
  'ASM-3A Supersonic Ramjet': { range: 400, warhead: 200 },
  'Hyunmoo-IV Heavy Bunker Ballistic': { range: 800, warhead: 2000 },
  'Cheonryong Air-Launched Cruise (KF-21)': { range: 500, warhead: 450 },
  'KTSSM Ure Tactical Ballistic': { range: 180, warhead: 500 },
};

export function getThreatRealRangeKm(name: string, type: string, fallbackRange?: number): number {
  if (REAL_WORLD_SPECS[name]?.range) return REAL_WORLD_SPECS[name].range;
  const fuzzyKey = Object.keys(REAL_WORLD_SPECS).find(k =>
    name.toLowerCase().includes(k.toLowerCase()) || k.toLowerCase().includes(name.toLowerCase())
  );
  if (fuzzyKey) return REAL_WORLD_SPECS[fuzzyKey].range;
  if (fallbackRange && fallbackRange > 0) return fallbackRange;

  const upperType = (type || '').toUpperCase();
  if (upperType.includes('BALLISTIC')) return 1200;
  if (upperType.includes('HYPERSONIC')) return 1500;
  if (upperType.includes('CRUISE')) return 550;
  if (upperType.includes('FIGHTER')) return 1450;
  if (upperType.includes('TACTICAL')) return 180;
  if (upperType.includes('LOITERING')) return 150;
  if (upperType.includes('SWARM')) return 120;
  if (upperType.includes('UAV')) return 450;
  return 350;
}

export function getThreatRealWarheadKg(name: string, type: string): number {
  if (REAL_WORLD_SPECS[name]?.warhead !== undefined) return REAL_WORLD_SPECS[name].warhead;
  const upperType = (type || '').toUpperCase();
  if (upperType.includes('BALLISTIC')) return 600;
  if (upperType.includes('CRUISE')) return 300;
  if (upperType.includes('FIGHTER')) return 1500;
  if (upperType.includes('LOITERING') || upperType.includes('SWARM')) return 35;
  return 150;
}

const mapCountry = (c: string): string => {
  const mapping: Record<string, string> = {
    india: 'India',
    pakistan: 'Pakistan',
    usa: 'USA',
    china: 'China',
    russia: 'Russia',
    japan: 'Japan',
    south_korea: 'South Korea',
    uk: 'UK',
    france: 'France',
    germany: 'Germany',
    israel: 'Israel',
    generic: 'Generic',
  };
  return mapping[c.toLowerCase()] || c.charAt(0).toUpperCase() + c.slice(1);
};

const mapType = (t: string): string => {
  const mapping: Record<string, string> = {
    BALLISTIC: 'BALLISTIC_MISSILE',
    CRUISE: 'CRUISE_MISSILE',
    FIGHTER: 'FIGHTER_AIRCRAFT',
    UAV: 'UAV',
    SWARM: 'DRONE_SWARM',
    LOITERING_MUNITION: 'LOITERING_MUNITION',
    TACTICAL_MISSILE: 'TACTICAL_MISSILE',
    HYPERSONIC: 'HYPERSONIC',
  };
  return mapping[t] || t;
};

export const THREAT_CATALOG_ENRICHED = mergedThreats.map((t: any, index: number) => {
  const typeStr = mapType(t.type);
  const countryStr = mapCountry(t.country);
  const rangeKm = getThreatRealRangeKm(t.name, t.type);
  const warheadKg = getThreatRealWarheadKg(t.name, t.type);

  const speedClass = t.speed >= 5 ? 'HYPERSONIC' : t.speed >= 1.2 ? 'SUPERSONIC' : 'SUBSONIC';
  const rangeClass = rangeKm >= 1500 ? 'STRATEGIC' : rangeKm >= 500 ? 'THEATER' : rangeKm >= 200 ? 'TACTICAL' : 'POINT';

  let visibility = 'MEDIUM';
  if (t.rcs >= 5.0) visibility = 'VERY_HIGH';
  else if (t.rcs >= 1.0) visibility = 'HIGH';
  else if (t.rcs <= 0.01) visibility = 'STEALTH';
  else if (t.rcs <= 0.1) visibility = 'LOW';

  return {
    id: t.id || `thr-${index}`,
    name: t.name,
    type: typeStr,
    country: countryStr,
    speed: t.speed,
    speedClass,
    rangeClass,
    rcs: t.rcs,
    visibility,
    score: t.threatScore,
    cost: Math.round(t.cost * 1000),
    range: rangeKm,
    warhead: warheadKg,
  };
});

export const THREAT_TYPES = [
  { value: '', label: 'All Types', color: '#94a3b8' },
  { value: 'BALLISTIC_MISSILE', label: 'Ballistic Missile', color: '#dc2626' },
  { value: 'CRUISE_MISSILE', label: 'Cruise Missile', color: '#d97706' },
  { value: 'UAV', label: 'UAV', color: '#ca8a04' },
  { value: 'DRONE_SWARM', label: 'Drone Swarm', color: '#84cc16' },
  { value: 'FIGHTER_AIRCRAFT', label: 'Fighter Aircraft', color: '#f59e0b' },
  { value: 'LOITERING_MUNITION', label: 'Loitering Munition', color: '#ec4899' },
  { value: 'TACTICAL_MISSILE', label: 'Tactical Missile', color: '#f97316' },
  { value: 'HYPERSONIC', label: 'Hypersonic Weapon', color: '#be123c' },
];

export const getThreatTypeColor = (type: string) =>
  THREAT_TYPES.find(t => t.value === type)?.color || '#64748b';

export const getThreatTypeLabel = (type: string) =>
  THREAT_TYPES.find(t => t.value === type)?.label || type.replace('_', ' ');

export function getThreatScoreColor(score: number) {
  if (score >= 90) return '#be123c';
  if (score >= 75) return '#dc2626';
  if (score >= 60) return '#d97706';
  return '#4ade80';
}
