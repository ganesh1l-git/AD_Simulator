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

export interface ForeignAirbaseAirDefence {
  tier: string;
  systems: string[];
  radars: string[];
  units?: string[];
  notes: string;
}

export interface ForeignAirbase {
  id: string;
  name: string;
  country: 'PK' | 'CN';
  operator: string;
  location: string;
  lat: number;
  lng: number;
  elevation: number;
  icao?: string;
  iata?: string;
  usage: 'Dual' | 'Military only';
  squadrons: string;
  aircraft: string[];
  runways: string;
  commandSector: string;
  summary: string;
  airDefence: ForeignAirbaseAirDefence;
}

// OSINT Geolocated Airbases for Pakistan (PAF) & China (PLAAF)
export const FOREIGN_FORWARD_AIRBASES: ForeignAirbase[] = [
  // =====================================
  // PAKISTAN AIR FORCE BASES (Red Markers)
  // =====================================
  {
    id: 'paf-sargodha',
    name: 'PAF Base Mushaf (Sargodha)',
    country: 'PK',
    operator: 'Pakistan Air Force',
    location: 'Sargodha, Punjab',
    lat: 32.0486,
    lng: 72.6653,
    elevation: 187,
    icao: 'OPSR',
    usage: 'Military only',
    squadrons: 'No. 38 (Tactical) Wing • Combat Commanders School (CCS), No. 9 (Griffins), No. 24 (Blinders), No. 29 (Aggressors)',
    aircraft: ['F-16AM/BM Block 15', 'JF-17 Thunder', 'Mirage 5PA', 'Falcon 20 EW', 'F-7P'],
    runways: '14/32 · 3,098 m · Asphalt',
    commandSector: 'Central Air Command',
    summary: 'Headquarters of PAF Central Air Command and home to the elite Combat Commanders School, hardening shelters, and main multi-role fighter wings.',
    airDefence: {
      tier: 'Strategic Multi-Layered (HQ-9 Umbrella + LY-80 + Spada 2000)',
      systems: ['Spada 2000-Plus Point SAM', 'HQ-16FE / LY-80 (40-70 km)', 'HQ-9/P & HQ-9BE Theater Shield', 'FM-90 (HQ-7B) SHORAD'],
      radars: ['TPS-77 3D Long-Range Radar', 'IBIS-150 & Central ADC Link'],
      units: ['No. 901 Surveillance Squadron', 'No. 4096 Surveillance Squadron'],
      notes: 'PAF Central Air Command hub guarded by dedicated TPS-77 surveillance units, Spada 2000 point defence, and overlapping Army HQ-9/P & LY-80 layers.'
    }
  },
  {
    id: 'paf-minhas',
    name: 'PAF Base Minhas (Kamra)',
    country: 'PK',
    operator: 'Pakistan Air Force',
    location: 'Kamra, Attock, Punjab',
    lat: 33.8689,
    lng: 72.4008,
    elevation: 312,
    icao: 'OPMS',
    usage: 'Military only',
    squadrons: 'No. 33 (Tactical) Wing • No. 15 MR (Cobras), No. 16 OCU (Black Panthers), No. 3 EW Squadron',
    aircraft: ['J-10CE', 'JF-17 Block III', 'Saab 2000 Erieye AEW&C', 'Mi-171Sh'],
    runways: '10/28 · 3,000 m · Asphalt',
    commandSector: 'Northern Air Command',
    summary: 'Frontline tactical fighter and AEW&C base co-located with the Pakistan Aeronautical Complex (PAC Kamra) aircraft manufacturing and overhaul plant.',
    airDefence: {
      tier: 'Strategic Industrial & AEW&C Hub AD (Spada 2000 + LY-80 + FM-90)',
      systems: ['Spada 2000-Plus SAM', 'HQ-16FE / LY-80 Umbrella', 'FM-90 (HQ-7B) & Crotale SHORAD'],
      radars: ['TPS-43G Early Warning Radar', 'NORSEC / Erieye AEW&C Link'],
      units: ['No. 402 Surveillance Squadron'],
      notes: 'Defends PAC Kamra industrial complex, J-10CE fighters, and Saab 2000 Erieye AEW&C assets.'
    }
  },
  {
    id: 'paf-nur-khan',
    name: 'PAF Base Nur Khan (Chaklala)',
    country: 'PK',
    operator: 'Pakistan Air Force',
    location: 'Rawalpindi, Punjab',
    lat: 33.6175,
    lng: 73.0989,
    elevation: 508,
    icao: 'OPRN',
    usage: 'Military only',
    squadrons: 'No. 35 (Composite Air Transport) Wing • No. 6 ATS, No. 10 MRTT, No. 12 VIP, No. 41 VIP',
    aircraft: ['C-130H/B Hercules', 'Il-78MP Midas Tanker', 'CN-235-220', 'Gulfstream IV'],
    runways: '12/30 · 3,287 m · Asphalt',
    commandSector: 'Northern Air Command / HQ ADC',
    summary: 'Strategic aerial refueling (Il-78) and military transport base adjacent to Islamabad/Rawalpindi and PAF Air Defence Command headquarters.',
    airDefence: {
      tier: 'Capital / Command Shield (HQ-16FE + Spada 2000 + NORSEC MCC)',
      systems: ['Spada 2000-Plus', 'HQ-16FE / LY-80', 'HQ-9/P & FM-90 Capital Umbrella'],
      radars: ['No. 486 Mission Control Centre', 'NORSEC Layered Radar Grid'],
      units: ['No. 453 SAM Squadron (PAF)', 'No. 486 Mission Control Centre'],
      notes: 'Hosts No. 453 Air Defence SAM Squadron and No. 486 NORSEC Mission Control Centre securing Rawalpindi-Islamabad airspace.'
    }
  },
  {
    id: 'paf-peshawar',
    name: 'PAF Base Peshawar',
    country: 'PK',
    operator: 'Pakistan Air Force',
    location: 'Peshawar, Khyber Pakhtunkhwa',
    lat: 33.9944,
    lng: 71.5289,
    elevation: 353,
    icao: 'OPPS',
    iata: 'PEW',
    usage: 'Dual',
    squadrons: 'No. 36 (Tactical Attack) Wing • No. 26 MR (Black Spiders), No. 17 AS (Tigers), No. 81 SAR',
    aircraft: ['JF-17 Block III', 'F-7PG', 'Alouette III'],
    runways: '17/35 · 2,743 m · Asphalt',
    commandSector: 'Northern Air Command',
    summary: 'Dual-use strategic northern fighter base operating No. 36 Tactical Attack Wing with JF-17 and F-7PG interceptors.',
    airDefence: {
      tier: 'Integrated Base AD (HQ-16FE + Spada 2000 + TPS-77)',
      systems: ['HQ-16FE / LY-80', 'Spada 2000 SAM', 'Mistral SHORAD'],
      radars: ['TPS-77 3D Radar', 'NORSEC Sector Link'],
      units: ['No. 452 SAM Squadron (PAF)', 'No. 4095 Surveillance Squadron'],
      notes: 'Defended directly by No. 452 SAM Squadron and No. 4095 TPS-77 long-range radar squadron.'
    }
  },
  {
    id: 'paf-skardu',
    name: 'PAF Base Qadri (Skardu)',
    country: 'PK',
    operator: 'Pakistan Air Force',
    location: 'Skardu, Gilgit-Baltistan',
    lat: 35.3417,
    lng: 75.5225,
    elevation: 2230,
    icao: 'OPSD',
    iata: 'KDU',
    usage: 'Dual',
    squadrons: 'Forward Mountain Operational Detachments',
    aircraft: ['JF-17 Thunder', 'Mirage III ROSE', 'F-16 (Rotational)'],
    runways: '14/32 · 3,641 m · Asphalt',
    commandSector: 'Northern Air Command',
    summary: 'High-altitude northern forward operating base supporting tactical fighter deployments opposite Kargil, Siachen, and Ladakh sectors.',
    airDefence: {
      tier: 'High-Altitude Forward AD (NORSEC MCC + TPS-77 + SHORAD)',
      systems: ['FM-90 (HQ-7B) / Crotale SHORAD', 'HQ-16FE Forward Deployments', 'Anza MANPADS & AA Point Defence'],
      radars: ['TPS-77 Mountain Gap Radar', 'No. 488 Mission Control Centre'],
      units: ['No. 488 Mission Control Centre', 'No. 909 Surveillance Squadron'],
      notes: 'Equipped with a dedicated NORSEC Mission Control Centre (No. 488) and No. 909 TPS-77 radar unit for high-altitude valley monitoring.'
    }
  },
  {
    id: 'paf-murid',
    name: 'PAF Base Murid (Chakwal)',
    country: 'PK',
    operator: 'Pakistan Air Force',
    location: 'Chakwal District, Punjab',
    lat: 32.91,
    lng: 72.7739,
    elevation: 525,
    icao: 'OPMRD',
    usage: 'Military only',
    squadrons: 'Forward Operating & Unmanned Tactical Detachments',
    aircraft: ['JF-17 Thunder', 'Bayraktar Akinci / Shahpar-II UAV'],
    runways: '06/24 · 2,900 m · Asphalt',
    commandSector: 'Northern Air Command',
    summary: 'Forward dispersal and unmanned/tactical staging airfield on the Potohar Plateau supporting northern front air operations.',
    airDefence: {
      tier: 'Forward Base AD (Point SHORAD + NORSEC Sector)',
      systems: ['Spada 2000 / FM-90 Point Defence', 'Regional HQ-16FE Umbrella'],
      radars: ['NORSEC Integrated Surveillance Net'],
      notes: 'Covered by northern corridor medium-range SAM and short-range mobile air defence batteries.'
    }
  },
  {
    id: 'paf-mm-alam',
    name: 'PAF Base M.M. Alam (Mianwali)',
    country: 'PK',
    operator: 'Pakistan Air Force',
    location: 'Mianwali, Punjab',
    lat: 32.5631,
    lng: 71.5708,
    elevation: 210,
    icao: 'OPMI',
    iata: 'MWD',
    usage: 'Military only',
    squadrons: 'No. 37 (Combat Training) Wing • No. 1 FCU, No. 20 OCU (Cheetahs)',
    aircraft: ['K-8P', 'F-7PG', 'FT-7P', 'Alouette III'],
    runways: '01/19 · 3,050 m · Asphalt',
    commandSector: 'Northern Air Command',
    summary: 'Fighter conversion and combat training base supporting No. 37 Wing and central mission control coordination.',
    airDefence: {
      tier: 'Integrated Base AD (No. 483 MCC + Point SHORAD)',
      systems: ['Spada 2000 / Crotale Point Defence', 'Regional HQ-16FE Coverage'],
      radars: ['No. 483 Mission Control Centre', 'CENSEC / NORSEC Radar Chain'],
      units: ['No. 483 Mission Control Centre'],
      notes: 'Hosts No. 483 CENSEC Mission Control Centre alongside short-range airfield protection.'
    }
  },
  {
    id: 'paf-risalpur',
    name: 'PAF Academy Asghar Khan (Risalpur)',
    country: 'PK',
    operator: 'Pakistan Air Force',
    location: 'Risalpur, Nowshera, Khyber Pakhtunkhwa',
    lat: 34.0811,
    lng: 71.9725,
    elevation: 315,
    icao: 'OPRS',
    usage: 'Military only',
    squadrons: 'Flying Training Wing • PFT, BFT, AJT, Sherdils Aerobatic Team',
    aircraft: ['MFI-17 Mushshak', 'K-8P Karakorum', 'T-37 Tweet'],
    runways: '09/27 · 2,740 m · Asphalt',
    commandSector: 'Northern Air Command',
    summary: 'Premier PAF officer flying academy and basic/advanced jet training base near Nowshera.',
    airDefence: {
      tier: 'Academy Point Defence & NORSEC Umbrella',
      systems: ['Spada 2000 Point Defence Link', 'Crotale / Anza MANPADS & AA SHORAD'],
      radars: ['NORSEC Sector Surveillance Net'],
      notes: 'Protected under Kamra-Peshawar overlapping SAM and NORSEC early warning coverage.'
    }
  },
  {
    id: 'paf-rafiqui',
    name: 'PAF Base Rafiqui (Shorkot)',
    country: 'PK',
    operator: 'Pakistan Air Force',
    location: 'Shorkot, Jhang, Punjab',
    lat: 30.7581,
    lng: 72.2825,
    elevation: 148,
    icao: 'OPRQ',
    usage: 'Military only',
    squadrons: 'No. 34 (Tactical Attack) Wing • No. 14 AS, No. 22 OCU, No. 27 TA',
    aircraft: ['JF-17 Thunder', 'Mirage IIIEP/RP ROSE-II', 'Mirage 5 ROSE-III'],
    runways: '18/36 · 3,050 m · Asphalt',
    commandSector: 'Central Air Command',
    summary: 'Major Central Air Command tactical attack hub housing modernized Mirage ROSE fleets and JF-17 strike squadrons.',
    airDefence: {
      tier: 'Tier-1 Central AD (HQ-9/P + LY-80 + Spada 2000 + Dual Radars)',
      systems: ['Spada 2000-Plus SAM', 'HQ-16FE / LY-80', 'HQ-9/P CENSEC Coverage'],
      radars: ['YLC-2 Long-Range 3D Radar', 'TPS-77 Surveillance Radar', 'No. 485 Mission Control Centre'],
      units: ['No. 414 Surveillance Squadron', 'No. 4092 Surveillance Squadron', 'No. 485 Mission Control Centre'],
      notes: 'Major CENSEC command & radar complex with YLC-2, TPS-77, and No. 485 MCC backing hardened fighter dispersal.'
    }
  },
  {
    id: 'paf-lahore',
    name: 'PAF Base Lahore',
    country: 'PK',
    operator: 'Pakistan Air Force',
    location: 'Lahore, Punjab',
    lat: 31.5208,
    lng: 74.3919,
    elevation: 217,
    icao: 'OPLA',
    iata: 'LHE',
    usage: 'Dual',
    squadrons: 'Forward Interceptor & CENSEC Air Defence Sector Detachments',
    aircraft: ['JF-17 (Forward Dispersal)', 'F-7PG (Staged)'],
    runways: '18L/36R · 3,360 m · Concrete/Asphalt',
    commandSector: 'Central Air Command',
    summary: 'Border-proximate forward base and primary Central Sector Air Defence hub adjacent to Amritsar-Ferozepur border corridor.',
    airDefence: {
      tier: 'Heavy Border Sector AD (2x SAM Sqdns + HQ-9/P + No. 481 MCC)',
      systems: ['HQ-16FE / LY-80 SAM (No. 458 & 459 Sqdns)', 'Crotale-2000 SHORAD', 'HQ-9/P Long-Range Army Shield'],
      radars: ['TPS-43J 3D Radar', 'No. 481 Mission Control Centre (CENSEC)'],
      units: ['No. 458 SAM Squadron', 'No. 459 SAM Squadron', 'No. 403 Surveillance Squadron', 'No. 481 Mission Control Centre'],
      notes: 'Heavily defended border-sector AD node hosting twin PAF HQ-16FE/Crotale SAM squadrons and CENSEC mission control.'
    }
  },
  {
    id: 'paf-chandhar',
    name: 'PAF Base Chandhar (Gujranwala)',
    country: 'PK',
    operator: 'Pakistan Air Force',
    location: 'Gujranwala District, Punjab',
    lat: 32.0783,
    lng: 73.7881,
    elevation: 225,
    usage: 'Military only',
    squadrons: 'Forward Operating Base (CENSEC Sector)',
    aircraft: ['Fighter Dispersal Field (JF-17 / Mirage)'],
    runways: '14/32 · 2,800 m · Asphalt',
    commandSector: 'Central Air Command',
    summary: 'Forward dispersal base in northern Punjab near the Jammu-Sialkot border axis.',
    airDefence: {
      tier: 'Border Dispersal AD (HQ-16FE / FM-90 Corridor)',
      systems: ['HQ-16FE / LY-80 Sector Umbrella', 'FM-90 / Crotale Mobile SHORAD'],
      radars: ['CENSEC Integrated Radar Grid'],
      notes: 'Protected within Gujranwala-Lahore-Sargodha overlapping air defence umbrella.'
    }
  },
  {
    id: 'paf-multan',
    name: 'PAF Base Multan',
    country: 'PK',
    operator: 'Pakistan Air Force',
    location: 'Multan, Punjab',
    lat: 30.1989,
    lng: 71.4169,
    elevation: 123,
    icao: 'OPMT',
    iata: 'MUX',
    usage: 'Dual',
    squadrons: 'Forward Operational Base & Surveillance Wing',
    aircraft: ['Forward Strike & Transport Detachments'],
    runways: '18/36 · 3,200 m · Asphalt',
    commandSector: 'Central Air Command',
    summary: 'Dual-use southern Punjab forward airbase hosting long-range TPS-77 surveillance.',
    airDefence: {
      tier: 'Integrated Surveillance & Sector AD (TPS-77 + LY-80)',
      systems: ['HQ-16FE / LY-80 Corridor Shield', 'FM-90 Point Defence'],
      radars: ['TPS-77 3D Early Warning Radar'],
      units: ['No. 907 Surveillance Squadron'],
      notes: 'Hosts No. 907 Surveillance Squadron operating TPS-77 long-range radar.'
    }
  },
  {
    id: 'paf-bahawalpur',
    name: 'PAF Base Bahawalpur',
    country: 'PK',
    operator: 'Pakistan Air Force',
    location: 'Bahawalpur, Punjab',
    lat: 29.3472,
    lng: 71.7047,
    elevation: 119,
    icao: 'OPBW',
    iata: 'BHV',
    usage: 'Dual',
    squadrons: 'Forward Staging Base (Cholistan Sector)',
    aircraft: ['Fighter & Tactical Unmanned Staging'],
    runways: '06/24 · 2,850 m · Asphalt',
    commandSector: 'Central Air Command',
    summary: 'Forward operational base opposite the Bikaner-Suratgarh desert sector.',
    airDefence: {
      tier: 'Desert Corridor AD (LY-80 + SHORAD)',
      systems: ['HQ-16FE / LY-80 Desert Defence', 'FM-90 & Anza SHORAD'],
      radars: ['CENSEC / TPS-77 Regional Radar Link'],
      notes: 'Supports Cholistan desert border air defence and forward fighter dispersal.'
    }
  },
  {
    id: 'paf-shahbaz',
    name: 'PAF Base Shahbaz (Jacobabad)',
    country: 'PK',
    operator: 'Pakistan Air Force',
    location: 'Jacobabad, Sindh',
    lat: 28.2844,
    lng: 68.4503,
    elevation: 55,
    icao: 'OPJA',
    iata: 'JAG',
    usage: 'Dual',
    squadrons: 'No. 39 (Tactical) Wing • No. 5 MR (Falcons), No. 11 MR (Arrows), No. 88 SAR',
    aircraft: ['F-16C/D Block 52+', 'F-16AM/BM Block 15 MLU', 'AW-139'],
    runways: '15/33 · 3,050 m · Asphalt',
    commandSector: 'Southern Air Command',
    summary: 'Primary F-16C/D Block 52+ main operating base under Southern Air Command.',
    airDefence: {
      tier: 'Tier-1 Strategic AD (HQ-16FE + Spada 2000 + Crotale + MCC)',
      systems: ['HQ-16FE / LY-80', 'Spada 2000 SAM', 'Crotale-2000 SHORAD', 'HQ-9BE Southern Shield'],
      radars: ['No. 484 Mission Control Centre (SOUSEC)', 'Mobile Early Warning Radars'],
      units: ['No. 456 SAM Squadron (PAF)', 'No. 484 Mission Control Centre'],
      notes: 'Defended by No. 456 SAM Squadron and No. 484 SOUSEC Mission Control Centre protecting Block 52+ Vipers.'
    }
  },
  {
    id: 'paf-bholari',
    name: 'PAF Base Bholari',
    country: 'PK',
    operator: 'Pakistan Air Force',
    location: 'Bholari, Jamshoro, Sindh',
    lat: 25.2431,
    lng: 68.0364,
    elevation: 58,
    usage: 'Military only',
    squadrons: 'No. 41 (Tactical) Wing • No. 19 OCU, No. 18 OCU, No. 53 AEW&C',
    aircraft: ['F-16A/B Block 15 ADF', 'JF-17A/B Block II', 'Saab 2000 Erieye'],
    runways: '18/36 · 3,050 m · Asphalt',
    commandSector: 'Southern Air Command',
    summary: 'Modernized frontline airbase between Karachi and Hyderabad supporting F-16/JF-17 and AEW&C patrols along the Sindh coast.',
    airDefence: {
      tier: 'Modernized Layered AD (HQ-9BE + LY-80 + Spada 2000 + TPS-77)',
      systems: ['HQ-9BE Long-Range SAM', 'HQ-16FE / LY-80', 'Spada 2000-Plus Point Defence'],
      radars: ['TPS-77 3D Long-Range Radar', 'Saab Erieye & SOUSEC Data Link'],
      units: ['No. 905 Surveillance Squadron'],
      notes: 'One of PAF newest operational bases, equipped with No. 905 TPS-77 radar and layered point/area SAM defences.'
    }
  },
  {
    id: 'paf-masroor',
    name: 'PAF Base Masroor (Karachi)',
    country: 'PK',
    operator: 'Pakistan Air Force',
    location: 'Mauripur, Karachi, Sindh',
    lat: 24.8936,
    lng: 66.9389,
    elevation: 11,
    icao: 'OPMR',
    usage: 'Military only',
    squadrons: 'No. 32 (Tactical Attack) Wing • No. 2 MR, No. 7 TA, No. 8 MR, No. 84 SAR',
    aircraft: ['JF-17 Block III', 'Mirage 5PA2/3', 'Mirage III', 'AW-139'],
    runways: '06/24 · 2,900 m · Asphalt',
    commandSector: 'Southern Air Command',
    summary: 'Largest PAF operational fighter base in Pakistan, safeguarding the Arabian Sea coast and Karachi maritime sector.',
    airDefence: {
      tier: 'Coastal & Base Multi-Layered AD (HQ-9BE + LY-80 + Spada 2000)',
      systems: ['Spada 2000-Plus', 'HQ-16FE / LY-80', 'HQ-9BE Coastal Sector Umbrella', 'FM-90 SHORAD'],
      radars: ['YLC-18A Low-Altitude Gap-Filler', 'SOUSEC Coastal Radar Grid'],
      units: ['No. 906 Surveillance Squadron'],
      notes: 'Shielded by No. 906 YLC-18A surveillance unit alongside Karachi coastal SAM rings.'
    }
  },
  {
    id: 'paf-samungli',
    name: 'PAF Base Samungli (Quetta)',
    country: 'PK',
    operator: 'Pakistan Air Force',
    location: 'Quetta, Balochistan',
    lat: 30.2428,
    lng: 66.9406,
    elevation: 1605,
    icao: 'OPQT',
    iata: 'UET',
    usage: 'Dual',
    squadrons: 'No. 31 (Air Superiority) Wing • No. 28 MR, No. 23 TA, No. 85 SAR',
    aircraft: ['JF-17 Thunder', 'F-7PG', 'Alouette III'],
    runways: '13/31 · 3,658 m · Asphalt',
    commandSector: 'Southern Air Command',
    summary: 'Strategic western Balochistan air superiority hub housing WESSEC Mission Control Centres and SAM/surveillance squadrons.',
    airDefence: {
      tier: 'Western Sector Fortress AD (No. 460 SAM + Dual MCC + 2 Surv Sqdns)',
      systems: ['HQ-16FE / LY-80', 'Crotale SAM', 'Mistral & Base SHORAD'],
      radars: ['TPS-43G, MPDR-90P, YLC-18A Radars', 'No. 487 & No. 489 MCC (WESSEC)'],
      units: ['No. 460 SAM Squadron', 'No. 401 & No. 908 Surveillance Squadrons', 'No. 487 & No. 489 MCC'],
      notes: 'Major WESSEC air defence command node integrating No. 460 SAM Squadron with dual radar squadrons.'
    }
  },
  {
    id: 'paf-talhar',
    name: 'PAF Base Talhar (Badin)',
    country: 'PK',
    operator: 'Pakistan Air Force',
    location: 'Badin, Sindh',
    lat: 24.8361,
    lng: 68.8261,
    elevation: 14,
    usage: 'Military only',
    squadrons: 'Forward Operational Base & Badin Radar Sector',
    aircraft: ['Forward Interceptor & Maritime Strike Staging'],
    runways: '14/32 · 2,740 m · Asphalt',
    commandSector: 'Southern Air Command',
    summary: 'Critical southern border airfield directly facing Gujarat/Rann of Kutch/Naliya air corridor.',
    airDefence: {
      tier: 'Border Radar & Coastal Corridor AD (TPS-43G + LY-80)',
      systems: ['HQ-16FE / LY-80 Border Coverage', 'Spada 2000 / FM-90 Mobile SHORAD'],
      radars: ['TPS-43G Early Warning Radar', 'SOUSEC Sir Creek Sector Link'],
      units: ['No. 408 Surveillance Squadron'],
      notes: 'Forward Badin radar station (No. 408 Surveillance Sqn) guarding the Rann of Kutch littoral approaches.'
    }
  },
  {
    id: 'paf-sukkur',
    name: 'PAF Base Sukkur',
    country: 'PK',
    operator: 'Pakistan Air Force',
    location: 'Sukkur, Sindh',
    lat: 27.72,
    lng: 68.7892,
    elevation: 60,
    icao: 'OPSK',
    iata: 'SKZ',
    usage: 'Dual',
    squadrons: 'Forward Operational & Logistics Base',
    aircraft: ['Forward Tactical & Transport Staging'],
    runways: '14/32 · 2,743 m · Asphalt',
    commandSector: 'Southern Air Command',
    summary: 'Dual-use Indus corridor staging airfield and surveillance hub supporting Jacobabad and southern sectors.',
    airDefence: {
      tier: 'Surveillance & Point Defence (TPS-43G + FM-90)',
      systems: ['FM-90 / SHORAD Point Defence', 'Regional HQ-16FE Coverage'],
      radars: ['TPS-43G Surveillance Radar'],
      units: ['No. 406 Surveillance Squadron'],
      notes: 'Hosts No. 406 Surveillance Squadron maintaining Indus valley low-level radar coverage.'
    }
  },
  {
    id: 'paf-pasni',
    name: 'PAF Base Pasni',
    country: 'PK',
    operator: 'Pakistan Air Force',
    location: 'Pasni, Gwadar, Balochistan',
    lat: 25.2906,
    lng: 63.3492,
    elevation: 10,
    icao: 'OPPI',
    iata: 'PSI',
    usage: 'Dual',
    squadrons: 'Forward Coastal Operational Base',
    aircraft: ['Naval/PAF Maritime Strike & UAV Staging'],
    runways: '11/29 · 2,743 m · Asphalt',
    commandSector: 'Southern Air Command',
    summary: 'Forward Makran Coast airfield defending western Arabian Sea approaches and Gwadar maritime corridor.',
    airDefence: {
      tier: 'Dedicated Coastal SAM Shield (No. 454 SAM Sqn)',
      systems: ['HQ-16FE / LY-80', 'Spada 2000 SAM', 'Mistral SHORAD'],
      radars: ['Makran Coastal Air Surveillance Radars'],
      units: ['No. 454 SAM Squadron (PAF)'],
      notes: 'Protected directly by No. 454 SAM Squadron deploying Spada 2000, HQ-16FE, and Mistral missiles.'
    }
  },

  // =====================================
  // CHINA PLAAF AIRBASES (Yellow Markers)
  // =====================================
  {
    id: 'plaaf-hotan',
    name: 'Hotan Air Base (Hetian)',
    country: 'CN',
    operator: "People's Liberation Army Air Force",
    location: 'Hotan, Xinjiang',
    lat: 37.04,
    lng: 79.8617,
    elevation: 1424,
    icao: 'ZWTN',
    iata: 'HTN',
    usage: 'Dual',
    squadrons: 'WTCAF Forward Rotational Fighter, AEW&C & UAV Wing',
    aircraft: ['J-20A Stealth', 'J-16 Flanker', 'J-11B', 'KJ-500 AEW&C', 'WL-2 / CH-4 UAV'],
    runways: '11/29 · 3,200 m · Concrete',
    commandSector: 'PLAAF Western Theater Command (WTCAF)',
    summary: 'Primary Xinjiang frontline PLAAF hub opposite Ladakh (~400 km north), featuring hardened aircraft shelters, twin aprons, and UAV hangars.',
    airDefence: {
      tier: 'PLAAF Strategic Tier (HQ-9B + HQ-16B/FE + HQ-17A)',
      systems: ['HQ-9B Long-Range SAM (250+ km)', 'HQ-16B/FE Medium-Range SAM', 'HQ-17A Mobile Point Defence', 'PGZ-09 35mm SPAAG'],
      radars: ['JY-27A / YLC-2V Long-Range Phased-Array', 'Integrated WTCAF Plateau A2/AD Net'],
      units: ['WTCAF Xinjiang Surface-to-Air Missile Brigade Detachments'],
      notes: 'Protected by permanent revetted SAM pads fielding HQ-9B area-denial missiles alongside HQ-17A point defence.'
    }
  },
  {
    id: 'plaaf-ngari',
    name: 'Ngari Gunsa Air Base (Ali Kunsha)',
    country: 'CN',
    operator: "People's Liberation Army Air Force",
    location: 'Gar County, Ngari Prefecture, Tibet',
    lat: 32.1042,
    lng: 80.0542,
    elevation: 4274,
    icao: 'ZUAL',
    iata: 'NGQ',
    usage: 'Dual',
    squadrons: 'High-Altitude Forward Interceptor & UAV Wing',
    aircraft: ['J-11B / J-16', 'WZ-7 Soaring Dragon', 'Wing Loong II UAV'],
    runways: '15/33 · 4,500 m · Concrete',
    commandSector: 'PLAAF Western Theater Command (Tibet MD)',
    summary: 'Ultra-high-altitude plateau airfield ~200 km from Pangong Tso with a 4,500 m runway and hardened shelters facing eastern Ladakh.',
    airDefence: {
      tier: 'High-Altitude Plateau Layered AD (HQ-9B + HQ-16FE + HQ-17A)',
      systems: ['HQ-9B Long-Range SAM', 'HQ-16FE High-Altitude SAM', 'HQ-17A Wheeled All-Terrain SHORAD'],
      radars: ['Mountain Early-Warning 3D Radars', 'Western Theater Integrated Plateau Grid'],
      units: ['Tibet Military District Air Defence Brigade Elements'],
      notes: 'Fortified plateau SAM deployments designed to engage low-level ingress along Indus-Pangong approaches.'
    }
  },
  {
    id: 'plaaf-shigatse',
    name: 'Shigatse Air Base (Peace Airport)',
    country: 'CN',
    operator: "People's Liberation Army Air Force",
    location: 'Shigatse, Tibet',
    lat: 29.3522,
    lng: 89.285,
    elevation: 3782,
    icao: 'ZURK',
    iata: 'RKZ',
    usage: 'Dual',
    squadrons: 'PLAAF Lhasa Base South Tibet Fighter, Bomber & Recon Wing',
    aircraft: ['J-20A Stealth', 'J-10C', 'J-16', 'WZ-7 Soaring Dragon', 'KJ-500'],
    runways: '09/27 · 5,000 m; 07/25 · 3,000 m · Concrete',
    commandSector: 'PLAAF Western Theater Command (Tibet MD)',
    summary: 'Massive dual-runway Tibetan plateau fortress airbase opposite Sikkim/Siliguri Corridor, equipped with parallel 5,000 m & 3,000 m runways and HAS.',
    airDefence: {
      tier: 'Fortress Plateau A2/AD (HQ-9B + HQ-12/KS-1 + HQ-17A)',
      systems: ['HQ-9B Long-Range SAM', 'HQ-12 (KS-1A) / HQ-16B Battalions', 'HQ-17A & PGZ-09 Point Defence'],
      radars: ['JY-27A Stealth-Detection VHF Radar', 'YLC-8B Plateau Surveillance Radar'],
      units: ['WTCAF Tibet SAM & Radar Brigade Units'],
      notes: 'Documented hardened SAM battery sites surround Shigatse, integrating HQ-9B and HQ-12/16 tiers opposite Sikkim.'
    }
  },
  {
    id: 'plaaf-lhasa-gonggar',
    name: 'Lhasa Gonggar Air Base',
    country: 'CN',
    operator: "People's Liberation Army Air Force",
    location: 'Gonggar County, Shannan, Tibet',
    lat: 29.2981,
    lng: 90.9122,
    elevation: 3570,
    icao: 'ZULS',
    iata: 'LXA',
    usage: 'Dual',
    squadrons: 'PLAAF Lhasa Base HQ • Rotational Fighter, KJ-500 & Y-20 Detachments',
    aircraft: ['J-10C', 'J-11B / J-16', 'KJ-500 AEW&C', 'Y-20 Kunpeng'],
    runways: '09L/27R · 4,000 m · Concrete',
    commandSector: 'PLAAF Western Theater Command (WTCAF)',
    summary: 'Primary PLAAF command and heavy-airlift hub in central Tibet with dedicated military aprons, hardened shelters, and C2 bunkers.',
    airDefence: {
      tier: 'Theater Command Hub AD (HQ-9B + HQ-16 + HQ-7B/17A)',
      systems: ['HQ-9B Area Air Defence', 'HQ-16B/FE Medium-Range SAM', 'HQ-17A & HQ-7B SHORAD'],
      radars: ['WTCAF Tibet Master Radar Fusion Center', 'Mountain Ridge Surveillance Chain'],
      units: ['PLAAF Lhasa Base Air Defence Battalion'],
      notes: 'Central Tibet air defence shield safeguarding KJ-500 AWACS, Y-20 heavy airlift, and rotational fighter brigades.'
    }
  },
  {
    id: 'plaaf-nyingchi',
    name: 'Nyingchi Mainling Air Base',
    country: 'CN',
    operator: "People's Liberation Army Air Force",
    location: 'Mainling, Nyingchi, Tibet',
    lat: 29.3033,
    lng: 94.3353,
    elevation: 2949,
    icao: 'ZUNZ',
    iata: 'LZY',
    usage: 'Dual',
    squadrons: 'Eastern Tibet Rotorcraft, UAV & Tactical Airlift Staging Wing',
    aircraft: ['Z-20 / Z-8L / Mi-17', 'Y-9 / Y-8', 'CH-4 / WL-2 UAV'],
    runways: '05/23 · 3,000 m · Concrete',
    commandSector: 'PLAAF Western Theater Command (Tibet MD)',
    summary: 'Yarlung Tsangpo valley base positioned closely opposite Arunachal Pradesh supporting rotorcraft assaults, drones, and forward logistics.',
    airDefence: {
      tier: 'Valley Point & Medium AD (HQ-16FE + HQ-17A + SPAAG)',
      systems: ['HQ-16B/FE Medium-Range SAM', 'HQ-17A All-Terrain SHORAD', 'PGZ-09 35mm Anti-Aircraft Artillery'],
      radars: ['Low-Altitude Valley Gap-Filler Radars', 'WTCAF Eastern Tibet C2 Link'],
      notes: 'Tailored for steep Himalayan river-valley low-altitude threat interception near the eastern LAC.'
    }
  },
  {
    id: 'plaaf-chamdo-bangda',
    name: 'Chamdo Bangda Air Base',
    country: 'CN',
    operator: "People's Liberation Army Air Force",
    location: 'Baxoi County, Chamdo, Tibet',
    lat: 30.5536,
    lng: 97.1086,
    elevation: 4334,
    icao: 'ZUBD',
    iata: 'BPX',
    usage: 'Dual',
    squadrons: 'High-Altitude Strategic Airlift & Bomber Staging Airfield',
    aircraft: ['Y-20 Heavy Transport', 'Il-76MD', 'H-6K / Fighter Dispersal'],
    runways: '14/32 · 5,500 m (world-record length) · Concrete',
    commandSector: 'PLAAF Western Theater Command (WTCAF)',
    summary: 'One of the world highest airfields featuring a 5,500 m runway supporting heavy plateau strategic reinforcement.',
    airDefence: {
      tier: 'Plateau Corridor AD (HQ-16B/FE + HQ-17A)',
      systems: ['HQ-16B/FE High-Altitude SAM', 'HQ-17A Mobile Point Defence'],
      radars: ['Plateau Long-Range Early Warning Radar'],
      notes: 'Defends the eastern Sichuan-to-Tibet aerial resupply trunk corridor.'
    }
  },
  {
    id: 'plaaf-kashgar',
    name: 'Kashgar Air Base (Kashi)',
    country: 'CN',
    operator: "People's Liberation Army Air Force",
    location: 'Kashgar, Xinjiang',
    lat: 39.5425,
    lng: 76.02,
    elevation: 1380,
    icao: 'ZWSH',
    iata: 'KHG',
    usage: 'Dual',
    squadrons: 'WTCAF Bomber, Heavy Interceptor & Transport Staging Wing',
    aircraft: ['H-6K Bomber', 'J-16 Flanker', 'J-11B', 'Y-20'],
    runways: '08/26 · 3,200 m · Concrete',
    commandSector: 'PLAAF Western Theater Command (WTCAF)',
    summary: 'Major strategic rear-depth airbase in far-western Xinjiang staging H-6K cruise-missile bombers and J-16 fighters.',
    airDefence: {
      tier: 'Strategic Depth AD (HQ-9B + HQ-16 + HQ-7B)',
      systems: ['HQ-9B Long-Range SAM', 'HQ-16 Medium-Range SAM', 'HQ-7B & PGZ-09 SHORAD'],
      radars: ['Long-Range Phased-Array Surveillance Radars', 'WTCAF Western Grid'],
      notes: 'Protected by layered SAM batteries safeguarding bomber aprons and ammunition depots.'
    }
  },
  {
    id: 'plaaf-tashkurgan',
    name: 'Tashkurgan Khunjerab Airfield',
    country: 'CN',
    operator: "People's Liberation Army Air Force / Civil",
    location: 'Taxkorgan, Kashgar Prefecture, Xinjiang',
    lat: 37.6627,
    lng: 75.2923,
    elevation: 3258,
    icao: 'ZWTK',
    iata: 'HQL',
    usage: 'Dual',
    squadrons: 'High-Altitude Pamir Forward Support & Drone Detachments',
    aircraft: ['Wing Loong UAV', 'Y-9 / Helicopter Staging'],
    runways: '14/32 · 3,800 m · Concrete',
    commandSector: 'PLAAF Western Theater Command (Xinjiang)',
    summary: 'High-altitude Pamir plateau airfield near the Khunjerab Pass and tri-border Karakoram corridor.',
    airDefence: {
      tier: 'High-Altitude Border AD (HQ-17A + Regional HQ-9B/HQ-16)',
      systems: ['HQ-17A Mobile Plateau SHORAD', 'Regional HQ-16 / HQ-9B Xinjiang Umbrella'],
      radars: ['Karakoram High-Altitude Radar Chain'],
      notes: 'Provides forward Pamir/Karakoram airspace awareness and point defence.'
    }
  },
  {
    id: 'plaaf-aksu',
    name: 'Aksu (Wensu) Air Base',
    country: 'CN',
    operator: "People's Liberation Army Air Force",
    location: 'Aksu, Xinjiang',
    lat: 41.2631,
    lng: 80.2894,
    elevation: 1163,
    icao: 'ZWAK',
    iata: 'AKU',
    usage: 'Dual',
    squadrons: 'WTCAF Fighter & Tarim Staging Wing',
    aircraft: ['J-11B / J-16', 'Transports'],
    runways: '09/27 · 2,400 m · Concrete',
    commandSector: 'PLAAF Western Theater Command (WTCAF)',
    summary: 'Northern Tarim Basin reserve & staging base backing forward Xinjiang operations at Hotan and Kashgar.',
    airDefence: {
      tier: 'Reserve Hub AD (HQ-16 + HQ-7 SHORAD)',
      systems: ['HQ-16 Medium-Range SAM', 'HQ-7 / PGZ-09 Point Defence'],
      radars: ['Tarim Basin Surveillance Radar Network'],
      notes: 'Maintains reserve-echelon SAM coverage across northern Tarim approach corridors.'
    }
  },
  {
    id: 'plaaf-korla',
    name: 'Korla Air Base',
    country: 'CN',
    operator: "People's Liberation Army Air Force",
    location: 'Korla, Bayingolin, Xinjiang',
    lat: 41.615,
    lng: 86.1417,
    elevation: 927,
    icao: 'ZWKL',
    iata: 'KRL',
    usage: 'Dual',
    squadrons: 'WTCAF Tactical Support & Aerospace Test Support Wing',
    aircraft: ['J-16', 'KJ-200 / Support Fleet'],
    runways: '04/22 · 2,780 m · Concrete',
    commandSector: 'PLAAF Western Theater Command (WTCAF)',
    summary: 'Central Xinjiang strategic airbase linked to PLA missile/ABM test ranges and WTCAF reinforcement pipelines.',
    airDefence: {
      tier: 'Strategic Test & Hub Shield (HQ-9B + HQ-19/ABM Sector + HQ-16)',
      systems: ['HQ-9B Long-Range SAM', 'HQ-16B SAM', 'PLA Aerospace/Missile Test Defence Batteries'],
      radars: ['Large Phased-Array Early Warning Radars', 'WTCAF Central Telemetry & Radar Net'],
      notes: 'Covered by dense early-warning tracking radars and strategic air-and-missile defence infrastructure.'
    }
  },
  {
    id: 'plaaf-golmud',
    name: 'Golmud Air Base',
    country: 'CN',
    operator: "People's Liberation Army Air Force",
    location: 'Golmud, Haixi, Qinghai',
    lat: 36.4006,
    lng: 94.7861,
    elevation: 2842,
    icao: 'ZLGM',
    iata: 'GOQ',
    usage: 'Dual',
    squadrons: 'Qinghai-Tibet Corridor Logistics, Bomber & Fighter Staging Hub',
    aircraft: ['H-6', 'Y-20 / Il-76', 'J-11B / J-16'],
    runways: '09/27 · 4,800 m · Concrete',
    commandSector: 'PLAAF Western Theater Command (WTCAF)',
    summary: 'Primary plateau reinforcement and rail-air logistics hub feeding Lhasa and northern Tibet.',
    airDefence: {
      tier: 'Logistics Trunk AD (HQ-9B + HQ-16 + HQ-17A)',
      systems: ['HQ-9B Long-Range SAM', 'HQ-16B SAM', 'HQ-17A Point Defence'],
      radars: ['Qinghai-Tibet Corridor Surveillance Radars'],
      notes: 'Guards vital plateau aviation fuel, ammunition, and heavy airlift staging aprons.'
    }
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
