export type HangarUnitId =
  | 'rafale'
  | 'su30mki'
  | 'tejas'
  | 'j20'
  | 's400'
  | 'arudhra'
  | 'brahmos'
  | 'heron'
  | 'ballistic'
  | 'hypersonic';

export interface HangarUnitSpec {
  id: HangarUnitId;
  shortName: string;
  fullName: string;
  designation: string;
  allegiance: 'ALLIED' | 'OPFOR';
  branch: string;
  tier: string;
  category: 'FIGHTER' | 'SAM' | 'RADAR' | 'CRUISE' | 'UAV' | 'BALLISTIC' | 'HYPERSONIC';
  fighterVariant?: 'rafale' | 'su30' | 'tejas' | 'j20' | 'f16';
  status: string;
  station: string;
  airbaseId?: string;
  summary: string;
  stats: {
    rangeLabel: string;
    rangePct: number;
    speedLabel: string;
    speedPct: number;
    ceilingLabel: string;
    ceilingPct: number;
    lethalityLabel: string;
    lethalityPct: number;
  };
  armaments: string[];
  modelColor: string;
  accentHex: string;
  targetRoute: string;
}

export interface TheaterOperation {
  id: string;
  codeName: string;
  title: string;
  sector: string;
  mode: 'SANDBOX' | 'CAMPAIGN' | 'MAP' | 'MULTIPLAYER';
  difficulty: 'STANDARD' | 'ELEVATED' | 'CRITICAL';
  weather: string;
  airbaseName: string;
  airbaseId: string;
  alliedForce: string;
  redForce: string;
  briefing: string;
  recommendedUnit: HangarUnitId;
  launchHref: string;
}

export interface GameLaunchMode {
  id: 'hangar' | 'campaign' | 'sandbox' | 'map' | 'multiplayer' | 'scenarios' | 'procurement';
  label: string;
  tagline: string;
  ctaText: string;
  href: string;
}

export const GAME_LAUNCH_MODES: GameLaunchMode[] = [
  {
    id: 'hangar',
    label: 'Hangar',
    tagline: '3D Hardened Airbase Bay & Aircraft Loadout',
    ctaText: 'TO BATTLE',
    href: '/simulation/new',
  },
  {
    id: 'campaign',
    label: 'Campaign (100)',
    tagline: '100 Escalating Levels • Random Defender / Attacker',
    ctaText: 'ENTER CAMPAIGN',
    href: '/campaign',
  },
  {
    id: 'map',
    label: 'Theater Map',
    tagline: '113 Verified IN / PK / CN Airbases & AD',
    ctaText: 'OPEN MAP',
    href: '/map',
  },
  {
    id: 'multiplayer',
    label: 'Multiplayer C2',
    tagline: 'Live Socket.IO Combat Rooms & Skirmish',
    ctaText: 'JOIN C2',
    href: '/multiplayer',
  },
  {
    id: 'scenarios',
    label: 'Scenarios',
    tagline: 'Preset Briefings & JSON Builder',
    ctaText: 'SELECT MISSION',
    href: '/scenarios',
  },
  {
    id: 'procurement',
    label: 'Arsenal & R&D',
    tagline: 'Treasury, Upgrades & Tech Tree',
    ctaText: 'OPEN ARSENAL',
    href: '/procurement',
  },
];

export const HANGAR_UNITS: HangarUnitSpec[] = [
  {
    id: 'rafale',
    shortName: 'Rafale EH',
    fullName: 'Dassault Rafale EH / DH',
    designation: 'OMNIROLE STRIKE FIGHTER',
    allegiance: 'ALLIED',
    branch: 'Indian Air Force',
    tier: 'TIER V • BR 11.7',
    category: 'FIGHTER',
    fighterVariant: 'rafale',
    status: 'ALERT 5',
    station: 'Hasimara AFS & Ambala AFS',
    airbaseId: 'ambala',
    summary:
      'Omnirole twin-engine close-coupled delta-canard air superiority fighter with RBE2-AA AESA radar, SPECTRA EW suite, and Meteor BVRAAM.',
    stats: {
      rangeLabel: '1,850 km Combat Radius',
      rangePct: 86,
      speedLabel: 'Mach 1.8 Supercruise',
      speedPct: 78,
      ceilingLabel: '15,240 m',
      ceilingPct: 74,
      lethalityLabel: '94% BVR Pk',
      lethalityPct: 94,
    },
    armaments: ['Meteor BVRAAM (200 km)', 'SCALP-EG Cruise', 'MICA IR/RF', 'Hammer PGM'],
    modelColor: '#82868c',
    accentHex: '#c8a96a',
    targetRoute: '/simulation/new',
  },
  {
    id: 'su30mki',
    shortName: 'Su-30MKI',
    fullName: 'Sukhoi Su-30MKI Flanker-H',
    designation: 'HEAVY AIR DOMINANCE',
    allegiance: 'ALLIED',
    branch: 'Indian Air Force',
    tier: 'TIER V • BR 11.3',
    category: 'FIGHTER',
    fighterVariant: 'su30',
    status: 'COMBAT READY',
    station: 'Halwara, Jodhpur & Tezpur AFS',
    airbaseId: 'halwara',
    summary:
      'Thrust-vectoring two-seat heavy dominance multirole fighter carrying Astra Mk-2 BVR missiles and BrahMos-A supersonic standoff cruise.',
    stats: {
      rangeLabel: '3,000 km Ferry / 1,500 km',
      rangePct: 92,
      speedLabel: 'Mach 2.0 Max',
      speedPct: 86,
      ceilingLabel: '17,300 m',
      ceilingPct: 82,
      lethalityLabel: '91% Strike / CAP',
      lethalityPct: 91,
    },
    armaments: ['BrahMos-A (450 km)', 'Astra Mk-2', 'R-77-1 / R-73', 'Rudram-1 ARM'],
    modelColor: '#737974',
    accentHex: '#6b7f5e',
    targetRoute: '/simulation/new',
  },
  {
    id: 'tejas',
    shortName: 'Tejas Mk1A',
    fullName: 'HAL Tejas Mk1A',
    designation: 'LIGHTWEIGHT TAIFLESS DELTA',
    allegiance: 'ALLIED',
    branch: 'Indian Air Force',
    tier: 'TIER IV • BR 10.3',
    category: 'FIGHTER',
    fighterVariant: 'tejas',
    status: 'QRA SCRAMBLE',
    station: 'Sulur AFS & Nal AFS',
    airbaseId: 'nal',
    summary:
      'Compact tailless compound-delta multirole fighter featuring Uttam AESA radar, unified EW self-protection pod, and Astra BVR engagement capability.',
    stats: {
      rangeLabel: '850 km Combat Radius',
      rangePct: 70,
      speedLabel: 'Mach 1.6',
      speedPct: 74,
      ceilingLabel: '16,500 m',
      ceilingPct: 78,
      lethalityLabel: '87% Agile Intercept',
      lethalityPct: 87,
    },
    armaments: ['Astra Mk-1/2', 'ASRAAM IR', 'Python-5', '23mm GSh-23'],
    modelColor: '#7d8187',
    accentHex: '#a3a89a',
    targetRoute: '/simulation/new',
  },
  {
    id: 's400',
    shortName: 'S-400 Triumf',
    fullName: 'S-400 Sudarshan Chakra (40N6E)',
    designation: 'STRATEGIC HIMADS TEL',
    allegiance: 'ALLIED',
    branch: 'IAF Integrated AD',
    tier: 'TIER V • BR 12.0',
    category: 'SAM',
    status: 'HOT STANDBY',
    station: 'Adampur, Ambala & Jodhpur',
    airbaseId: 'adampur',
    summary:
      'Long-range multi-tier strategic surface-to-air missile regiment integrated into IACCS with 91N6E Big Bird and 92N6E Grave Stone phased-array radars.',
    stats: {
      rangeLabel: '400 km 40N6E Envelope',
      rangePct: 100,
      speedLabel: 'Mach 12.0 Peak',
      speedPct: 96,
      ceilingLabel: '30,000 m',
      ceilingPct: 95,
      lethalityLabel: '92% Ballistic / Stealth',
      lethalityPct: 92,
    },
    armaments: ['40N6E (400 km)', '48N6DM (250 km)', '9M96E2 Hit-to-Kill', '91N6E Big Bird'],
    modelColor: '#4a5538',
    accentHex: '#6b7f5e',
    targetRoute: '/simulation/new',
  },
  {
    id: 'arudhra',
    shortName: 'Arudhra 4D',
    fullName: 'Arudhra 4D AESA Surveillance',
    designation: 'IACCS EARLY WARNING',
    allegiance: 'ALLIED',
    branch: 'IAF ADGES / DRDO',
    tier: 'TIER IV • BR 9.7',
    category: 'RADAR',
    status: 'SWEEPING 360°',
    station: 'Naliya AFS & Barnala Sectors',
    airbaseId: 'naliya',
    summary:
      'Indigenous S-band Rotating Active Phased Array Radar feeding high-precision 4D air-situation tracks directly into IACCS command bunkers.',
    stats: {
      rangeLabel: '400+ km Track Envelope',
      rangePct: 94,
      speedLabel: '360° Continuous AESA',
      speedPct: 80,
      ceilingLabel: '50,000 m',
      ceilingPct: 98,
      lethalityLabel: '99% Track Fusion',
      lethalityPct: 99,
    },
    armaments: ['S-Band T/R Array', 'IFF Mark XII(S)', 'ECCM Staring Mode', 'IACCS Uplinks'],
    modelColor: '#8b734b',
    accentHex: '#c8a96a',
    targetRoute: '/encyclopedia',
  },
  {
    id: 'brahmos',
    shortName: 'BrahMos-A',
    fullName: 'PJ-10 BrahMos Supersonic Cruise',
    designation: 'STANDOFF STRIKE CRUISE',
    allegiance: 'ALLIED',
    branch: 'Joint IAF / Navy',
    tier: 'TIER V • BR 11.0',
    category: 'CRUISE',
    status: 'ARMED LOCK',
    station: 'Thanjavur AFS (222 Sqn Tigersharks)',
    airbaseId: 'thanjavur',
    summary:
      'Ramjet-powered supersonic land-attack and anti-ship cruise missile with sea-skimming / terrain-hugging terminal high-G pull-up maneuvers.',
    stats: {
      rangeLabel: '450 - 800 km Standoff',
      rangePct: 88,
      speedLabel: 'Mach 3.0 Cruise',
      speedPct: 90,
      ceilingLabel: '15,000 m / 10 m Sea-Skim',
      ceilingPct: 72,
      lethalityLabel: '96% Terminal Kinetic',
      lethalityPct: 96,
    },
    armaments: ['Liquid Ramjet Stage', 'Solid Booster', 'Active RF/INS/NavIC', '300 kg Warhead'],
    modelColor: '#8b734b',
    accentHex: '#c8a96a',
    targetRoute: '/encyclopedia?tab=structure',
  },
  {
    id: 'j20',
    shortName: 'J-20 Mighty Dragon',
    fullName: 'Chengdu J-20A (OPFOR Stealth)',
    designation: 'OPFOR 5TH-GEN STEALTH',
    allegiance: 'OPFOR',
    branch: 'Threat Intelligence',
    tier: 'OPFOR • CAT-S',
    category: 'FIGHTER',
    fighterVariant: 'j20',
    status: 'THREAT PROFILE',
    station: 'Shigatse / Hotan Airfields',
    summary:
      'Twin-engine VLO stealth delta-canard fighter with DSI intakes, internal weapons bays, canted V-tails, and PL-15 long-range active missiles.',
    stats: {
      rangeLabel: '2,000 km Combat Radius',
      rangePct: 90,
      speedLabel: 'Mach 2.0 Max',
      speedPct: 86,
      ceilingLabel: '20,000 m',
      ceilingPct: 88,
      lethalityLabel: 'VLO Front Aspect',
      lethalityPct: 93,
    },
    armaments: ['PL-15 BVRAAM (250 km)', 'PL-10 HOBS IR', 'DSI Stealth Inlets', 'EOTS Pod'],
    modelColor: '#3b3c42',
    accentHex: '#b91c1c',
    targetRoute: '/encyclopedia?tab=threats',
  },
  {
    id: 'heron',
    shortName: 'Drishti-10',
    fullName: 'Drishti-10 Starliner / Heron II',
    designation: 'MALE RECON / STRIKE UAV',
    allegiance: 'ALLIED',
    branch: 'IAF & Indian Navy',
    tier: 'TIER III • BR 8.3',
    category: 'UAV',
    status: 'PATROL ORBIT',
    station: 'Bathinda, Awantipur & Porbandar',
    airbaseId: 'bathinda',
    summary:
      'High-endurance SATCOM autonomous intelligence, surveillance, target acquisition, and reconnaissance UAV watching border valleys and littoral lanes.',
    stats: {
      rangeLabel: '1,000+ km SATCOM Link',
      rangePct: 76,
      speedLabel: 'Mach 0.25 Loiter',
      speedPct: 32,
      ceilingLabel: '10,600 m (35,000 ft)',
      ceilingPct: 60,
      lethalityLabel: '36 hr Endurance ISR',
      lethalityPct: 85,
    },
    armaments: ['EO/IR Gimbal', 'SAR GMTI Radar', 'SATCOM Relay', 'Precision Micro-Munitions'],
    modelColor: '#4b5548',
    accentHex: '#6b7f5e',
    targetRoute: '/map',
  },
  {
    id: 'ballistic',
    shortName: 'OPFOR SRBM',
    fullName: 'Hostile Ballistic Package (Threat Brief)',
    designation: 'OPFOR THREAT PROFILE',
    allegiance: 'OPFOR',
    branch: 'Threat Intelligence',
    tier: 'THREAT • CAT-A',
    category: 'BALLISTIC',
    status: 'SIM BRIEFING',
    station: 'Sargodha / Western Threat Vector',
    summary:
      'Representative short-to-medium range ballistic missile trajectory used for testing Exo/Endo atmospheric S-400 and Barak-8 ER engagement envelopes.',
    stats: {
      rangeLabel: '750 - 1,500 km Arc',
      rangePct: 90,
      speedLabel: 'Mach 6.5 Terminal',
      speedPct: 92,
      ceilingLabel: '90,000 m Apogee',
      ceilingPct: 100,
      lethalityLabel: 'Low RCS MaRV',
      lethalityPct: 88,
    },
    armaments: ['MaRV Decoys', 'Jamming Pod', 'Steep 65° Re-entry', 'High Kinetic Energy'],
    modelColor: '#8b3a3a',
    accentHex: '#b91c1c',
    targetRoute: '/encyclopedia?tab=threats',
  },
  {
    id: 'hypersonic',
    shortName: 'HGV Waverider',
    fullName: 'DF-17 Hypersonic Glide Vehicle',
    designation: 'HIGH-SPEED LAC THREAT',
    allegiance: 'OPFOR',
    branch: 'Threat Intelligence',
    tier: 'THREAT • CAT-S',
    category: 'HYPERSONIC',
    status: 'HIGH ALERT',
    station: 'Shigatse / Hotan Forward Corridor',
    summary:
      'Boost-glide hypersonic lifting body flying depressed atmospheric skip trajectories below standard long-range ballistic horizon profiles.',
    stats: {
      rangeLabel: '1,800+ km Glide',
      rangePct: 95,
      speedLabel: 'Mach 10.0 Glide',
      speedPct: 100,
      ceilingLabel: '45,000 m Skip-Glide',
      ceilingPct: 89,
      lethalityLabel: 'Extreme Maneuver',
      lethalityPct: 97,
    },
    armaments: ['Boost-Glide Plasma', 'Lateral Skip Evasion', 'Compressed Sensor Reaction Window'],
    modelColor: '#8b3a3a',
    accentHex: '#b91c1c',
    targetRoute: '/encyclopedia?tab=threats',
  },
];

export const THEATER_OPERATIONS: TheaterOperation[] = [
  {
    id: 'op-sindoor',
    codeName: 'OP-01 • WESTERN PLAINS',
    title: 'Punjab Shield Saturation Intercept',
    sector: 'Western Air Command',
    mode: 'SANDBOX',
    difficulty: 'ELEVATED',
    weather: 'Clear Night • 21°C • Wind 08 kts',
    airbaseName: 'Adampur AFS',
    airbaseId: 'adampur',
    alliedForce: 'S-400 Reg 1 + Barak-8 MR-SAM + MiG-29UPG CAP',
    redForce: 'Supersonic Cruise Salvos + Mixed Strike Wing',
    briefing:
      'Defend Punjab airbase clusters against a coordinated multi-vector cruise and strike raid crossing from Sargodha/Lahore corridors.',
    recommendedUnit: 's400',
    launchHref: '/simulation/new',
  },
  {
    id: 'op-ladakh',
    codeName: 'OP-02 • NORTHERN LAC',
    title: 'High-Altitude Himalayan Barrier',
    sector: 'Ladakh / Karakoram',
    mode: 'SANDBOX',
    difficulty: 'CRITICAL',
    weather: 'Sub-Zero High Alt • 3,256 m • Visibility 35 km',
    airbaseName: 'Leh AFS',
    airbaseId: 'leh',
    alliedForce: 'Akash Prime High-Alt + S-400 Northern Axis + Rafale',
    redForce: 'HGV Waveriders + J-20 Stealth CAP',
    briefing:
      'Maintain continuous radar lock across mountain shadow zones and intercept high-speed threats descending from Ngari and Hotan.',
    recommendedUnit: 'rafale',
    launchHref: '/simulation/new',
  },
  {
    id: 'op-siliguri',
    codeName: 'OP-03 • EASTERN LAC',
    title: '100-Level Campaign Operations',
    sector: 'Eastern Air Command',
    mode: 'CAMPAIGN',
    difficulty: 'STANDARD',
    weather: 'Scattered Monsoon Clouds • Ceiling 14,000 ft',
    airbaseName: 'Hasimara AFS',
    airbaseId: 'hasimara',
    alliedForce: 'No. 101 Rafale Falcons + S-400 Reg 2 + MR-SAM',
    redForce: 'PLAAF Shigatse Strike Detachments & UCAVs',
    briefing:
      'Command random Defender or Attacker sorties across 100 progressively harder levels with store procurement and star unlock gates.',
    recommendedUnit: 'su30mki',
    launchHref: '/campaign',
  },
  {
    id: 'op-arabian',
    codeName: 'OP-04 • ARABIAN LITTORAL',
    title: 'Western Seaboard Sea-Skim Defense',
    sector: 'South Western Air Command',
    mode: 'SANDBOX',
    difficulty: 'ELEVATED',
    weather: 'Sea State 3 • Coastal Haze • Horizon 24 km',
    airbaseName: 'Jamnagar AFS',
    airbaseId: 'jamnagar',
    alliedForce: 'Jaguar Maritime Strike + Akash 1S + P-8I Maritime',
    redForce: 'Low-RCS Anti-Ship Missiles + Coastal Drones',
    briefing:
      'Coordinate Arudhra littoral radar tracks with fighter CAP and BrahMos-A deterrence over the Gulf of Kutch.',
    recommendedUnit: 'brahmos',
    launchHref: '/simulation/new',
  },
];

export const ACTIVE_MULTIPLAYER_ROOMS = [
  { code: 'ALPHA7', title: 'Punjab Corridor 1v1', mode: '1v1', players: '1/2', ping: '24 ms', status: 'WAITING' },
  { code: 'BRAVO3', title: 'Ladakh Coalition 2v2', mode: '2v2', players: '3/4', ping: '31 ms', status: 'WAITING' },
  { code: 'CHARLIE', title: 'Full Theater 5v5', mode: '5v5', players: '8/10', ping: '38 ms', status: 'WAITING' },
];
