// Complete 82 Indian Military Air Bases Dataset (2026)
// Compiled from GlobalMilitary.net (82 Indian airbases), Military History Fandom (IAF stations & commands), and GlobalSecurity.org

export interface AirbaseAirDefence {
  tier: string;
  systems: string[];
  radars: string[];
  units?: string[];
  notes: string;
}

export interface StrategicAirbase {
  id: string;
  name: string;
  altName?: string;
  operator: string;
  branch: 'IAF' | 'NAVY' | 'COAST_GUARD' | 'ARMY';
  command: string;
  commandFull: string;
  location: string;
  state: string;
  lat: number;
  lng: number;
  elevation: number; // meters
  elevationFt?: number;
  icao?: string;
  iata?: string;
  usage: 'Dual' | 'Military only';
  yearBuilt?: number;
  squadrons: string;
  units: string[];
  aircraft: string[];
  runways: string;
  runwayList: string[];
  summary: string;
  operationalStatus: 'Active';
  status: 'OPTIMAL' | 'ELEVATED_ALERT' | 'STANDBY';
  website?: string;
  airDefence: AirbaseAirDefence;
}

export const STRATEGIC_AIRBASES: StrategicAirbase[] = [
  {
    "id": "adampur",
    "name": "Adampur AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "WAC",
    "commandFull": "Western Air Command",
    "location": "Adampur / Jalandhar, Punjab",
    "state": "Punjab",
    "lat": 31.43306,
    "lng": 75.76056,
    "elevation": 236,
    "elevationFt": 774,
    "icao": "VIAX",
    "iata": "AIP",
    "usage": "Dual",
    "yearBuilt": 1950,
    "squadrons": "8 Wing, No. 47 Squadron IAF, No. 28 Squadron",
    "units": [
      "8 Wing",
      "No. 47 Squadron IAF",
      "No. 28 Squadron"
    ],
    "aircraft": [
      "MiG-29UPG"
    ],
    "runways": "13/31 · 2,755 m (9,039 ft) · Asphalt",
    "runwayList": [
      "13/31 · 2,755 m (9,039 ft) · Asphalt"
    ],
    "summary": "Adampur Airport, also known as Adampur Air Force Station, is a dual-use domestic airport and Indian Air Force base serving Jalandhar and Hoshiarpur in Punjab, India. It is located 6.7 km from Adampur town in Jalandhar district. The airport was constructed around the 1950s as a base for the Indian Air Force (IAF).",
    "operationalStatus": "Active",
    "status": "ELEVATED_ALERT",
    "website": "www.aai.aero/en/airports/adampur",
    "airDefence": {
      "tier": "Strategic Multi-Layered (HIMAD + MR-SAM + SHORAD)",
      "systems": [
        "S-400 Triumf (400 km)",
        "Barak-8 MR-SAM (100 km)",
        "Upgraded S-125 Pechora",
        "Anti-Drone / L-70 SHORAD"
      ],
      "radars": [
        "91N6E Big Bird / 92N6E Grave Stone",
        "EL/M-2248 MF-STAR S-Band AESA",
        "IACCS Western Node"
      ],
      "units": [
        "IAF 1st S-400 AD Regiment (Punjab Sector)",
        "IAF 504th Air Defence Squadron"
      ],
      "notes": "Frontline Punjab sector airbase shielded by S-400 long-range area umbrella and co-located MR-SAM point/area batteries integrated into IACCS."
    }
  },
  {
    "id": "agra",
    "name": "Agra AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "CAC",
    "commandFull": "Central Air Command",
    "location": "Agra, Uttar Pradesh",
    "state": "Uttar Pradesh",
    "lat": 27.16183,
    "lng": 77.97073,
    "elevation": 168,
    "elevationFt": 551,
    "icao": "VIAG",
    "iata": "AGR",
    "usage": "Dual",
    "yearBuilt": 1947,
    "squadrons": "4 Wing, No. 44 Squadron, Paratroopers Training School, No. 12 Squadron, No. 50 Squadron, No. 78 Squadron, Unnamed flying squadron",
    "units": [
      "4 Wing",
      "No. 44 Squadron",
      "Paratroopers Training School",
      "No. 12 Squadron",
      "No. 50 Squadron",
      "No. 78 Squadron",
      "Unnamed flying squadron"
    ],
    "aircraft": [
      "An-32",
      "A-50EI Phalcon AWACS",
      "Il-78MKI",
      "IL-76MD"
    ],
    "runways": "05/23 · 2,743 m (8,999 ft) · Concrete | 12/30 · 1,818 m (5,965 ft) · Concrete",
    "runwayList": [
      "05/23 · 2,743 m (8,999 ft) · Concrete",
      "12/30 · 1,818 m (5,965 ft) · Concrete"
    ],
    "summary": "Agra AFS (ICAO VIAG) is an active joint civil-military airfield in India, operated by the Indian Air Force. It has 2 runways (longest 2,743 m). Home to No. 12 Squadron, No. 50 Squadron, No. 78 Squadron, Unnamed flying squadron, flying An-32 Cline, A-50 Mainstay, Il-78 Midas.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "website": "www.aai.aero/en/airports/agra",
    "airDefence": {
      "tier": "CAC Interior Airfield AD (Point Defence + IACCS)",
      "systems": [
        "SHORAD / L-70 Airfield Point Defence",
        "Regional CAC SAM Corridor"
      ],
      "radars": [
        "Civil-Military ATC Fusion & ADGES/IACCS Link"
      ],
      "notes": "Central Air Command support/staging base linked to the Central IACCS airspace surveillance network."
    }
  },
  {
    "id": "ambala",
    "name": "Ambala AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "WAC",
    "commandFull": "Western Air Command",
    "location": "Ambala, Haryana",
    "state": "Haryana",
    "lat": 30.37083,
    "lng": 76.81778,
    "elevation": 275,
    "elevationFt": 902,
    "icao": "VIAM",
    "iata": "AMI",
    "usage": "Dual",
    "yearBuilt": 1919,
    "squadrons": "7 Wing, No. 14 Squadron IAF, No. 5 Squadron IAF, No. 17 Squadron IAF",
    "units": [
      "7 Wing",
      "No. 14 Squadron IAF",
      "No. 5 Squadron IAF",
      "No. 17 Squadron IAF"
    ],
    "aircraft": [
      "Rafale DH/EH",
      "SEPECAT Jaguar IS/IB"
    ],
    "runways": "12/30 · 2,811 m (9,222 ft) · Asphalt/Concrete | Runway · 1,770 m (5,807 ft) · Asphalt/Concrete",
    "runwayList": [
      "12/30 · 2,811 m (9,222 ft) · Asphalt/Concrete",
      "Runway · 1,770 m (5,807 ft) · Asphalt/Concrete"
    ],
    "summary": "Ambala AFS (ICAO VIAM) is an active joint civil-military airfield in India, operated by the Indian Air Force. It has 2 runways (longest 2,811 m). Home to No. 14 Squadron IAF, No. 5 Squadron IAF, No. 17 Squadron IAF.",
    "operationalStatus": "Active",
    "status": "ELEVATED_ALERT",
    "airDefence": {
      "tier": "Strategic Multi-Layered (HIMAD + MR-SAM + SHORAD)",
      "systems": [
        "S-400 Triumf (NCR/WAC Shield)",
        "Barak-8 MR-SAM (100 km)",
        "Akash SAM",
        "SPYDER / SHORAD Counter-UAS"
      ],
      "radars": [
        "EL/M-2248 MF-STAR",
        "91N6E Big Bird",
        "Rohini / IACCS WAC Node"
      ],
      "units": [
        "IAF 501st Air Defence Squadron",
        "IAF 4th S-400 AD Regiment (NCR/WAC Axis)"
      ],
      "notes": "Tier-1 air superiority hub protecting No. 17 Squadron Rafales and Jaguar strike wings."
    }
  },
  {
    "id": "amritsar",
    "name": "Amritsar AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "WAC",
    "commandFull": "Western Air Command",
    "location": "Amritsar, Punjab",
    "state": "Punjab",
    "lat": 31.70778,
    "lng": 74.79917,
    "elevation": 230,
    "elevationFt": 755,
    "icao": "VIAR",
    "iata": "ATQ",
    "usage": "Dual",
    "yearBuilt": 1930,
    "squadrons": "No. 1 Forward Base Support Unit",
    "units": [
      "No. 1 Forward Base Support Unit"
    ],
    "aircraft": [
      "Forward Operating / Staging Base"
    ],
    "runways": "16/34 · 3,658 m (12,001 ft) · Asphalt",
    "runwayList": [
      "16/34 · 3,658 m (12,001 ft) · Asphalt"
    ],
    "summary": "Sri Guru Ram Das Ji International Airport, also known as Amritsar Air Force Station, is an international airport serving Amritsar, Punjab, India. Established in 1930 during the British era, it was initially used for VVIP movements. After India's independence, it became connected with Delhi and Srinagar, and the first international flight to Kabul was launched in 1960.",
    "operationalStatus": "Active",
    "status": "ELEVATED_ALERT",
    "airDefence": {
      "tier": "WAC Forward Layered AD (Pechora / SHORAD + IACCS)",
      "systems": [
        "Upgraded S-125 Pechora / Akash Detachment",
        "Regional S-400 WAC Coverage",
        "L-70 / Counter-UAS Point Defence"
      ],
      "radars": [
        "Rohini 3D / LLTR Western Sensor Net",
        "IACCS Western Air Command"
      ],
      "notes": "Western Air Command base covered under regional S-400/IACCS surveillance and local point defence (Dual airfield)."
    }
  },
  {
    "id": "awantipur",
    "name": "Awantipur AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "WAC",
    "commandFull": "Western Air Command",
    "location": "Awantipora / Pulwama, Jammu & Kashmir",
    "state": "Jammu & Kashmir",
    "lat": 33.87639,
    "lng": 74.97556,
    "elevation": 1644,
    "elevationFt": 5394,
    "icao": "VIAW",
    "usage": "Military only",
    "squadrons": "8 FBSU, No. 3005 Squadron",
    "units": [
      "8 FBSU",
      "No. 3005 Squadron"
    ],
    "aircraft": [
      "IAI Heron UAV",
      "Forward Fighter / Helicopter Staging"
    ],
    "runways": "12/30 · 3,200 m (10,499 ft) · Concrete",
    "runwayList": [
      "12/30 · 3,200 m (10,499 ft) · Concrete"
    ],
    "summary": "Awantipur Air Force Station is a military airport operated by the Indian Air Force (IAF). It is located in Awantipora, Jammu and Kashmir, India, situated near Malangpora, approximately 5 km from Pulwama town. The air base is active and serves as a military installation. It features one concrete runway, designated 12/30, with a length of 3,200 meters (10,500 feet).",
    "operationalStatus": "Active",
    "status": "ELEVATED_ALERT",
    "airDefence": {
      "tier": "Valley Forward AD (Akash + SHORAD Point Defence)",
      "systems": [
        "Akash Valley Umbrella",
        "SHORAD / Igla-S / Anti-Drone",
        "Upgraded Pechora Support"
      ],
      "radars": [
        "Mountain Gap-Filler Radar",
        "IACCS WAC Kashmir Link"
      ],
      "notes": "Forward Valley fighter/UAV base interlocked with Srinagar air defence umbrella."
    }
  },
  {
    "id": "bagdogra",
    "name": "Bagdogra AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "EAC",
    "commandFull": "Eastern Air Command",
    "location": "Bagdogra / Siliguri, West Bengal",
    "state": "West Bengal",
    "lat": 26.68111,
    "lng": 88.32861,
    "elevation": 126,
    "elevationFt": 413,
    "icao": "VEBD",
    "iata": "IXB",
    "usage": "Dual",
    "squadrons": "IAF No. 20 Wing, No. 8 Squadron, No. 156 Helicopter Unit",
    "units": [
      "IAF No. 20 Wing",
      "No. 8 Squadron",
      "No. 156 Helicopter Unit"
    ],
    "aircraft": [
      "Mi-17",
      "Combat / Transport Staging"
    ],
    "runways": "18/36 · 2,754 m (9,035 ft) · Asphalt/Concrete",
    "runwayList": [
      "18/36 · 2,754 m (9,035 ft) · Asphalt/Concrete"
    ],
    "summary": "Bagdogra Airport operates as a civil enclave at the Bagdogra Air Force Station of the Indian Air Force. It serves the city of Siliguri in West Bengal, India. The airbase is home to the IAF No. 20 Wing, the No. 8 Squadron, which operates Mikoyan-Gurevich MiG-21 FL fighter aircraft, and a Helicopter Unit. Along with the airbase at Hasimara, it is responsible for combat air operations over Northern West Bengal, Sikkim, and Bhutan.",
    "operationalStatus": "Active",
    "status": "ELEVATED_ALERT",
    "website": "www.aai.aero/en/airports/bagdogra",
    "airDefence": {
      "tier": "Corridor Shield (S-400 + Akash Prime + Mountain AD)",
      "systems": [
        "Akash Prime SAM",
        "S-400 Reg 2 (Siliguri Corridor)",
        "L-70 / SHORAD & C-UAS"
      ],
      "radars": [
        "Rajendra 3D Array",
        "Mountain LLTR",
        "IACCS EAC Link"
      ],
      "units": [
        "Indian Army 1022 Mountain AD Brigade (XXXIII Corps)"
      ],
      "notes": "Shields the vital Siliguri ('Chicken's Neck') air corridor with integrated IAF-Army air defence."
    }
  },
  {
    "id": "bakshi-ka-talab",
    "name": "Bakshi Ka Talab AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "CAC",
    "commandFull": "Central Air Command",
    "location": "Bakshi Ka Talab / Lucknow, Uttar Pradesh",
    "state": "Uttar Pradesh",
    "lat": 26.98703,
    "lng": 80.89772,
    "elevation": 127,
    "elevationFt": 417,
    "icao": "VIBL",
    "usage": "Military only",
    "squadrons": "No. 35 Squadron IAF",
    "units": [
      "No. 35 Squadron IAF"
    ],
    "aircraft": [
      "Forward Emergency / Tactical Support"
    ],
    "runways": "Runway · 3,139 m (10,299 ft)",
    "runwayList": [
      "Runway · 3,139 m (10,299 ft)"
    ],
    "summary": "Lucknow Air Force Station, also known as Bakshi Ka Talab Air Force Station, is a military airport located at Bakshi Ka Talab on the outskirts of Lucknow, Uttar Pradesh, India. It is owned by the Indian Air Force and operated by its Central Air Command. The air base was founded by the British in the lead-up to World War II as a small airstrip and was expanded after Indian independence.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "CAC Interior Airfield AD (Point Defence + IACCS)",
      "systems": [
        "SHORAD / L-70 Airfield Point Defence",
        "Regional CAC SAM Corridor"
      ],
      "radars": [
        "Civil-Military ATC Fusion & ADGES/IACCS Link"
      ],
      "notes": "Central Air Command support/staging base linked to the Central IACCS airspace surveillance network."
    }
  },
  {
    "id": "bamrauli",
    "name": "Bamrauli AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "CAC",
    "commandFull": "Central Air Command",
    "location": "Prayagraj (Allahabad), Uttar Pradesh",
    "state": "Uttar Pradesh",
    "lat": 25.44,
    "lng": 81.73389,
    "elevation": 98,
    "elevationFt": 322,
    "icao": "VEAB",
    "iata": "IXD",
    "usage": "Dual",
    "yearBuilt": 1931,
    "squadrons": "29 Wing, HQ Central Air Command, Central Air Command",
    "units": [
      "29 Wing",
      "HQ Central Air Command",
      "Central Air Command"
    ],
    "aircraft": [
      "Transport & Command Liaison"
    ],
    "runways": "06/24 · 1,463 m (4,800 ft) · Concrete | 12/30 · 2,472 m (8,110 ft) · Asphalt",
    "runwayList": [
      "06/24 · 1,463 m (4,800 ft) · Concrete",
      "12/30 · 2,472 m (8,110 ft) · Asphalt"
    ],
    "summary": "Prayagraj Airport, also known as Allahabad Airport, is a domestic airport and an Indian Air Force base located in the Bamrauli suburb of Prayagraj, Uttar Pradesh, India. It is one of the oldest airports in India and is currently under joint operation of the Indian Air Force and the Airports Authority of India. The Air Force station is the headquarters of Central Air Command and operates under this command of the Indian Air Force.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "CAC Interior Airfield AD (Point Defence + IACCS)",
      "systems": [
        "SHORAD / L-70 Airfield Point Defence",
        "Regional CAC SAM Corridor"
      ],
      "radars": [
        "Civil-Military ATC Fusion & ADGES/IACCS Link"
      ],
      "notes": "Central Air Command support/staging base linked to the Central IACCS airspace surveillance network."
    }
  },
  {
    "id": "barapani",
    "name": "Barapani AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "EAC",
    "commandFull": "Eastern Air Command",
    "location": "Umroi / Shillong, Meghalaya",
    "state": "Meghalaya",
    "lat": 25.70361,
    "lng": 91.97861,
    "elevation": 887,
    "elevationFt": 2910,
    "icao": "VEBI",
    "iata": "SHL",
    "usage": "Dual",
    "yearBuilt": 1965,
    "squadrons": "HQ Eastern Air Command Support",
    "units": [
      "HQ Eastern Air Command Support"
    ],
    "aircraft": [
      "Utility & Transport Detachments"
    ],
    "runways": "04/22 · 1,829 m (6,001 ft) · Concrete",
    "runwayList": [
      "04/22 · 1,829 m (6,001 ft) · Concrete"
    ],
    "summary": "Shillong Airport, also known as Umroi Airport, is a domestic airport located in Umroi, Meghalaya, India, serving the city of Shillong. It was constructed in the mid-1960s and became operational in the mid-1970s. The airport is operated by the Airports Authority of India (AAI).",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "website": "www.aai.aero/en/airports/shillong",
    "airDefence": {
      "tier": "EAC Eastern Corridor AD (Akash Sector + SHORAD)",
      "systems": [
        "Akash / Pechora Sector Coverage",
        "Eastern LAC S-400 Axis Shield",
        "Igla-S & L-70 SHORAD"
      ],
      "radars": [
        "Mountain / Valley LLTR Net",
        "IACCS Eastern Air Command"
      ],
      "notes": "Eastern Air Command base supporting LAC logistics/combat operations with regional SAM and point defence."
    }
  },
  {
    "id": "bareilly",
    "name": "Bareilly AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "CAC",
    "commandFull": "Central Air Command",
    "location": "Bareilly, Uttar Pradesh",
    "state": "Uttar Pradesh",
    "lat": 28.42222,
    "lng": 79.45083,
    "elevation": 176,
    "elevationFt": 577,
    "icao": "VIBY",
    "iata": "BEK",
    "usage": "Dual",
    "squadrons": "15 Wing, Sukhoi Su-30MKI squadron, HAL Dhruv helicopter squadron, No. 8 Squadron, No. 24 Squadron, No. 111 Helicopter Unit",
    "units": [
      "15 Wing",
      "Sukhoi Su-30MKI squadron",
      "HAL Dhruv helicopter squadron",
      "No. 8 Squadron",
      "No. 24 Squadron",
      "No. 111 Helicopter Unit"
    ],
    "aircraft": [
      "Su-30MKI",
      "HAL Dhruv"
    ],
    "runways": "11/29 · 2,743 m (8,999 ft) · Asphalt/Concrete",
    "runwayList": [
      "11/29 · 2,743 m (8,999 ft) · Asphalt/Concrete"
    ],
    "summary": "Bareilly Airport, also known as Trishul Air Base, is a dual-use airport serving Bareilly, Uttar Pradesh, India. It is located at the Indian Air Force's Trishul Air Base in Izzatnagar, approximately 6 kilometers north of the city center. The airport is owned by the Indian Air Force and operated by the Airports Authority of India for its civilian enclave.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "CAC Strike Base AD (Akash / Pechora + SHORAD)",
      "systems": [
        "Akash SAM / Upgraded S-125 Pechora",
        "L-70 & Counter-UAS Base Defence"
      ],
      "radars": [
        "3D Medium-Power Surveillance Radar",
        "IACCS Central Air Command"
      ],
      "notes": "Central Air Command combat base safeguarded by station SAM/gun flights and IACCS central air picture."
    }
  },
  {
    "id": "barrackpore",
    "name": "Barrackpore AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "EAC",
    "commandFull": "Eastern Air Command",
    "location": "Barrackpore / Kolkata, West Bengal",
    "state": "West Bengal",
    "lat": 22.78194,
    "lng": 88.35917,
    "elevation": 5,
    "elevationFt": 16,
    "icao": "VEBR",
    "usage": "Military only",
    "yearBuilt": 1944,
    "squadrons": "6 Wing, No. 11 Squadron IAF, No. 157 Helicopter Unit",
    "units": [
      "6 Wing",
      "No. 11 Squadron IAF",
      "No. 157 Helicopter Unit"
    ],
    "aircraft": [
      "Mi-17",
      "Transport & Utility Support"
    ],
    "runways": "02/20 · 1,864 m (6,115 ft) · Asphalt",
    "runwayList": [
      "02/20 · 1,864 m (6,115 ft) · Asphalt"
    ],
    "summary": "Barrackpore Air Force Station is an Indian Air Force base located in Barrackpore, Kolkata, West Bengal, India. It is one of the oldest stations in the Indian Air Force and operates transport units.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "EAC Eastern Corridor AD (Akash Sector + SHORAD)",
      "systems": [
        "Akash / Pechora Sector Coverage",
        "Eastern LAC S-400 Axis Shield",
        "Igla-S & L-70 SHORAD"
      ],
      "radars": [
        "Mountain / Valley LLTR Net",
        "IACCS Eastern Air Command"
      ],
      "notes": "Eastern Air Command base supporting LAC logistics/combat operations with regional SAM and point defence."
    }
  },
  {
    "id": "bathinda",
    "name": "Bathinda AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "WAC",
    "commandFull": "Western Air Command",
    "location": "Bhisiana / Bathinda, Punjab",
    "state": "Punjab",
    "lat": 30.27,
    "lng": 74.75556,
    "elevation": 201,
    "elevationFt": 659,
    "icao": "VIBT",
    "iata": "BUP",
    "usage": "Dual",
    "yearBuilt": 1975,
    "squadrons": "34th Wing, No. 108 Squadron IAF, No. 200 Squadron, No. 3001 Squadron",
    "units": [
      "34th Wing",
      "No. 108 Squadron IAF",
      "No. 200 Squadron",
      "No. 3001 Squadron"
    ],
    "aircraft": [
      "Drishti-10 Starliner UAV",
      "IAI Heron UAV",
      "Forward Fighter Staging"
    ],
    "runways": "13/31 · 2,804 m (9,199 ft) · Asphalt/Concrete",
    "runwayList": [
      "13/31 · 2,804 m (9,199 ft) · Asphalt/Concrete"
    ],
    "summary": "Bathinda Airport, also known as Bhisiana Air Force Station, is a dual-use airport serving Bathinda and the Malwa region in Punjab, India. It is located 16 kilometers north-west of the city in Bhisiana. The air force base was constructed in 1975 and its status was upgraded to a strategically important air force station and a wing on February 18, 1980.",
    "operationalStatus": "Active",
    "status": "ELEVATED_ALERT",
    "website": "www.aai.aero/en/airports/bathinda",
    "airDefence": {
      "tier": "Border Sector AD (Akash 1S + Pechora + SHORAD)",
      "systems": [
        "Akash 1S SAM",
        "S-125 Pechora / SHORAD",
        "Western S-400 Corridor Coverage"
      ],
      "radars": [
        "Rajendra 3D Array",
        "WAC Surveillance Radar Net"
      ],
      "units": [
        "Indian Army 618 Air Defence Brigade (X Corps)"
      ],
      "notes": "Protects UAV/fighter staging operations and X Chetak Corps mechanized axes."
    }
  },
  {
    "id": "begumpet",
    "name": "Begumpet AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "TC",
    "commandFull": "Training Command",
    "location": "Begumpet / Hyderabad, Telangana",
    "state": "Telangana",
    "lat": 17.45306,
    "lng": 78.4675,
    "elevation": 532,
    "elevationFt": 1745,
    "icao": "VOHY",
    "iata": "BPM",
    "usage": "Dual",
    "yearBuilt": 1936,
    "squadrons": "Navigation & Signals School, National Service Scheme unit, Air Medical Selection Board",
    "units": [
      "Navigation & Signals School",
      "National Service Scheme unit",
      "Air Medical Selection Board"
    ],
    "aircraft": [
      "HAL HS 748",
      "Flight Training Fleet"
    ],
    "runways": "09/27 · 3,231 m (10,600 ft) · Macadam",
    "runwayList": [
      "09/27 · 3,231 m (10,600 ft) · Macadam"
    ],
    "summary": "Begumpet Airport, also known as Begumpet Air Force Station, is an airport located in Begumpet, Telangana, India. It was constructed by the Princely State of Hyderabad in the 1930s, opening in June 1936, and initially served as Hyderabad's commercial airport. During the Second World War, the Royal Air Force took control of the airport and established a flying school there in 1942.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "TC Base Security & National IACCS Coverage",
      "systems": [
        "Station SHORAD / L-70 & Counter-UAS Point Defence",
        "National IACCS Command Umbrella"
      ],
      "radars": [
        "ATC / Military Surveillance Radar Fusion",
        "National IACCS Backbone"
      ],
      "notes": "Training Command base (Dual) integrated into India's national IACCS radar and air defence reporting grid."
    }
  },
  {
    "id": "belgaum",
    "name": "Belgaum Airport",
    "altName": "Sambra Air Force Station",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "TC",
    "commandFull": "Training Command",
    "location": "Sambra / Belagavi, Karnataka",
    "state": "Karnataka",
    "lat": 15.85917,
    "lng": 74.6175,
    "elevation": 758,
    "elevationFt": 2487,
    "icao": "VOBM",
    "iata": "IXG",
    "usage": "Dual",
    "yearBuilt": 1942,
    "squadrons": "Admin Training Institute, Airmen Training School (ATS)",
    "units": [
      "Admin Training Institute",
      "Airmen Training School (ATS)"
    ],
    "aircraft": [
      "Training & Logistics Support"
    ],
    "runways": "08/26 · 2,300 m (7,546 ft) · Asphalt/Concrete",
    "runwayList": [
      "08/26 · 2,300 m (7,546 ft) · Asphalt/Concrete"
    ],
    "summary": "Belgaum Airport (ICAO VOBM) is an active joint civil-military airfield in India, operated by the Indian Air Force. It has 1 runway (2,300 m). Home to Airmen Training School (ATS).",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "website": "www.aai.aero/en/node/77581",
    "airDefence": {
      "tier": "TC Base Security & National IACCS Coverage",
      "systems": [
        "Station SHORAD / L-70 & Counter-UAS Point Defence",
        "National IACCS Command Umbrella"
      ],
      "radars": [
        "ATC / Military Surveillance Radar Fusion",
        "National IACCS Backbone"
      ],
      "notes": "Training Command base (Dual) integrated into India's national IACCS radar and air defence reporting grid."
    }
  },
  {
    "id": "bhuj",
    "name": "Bhuj AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "SWAC",
    "commandFull": "South Western Air Command",
    "location": "Bhuj (Rudra Mata), Gujarat",
    "state": "Gujarat",
    "lat": 23.28778,
    "lng": 69.67028,
    "elevation": 82,
    "elevationFt": 269,
    "icao": "VABJ",
    "iata": "BHJ",
    "usage": "Dual",
    "squadrons": "27 Wing",
    "units": [
      "27 Wing"
    ],
    "aircraft": [
      "Forward Combat & Air Defence Staging"
    ],
    "runways": "05/23 · 2,501 m (8,205 ft) · Asphalt",
    "runwayList": [
      "05/23 · 2,501 m (8,205 ft) · Asphalt"
    ],
    "summary": "Bhuj Rudra Mata Air Force Station is an Indian Air Force Station located in Bhuj, Gujarat, India. It shares its runway with Bhuj Airport and operates under the South Western Air Command. The base sustained extensive damage during the 2001 Gujarat earthquake on January 26, 2001, which resulted in the deaths of 30 air warriors and 68 family members of IAF personnel.",
    "operationalStatus": "Active",
    "status": "ELEVATED_ALERT",
    "airDefence": {
      "tier": "Frontline Coastal-Border AD (Akash + SPYDER + Pechora)",
      "systems": [
        "Akash 1S SAM",
        "SPYDER QR-SAM",
        "Upgraded S-125 Pechora",
        "L-70 / Anti-Drone Grid"
      ],
      "radars": [
        "Rajendra 3D Phased Array",
        "Bharani / LLTR Kutch Radar",
        "IACCS SWAC Sector"
      ],
      "units": [
        "IAF Akash Air Defence Squadron (Kutch)"
      ],
      "notes": "Monitors Rann of Kutch and Sir Creek approaches with rapid-reaction point defence and coastal radar fusion."
    }
  },
  {
    "id": "bidar",
    "name": "Bidar AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "TC",
    "commandFull": "Training Command",
    "location": "Bidar, Karnataka",
    "state": "Karnataka",
    "lat": 17.9,
    "lng": 77.47,
    "elevation": 664,
    "elevationFt": 2178,
    "icao": "VOBR",
    "iata": "IXX",
    "usage": "Dual",
    "yearBuilt": 1943,
    "squadrons": "Air Force Academy, Hawk Operational Training Squadron, Surya Kiran Aerobatics Team",
    "units": [
      "Air Force Academy",
      "Hawk Operational Training Squadron",
      "Surya Kiran Aerobatics Team"
    ],
    "aircraft": [
      "BAE Hawk Mk 132",
      "HAL HJT-16 Kiran Mk II"
    ],
    "runways": "02/20 · 2,804 m (9,199 ft) · Asphalt | 08/26 · 2,743 m (8,999 ft) · Asphalt",
    "runwayList": [
      "02/20 · 2,804 m (9,199 ft) · Asphalt",
      "08/26 · 2,743 m (8,999 ft) · Asphalt"
    ],
    "summary": "Bidar Airport operates as a civil enclave on the Indian Air Force's Bidar Air Force Station, serving the city of Bidar, Karnataka, India. It is one of India's oldest military air bases and functions as a training school for Air Force pilots. The Indian Air Force operates the Air Force Academy, which utilizes Kiran Mk II trainers, and the Hawk Operational Training Squadron (HOTS), which operates BAE Hawk Advanced jet trainers.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "TC Base Security & National IACCS Coverage",
      "systems": [
        "Station SHORAD / L-70 & Counter-UAS Point Defence",
        "National IACCS Command Umbrella"
      ],
      "radars": [
        "ATC / Military Surveillance Radar Fusion",
        "National IACCS Backbone"
      ],
      "notes": "Training Command base (Dual) integrated into India's national IACCS radar and air defence reporting grid."
    }
  },
  {
    "id": "bihta",
    "name": "Bihta AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "CAC",
    "commandFull": "Central Air Command",
    "location": "Bihta / Patna, Bihar",
    "state": "Bihar",
    "lat": 25.59083,
    "lng": 84.88333,
    "elevation": 59,
    "elevationFt": 194,
    "usage": "Dual",
    "yearBuilt": 1964,
    "squadrons": "IAF Staging Station",
    "units": [
      "IAF Staging Station"
    ],
    "aircraft": [
      "Transport & Staging Operations"
    ],
    "runways": "10/28 · 2,500 m (8,202 ft) · Asphalt",
    "runwayList": [
      "10/28 · 2,500 m (8,202 ft) · Asphalt"
    ],
    "summary": "Bihta Air Force Station is an Indian Air Force (IAF) base located in Bihta, Bihar, India. The military airfield is situated 40 kilometers southwest of Patna and covers an area of approximately 900 acres. It is operated by the Indian Air Force.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "CAC Interior Airfield AD (Point Defence + IACCS)",
      "systems": [
        "SHORAD / L-70 Airfield Point Defence",
        "Regional CAC SAM Corridor"
      ],
      "radars": [
        "Civil-Military ATC Fusion & ADGES/IACCS Link"
      ],
      "notes": "Central Air Command support/staging base linked to the Central IACCS airspace surveillance network."
    }
  },
  {
    "id": "car-nicobar",
    "name": "Car Nicobar AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "SAC",
    "commandFull": "Southern Air Command / ANC",
    "location": "Car Nicobar, Andaman & Nicobar Islands",
    "state": "Andaman & Nicobar Islands",
    "lat": 9.1525,
    "lng": 92.81972,
    "elevation": 2,
    "elevationFt": 7,
    "icao": "VOCX",
    "iata": "CBD",
    "usage": "Dual",
    "yearBuilt": 1942,
    "squadrons": "37 Wing, No. 122 Helicopter Flight, Air Defence unit",
    "units": [
      "37 Wing",
      "No. 122 Helicopter Flight",
      "Air Defence unit"
    ],
    "aircraft": [
      "Mi-8",
      "Dornier 228"
    ],
    "runways": "02/20 · 2,717 m (8,914 ft) · Concrete",
    "runwayList": [
      "02/20 · 2,717 m (8,914 ft) · Concrete"
    ],
    "summary": "Car Nicobar Air Force Station is located in IAF Camp village on Car Nicobar Island in the union territory of the Andaman and Nicobar Islands, India. The air base's runway was originally constructed by the Japanese between 1942 and 1945. After 1945, it was utilized by the British Royal Air Force as a refueling base for flights between RAF Negombo (Sri Lanka) and RAF Changi (Singapore), with a stop at RAF Butterworth.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "Island Outpost AD (IAF AD Unit + Coastal Radar)",
      "systems": [
        "IAF Air Defence Missile/Gun Detachment",
        "Short-Range SAM & Anti-Drone SHORAD"
      ],
      "radars": [
        "Island Long-Range Air Surveillance Radar",
        "ANC Joint Maritime-Air Grid"
      ],
      "units": [
        "37 Wing Air Defence Unit"
      ],
      "notes": "Dedicated island air defence guarding Malacca Strait approaches."
    }
  },
  {
    "id": "chabua",
    "name": "Chabua AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "EAC",
    "commandFull": "Eastern Air Command",
    "location": "Chabua / Dibrugarh, Assam",
    "state": "Assam",
    "lat": 27.46222,
    "lng": 95.11806,
    "elevation": 112,
    "elevationFt": 367,
    "icao": "VECA",
    "usage": "Military only",
    "yearBuilt": 1939,
    "squadrons": "No. 102 Squadron IAF, No. 14 Wing",
    "units": [
      "No. 102 Squadron IAF",
      "No. 14 Wing"
    ],
    "aircraft": [
      "Su-30MKI"
    ],
    "runways": "05/23 · 2,744 m (9,003 ft) · Asphalt",
    "runwayList": [
      "05/23 · 2,744 m (9,003 ft) · Asphalt"
    ],
    "summary": "Chabua Air Force Station is an Indian Air Force base located in Chabua, Dibrugarh district, Assam, India. The base was constructed in 1939. During World War II, it served as a major supply point for ferrying supplies to Generalissimo Chiang Kai-shek's forces in China, a mission known as \"Flying the Hump.\" This route was established after the Japanese occupation of Burma cut off land supply routes.",
    "operationalStatus": "Active",
    "status": "ELEVATED_ALERT",
    "airDefence": {
      "tier": "Upper Assam LAC Shield (Akash + SPYDER + SHORAD)",
      "systems": [
        "Akash SAM",
        "SPYDER QR-SAM",
        "S-125 Pechora / OSA-AK",
        "SHORAD & C-UAS"
      ],
      "radars": [
        "Rajendra 3D Array",
        "High-Altitude LLTR",
        "EAC IACCS Grid"
      ],
      "notes": "Deep northeast Su-30MKI fighter base covered by medium and quick-reaction point defence."
    }
  },
  {
    "id": "chakeri",
    "name": "Chakeri AFS",
    "altName": "Kanpur Airport",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "MC",
    "commandFull": "Maintenance Command",
    "location": "Chakeri / Kanpur, Uttar Pradesh",
    "state": "Uttar Pradesh",
    "lat": 26.39946,
    "lng": 80.42695,
    "elevation": 126,
    "elevationFt": 413,
    "icao": "VECX",
    "iata": "KNU",
    "usage": "Dual",
    "squadrons": "1 Base Repair Depot, 4 Base Repair Depot, 29 Equipment Depot, Transport Aircraft Division (Hindustan Aeronautics Limited)",
    "units": [
      "1 Base Repair Depot",
      "4 Base Repair Depot",
      "29 Equipment Depot",
      "Transport Aircraft Division (Hindustan Aeronautics Limited)"
    ],
    "aircraft": [
      "An-32 (MRO)",
      "Dornier 228",
      "HS 748"
    ],
    "runways": "09/27 · 2,536 m (8,320 ft) · Asphalt",
    "runwayList": [
      "09/27 · 2,536 m (8,320 ft) · Asphalt"
    ],
    "summary": "Kanpur Airport is a dual-use domestic airport and an Indian Air Force base located at Chakeri, Kanpur, Uttar Pradesh, India. It serves the city of Kanpur and operates from a new civil terminal. The airport hosts military facilities including the 1 Base Repair Depot and 4 Base Repair Depot, both operating under the Maintenance Command of the Indian Air Force.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "MC Base Security & National IACCS Coverage",
      "systems": [
        "Station SHORAD / L-70 & Counter-UAS Point Defence",
        "National IACCS Command Umbrella"
      ],
      "radars": [
        "ATC / Military Surveillance Radar Fusion",
        "National IACCS Backbone"
      ],
      "notes": "Maintenance Command base (Dual) integrated into India's national IACCS radar and air defence reporting grid."
    }
  },
  {
    "id": "chandigarh",
    "name": "Chandigarh AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "WAC",
    "commandFull": "Western Air Command",
    "location": "Chandigarh, Chandigarh",
    "state": "Chandigarh",
    "lat": 30.67472,
    "lng": 76.79056,
    "elevation": 314,
    "elevationFt": 1030,
    "icao": "VICG",
    "iata": "IXC",
    "usage": "Dual",
    "yearBuilt": 1970,
    "squadrons": "12 Wing, No. 3 Base Repair Depot, No. 44 Squadron, No. 48 Squadron, No. 126 Helicopter Flight",
    "units": [
      "12 Wing",
      "No. 3 Base Repair Depot",
      "No. 44 Squadron",
      "No. 48 Squadron",
      "No. 126 Helicopter Flight"
    ],
    "aircraft": [
      "IL-76MD",
      "An-32",
      "CH-47F Chinook",
      "Mi-26"
    ],
    "runways": "11/29 · 3,170 m (10,400 ft) · Concrete",
    "runwayList": [
      "11/29 · 3,170 m (10,400 ft) · Concrete"
    ],
    "summary": "Chandigarh Airport, officially Shaheed Bhagat Singh International Airport, is an international airport in India that serves the union territory of Chandigarh. It is located in Jhiurheri, Mohali, Punjab, and shares space with the Indian Air Force.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "WAC Forward Layered AD (Pechora / SHORAD + IACCS)",
      "systems": [
        "Upgraded S-125 Pechora / Akash Detachment",
        "Regional S-400 WAC Coverage",
        "L-70 / Counter-UAS Point Defence"
      ],
      "radars": [
        "Rohini 3D / LLTR Western Sensor Net",
        "IACCS Western Air Command"
      ],
      "notes": "Western Air Command base covered under regional S-400/IACCS surveillance and local point defence (Dual airfield)."
    }
  },
  {
    "id": "cgae-bhubaneswar",
    "name": "Coast Guard Air Enclave Bhubaneswar",
    "altName": "Biju Patnaik International Airport",
    "operator": "Indian Coast Guard",
    "branch": "COAST_GUARD",
    "command": "ICG",
    "commandFull": "Indian Coast Guard (North East)",
    "location": "Bhubaneswar, Odisha",
    "state": "Odisha",
    "lat": 20.24444,
    "lng": 85.81778,
    "elevation": 42,
    "elevationFt": 138,
    "icao": "VEBS",
    "iata": "BBI",
    "usage": "Dual",
    "yearBuilt": 2014,
    "squadrons": "CGAS 743, CGAS 830",
    "units": [
      "CGAS 743",
      "CGAS 830"
    ],
    "aircraft": [
      "HAL Dhruv",
      "Dornier 228"
    ],
    "runways": "14/32 · 2,743 m (8,999 ft) · Asphalt",
    "runwayList": [
      "14/32 · 2,743 m (8,999 ft) · Asphalt"
    ],
    "summary": "Coast Guard Air Enclave Bhubaneswar (also Biju Patnaik International Airport; ICAO VEBS) is an active joint civil-military airfield in India, operated by the Indian Coast Guard. It has 1 runway (2,743 m). Home to CGAS 743, CGAS 830, flying Dhruv.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "Littoral Enclave Point Defence & Coastal Surveillance",
      "systems": [
        "Short-Range Base Defence & Counter-UAS Security"
      ],
      "radars": [
        "Indian Coast Guard Coastal Radar Chain",
        "IACCS & Maritime Domain Awareness Link"
      ],
      "notes": "Coast Guard aviation enclave (Bhubaneswar, Odisha) integrated into India's coastal radar chain and regional IACCS grid."
    }
  },
  {
    "id": "cgae-kolkata",
    "name": "Coast Guard Air Enclave Kolkata",
    "altName": "Netaji Subhas Chandra Bose International Airport",
    "operator": "Indian Coast Guard",
    "branch": "COAST_GUARD",
    "command": "ICG",
    "commandFull": "Indian Coast Guard (North East)",
    "location": "Dum Dum / Kolkata, West Bengal",
    "state": "West Bengal",
    "lat": 22.65472,
    "lng": 88.44667,
    "elevation": 5,
    "elevationFt": 16,
    "icao": "VECC",
    "iata": "CCU",
    "usage": "Dual",
    "squadrons": "CGAS 700",
    "units": [
      "CGAS 700"
    ],
    "aircraft": [
      "Dornier 228"
    ],
    "runways": "01L/19R · 2,832 m (9,291 ft) · Asphalt | 01R/19L · 3,633 m (11,919 ft) · Asphalt",
    "runwayList": [
      "01L/19R · 2,832 m (9,291 ft) · Asphalt",
      "01R/19L · 3,633 m (11,919 ft) · Asphalt"
    ],
    "summary": "Coast Guard Air Enclave Kolkata (also Netaji Subhas Chandra Bose International Airport; ICAO VECC) is an active joint civil-military airfield in India, operated by the Indian Coast Guard. It has 2 runways (longest 3,633 m). Home to CGAS 700.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "Littoral Enclave Point Defence & Coastal Surveillance",
      "systems": [
        "Short-Range Base Defence & Counter-UAS Security"
      ],
      "radars": [
        "Indian Coast Guard Coastal Radar Chain",
        "IACCS & Maritime Domain Awareness Link"
      ],
      "notes": "Coast Guard aviation enclave (Dum Dum / Kolkata, West Bengal) integrated into India's coastal radar chain and regional IACCS grid."
    }
  },
  {
    "id": "cgas-chennai",
    "name": "Coast Guard Air Station Chennai",
    "altName": "Chennai International Airport",
    "operator": "Indian Coast Guard",
    "branch": "COAST_GUARD",
    "command": "ICG",
    "commandFull": "Indian Coast Guard (East)",
    "location": "Meenambakkam / Chennai, Tamil Nadu",
    "state": "Tamil Nadu",
    "lat": 12.98222,
    "lng": 80.16361,
    "elevation": 16,
    "elevationFt": 52,
    "icao": "VOMM",
    "iata": "MAA",
    "usage": "Dual",
    "squadrons": "CGAS 744, CGAS 840, CGAS 848",
    "units": [
      "CGAS 744",
      "CGAS 840",
      "CGAS 848"
    ],
    "aircraft": [
      "HAL Dhruv",
      "Dornier 228"
    ],
    "runways": "07/25 · 3,661 m (12,011 ft) · Asphalt | 12/30 · 2,890 m (9,482 ft) · Asphalt",
    "runwayList": [
      "07/25 · 3,661 m (12,011 ft) · Asphalt",
      "12/30 · 2,890 m (9,482 ft) · Asphalt"
    ],
    "summary": "Coast Guard Air Station Chennai (also Chennai International Airport; ICAO VOMM) is an active joint civil-military airfield in India, operated by the Indian Coast Guard. It has 2 runways (longest 3,661 m). Home to CGAS 744, CGAS 840, CGAS 848, flying Dhruv.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "Littoral Enclave Point Defence & Coastal Surveillance",
      "systems": [
        "Short-Range Base Defence & Counter-UAS Security"
      ],
      "radars": [
        "Indian Coast Guard Coastal Radar Chain",
        "IACCS & Maritime Domain Awareness Link"
      ],
      "notes": "Coast Guard aviation enclave (Meenambakkam / Chennai, Tamil Nadu) integrated into India's coastal radar chain and regional IACCS grid."
    }
  },
  {
    "id": "cgas-daman",
    "name": "Coast Guard Air Station Daman",
    "altName": "Daman Airport",
    "operator": "Indian Coast Guard",
    "branch": "COAST_GUARD",
    "command": "ICG",
    "commandFull": "Indian Coast Guard (West)",
    "location": "Daman, Dadra & Nagar Haveli and Daman & Diu",
    "state": "Dadra & Nagar Haveli and Daman & Diu",
    "lat": 20.43444,
    "lng": 72.84333,
    "elevation": 10,
    "elevationFt": 33,
    "icao": "VADN",
    "iata": "NMB",
    "usage": "Dual",
    "yearBuilt": 1987,
    "squadrons": "CGAS 750, CGAS 841, Dornier Training Fleet",
    "units": [
      "CGAS 750",
      "CGAS 841",
      "Dornier Training Fleet"
    ],
    "aircraft": [
      "Dornier 228",
      "HAL Chetak"
    ],
    "runways": "03/21 · 1,801 m (5,909 ft) · Asphalt | 10/28 · 1,000 m (3,281 ft) · Asphalt",
    "runwayList": [
      "03/21 · 1,801 m (5,909 ft) · Asphalt",
      "10/28 · 1,000 m (3,281 ft) · Asphalt"
    ],
    "summary": "Coast Guard Air Station Daman (also Daman Airport; ICAO VADN) is an active joint civil-military airfield in India, operated by the Indian Coast Guard. It has 2 runways (longest 1,801 m). Home to CGAS 750, CGAS 841, Dornier Training Fleet.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "Littoral Enclave Point Defence & Coastal Surveillance",
      "systems": [
        "Short-Range Base Defence & Counter-UAS Security"
      ],
      "radars": [
        "Indian Coast Guard Coastal Radar Chain",
        "IACCS & Maritime Domain Awareness Link"
      ],
      "notes": "Coast Guard aviation enclave (Daman, Dadra & Nagar Haveli and Daman & Diu) integrated into India's coastal radar chain and regional IACCS grid."
    }
  },
  {
    "id": "cgas-ratnagiri",
    "name": "Coast Guard Air Station Ratnagiri",
    "altName": "Ratnagiri Airport",
    "operator": "Indian Coast Guard",
    "branch": "COAST_GUARD",
    "command": "ICG",
    "commandFull": "Indian Coast Guard (West)",
    "location": "Ratnagiri, Maharashtra",
    "state": "Maharashtra",
    "lat": 17.01361,
    "lng": 73.32778,
    "elevation": 93,
    "elevationFt": 305,
    "icao": "VARG",
    "iata": "RTC",
    "usage": "Dual",
    "squadrons": "CGAS 850, CGAS 851",
    "units": [
      "CGAS 850",
      "CGAS 851"
    ],
    "aircraft": [
      "HAL Dhruv"
    ],
    "runways": "04/22 · 1,372 m (4,501 ft) · Asphalt",
    "runwayList": [
      "04/22 · 1,372 m (4,501 ft) · Asphalt"
    ],
    "summary": "Coast Guard Air Station Ratnagiri (also Ratnagiri Airport; ICAO VARG) is an active joint civil-military airfield in India, operated by the Indian Coast Guard. It has 1 runway (1,372 m). Home to CGAS 850, CGAS 851, flying Dhruv.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "Littoral Enclave Point Defence & Coastal Surveillance",
      "systems": [
        "Short-Range Base Defence & Counter-UAS Security"
      ],
      "radars": [
        "Indian Coast Guard Coastal Radar Chain",
        "IACCS & Maritime Domain Awareness Link"
      ],
      "notes": "Coast Guard aviation enclave (Ratnagiri, Maharashtra) integrated into India's coastal radar chain and regional IACCS grid."
    }
  },
  {
    "id": "darbhanga",
    "name": "Darbhanga AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "CAC",
    "commandFull": "Central Air Command",
    "location": "Darbhanga, Bihar",
    "state": "Bihar",
    "lat": 26.19472,
    "lng": 85.9175,
    "elevation": 52,
    "elevationFt": 171,
    "icao": "VEDH",
    "iata": "DBR",
    "usage": "Dual",
    "yearBuilt": 1950,
    "squadrons": "IAF Staging Base",
    "units": [
      "IAF Staging Base"
    ],
    "aircraft": [
      "Transport & Forward Staging"
    ],
    "runways": "10/28 · 2,743 m (8,999 ft) · Asphalt",
    "runwayList": [
      "10/28 · 2,743 m (8,999 ft) · Asphalt"
    ],
    "summary": "Darbhanga Airport is a domestic airport and an Indian Air Force Station located in Darbhanga, Bihar, India. It was originally built by Maharaja Kameshwar Singh Bahadur of Darbhanga for his private airline, Darbhanga Aviation, which started operations in 1950 and became defunct in 1962. During the 1962 Indo-China War, the airport was acquired by the Indian Air Force.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "CAC Interior Airfield AD (Point Defence + IACCS)",
      "systems": [
        "SHORAD / L-70 Airfield Point Defence",
        "Regional CAC SAM Corridor"
      ],
      "radars": [
        "Civil-Military ATC Fusion & ADGES/IACCS Link"
      ],
      "notes": "Central Air Command support/staging base linked to the Central IACCS airspace surveillance network."
    }
  },
  {
    "id": "dundigal",
    "name": "Dundigal AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "TC",
    "commandFull": "Training Command",
    "location": "Dundigal / Hyderabad, Telangana",
    "state": "Telangana",
    "lat": 17.62722,
    "lng": 78.40333,
    "elevation": 614,
    "elevationFt": 2014,
    "icao": "VODG",
    "usage": "Military only",
    "yearBuilt": 1969,
    "squadrons": "Indian Air Force Academy",
    "units": [
      "Indian Air Force Academy"
    ],
    "aircraft": [
      "Pilatus PC-7 Mk II",
      "HAL HJT-16 Kiran"
    ],
    "runways": "10L/28R · 2,515 m (8,251 ft) · Concrete | 10R/28L · 2,073 m (6,801 ft) · Asphalt",
    "runwayList": [
      "10L/28R · 2,515 m (8,251 ft) · Concrete",
      "10R/28L · 2,073 m (6,801 ft) · Asphalt"
    ],
    "summary": "The Indian Air Force Academy, Dundigal, is a Defence Service training institute located in the Medchal-Malkajgiri district of Telangana, India. Established in 1969, with its foundation stone laid in 1967 and operations commencing in 1971, the academy spans 7,050 acres. It serves as a central training facility for officers of the Indian Air Force, Indian Navy, and Indian Coast Guard.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "TC Base Security & National IACCS Coverage",
      "systems": [
        "Station SHORAD / L-70 & Counter-UAS Point Defence",
        "National IACCS Command Umbrella"
      ],
      "radars": [
        "ATC / Military Surveillance Radar Fusion",
        "National IACCS Backbone"
      ],
      "notes": "Training Command base (Military only) integrated into India's national IACCS radar and air defence reporting grid."
    }
  },
  {
    "id": "faridabad",
    "name": "Faridabad AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "WAC",
    "commandFull": "Western Air Command",
    "location": "Faridabad, Haryana",
    "state": "Haryana",
    "lat": 28.37189,
    "lng": 77.27643,
    "elevation": 0,
    "usage": "Military only",
    "yearBuilt": 1947,
    "squadrons": "54 ASP (RAFLS), Guard Dog Training Unit, 56th Air Storage Park",
    "units": [
      "54 ASP (RAFLS)",
      "Guard Dog Training Unit",
      "56th Air Storage Park"
    ],
    "aircraft": [
      "Air Logistics & Support Base"
    ],
    "runways": "Logistics / Support Installation (No active runway)",
    "runwayList": [
      "Logistics / Support Installation (No active runway)"
    ],
    "summary": "Raja Nahar Singh Faridabad Air Force Logistics Station (RAFLS), also known as 54 ASP, is a logistics base of the Indian Air Force's Western Air Command (WAC). It is located in the Dabua colony of Faridabad city in Haryana, India. The station is headed by a Logistics Group Captain and houses the Guard Dog Training Unit and the 56th Air Storage Park. An air force logistics base was established at Faridabad after India's independence in 1947.",
    "operationalStatus": "Active",
    "status": "STANDBY",
    "airDefence": {
      "tier": "WAC Forward Layered AD (Pechora / SHORAD + IACCS)",
      "systems": [
        "Upgraded S-125 Pechora / Akash Detachment",
        "Regional S-400 WAC Coverage",
        "L-70 / Counter-UAS Point Defence"
      ],
      "radars": [
        "Rohini 3D / LLTR Western Sensor Net",
        "IACCS Western Air Command"
      ],
      "notes": "Western Air Command base covered under regional S-400/IACCS surveillance and local point defence (Military only airfield)."
    }
  },
  {
    "id": "gorakhpur",
    "name": "Gorakhpur AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "CAC",
    "commandFull": "Central Air Command",
    "location": "Gorakhpur, Uttar Pradesh",
    "state": "Uttar Pradesh",
    "lat": 26.73944,
    "lng": 83.44944,
    "elevation": 79,
    "elevationFt": 259,
    "icao": "VEGK",
    "iata": "GOP",
    "usage": "Dual",
    "squadrons": "17 Wing, No. 16 Squadron IAF, No. 27 Squadron IAF, No. 105 Helicopter Unit",
    "units": [
      "17 Wing",
      "No. 16 Squadron IAF",
      "No. 27 Squadron IAF",
      "No. 105 Helicopter Unit"
    ],
    "aircraft": [
      "SEPECAT Jaguar",
      "Mil Mi-17",
      "MQ-9B Drone (Upgrading)"
    ],
    "runways": "11/29 · 2,743 m (8,999 ft) · Asphalt",
    "runwayList": [
      "11/29 · 2,743 m (8,999 ft) · Asphalt"
    ],
    "summary": "Gorakhpur Airport is a domestic airport and an Indian Air Force base located in Gorakhpur, Uttar Pradesh, India. The Airports Authority of India (AAI) operates it as a civil enclave within the Air Force base. The base operates under the Central Air Command of the Indian Air Force. Military units stationed here include No. 16 Squadron IAF, No. 27 Squadron IAF, and No. 105 Helicopter Unit.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "CAC Strike Base AD (Akash / Pechora + SHORAD)",
      "systems": [
        "Akash SAM / Upgraded S-125 Pechora",
        "L-70 & Counter-UAS Base Defence"
      ],
      "radars": [
        "3D Medium-Power Surveillance Radar",
        "IACCS Central Air Command"
      ],
      "notes": "Central Air Command combat base safeguarded by station SAM/gun flights and IACCS central air picture."
    }
  },
  {
    "id": "gurugram",
    "name": "Gurugram AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "WAC",
    "commandFull": "Western Air Command",
    "location": "Gurugram, Haryana",
    "state": "Haryana",
    "lat": 28.48854,
    "lng": 77.04027,
    "elevation": 0,
    "usage": "Military only",
    "yearBuilt": 1947,
    "squadrons": "IFC-IOR / IMAC Maritime Surveillance Node",
    "units": [
      "IFC-IOR / IMAC Maritime Surveillance Node"
    ],
    "aircraft": [
      "Air Logistics & Surveillance Support"
    ],
    "runways": "Logistics / Support Installation (No active runway)",
    "runwayList": [
      "Logistics / Support Installation (No active runway)"
    ],
    "summary": "Gurugram Air Force Station is a military airbase of the Indian Air Force's Western Air Command, located in Gurugram city, Haryana, India. It serves as a logistics base and was established in 1947 following India's independence.",
    "operationalStatus": "Active",
    "status": "STANDBY",
    "airDefence": {
      "tier": "WAC Forward Layered AD (Pechora / SHORAD + IACCS)",
      "systems": [
        "Upgraded S-125 Pechora / Akash Detachment",
        "Regional S-400 WAC Coverage",
        "L-70 / Counter-UAS Point Defence"
      ],
      "radars": [
        "Rohini 3D / LLTR Western Sensor Net",
        "IACCS Western Air Command"
      ],
      "notes": "Western Air Command base covered under regional S-400/IACCS surveillance and local point defence (Military only airfield)."
    }
  },
  {
    "id": "hakimpet",
    "name": "Hakimpet AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "TC",
    "commandFull": "Training Command",
    "location": "Hakimpet / Secunderabad, Telangana",
    "state": "Telangana",
    "lat": 17.55294,
    "lng": 78.52022,
    "elevation": 616,
    "elevationFt": 2021,
    "icao": "VOHK",
    "usage": "Military only",
    "squadrons": "Fighter Training Wing, Helicopter Training School, No. 43 Equipment Depot",
    "units": [
      "Fighter Training Wing",
      "Helicopter Training School",
      "No. 43 Equipment Depot"
    ],
    "aircraft": [
      "HAL Kiran Mk II",
      "HAL Cheetah",
      "HAL Chetak"
    ],
    "runways": "09/27 · 2,095 m (6,873 ft) · Asphalt/Concrete",
    "runwayList": [
      "09/27 · 2,095 m (6,873 ft) · Asphalt/Concrete"
    ],
    "summary": "Hakimpet AFS (ICAO VOHK) is an active military air base in India, operated by the Indian Air Force. It has 1 runway (2,095 m). Home to Fighter Training Wing, Helicopter Training School, No. 43 Equipment Depot.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "TC Base Security & National IACCS Coverage",
      "systems": [
        "Station SHORAD / L-70 & Counter-UAS Point Defence",
        "National IACCS Command Umbrella"
      ],
      "radars": [
        "ATC / Military Surveillance Radar Fusion",
        "National IACCS Backbone"
      ],
      "notes": "Training Command base (Military only) integrated into India's national IACCS radar and air defence reporting grid."
    }
  },
  {
    "id": "halwara",
    "name": "Halwara AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "WAC",
    "commandFull": "Western Air Command",
    "location": "Halwara / Ludhiana, Punjab",
    "state": "Punjab",
    "lat": 30.74861,
    "lng": 75.62972,
    "elevation": 242,
    "elevationFt": 794,
    "icao": "VIHX",
    "usage": "Dual",
    "yearBuilt": 1942,
    "squadrons": "9 Wing, 220 Squadron, 221 Squadron",
    "units": [
      "9 Wing",
      "220 Squadron",
      "221 Squadron"
    ],
    "aircraft": [
      "Su-30MKI"
    ],
    "runways": "13/31 · 3,034 m (9,954 ft) · Asphalt",
    "runwayList": [
      "13/31 · 3,034 m (9,954 ft) · Asphalt"
    ],
    "summary": "Halwara Air Force Station is an Indian Air Force (IAF) base located near Halwara town in Punjab, India. The airfield was constructed in 1942 by the Royal Air Force and served as an Allied Air Force staging base during World War II before being abandoned. It was reactivated under the Indian Air Force on March 16, 1950, becoming one of the oldest frontline airbases of the IAF.",
    "operationalStatus": "Active",
    "status": "ELEVATED_ALERT",
    "airDefence": {
      "tier": "Multi-Layered (MR-SAM + S-400 Sector + SHORAD)",
      "systems": [
        "Barak-8 MR-SAM (100 km)",
        "S-400 Punjab Umbrella (400 km)",
        "SPYDER QR-SAM",
        "Upgraded S-125 Pechora"
      ],
      "radars": [
        "EL/M-2248 MF-STAR AESA",
        "Rohini 3D Surveillance Radar",
        "IACCS WAC Grid"
      ],
      "units": [
        "IAF 503rd Air Defence Squadron"
      ],
      "notes": "Defends Su-30MKI strike assets in central Punjab under overlapping MR-SAM and S-400 Punjab coverage."
    }
  },
  {
    "id": "hasimara",
    "name": "Hasimara AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "EAC",
    "commandFull": "Eastern Air Command",
    "location": "Hasimara / Alipurduar, West Bengal",
    "state": "West Bengal",
    "lat": 26.69806,
    "lng": 89.36889,
    "elevation": 104,
    "elevationFt": 341,
    "icao": "VEHX",
    "usage": "Military only",
    "yearBuilt": 1963,
    "squadrons": "16 Wing, No. 22 Squadron IAF, No. 101 Squadron IAF",
    "units": [
      "16 Wing",
      "No. 22 Squadron IAF",
      "No. 101 Squadron IAF"
    ],
    "aircraft": [
      "Rafale DH/EH"
    ],
    "runways": "11/29 · 2,743 m (8,999 ft) · Asphalt/Concrete",
    "runwayList": [
      "11/29 · 2,743 m (8,999 ft) · Asphalt/Concrete"
    ],
    "summary": "Hasimara Air Force Station is an Indian Air Force (IAF) base located in Alipurduar district, West Bengal, India. The base is strategically positioned near the Indo-Bhutan border and is the closest Indian air base to the Chumbi Valley. It was established after the Sino-Indian War of 1962 and activated on April 7, 1963. The airbase participated in the Indo-Pak conflicts of 1965 and 1971. Historically, it was home to No. 22 Squadron IAF.",
    "operationalStatus": "Active",
    "status": "ELEVATED_ALERT",
    "airDefence": {
      "tier": "Strategic Eastern LAC Shield (S-400 + MR-SAM + Akash)",
      "systems": [
        "S-400 Triumf (Eastern LAC)",
        "Barak-8 MR-SAM (100 km)",
        "Akash SAM",
        "SPYDER / SHORAD"
      ],
      "radars": [
        "91N6E Big Bird / Grave Stone",
        "EL/M-2248 MF-STAR",
        "IACCS Eastern Command"
      ],
      "units": [
        "IAF 2nd S-400 AD Regiment (Siliguri/LAC)",
        "IAF 502nd Air Defence Squadron"
      ],
      "notes": "Guards the strategic Siliguri Corridor and Sikkim-Bhutan tri-junction around Rafale No. 101 Squadron."
    }
  },
  {
    "id": "hindon",
    "name": "Hindon AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "WAC",
    "commandFull": "Western Air Command",
    "location": "Ghaziabad / NCR, Uttar Pradesh",
    "state": "Uttar Pradesh",
    "lat": 28.70778,
    "lng": 77.35833,
    "elevation": 213,
    "elevationFt": 699,
    "icao": "VIDX",
    "iata": "HDO",
    "usage": "Dual",
    "yearBuilt": 1965,
    "squadrons": "28 Wing, No. 77 Squadron, No. 81 Squadron, No. 129 Helicopter Unit, No. 131 Helicopter flight, No. 181 Flight, No. 11 Squadron (Rhinos)",
    "units": [
      "28 Wing",
      "No. 77 Squadron",
      "No. 81 Squadron",
      "No. 129 Helicopter Unit",
      "No. 131 Helicopter flight",
      "No. 181 Flight",
      "No. 11 Squadron (Rhinos)"
    ],
    "aircraft": [
      "C-17 Globemaster III",
      "C-130J Super Hercules",
      "Mi-17",
      "HS 748"
    ],
    "runways": "09/27 · 2,743 m (8,999 ft) · Asphalt",
    "runwayList": [
      "09/27 · 2,743 m (8,999 ft) · Asphalt"
    ],
    "summary": "Air Force Station Hindon, also known as Hindon AFS, is an Indian Air Force base operating under the Western Air Command. It is located near Loni Ghaziabad in Uttar Pradesh, on the outskirts of Delhi, close to the Hindon River. The base serves as a military airbase and also accommodates a civil enclave operated by the Airports Authority of India (AAI) as part of the government's Regional Connectivity Scheme.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "National Capital Multi-Layered (S-400 + BMD Link + Akash)",
      "systems": [
        "S-400 Triumf (NCR Umbrella)",
        "Akash Prime SAM",
        "MR-SAM / Barak-8 (NCR Ring)",
        "L-70 & Anti-Drone Grid"
      ],
      "radars": [
        "Swordfish LRTR (800 km L-Band BMD Link)",
        "91N6E Big Bird",
        "IACCS Central NCR Node"
      ],
      "units": [
        "IAF 4th S-400 AD Regiment (NCR)",
        "NCR Air Defence Wing"
      ],
      "notes": "Strategic transport and VIP airbase covered by the multi-tier National Capital Region BMD and S-400 shield."
    }
  },
  {
    "id": "ins-baaz",
    "name": "INS Baaz",
    "altName": "Campbell Bay",
    "operator": "Indian Naval Air Arm",
    "branch": "NAVY",
    "command": "ANC",
    "commandFull": "Andaman & Nicobar Command (Indian Navy)",
    "location": "Campbell Bay, Great Nicobar, Andaman & Nicobar Islands",
    "state": "Andaman & Nicobar Islands",
    "lat": 7.01306,
    "lng": 93.92361,
    "elevation": 5,
    "elevationFt": 16,
    "icao": "VOBX",
    "usage": "Military only",
    "yearBuilt": 2012,
    "squadrons": "Forward Naval Air Station",
    "units": [
      "Forward Naval Air Station"
    ],
    "aircraft": [
      "Dornier 228",
      "HAL Chetak / Dhruv (Detached)"
    ],
    "runways": "Runway · 1,310 m (4,298 ft) · Asphalt",
    "runwayList": [
      "Runway · 1,310 m (4,298 ft) · Asphalt"
    ],
    "summary": "INS Baaz is an Indian naval air station located near Campbell Bay on Great Nicobar Island in the Andaman and Nicobar Islands. Positioned overlooking the Strait of Malacca and the Six Degree Channel separating Great Nicobar from the Indonesian island of Sumatra, it is the southernmost air station of the Indian Armed Forces.",
    "operationalStatus": "Active",
    "status": "ELEVATED_ALERT",
    "airDefence": {
      "tier": "Naval Air Station AD (Point SAM/SHORAD + Coastal Radar)",
      "systems": [
        "Barak / VL-SRSAM Naval Shield (Harbour & Fleet Coverage)",
        "SHORAD & Counter-UAS Point Defence"
      ],
      "radars": [
        "Coastal Surveillance Radar Network",
        "IACCS - Indian Navy Trigun / MDA Link"
      ],
      "notes": "Naval aviation facility (ANC) guarded by point-defence SHORAD and networked with coastal naval and IACCS sensors."
    }
  },
  {
    "id": "ins-dega",
    "name": "INS Dega",
    "altName": "Visakhapatnam Airport",
    "operator": "Indian Naval Air Arm",
    "branch": "NAVY",
    "command": "ENC",
    "commandFull": "Eastern Naval Command",
    "location": "Visakhapatnam, Andhra Pradesh",
    "state": "Andhra Pradesh",
    "lat": 17.72351,
    "lng": 83.22773,
    "elevation": 5,
    "elevationFt": 16,
    "icao": "VOVZ",
    "usage": "Dual",
    "yearBuilt": 1986,
    "squadrons": "INAS 311, INAS 321, INAS 324, INAS 333, INAS 350, INAS 551, Vishakhapatnam Chetak Flight",
    "units": [
      "INAS 311",
      "INAS 321",
      "INAS 324",
      "INAS 333",
      "INAS 350",
      "INAS 551",
      "Vishakhapatnam Chetak Flight"
    ],
    "aircraft": [
      "HAL Dhruv",
      "HAL Chetak",
      "Lakshya Target Drone"
    ],
    "runways": "05/23 · 1,829 m (6,001 ft) · Asphalt | 10/28 · 3,050 m (10,007 ft) · Asphalt",
    "runwayList": [
      "05/23 · 1,829 m (6,001 ft) · Asphalt",
      "10/28 · 3,050 m (10,007 ft) · Asphalt"
    ],
    "summary": "INS Dega is an Indian Navy air station located in Visakhapatnam, Andhra Pradesh, on the east coast of India. The installation operates as a dual-use military and civil airfield, sharing its infrastructure with Visakhapatnam Airport.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "Naval Air Station AD (Point SAM/SHORAD + Coastal Radar)",
      "systems": [
        "Barak / VL-SRSAM Naval Shield (Harbour & Fleet Coverage)",
        "SHORAD & Counter-UAS Point Defence"
      ],
      "radars": [
        "Coastal Surveillance Radar Network",
        "IACCS - Indian Navy Trigun / MDA Link"
      ],
      "notes": "Naval aviation facility (ENC) guarded by point-defence SHORAD and networked with coastal naval and IACCS sensors."
    }
  },
  {
    "id": "ins-garuda",
    "name": "INS Garuda",
    "altName": "Willingdon Island, Kochi",
    "operator": "Indian Naval Air Arm",
    "branch": "NAVY",
    "command": "SNC",
    "commandFull": "Southern Naval Command",
    "location": "Willingdon Island, Kochi, Kerala",
    "state": "Kerala",
    "lat": 9.94606,
    "lng": 76.27195,
    "elevation": 2,
    "elevationFt": 7,
    "icao": "VOCC",
    "usage": "Military only",
    "yearBuilt": 1953,
    "squadrons": "INAS 321, INAS 322, INAS 334, INAS 336, INAS 342, INAS 550, CGAS 747, CGAS 845, Kochi Chetak Flight",
    "units": [
      "INAS 321",
      "INAS 322",
      "INAS 334",
      "INAS 336",
      "INAS 342",
      "INAS 550",
      "CGAS 747",
      "CGAS 845",
      "Kochi Chetak Flight"
    ],
    "aircraft": [
      "HAL Dhruv",
      "MH-60R / SH-60 Seahawk",
      "IAI Heron",
      "HAL Chetak"
    ],
    "runways": "13/31 · 1,414 m (4,639 ft) · Asphalt | 17/35 · 1,817 m (5,961 ft) · Asphalt",
    "runwayList": [
      "13/31 · 1,414 m (4,639 ft) · Asphalt",
      "17/35 · 1,817 m (5,961 ft) · Asphalt"
    ],
    "summary": "INS Garuda (also Willingdon Island, Kochi; ICAO VOCC) is an active military air base in India, operated by the Indian Naval Air Arm. It has 2 runways (longest 1,817 m). Home to INAS 321, INAS 322, INAS 334, INAS 336 and 5 other units, flying Dhruv, SH-60 Seahawk, IAI Heron.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "Naval Air Station AD (Point SAM/SHORAD + Coastal Radar)",
      "systems": [
        "Barak / VL-SRSAM Naval Shield (Harbour & Fleet Coverage)",
        "SHORAD & Counter-UAS Point Defence"
      ],
      "radars": [
        "Coastal Surveillance Radar Network",
        "IACCS - Indian Navy Trigun / MDA Link"
      ],
      "notes": "Naval aviation facility (SNC) guarded by point-defence SHORAD and networked with coastal naval and IACCS sensors."
    }
  },
  {
    "id": "ins-hansa",
    "name": "INS Hansa",
    "altName": "Dabolim (Goa Dabolim Airport)",
    "operator": "Indian Naval Air Arm",
    "branch": "NAVY",
    "command": "WNC",
    "commandFull": "Western Naval Command",
    "location": "Dabolim, Goa",
    "state": "Goa",
    "lat": 15.38083,
    "lng": 73.83139,
    "elevation": 56,
    "elevationFt": 184,
    "icao": "VOGO",
    "iata": "GOI",
    "usage": "Dual",
    "yearBuilt": 1961,
    "squadrons": "INAS 300, INAS 303, INAS 310, INAS 316, INAS 321, INAS 322, INAS 323, INAS 339, INAS 552, CGAS 800, CGAS 851",
    "units": [
      "INAS 300",
      "INAS 303",
      "INAS 310",
      "INAS 316",
      "INAS 321",
      "INAS 322",
      "INAS 323",
      "INAS 339",
      "INAS 552",
      "CGAS 800",
      "CGAS 851"
    ],
    "aircraft": [
      "MiG-29K",
      "P-8I Poseidon",
      "HAL Dhruv",
      "Ka-31 Helix"
    ],
    "runways": "08/26 · 3,458 m (11,345 ft) · Asphalt",
    "runwayList": [
      "08/26 · 3,458 m (11,345 ft) · Asphalt"
    ],
    "summary": "INS Hansa (also Dabolim (Goa Dabolim Airport); ICAO VOGO) is an active joint civil-military airfield in India, operated by the Indian Naval Air Arm. It has 1 runway (3,458 m). Home to INAS 300, INAS 303, INAS 310, INAS 316 and 7 other units, flying MiG-29K Fulcrum-D, P-8 Poseidon, Dhruv, Ka-31.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "Naval Air Station AD (Point SAM/SHORAD + Coastal Radar)",
      "systems": [
        "Barak / VL-SRSAM Naval Shield (Harbour & Fleet Coverage)",
        "SHORAD & Counter-UAS Point Defence"
      ],
      "radars": [
        "Coastal Surveillance Radar Network",
        "IACCS - Indian Navy Trigun / MDA Link"
      ],
      "notes": "Naval aviation facility (WNC) guarded by point-defence SHORAD and networked with coastal naval and IACCS sensors."
    }
  },
  {
    "id": "ins-kohassa",
    "name": "INS Kohassa",
    "altName": "Shibpur (NAS Shibpur), Diglipur",
    "operator": "Indian Naval Air Arm",
    "branch": "NAVY",
    "command": "ANC",
    "commandFull": "Andaman & Nicobar Command (Indian Navy)",
    "location": "Shibpur, Diglipur (North Andaman), Andaman & Nicobar Islands",
    "state": "Andaman & Nicobar Islands",
    "lat": 13.23632,
    "lng": 93.04973,
    "elevation": 4,
    "elevationFt": 13,
    "icao": "VODX",
    "usage": "Military only",
    "yearBuilt": 2001,
    "squadrons": "Forward Naval Air Station",
    "units": [
      "Forward Naval Air Station"
    ],
    "aircraft": [
      "Dornier 228",
      "HAL Chetak / Dhruv (Detached)"
    ],
    "runways": "Runway · 1,006 m (3,301 ft)",
    "runwayList": [
      "Runway · 1,006 m (3,301 ft)"
    ],
    "summary": "INS Kohassa (also Shibpur (NAS Shibpur), Diglipur; ICAO VODX) is an active military air base in India, operated by the Indian Naval Air Arm. It has 1 runway (1,006 m).",
    "operationalStatus": "Active",
    "status": "ELEVATED_ALERT",
    "airDefence": {
      "tier": "Naval Air Station AD (Point SAM/SHORAD + Coastal Radar)",
      "systems": [
        "Barak / VL-SRSAM Naval Shield (Harbour & Fleet Coverage)",
        "SHORAD & Counter-UAS Point Defence"
      ],
      "radars": [
        "Coastal Surveillance Radar Network",
        "IACCS - Indian Navy Trigun / MDA Link"
      ],
      "notes": "Naval aviation facility (ANC) guarded by point-defence SHORAD and networked with coastal naval and IACCS sensors."
    }
  },
  {
    "id": "ins-parundu",
    "name": "INS Parundu",
    "altName": "Uchipuli, Ramanathapuram",
    "operator": "Indian Naval Air Arm",
    "branch": "NAVY",
    "command": "ENC",
    "commandFull": "Eastern Naval Command",
    "location": "Uchipuli, Ramanathapuram, Tamil Nadu",
    "state": "Tamil Nadu",
    "lat": 9.32389,
    "lng": 78.97278,
    "elevation": 5,
    "elevationFt": 16,
    "icao": "VORM",
    "usage": "Military only",
    "yearBuilt": 1982,
    "squadrons": "INAS 344",
    "units": [
      "INAS 344"
    ],
    "aircraft": [
      "IAI Heron UAV",
      "Dornier 228"
    ],
    "runways": "01/19 · 920 m (3,018 ft) · Asphalt",
    "runwayList": [
      "01/19 · 920 m (3,018 ft) · Asphalt"
    ],
    "summary": "INS Parundu is an Indian naval air station located near Uchipuli in Ramanathapuram, Tamil Nadu. The facility occupies the site of the former Ramnad Civil Aerodrome. Naval aviation began utilizing the airfield in 1982 to monitor the Palk Strait during the Sri Lankan Civil War. The site was fully transferred to the Indian Navy on 9 June 1985 and was initially commissioned as INS Rajali II.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "Naval Air Station AD (Point SAM/SHORAD + Coastal Radar)",
      "systems": [
        "Barak / VL-SRSAM Naval Shield (Harbour & Fleet Coverage)",
        "SHORAD & Counter-UAS Point Defence"
      ],
      "radars": [
        "Coastal Surveillance Radar Network",
        "IACCS - Indian Navy Trigun / MDA Link"
      ],
      "notes": "Naval aviation facility (ENC) guarded by point-defence SHORAD and networked with coastal naval and IACCS sensors."
    }
  },
  {
    "id": "ins-rajali",
    "name": "INS Rajali",
    "altName": "Arakkonam",
    "operator": "Indian Naval Air Arm",
    "branch": "NAVY",
    "command": "ENC",
    "commandFull": "Eastern Naval Command",
    "location": "Arakkonam, Tamil Nadu",
    "state": "Tamil Nadu",
    "lat": 13.07111,
    "lng": 79.69111,
    "elevation": 87,
    "elevationFt": 285,
    "icao": "VOAR",
    "usage": "Military only",
    "yearBuilt": 1992,
    "squadrons": "INAS 312",
    "units": [
      "INAS 312"
    ],
    "aircraft": [
      "P-8I Poseidon"
    ],
    "runways": "06/24 · 4,103 m (13,461 ft) · Asphalt",
    "runwayList": [
      "06/24 · 4,103 m (13,461 ft) · Asphalt"
    ],
    "summary": "INS Rajali (also Arakkonam; ICAO VOAR) is an active military air base in India, operated by the Indian Naval Air Arm. It has 1 runway (4,103 m). Home to INAS 312, flying P-8 Poseidon.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "Naval Air Station AD (Point SAM/SHORAD + Coastal Radar)",
      "systems": [
        "Barak / VL-SRSAM Naval Shield (Harbour & Fleet Coverage)",
        "SHORAD & Counter-UAS Point Defence"
      ],
      "radars": [
        "Coastal Surveillance Radar Network",
        "IACCS - Indian Navy Trigun / MDA Link"
      ],
      "notes": "Naval aviation facility (ENC) guarded by point-defence SHORAD and networked with coastal naval and IACCS sensors."
    }
  },
  {
    "id": "ins-shikra",
    "name": "INS Shikra",
    "altName": "INS Kunjali (Colaba naval base, Mumbai)",
    "operator": "Indian Naval Air Arm",
    "branch": "NAVY",
    "command": "WNC",
    "commandFull": "Western Naval Command",
    "location": "Colaba, Mumbai, Maharashtra",
    "state": "Maharashtra",
    "lat": 18.91379,
    "lng": 72.82935,
    "elevation": 0,
    "usage": "Military only",
    "yearBuilt": 1964,
    "squadrons": "INAS 321, INAS 330, CGAS 842",
    "units": [
      "INAS 321",
      "INAS 330",
      "CGAS 842"
    ],
    "aircraft": [
      "SH-3 Sea King",
      "HAL Chetak",
      "HAL Dhruv"
    ],
    "runways": "Helipad · Asphalt",
    "runwayList": [
      "Helipad · Asphalt"
    ],
    "summary": "INS Shikra (also INS Kunjali (Colaba naval base, Mumbai)) is an active military air base in India, operated by the Indian Naval Air Arm. It has 1 runway. Home to INAS 321, INAS 330, CGAS 842, flying SH-3 Sea King.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "Joint Naval Dockyard AD (Akash 1S + Naval Barak-8)",
      "systems": [
        "Akash 1S SAM",
        "Naval Barak-8 / VL-SRSAM (Harbour Ships)",
        "Point Defence SHORAD & C-UAS"
      ],
      "radars": [
        "Rajendra 3D Array",
        "Naval MF-STAR & Coastal Surveillance Radar Chain"
      ],
      "units": [
        "Joint Navy-IAF Air Defence Unit (Mumbai)"
      ],
      "notes": "Protects INS Shikra helibase and Western Naval Command aircraft carrier/destroyer berths."
    }
  },
  {
    "id": "jaisalmer",
    "name": "Jaisalmer AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "SWAC",
    "commandFull": "South Western Air Command",
    "location": "Jaisalmer, Rajasthan",
    "state": "Rajasthan",
    "lat": 26.88028,
    "lng": 70.855,
    "elevation": 251,
    "elevationFt": 823,
    "icao": "VIJR",
    "iata": "JSA",
    "usage": "Dual",
    "squadrons": "41 Wing, No. 3002 Squadron",
    "units": [
      "41 Wing",
      "No. 3002 Squadron"
    ],
    "aircraft": [
      "IAI Heron / Searcher UAV",
      "Forward Fighter Staging"
    ],
    "runways": "04/22 · 2,743 m (8,999 ft) · Concrete",
    "runwayList": [
      "04/22 · 2,743 m (8,999 ft) · Concrete"
    ],
    "summary": "Jaisalmer Airport is a domestic airport serving Jaisalmer, Rajasthan, India, located 12.6 kilometers from the city center. It operates as a civil enclave on an Indian Air Force base. The airport has a single concrete runway measuring 2,743 meters in length. While it was not used for civil flights in 2015, services resumed in 2017 under the UDAN scheme.",
    "operationalStatus": "Active",
    "status": "ELEVATED_ALERT",
    "airDefence": {
      "tier": "SWAC Sector AD (Point SAM/SHORAD + IACCS)",
      "systems": [
        "Akash / Pechora Sector Coverage",
        "Regional S-400 Western Desert Shield",
        "L-70 / Anti-Drone Point Defence"
      ],
      "radars": [
        "SWAC LLTR & Gap-Filler Radars",
        "IACCS South Western Air Command"
      ],
      "notes": "South Western Air Command base tied into integrated desert/littoral IACCS radar coverage."
    }
  },
  {
    "id": "jammu",
    "name": "Jammu AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "WAC",
    "commandFull": "Western Air Command",
    "location": "Jammu, Jammu & Kashmir",
    "state": "Jammu & Kashmir",
    "lat": 32.68917,
    "lng": 74.8375,
    "elevation": 314,
    "elevationFt": 1030,
    "icao": "VIJU",
    "iata": "IXJ",
    "usage": "Dual",
    "squadrons": "No. 3003 Squadron",
    "units": [
      "No. 3003 Squadron"
    ],
    "aircraft": [
      "MiG-29UPG",
      "Mi-17",
      "IAI Heron UAV"
    ],
    "runways": "18/36 · 2,438 m (7,999 ft) · Asphalt",
    "runwayList": [
      "18/36 · 2,438 m (7,999 ft) · Asphalt"
    ],
    "summary": "Jammu Airport, officially known as Jammu Civil Enclave, is a domestic airport serving Jammu, the winter capital of Jammu and Kashmir, India. It is located 6.1 km (3.8 mi) south of the city centre and 14 km (8.7 mi) from the India–Pakistan border. The airport is owned by the Indian Air Force and operated by the Airports Authority of India, indicating its dual civilian and military usage.",
    "operationalStatus": "Active",
    "status": "ELEVATED_ALERT",
    "airDefence": {
      "tier": "WAC Forward Layered AD (Pechora / SHORAD + IACCS)",
      "systems": [
        "Upgraded S-125 Pechora / Akash Detachment",
        "Regional S-400 WAC Coverage",
        "L-70 / Counter-UAS Point Defence"
      ],
      "radars": [
        "Rohini 3D / LLTR Western Sensor Net",
        "IACCS Western Air Command"
      ],
      "notes": "Western Air Command base covered under regional S-400/IACCS surveillance and local point defence (Dual airfield)."
    }
  },
  {
    "id": "jamnagar",
    "name": "Jamnagar AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "SWAC",
    "commandFull": "South Western Air Command",
    "location": "Jamnagar, Gujarat",
    "state": "Gujarat",
    "lat": 22.46556,
    "lng": 70.0125,
    "elevation": 21,
    "elevationFt": 69,
    "icao": "VAJM",
    "iata": "JGA",
    "usage": "Dual",
    "squadrons": "33 Wing, No. 6 Squadron, No. 224 Squadron, No. 119 Helicopter Unit",
    "units": [
      "33 Wing",
      "No. 6 Squadron",
      "No. 224 Squadron",
      "No. 119 Helicopter Unit"
    ],
    "aircraft": [
      "SEPECAT Jaguar IM/IS",
      "Mi-17V5"
    ],
    "runways": "06/24 · 2,512 m (8,241 ft) · Concrete | 12/30 · 2,510 m (8,235 ft) · Asphalt",
    "runwayList": [
      "06/24 · 2,512 m (8,241 ft) · Concrete",
      "12/30 · 2,510 m (8,235 ft) · Asphalt"
    ],
    "summary": "Jamnagar Airport, also known as Civil Enclave Jamnagar, is a domestic airport and an Indian Air Force base located in Jamnagar, Gujarat, India. It is owned by the Indian Air Force but permits both commercial and private flights, making it a dual-use facility. It is the only airport in Gujarat with two runways. The airport's terminal is spread over 35 acres with a capacity to handle 150 passengers.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "website": "www.aai.aero/en/airports/jamnagar",
    "airDefence": {
      "tier": "Vital Point & Maritime AD (Akash + MR-SAM + SHORAD)",
      "systems": [
        "Akash 1S SAM",
        "SWAC MR-SAM / S-400 Corridor",
        "OSA-AK-M / L-70 Point Defence"
      ],
      "radars": [
        "Rajendra 3D Array",
        "Coastal & SWAC IACCS Radars"
      ],
      "units": [
        "IAF Akash Squadron (Jamnagar)"
      ],
      "notes": "Protects Jaguar maritime strike assets and nearby strategic coastal energy infrastructure."
    }
  },
  {
    "id": "jodhpur",
    "name": "Jodhpur AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "SWAC",
    "commandFull": "South Western Air Command",
    "location": "Jodhpur, Rajasthan",
    "state": "Rajasthan",
    "lat": 26.25722,
    "lng": 73.05167,
    "elevation": 216,
    "elevationFt": 709,
    "icao": "VIJO",
    "iata": "JDH",
    "usage": "Dual",
    "yearBuilt": 1920,
    "squadrons": "32 Wing, 143 Helicopter Unit, No. 31 Squadron, No. 107 Helicopter Unit, No. 116 Helicopter Unit",
    "units": [
      "32 Wing",
      "143 Helicopter Unit",
      "No. 31 Squadron",
      "No. 107 Helicopter Unit",
      "No. 116 Helicopter Unit"
    ],
    "aircraft": [
      "Su-30MKI",
      "HAL Prachand LCH",
      "Mi-17",
      "HAL Dhruv"
    ],
    "runways": "05/23 · 2,745 m (9,006 ft) · Asphalt/Concrete",
    "runwayList": [
      "05/23 · 2,745 m (9,006 ft) · Asphalt/Concrete"
    ],
    "summary": "Jodhpur Airport serves as a domestic airport and an Indian Air Force base in Jodhpur, Rajasthan, India. It is operated by the Airports Authority of India (AAI) and shares its airside with the Jodhpur Air Force Station of the Indian Air Force. The airfield's origins trace back to the 1920s with the establishment of the Jodhpur Flying Club.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "website": "www.aai.aero/en/airports/jodhpur",
    "airDefence": {
      "tier": "Strategic Desert Shield (S-400 + MR-SAM + Akash)",
      "systems": [
        "S-400 Triumf (Desert Sector)",
        "Barak-8 MR-SAM (100 km)",
        "Akash SAM",
        "L-70 / SHORAD"
      ],
      "radars": [
        "EL/M-2248 MF-STAR",
        "91N6E Big Bird",
        "IACCS SWAC Node"
      ],
      "units": [
        "IAF 3rd S-400 AD Regiment (Rajasthan)",
        "IAF 505th Air Defence Squadron"
      ],
      "notes": "Primary SWAC airbase co-located with XII Konark Corps, hosting heavy Su-30MKI and LCH Prachand fleets."
    }
  },
  {
    "id": "jorhat",
    "name": "Jorhat AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "EAC",
    "commandFull": "Eastern Air Command",
    "location": "Rowriah / Jorhat, Assam",
    "state": "Assam",
    "lat": 26.73167,
    "lng": 94.17556,
    "elevation": 95,
    "elevationFt": 312,
    "icao": "VEJT",
    "iata": "JRH",
    "usage": "Dual",
    "yearBuilt": 1950,
    "squadrons": "10 Wing, An-32 transport aircraft squadrons, No. 43 Squadron, No. 49 Squadron",
    "units": [
      "10 Wing",
      "An-32 transport aircraft squadrons",
      "No. 43 Squadron",
      "No. 49 Squadron"
    ],
    "aircraft": [
      "An-32"
    ],
    "runways": "04/22 · 2,743 m (8,999 ft) · Concrete",
    "runwayList": [
      "04/22 · 2,743 m (8,999 ft) · Concrete"
    ],
    "summary": "Jorhat Airport, also known as Rowriah Airport, is a domestic airport serving Jorhat and Golaghat in Assam, India. It was established in the early 1950s. Jorhat Air Force Station (AFS) is the Indian Air Force's first air base in the East. It functions primarily as a transport base, supporting airdrop operations in the Naga Hills of Nagaland and Arunachal Pradesh.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "website": "www.aai.aero/en/airports/jorhat",
    "airDefence": {
      "tier": "Eastern Transport & Forward AD (Akash + SHORAD)",
      "systems": [
        "Akash SAM",
        "OSA-AK-M / Pechora",
        "L-70 & Igla SHORAD"
      ],
      "radars": [
        "Rajendra 3D Array",
        "EAC Valley Surveillance Radars"
      ],
      "notes": "Protects An-32 air-maintenance lifelines supplying Advanced Landing Grounds in Arunachal Pradesh."
    }
  },
  {
    "id": "kalaikunda",
    "name": "Kalaikunda AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "EAC",
    "commandFull": "Eastern Air Command",
    "location": "Kharagpur, West Bengal",
    "state": "West Bengal",
    "lat": 22.33942,
    "lng": 87.21455,
    "elevation": 61,
    "elevationFt": 200,
    "icao": "VEDX",
    "usage": "Dual",
    "yearBuilt": 1943,
    "squadrons": "5 Wing, Su-30 MKIs squadron",
    "units": [
      "5 Wing",
      "Su-30 MKIs squadron"
    ],
    "aircraft": [
      "Su-30MKI"
    ],
    "runways": "17/35 · 2,743 m (8,999 ft) · Asphalt/Concrete",
    "runwayList": [
      "17/35 · 2,743 m (8,999 ft) · Asphalt/Concrete"
    ],
    "summary": "Kalaikunda Air Force Station is an Indian Air Force base located in Kharagpur, West Bengal. It was built by the British for the Royal Indian Air Force during World War II, initially designed for B-24 Liberator use. In 1943, it was designated as a B-29 Superfortress Base for the United States Army Air Forces XX Bomber Command, serving as one of four such bases in India.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "EAC Eastern Corridor AD (Akash Sector + SHORAD)",
      "systems": [
        "Akash / Pechora Sector Coverage",
        "Eastern LAC S-400 Axis Shield",
        "Igla-S & L-70 SHORAD"
      ],
      "radars": [
        "Mountain / Valley LLTR Net",
        "IACCS Eastern Air Command"
      ],
      "notes": "Eastern Air Command base supporting LAC logistics/combat operations with regional SAM and point defence."
    }
  },
  {
    "id": "kumbhigram",
    "name": "Kumbhigram AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "EAC",
    "commandFull": "Eastern Air Command",
    "location": "Kumbhirgram / Silchar, Assam",
    "state": "Assam",
    "lat": 24.91306,
    "lng": 92.97861,
    "elevation": 107,
    "elevationFt": 351,
    "icao": "VEKU",
    "iata": "IXS",
    "usage": "Dual",
    "yearBuilt": 1944,
    "squadrons": "22 Wing, No. 110 Helicopter Unit",
    "units": [
      "22 Wing",
      "No. 110 Helicopter Unit"
    ],
    "aircraft": [
      "Mi-8",
      "Transport Staging"
    ],
    "runways": "06/24 · 2,286 m (7,500 ft) · Asphalt",
    "runwayList": [
      "06/24 · 2,286 m (7,500 ft) · Asphalt"
    ],
    "summary": "Silchar Airport, also known historically as RAF Station Kumbhirgram, was built by the British in 1944 and subsequently transferred to the Royal Indian Air Force (RIAF). It operates as a civil enclave airport under the control of the Indian Air Force, with operations managed by both the Indian Air Force and the Airports Authority of India.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "EAC Eastern Corridor AD (Akash Sector + SHORAD)",
      "systems": [
        "Akash / Pechora Sector Coverage",
        "Eastern LAC S-400 Axis Shield",
        "Igla-S & L-70 SHORAD"
      ],
      "radars": [
        "Mountain / Valley LLTR Net",
        "IACCS Eastern Air Command"
      ],
      "notes": "Eastern Air Command base supporting LAC logistics/combat operations with regional SAM and point defence."
    }
  },
  {
    "id": "leh",
    "name": "Leh AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "WAC",
    "commandFull": "Western Air Command",
    "location": "Leh, Ladakh",
    "state": "Ladakh",
    "lat": 34.13583,
    "lng": 77.54528,
    "elevation": 3256,
    "elevationFt": 10682,
    "icao": "VILH",
    "iata": "IXL",
    "usage": "Dual",
    "yearBuilt": 1961,
    "squadrons": "21 Wing, No. 114 Helicopter Unit, No. 130 Helicopter Unit",
    "units": [
      "21 Wing",
      "No. 114 Helicopter Unit",
      "No. 130 Helicopter Unit"
    ],
    "aircraft": [
      "Mi-17",
      "C-130J / Transport Staging"
    ],
    "runways": "07/25 · 2,774 m (9,101 ft) · Asphalt",
    "runwayList": [
      "07/25 · 2,774 m (9,101 ft) · Asphalt"
    ],
    "summary": "Kushok Bakula Rimpochee Airport is a military airfield of the Indian Air Force and also serves as a domestic airport for Leh, Ladakh, India. It was established in 1961 as a military air-strip to support Indian Army troops in Ladakh, facilitating the landing of military transport aircraft such as the Lockheed C-130 Hercules and the Antonov AN-12.",
    "operationalStatus": "Active",
    "status": "ELEVATED_ALERT",
    "airDefence": {
      "tier": "High-Altitude Ladakh AD (S-400 Axis + Akash Prime)",
      "systems": [
        "Akash Prime (High-Altitude Variant)",
        "S-400 Northern Command Axis",
        "QRSAM / Igla-S MANPADS"
      ],
      "radars": [
        "Rajendra High-Altitude 3D Array",
        "Mountain LLTR / IACCS Ladakh Link"
      ],
      "units": [
        "Indian Army 820 Mountain AD Group (XIV Corps)"
      ],
      "notes": "High-altitude (~3,256 m) strategic Ladakh gateway guarded by cold-weather tuned Akash Prime and Northern S-400 coverage."
    }
  },
  {
    "id": "lohegaon",
    "name": "Lohegaon AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "SWAC",
    "commandFull": "South Western Air Command",
    "location": "Lohegaon / Pune, Maharashtra",
    "state": "Maharashtra",
    "lat": 18.58222,
    "lng": 73.91972,
    "elevation": 592,
    "elevationFt": 1942,
    "icao": "VAPO",
    "iata": "PNQ",
    "usage": "Dual",
    "yearBuilt": 1939,
    "squadrons": "2 Wing, No. 20 Squadron, No. 30 Squadron",
    "units": [
      "2 Wing",
      "No. 20 Squadron",
      "No. 30 Squadron"
    ],
    "aircraft": [
      "Su-30MKI"
    ],
    "runways": "10/28 · 2,540 m (8,333 ft) · Asphalt/Concrete",
    "runwayList": [
      "10/28 · 2,540 m (8,333 ft) · Asphalt/Concrete"
    ],
    "summary": "Pune Airport, also known as Lohagaon Air Force Station, is an international airport and Indian Air Force (IAF) base located at Lohagaon, approximately 11 km northeast of Pune, Maharashtra, India. The airport operates as a civil enclave managed by the Airports Authority of India on the western side of the Lohagaon Air Force Station. The airfield was established in 1939 as RAF Poona, providing air security to Mumbai.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "Peninsular Tier-1 Fighter AD (Akash + MR-SAM/Pechora)",
      "systems": [
        "Akash SAM",
        "S-125 Pechora / SHORAD",
        "C-UAS Airfield Protection"
      ],
      "radars": [
        "3D Tactical Control Radar",
        "IACCS SWAC/SAC Interlink"
      ],
      "notes": "Protects Pune's heavy Su-30MKI strike hub and western peninsular airspace."
    }
  },
  {
    "id": "gwalior",
    "name": "Maharajpur AFS",
    "altName": "Gwalior Air Base",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "CAC",
    "commandFull": "Central Air Command",
    "location": "Maharajpur / Gwalior, Madhya Pradesh",
    "state": "Madhya Pradesh",
    "lat": 26.29333,
    "lng": 78.22778,
    "elevation": 188,
    "elevationFt": 617,
    "icao": "VIGR",
    "iata": "GWL",
    "usage": "Dual",
    "yearBuilt": 1940,
    "squadrons": "40 Wing, Multiple squadrons (Mirage-2000 fleet), Tactics and Air Combat Development Establishment (TACDE), No. 1 Squadron, No. 7 Squadron, No. 9 Squadron",
    "units": [
      "40 Wing",
      "Multiple squadrons (Mirage-2000 fleet)",
      "Tactics and Air Combat Development Establishment (TACDE)",
      "No. 1 Squadron",
      "No. 7 Squadron",
      "No. 9 Squadron"
    ],
    "aircraft": [
      "Mirage 2000I/TI"
    ],
    "runways": "06L/24R · 2,743 m (8,999 ft) · Asphalt | 06R/24L · 2,743 m (8,999 ft) · Asphalt",
    "runwayList": [
      "06L/24R · 2,743 m (8,999 ft) · Asphalt",
      "06R/24L · 2,743 m (8,999 ft) · Asphalt"
    ],
    "summary": "Gwalior Airport, also known as Rajmata Vijayaraje Scindia Terminal, is a dual-use airport serving the city of Gwalior, Madhya Pradesh, India. It is located in Maharajpura, 10 km north-east of Gwalior. The airport was initially built by the Royal Air Force (RAF) in 1942 as a training base for pilots during World War II.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "website": "www.aai.aero/en/airports/gwalior",
    "airDefence": {
      "tier": "Central Strategic Hub AD (MR-SAM + Akash + Pechora)",
      "systems": [
        "Barak-8 MR-SAM (100 km)",
        "Akash SAM",
        "Upgraded S-125 Pechora",
        "L-70 SHORAD"
      ],
      "radars": [
        "EL/M-2248 MF-STAR",
        "Rohini / CAC IACCS Node"
      ],
      "units": [
        "IAF 507th Air Defence Squadron"
      ],
      "notes": "Shields Mirage 2000 precision strike fleets and TACDE combat training establishment."
    }
  },
  {
    "id": "makarpura",
    "name": "Makarpura AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "SWAC",
    "commandFull": "South Western Air Command",
    "location": "Harni / Vadodara, Gujarat",
    "state": "Gujarat",
    "lat": 22.32944,
    "lng": 73.21944,
    "elevation": 39,
    "elevationFt": 128,
    "icao": "VABO",
    "iata": "BDQ",
    "usage": "Dual",
    "yearBuilt": 2016,
    "squadrons": "36 Wing, No. 11 Squadron IAF, No. 25 Squadron IAF",
    "units": [
      "36 Wing",
      "No. 11 Squadron IAF",
      "No. 25 Squadron IAF"
    ],
    "aircraft": [
      "Airbus C-295MW",
      "An-32"
    ],
    "runways": "04/22 · 2,469 m (8,100 ft) · Asphalt",
    "runwayList": [
      "04/22 · 2,469 m (8,100 ft) · Asphalt"
    ],
    "summary": "Vadodara Airport is a dual-use facility operating as a customs airport and an Indian Air Force base, serving the city of Vadodara in Gujarat, India. It is situated in the suburb of Harni, northeast of Vadodara. The Indian Air Force maintains a state-of-the-art MRO (Maintenance, Repair, and Overhaul) facility at the base for HS 748 and AN-32 aircraft. The base hosts two transport squadrons under No.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "SWAC Sector AD (Point SAM/SHORAD + IACCS)",
      "systems": [
        "Akash / Pechora Sector Coverage",
        "Regional S-400 Western Desert Shield",
        "L-70 / Anti-Drone Point Defence"
      ],
      "radars": [
        "SWAC LLTR & Gap-Filler Radars",
        "IACCS South Western Air Command"
      ],
      "notes": "South Western Air Command base tied into integrated desert/littoral IACCS radar coverage."
    }
  },
  {
    "id": "missamari",
    "name": "Missamari Army Aviation Station",
    "altName": "Missamari Airforce Station (older/OSM designation)",
    "operator": "Indian Army Aviation Corps",
    "branch": "ARMY",
    "command": "ARMY",
    "commandFull": "Indian Army Aviation Corps (Eastern Command)",
    "location": "Missamari / Sonitpur, Assam",
    "state": "Assam",
    "lat": 26.81864,
    "lng": 92.58961,
    "elevation": 0,
    "usage": "Military only",
    "yearBuilt": 2021,
    "squadrons": "206 Army Aviation Squadron, 351 Army Aviation Squadron, 667 Army Aviation Squadron",
    "units": [
      "206 Army Aviation Squadron",
      "351 Army Aviation Squadron",
      "667 Army Aviation Squadron"
    ],
    "aircraft": [
      "HAL Dhruv",
      "HAL Prachand LCH"
    ],
    "runways": "Army Aviation Heliport / Airfield",
    "runwayList": [
      "Army Aviation Heliport / Airfield"
    ],
    "summary": "Missamari Army Aviation Station (also Missamari Airforce Station (older/OSM designation)) is an active military air base in India, operated by the Indian Army Aviation Corps. Home to the 206 Army Aviation Squadron, the 351 Army Aviation Squadron, the 667 Army Aviation Squadron, flying Dhruv, Prachand.",
    "operationalStatus": "Active",
    "status": "ELEVATED_ALERT",
    "airDefence": {
      "tier": "Army Aviation Tactically Defended Base (Akashteer + SHORAD)",
      "systems": [
        "Akash / QRSAM Corps Umbrella",
        "L-70 Upgraded & Igla-S SHORAD"
      ],
      "radars": [
        "Bharani Low-Level Lightweight Radar",
        "Army Akashteer & IAF IACCS Bridge"
      ],
      "notes": "Army Aviation base protected by Corps Army Air Defence units connected via Project Akashteer."
    }
  },
  {
    "id": "mohanbari",
    "name": "Mohanbari AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "EAC",
    "commandFull": "Eastern Air Command",
    "location": "Mohanbari / Dibrugarh, Assam",
    "state": "Assam",
    "lat": 27.48366,
    "lng": 95.01683,
    "elevation": 110,
    "elevationFt": 361,
    "icao": "VEMN",
    "iata": "DIB",
    "usage": "Dual",
    "yearBuilt": 1950,
    "squadrons": "42 Wing, No. 127 Helicopter Unit, No. 128 Helicopter Unit",
    "units": [
      "42 Wing",
      "No. 127 Helicopter Unit",
      "No. 128 Helicopter Unit"
    ],
    "aircraft": [
      "Mi-17"
    ],
    "runways": "05/23 · 2,291 m (7,516 ft) · Asphalt/Concrete",
    "runwayList": [
      "05/23 · 2,291 m (7,516 ft) · Asphalt/Concrete"
    ],
    "summary": "Dibrugarh Airport, officially known as Dr. Bhupen Hazarika Airport, is a dual-use airport serving the city of Dibrugarh, Assam, India. It is located at Mohanbari, 15 km east of the city center. The airport was established in the early 1950s.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "EAC Eastern Corridor AD (Akash Sector + SHORAD)",
      "systems": [
        "Akash / Pechora Sector Coverage",
        "Eastern LAC S-400 Axis Shield",
        "Igla-S & L-70 SHORAD"
      ],
      "radars": [
        "Mountain / Valley LLTR Net",
        "IACCS Eastern Air Command"
      ],
      "notes": "Eastern Air Command base supporting LAC logistics/combat operations with regional SAM and point defence."
    }
  },
  {
    "id": "mountain-shadow",
    "name": "Mountain Shadow AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "EAC",
    "commandFull": "Eastern Air Command",
    "location": "Guwahati, Assam",
    "state": "Assam",
    "lat": 26.10611,
    "lng": 91.58583,
    "elevation": 49,
    "elevationFt": 161,
    "icao": "VEGT",
    "iata": "GAU",
    "usage": "Dual",
    "yearBuilt": 1958,
    "squadrons": "IAF Transport Staging Node",
    "units": [
      "IAF Transport Staging Node"
    ],
    "aircraft": [
      "Transport & Rotary-Wing Staging"
    ],
    "runways": "02/20 · 3,103 m (10,180 ft) · Asphalt",
    "runwayList": [
      "02/20 · 3,103 m (10,180 ft) · Asphalt"
    ],
    "summary": "Lokpriya Gopinath Bordoloi International Airport, also known as Guwahati Airport, is an international airport serving Guwahati and Dispur in Assam, India. It is the primary airport of Northeast India. Opened in 1958, it also serves as an Indian Air Force base. The airport is managed by the Airports Authority of India, and since February 2019, its ownership has been leased to Adani Group for 50 years.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "EAC Eastern Corridor AD (Akash Sector + SHORAD)",
      "systems": [
        "Akash / Pechora Sector Coverage",
        "Eastern LAC S-400 Axis Shield",
        "Igla-S & L-70 SHORAD"
      ],
      "radars": [
        "Mountain / Valley LLTR Net",
        "IACCS Eastern Air Command"
      ],
      "notes": "Eastern Air Command base supporting LAC logistics/combat operations with regional SAM and point defence."
    }
  },
  {
    "id": "nagpur",
    "name": "Nagpur AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "MC",
    "commandFull": "Maintenance Command",
    "location": "Nagpur, Maharashtra",
    "state": "Maharashtra",
    "lat": 21.09222,
    "lng": 79.04722,
    "elevation": 315,
    "elevationFt": 1033,
    "icao": "VANP",
    "iata": "NAG",
    "usage": "Dual",
    "yearBuilt": 1917,
    "squadrons": "HQ Maintenance Command, 44 Wing, No. 159 Helicopter Unit",
    "units": [
      "HQ Maintenance Command",
      "44 Wing",
      "No. 159 Helicopter Unit"
    ],
    "aircraft": [
      "Mi-17V5",
      "Transport / Maintenance Support"
    ],
    "runways": "14/32 · 3,200 m (10,499 ft) · Asphalt",
    "runwayList": [
      "14/32 · 3,200 m (10,499 ft) · Asphalt"
    ],
    "summary": "Dr. Babasaheb Ambedkar International Airport, also known as Nagpur Air Force Station, is an international airport serving Nagpur, Maharashtra, India. It operates as a dual-use facility, accommodating both civilian and military aviation. The airport was initially commissioned during the First World War in 1917-18 for the Royal Flying Corps (RFC) and Royal Air Force (RAF).",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "MC Base Security & National IACCS Coverage",
      "systems": [
        "Station SHORAD / L-70 & Counter-UAS Point Defence",
        "National IACCS Command Umbrella"
      ],
      "radars": [
        "ATC / Military Surveillance Radar Fusion",
        "National IACCS Backbone"
      ],
      "notes": "Maintenance Command base (Dual) integrated into India's national IACCS radar and air defence reporting grid."
    }
  },
  {
    "id": "nal",
    "name": "Nal-Bikaner AFS",
    "altName": "Bikaner Air Force Station",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "SWAC",
    "commandFull": "South Western Air Command",
    "location": "Nal / Bikaner, Rajasthan",
    "state": "Rajasthan",
    "lat": 28.07056,
    "lng": 73.20694,
    "elevation": 229,
    "elevationFt": 751,
    "icao": "VIBK",
    "iata": "BKB",
    "usage": "Dual",
    "yearBuilt": 1964,
    "squadrons": "46 Wing, No.3 IAF",
    "units": [
      "46 Wing",
      "No.3 IAF"
    ],
    "aircraft": [
      "HAL Tejas Mk1A",
      "MiG-21 Bison (Legacy)"
    ],
    "runways": "05/23 · 2,731 m (8,960 ft) · Asphalt",
    "runwayList": [
      "05/23 · 2,731 m (8,960 ft) · Asphalt"
    ],
    "summary": "Nal Air Force Station, also known as Bikaner Air Force Station, is a dual-use facility serving as an Indian Air Force Station and a domestic airport for Bikaner, Rajasthan, India. Located at Nal, 13 km west of the city, the airfield was built and became operationally ready for the Indian Air Force by 1964.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "SWAC Sector AD (Point SAM/SHORAD + IACCS)",
      "systems": [
        "Akash / Pechora Sector Coverage",
        "Regional S-400 Western Desert Shield",
        "L-70 / Anti-Drone Point Defence"
      ],
      "radars": [
        "SWAC LLTR & Gap-Filler Radars",
        "IACCS South Western Air Command"
      ],
      "notes": "South Western Air Command base tied into integrated desert/littoral IACCS radar coverage."
    }
  },
  {
    "id": "naliya",
    "name": "Naliya AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "SWAC",
    "commandFull": "South Western Air Command",
    "location": "Naliya / Kutch, Gujarat",
    "state": "Gujarat",
    "lat": 23.22,
    "lng": 68.9,
    "elevation": 21,
    "elevationFt": 69,
    "icao": "VANY",
    "usage": "Military only",
    "yearBuilt": 1974,
    "squadrons": "49 Wing, No. 18 Squadron IAF, No. 3004 Squadron",
    "units": [
      "49 Wing",
      "No. 18 Squadron IAF",
      "No. 3004 Squadron"
    ],
    "aircraft": [
      "HAL Tejas Mk1",
      "IAI Heron UAV"
    ],
    "runways": "06/24 · 2,743 m (8,999 ft) · Concrete",
    "runwayList": [
      "06/24 · 2,743 m (8,999 ft) · Concrete"
    ],
    "summary": "Naliya Air Force Station is a military air base operated by the Indian Air Force (IAF), located in Naliya, Gujarat, India. It is situated approximately 90 km from Sir Creek, which borders Pakistan, and also about 90 km from Bhuj. The air base lies on National Highway 41. Historically, it was home to No. 101 Squadron IAF, which relocated in May 2024. The base was upgraded to the 49th Wing in 2009. As of September 2024, No.",
    "operationalStatus": "Active",
    "status": "ELEVATED_ALERT",
    "airDefence": {
      "tier": "Forward Littoral AD (Arudhra 4D Radar + Akash + SPYDER)",
      "systems": [
        "Akash 1S SAM",
        "SPYDER QR-SAM",
        "SHORAD / Counter-UAS"
      ],
      "radars": [
        "Arudhra 4D AESA Maritime-Air Radar",
        "IACCS Node Bravo (Gujarat)"
      ],
      "notes": "India's westernmost littoral airbase and major AESA radar surveillance site covering northern Arabian Sea approaches."
    }
  },
  {
    "id": "ojhar",
    "name": "Ojhar AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "MC",
    "commandFull": "Maintenance Command",
    "location": "Ozar / Nashik, Maharashtra",
    "state": "Maharashtra",
    "lat": 20.11944,
    "lng": 73.91361,
    "elevation": 608,
    "elevationFt": 1995,
    "icao": "VAOZ",
    "iata": "ISK",
    "usage": "Dual",
    "yearBuilt": 1964,
    "squadrons": "HAL Aircraft Division, 11 Base Repair Depot",
    "units": [
      "HAL Aircraft Division",
      "11 Base Repair Depot"
    ],
    "aircraft": [
      "Su-30MKI (MRO/HAL)",
      "MiG-29 (MRO)"
    ],
    "runways": "09/27 · 3,000 m (9,843 ft) · Asphalt/Concrete",
    "runwayList": [
      "09/27 · 3,000 m (9,843 ft) · Asphalt/Concrete"
    ],
    "summary": "Nashik International Airport, also known as Ozar Airport, is an airport and Indian Air Force base located at Ozar, 20 km northeast of Nashik, Maharashtra, India. It was built in 1964 and is owned by Hindustan Aeronautics Limited (HAL). HAL primarily uses the airport for the development, testing, and construction of aircraft for the Indian Armed Forces.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "MC Base Security & National IACCS Coverage",
      "systems": [
        "Station SHORAD / L-70 & Counter-UAS Point Defence",
        "National IACCS Command Umbrella"
      ],
      "radars": [
        "ATC / Military Surveillance Radar Fusion",
        "National IACCS Backbone"
      ],
      "notes": "Maintenance Command base (Dual) integrated into India's national IACCS radar and air defence reporting grid."
    }
  },
  {
    "id": "palam",
    "name": "Palam AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "WAC",
    "commandFull": "Western Air Command",
    "location": "Palam / New Delhi, Delhi",
    "state": "Delhi",
    "lat": 28.56861,
    "lng": 77.11222,
    "elevation": 237,
    "elevationFt": 778,
    "icao": "VIDP",
    "iata": "DEL",
    "usage": "Dual",
    "yearBuilt": 1962,
    "squadrons": "3 Wing, HQ Western Air Command, No. 41 Squadron, Air Headquarters Communication Squadron",
    "units": [
      "3 Wing",
      "HQ Western Air Command",
      "No. 41 Squadron",
      "Air Headquarters Communication Squadron"
    ],
    "aircraft": [
      "HS 748",
      "Boeing 737 BBJ",
      "Mi-17V5"
    ],
    "runways": "09/27 · 2,816 m (9,239 ft) · Asphalt | 10/28 · 3,810 m (12,500 ft) · Asphalt | 11R/29L · 4,430 m (14,534 ft) · Asphalt | 11L/29R · 4,400 m (14,436 ft) · Asphalt",
    "runwayList": [
      "09/27 · 2,816 m (9,239 ft) · Asphalt",
      "10/28 · 3,810 m (12,500 ft) · Asphalt",
      "11R/29L · 4,430 m (14,534 ft) · Asphalt",
      "11L/29R · 4,400 m (14,436 ft) · Asphalt"
    ],
    "summary": "Indira Gandhi International Airport, also known historically as Palam Airport, is the primary international airport serving New Delhi, India. It was originally established by the British Raj as a base for the Royal Indian Air Force during World War II to support Allied military operations in Asia. After Indian Independence, the airport was taken over by the Indian Air Force.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "National Capital Inner Ring (S-400 + Akash + BMD Link)",
      "systems": [
        "Akash Prime SAM (NCR Ring)",
        "S-400 Triumf (NCR Umbrella)",
        "Counter-UAS & SHORAD Point Defence"
      ],
      "radars": [
        "Swordfish LRTR (NCR)",
        "Rohini 3D & Civil-Mil ATC Fusion",
        "IACCS Central Command Hub"
      ],
      "units": [
        "IAF Akash NCR Defence Flight"
      ],
      "notes": "VIP & strategic airlift hub protected within the overlapping NCR air defence umbrella."
    }
  },
  {
    "id": "panagarh",
    "name": "Panagarh AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "EAC",
    "commandFull": "Eastern Air Command",
    "location": "Panagarh (AFS Arjan Singh), West Bengal",
    "state": "West Bengal",
    "lat": 23.47444,
    "lng": 87.4275,
    "elevation": 73,
    "elevationFt": 240,
    "icao": "VEPH",
    "usage": "Military only",
    "yearBuilt": 1942,
    "squadrons": "62 Signal Unit, No. 87 Squadron",
    "units": [
      "62 Signal Unit",
      "No. 87 Squadron"
    ],
    "aircraft": [
      "C-130J Super Hercules"
    ],
    "runways": "15/33 · 2,743 m (8,999 ft) · Asphalt/Concrete",
    "runwayList": [
      "15/33 · 2,743 m (8,999 ft) · Asphalt/Concrete"
    ],
    "summary": "Air Force Station Arjan Singh, formerly Panagarh Airport, is an Indian Air Force base located near Panagarh, West Bengal, India. It operates under the Eastern Air Command. During World War II, from 1942 to 1945, it served as a supply transport airfield for the United States Army Air Forces Tenth Air Force and as a repair and maintenance depot for B-24 Liberator heavy bombers by Air Technical Service Command.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "EAC Eastern Corridor AD (Akash Sector + SHORAD)",
      "systems": [
        "Akash / Pechora Sector Coverage",
        "Eastern LAC S-400 Axis Shield",
        "Igla-S & L-70 SHORAD"
      ],
      "radars": [
        "Mountain / Valley LLTR Net",
        "IACCS Eastern Air Command"
      ],
      "notes": "Eastern Air Command base supporting LAC logistics/combat operations with regional SAM and point defence."
    }
  },
  {
    "id": "pathankot",
    "name": "Pathankot AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "WAC",
    "commandFull": "Western Air Command",
    "location": "Pathankot, Punjab",
    "state": "Punjab",
    "lat": 32.23361,
    "lng": 75.63444,
    "elevation": 310,
    "elevationFt": 1017,
    "icao": "VIPK",
    "iata": "IXP",
    "usage": "Dual",
    "yearBuilt": 2006,
    "squadrons": "18 Wing, No. 125 Helicopter Squadron, No. 137 Helicopter Squadron",
    "units": [
      "18 Wing",
      "No. 125 Helicopter Squadron",
      "No. 137 Helicopter Squadron"
    ],
    "aircraft": [
      "AH-64E Apache"
    ],
    "runways": "01/19 · 2,734 m (8,970 ft) · Asphalt",
    "runwayList": [
      "01/19 · 2,734 m (8,970 ft) · Asphalt"
    ],
    "summary": "Pathankot Airport, also known as Pathankot Air Force Station, is a regional airport located 3 km from Pathankot, Punjab, India. It was inaugurated on 21 November 2006 and serves domestic flights. The airport is owned by the Government of India and operated by the Airports Authority of India. The Pathankot Air Force Station, which is part of the Indian Air Force's Western Air Command, shares the main airport's runway.",
    "operationalStatus": "Active",
    "status": "ELEVATED_ALERT",
    "website": "www.aai.aero/en/airports/pathankot",
    "airDefence": {
      "tier": "Multi-Layered Forward AD (S-400 Sector + Akash + SHORAD)",
      "systems": [
        "Akash Prime SAM (30-45 km)",
        "S-400 Punjab Sector Umbrella",
        "SPYDER / OSA-AK-M",
        "L-70 & Igla-S SHORAD"
      ],
      "radars": [
        "Rajendra 3D Phased Array",
        "Arudhra / LLTR Mountain Gap-Filler",
        "IACCS & Akashteer Link"
      ],
      "units": [
        "Indian Army 416 Air Defence Brigade (IX Corps)",
        "IAF Point Defence Flight"
      ],
      "notes": "Co-located IX Corps and IAF forward helicopter/fighter hub near the international border with joint IAF-Army AD protection."
    }
  },
  {
    "id": "phalodi",
    "name": "Phalodi AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "SWAC",
    "commandFull": "South Western Air Command",
    "location": "Phalodi, Rajasthan",
    "state": "Rajasthan",
    "lat": 27.1063,
    "lng": 72.21236,
    "elevation": 238,
    "elevationFt": 781,
    "icao": "VIPX",
    "usage": "Military only",
    "yearBuilt": 2010,
    "squadrons": "35 Wing, Squadron No. 2415 Air Defence Corps, No. 158 Helicopter Unit",
    "units": [
      "35 Wing",
      "Squadron No. 2415 Air Defence Corps",
      "No. 158 Helicopter Unit"
    ],
    "aircraft": [
      "Mi-17V5",
      "Akash SAM Air Defence"
    ],
    "runways": "11/29 · 1,087 m (3,566 ft) · Concrete",
    "runwayList": [
      "11/29 · 1,087 m (3,566 ft) · Concrete"
    ],
    "summary": "Phalodi Air Force Station, operated by the Indian Air Force, is located in Phalodi, Jodhpur, Rajasthan, India. It was commissioned in 2010, becoming the sixth Air Force Station in Rajasthan. The base is situated approximately 100 km from the international border with Pakistan, positioned between the Jaisalmer and Jodhpur airbases of the IAF.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "Dedicated AD Base (Akash SAM + S-400 Desert Umbrella)",
      "systems": [
        "Akash SAM",
        "S-400 Desert Sector Umbrella",
        "Point-Defence SHORAD / C-UAS"
      ],
      "radars": [
        "Rajendra 3D Phased Array",
        "IACCS Desert Surveillance Grid"
      ],
      "units": [
        "Squadron No. 2415 Air Defence Corps"
      ],
      "notes": "Thar desert airbase hosting Squadron No. 2415 Air Defence units alongside forward operational detachments."
    }
  },
  {
    "id": "porbandar-nae",
    "name": "Porbandar Naval Air Enclave",
    "altName": "Porbandar Airport",
    "operator": "Indian Naval Air Arm",
    "branch": "NAVY",
    "command": "WNC",
    "commandFull": "Western Naval Command / ICG",
    "location": "Porbandar, Gujarat",
    "state": "Gujarat",
    "lat": 21.64861,
    "lng": 69.65722,
    "elevation": 7,
    "elevationFt": 23,
    "icao": "VAPR",
    "iata": "PBD",
    "usage": "Dual",
    "squadrons": "INAS 343, CGAS 746, CGAS 835 (Indian Coast Guard)",
    "units": [
      "INAS 343",
      "CGAS 746",
      "CGAS 835 (Indian Coast Guard)"
    ],
    "aircraft": [
      "HAL Dhruv",
      "Dornier 228"
    ],
    "runways": "09/27 · 1,372 m (4,501 ft) · Asphalt",
    "runwayList": [
      "09/27 · 1,372 m (4,501 ft) · Asphalt"
    ],
    "summary": "Porbandar Naval Air Enclave (also Porbandar Airport; ICAO VAPR) is an active joint civil-military airfield in India, operated by the Indian Naval Air Arm. It has 1 runway (1,372 m). Home to INAS 343, CGAS 746, CGAS 835 (Indian Coast Guard), flying Dhruv.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "Naval Air Station AD (Point SAM/SHORAD + Coastal Radar)",
      "systems": [
        "Barak / VL-SRSAM Naval Shield (Harbour & Fleet Coverage)",
        "SHORAD & Counter-UAS Point Defence"
      ],
      "radars": [
        "Coastal Surveillance Radar Network",
        "IACCS - Indian Navy Trigun / MDA Link"
      ],
      "notes": "Naval aviation facility (WNC) guarded by point-defence SHORAD and networked with coastal naval and IACCS sensors."
    }
  },
  {
    "id": "port-blair",
    "name": "Port Blair AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "SAC",
    "commandFull": "Southern Air Command / ANC",
    "location": "Port Blair, Andaman & Nicobar Islands",
    "state": "Andaman & Nicobar Islands",
    "lat": 11.64111,
    "lng": 92.72972,
    "elevation": 4,
    "elevationFt": 13,
    "icao": "VOPB",
    "iata": "IXZ",
    "usage": "Dual",
    "yearBuilt": 2000,
    "squadrons": "INS Utkrosh, No. 19 Squadron",
    "units": [
      "INS Utkrosh",
      "No. 19 Squadron"
    ],
    "aircraft": [
      "Dornier 228"
    ],
    "runways": "04/22 · 3,290 m (10,794 ft) · Asphalt",
    "runwayList": [
      "04/22 · 3,290 m (10,794 ft) · Asphalt"
    ],
    "summary": "Veer Savarkar International Airport, formerly known as Port Blair Airport, is an international airport located 2 km south of Port Blair, India. It serves as the primary airport for the Andaman and Nicobar Islands. The airport operates as a civil enclave, sharing airside facilities with INS Utkrosh of the Indian Navy.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "SAC Peninsular / Maritime AD (Point SAM/SHORAD + IACCS)",
      "systems": [
        "Akash / SHORAD Point Defence",
        "Anti-Drone & Island/Coastal Air Defence"
      ],
      "radars": [
        "3D Coastal Surveillance Radars",
        "IACCS Southern Air Command"
      ],
      "notes": "Southern Air Command hub protecting peninsular and island air corridors."
    }
  },
  {
    "id": "purnea",
    "name": "Purnea AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "EAC",
    "commandFull": "Eastern Air Command",
    "location": "Purnea, Bihar",
    "state": "Bihar",
    "lat": 25.75972,
    "lng": 87.41,
    "elevation": 39,
    "elevationFt": 128,
    "icao": "VEPU",
    "usage": "Military only",
    "yearBuilt": 1962,
    "squadrons": "14FBSU",
    "units": [
      "14FBSU"
    ],
    "aircraft": [
      "Forward Base Support / Staging"
    ],
    "runways": "09/27 · 2,652 m (8,701 ft) · Concrete",
    "runwayList": [
      "09/27 · 2,652 m (8,701 ft) · Concrete"
    ],
    "summary": "Purnea AFS (ICAO VEPU) is an active military air base in India, operated by the Indian Air Force. It has 1 runway (2,652 m). Home to the 14FBSU.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "EAC Eastern Corridor AD (Akash Sector + SHORAD)",
      "systems": [
        "Akash / Pechora Sector Coverage",
        "Eastern LAC S-400 Axis Shield",
        "Igla-S & L-70 SHORAD"
      ],
      "radars": [
        "Mountain / Valley LLTR Net",
        "IACCS Eastern Air Command"
      ],
      "notes": "Eastern Air Command base supporting LAC logistics/combat operations with regional SAM and point defence."
    }
  },
  {
    "id": "salua",
    "name": "Salua AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "EAC",
    "commandFull": "Eastern Air Command",
    "location": "Salua / Kharagpur, West Bengal",
    "state": "West Bengal",
    "lat": 22.27278,
    "lng": 87.28944,
    "elevation": 0,
    "usage": "Military only",
    "yearBuilt": 1942,
    "squadrons": "IAF Radar Station",
    "units": [
      "IAF Radar Station"
    ],
    "aircraft": [
      "Radar & Air Surveillance Station"
    ],
    "runways": "Radar & Air Surveillance Station (No active runway)",
    "runwayList": [
      "Radar & Air Surveillance Station (No active runway)"
    ],
    "summary": "Air Force Station Salua is an Indian Air Force Station located in Kharagpur, Paschim Medinipur district, West Bengal, India. It is situated on State Highway 5, 7 km from IIT Kharagpur. Historically, it served as a World War II air base, utilized by the 317th Airlift Squadron of the US Air Force and functioning as the initial base of operations for B-29 Superfortresses, specifically units of the 58th Bomb Wing.",
    "operationalStatus": "Active",
    "status": "STANDBY",
    "airDefence": {
      "tier": "Dedicated ADGES / IACCS Radar Station",
      "systems": [
        "Stationary Point-Defence SHORAD / L-70",
        "Ground-to-Air AD Direction Hub"
      ],
      "radars": [
        "Master Control & High-Power Static Surveillance Radars",
        "ADGES / IACCS Eastern Backbone"
      ],
      "units": [
        "IAF Radar & Air Defence Direction Station"
      ],
      "notes": "Non-flying radar & AD control station feeding eastern air picture into IACCS."
    }
  },
  {
    "id": "sarsawa",
    "name": "Sarsawa AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "WAC",
    "commandFull": "Western Air Command",
    "location": "Sarsawa / Saharanpur, Uttar Pradesh",
    "state": "Uttar Pradesh",
    "lat": 29.99417,
    "lng": 77.42417,
    "elevation": 272,
    "elevationFt": 892,
    "icao": "VISP",
    "iata": "SWN",
    "usage": "Dual",
    "yearBuilt": 1964,
    "squadrons": "30 Wing, Special Group, No. 152 Helicopter Unit",
    "units": [
      "30 Wing",
      "Special Group",
      "No. 152 Helicopter Unit"
    ],
    "aircraft": [
      "Mi-17",
      "MQ-9B Drone (Upgrading)"
    ],
    "runways": "09/27 · 2,743 m (8,999 ft) · Concrete",
    "runwayList": [
      "09/27 · 2,743 m (8,999 ft) · Concrete"
    ],
    "summary": "Sarsawa Air Force Station is an air base located approximately 12 km from Saharanpur City, Uttar Pradesh, India, and 17 km from Yamunanagar, Haryana, India. It belongs to the Western Air Command and is operated by the Indian Air Force. While primarily a military facility, it also handles civilian flights for VIP transport to Yamunanagar and Saharanpur. The air force station serves as the headquarters for the Special Group.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "WAC Forward Layered AD (Pechora / SHORAD + IACCS)",
      "systems": [
        "Upgraded S-125 Pechora / Akash Detachment",
        "Regional S-400 WAC Coverage",
        "L-70 / Counter-UAS Point Defence"
      ],
      "radars": [
        "Rohini 3D / LLTR Western Sensor Net",
        "IACCS Western Air Command"
      ],
      "notes": "Western Air Command base covered under regional S-400/IACCS surveillance and local point defence (Dual airfield)."
    }
  },
  {
    "id": "sirsa",
    "name": "Sirsa AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "WAC",
    "commandFull": "Western Air Command",
    "location": "Sirsa, Haryana",
    "state": "Haryana",
    "lat": 29.56167,
    "lng": 75.00583,
    "elevation": 198,
    "elevationFt": 650,
    "icao": "VISA",
    "usage": "Military only",
    "yearBuilt": 1964,
    "squadrons": "45 Wing, No. 21 Squadron IAF, No. 15 Squadron IAF",
    "units": [
      "45 Wing",
      "No. 21 Squadron IAF",
      "No. 15 Squadron IAF"
    ],
    "aircraft": [
      "Su-30MKI",
      "S-400 Air Defence"
    ],
    "runways": "05/23 · 2,739 m (8,986 ft) · Asphalt/Concrete",
    "runwayList": [
      "05/23 · 2,739 m (8,986 ft) · Asphalt/Concrete"
    ],
    "summary": "Sirsa Air Force Station is an Indian Air Force base located in Sirsa, Haryana, India, operating under the Western Air Command. The base was established in 1964. During the Indo-Pakistani War of 1971, the Pakistan Air Force launched a pre-emptive raid on Sirsa station, which caused only pothole damage to the runway, quickly repaired.",
    "operationalStatus": "Active",
    "status": "ELEVATED_ALERT",
    "airDefence": {
      "tier": "Frontline Multi-Layered (S-400 + QR-SAM + SHORAD)",
      "systems": [
        "S-400 Triumf Air Defence",
        "SPYDER SR/MR QR-SAM",
        "Upgraded S-125 Pechora",
        "OSA-AK-M / C-UAS"
      ],
      "radars": [
        "Long-Range Acquisition Radar (S-400)",
        "Tactical 3D Surveillance Radar",
        "IACCS Western Air Command Net"
      ],
      "units": [
        "Western Sector S-400 & Guided Weapon Detachments"
      ],
      "notes": "Key Haryana frontline base facing Rajasthan-Punjab approach corridors with rapid-reaction and long-range SAM layers."
    }
  },
  {
    "id": "srinagar",
    "name": "Srinagar AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "WAC",
    "commandFull": "Western Air Command",
    "location": "Srinagar, Jammu & Kashmir",
    "state": "Jammu & Kashmir",
    "lat": 33.98714,
    "lng": 74.77425,
    "elevation": 1655,
    "elevationFt": 5430,
    "icao": "VISR",
    "iata": "SXR",
    "usage": "Dual",
    "yearBuilt": 1947,
    "squadrons": "1 Wing, No. 223 Squadron, No. 154 Helicopter Unit",
    "units": [
      "1 Wing",
      "No. 223 Squadron",
      "No. 154 Helicopter Unit"
    ],
    "aircraft": [
      "MiG-29UPG",
      "Mi-17"
    ],
    "runways": "13/31 · 3,685 m (12,090 ft) · Asphalt",
    "runwayList": [
      "13/31 · 3,685 m (12,090 ft) · Asphalt"
    ],
    "summary": "Srinagar International Airport, also known as Sheikh Ul Alam International Airport, serves Srinagar, the summer capital of the Indian union territory of Jammu and Kashmir. The airport is owned by the Indian Air Force, with the Airports Authority of India operating a civil enclave. It was established by the Indian Air Force in 1947. During the Indo-Pakistani War of 1947, the airport facilitated an airlift of Indian army troops.",
    "operationalStatus": "Active",
    "status": "ELEVATED_ALERT",
    "website": "www.aai.aero/en/airports/srinagar",
    "airDefence": {
      "tier": "Kashmir Valley AD (Akash Prime + SPYDER + SHORAD)",
      "systems": [
        "Akash Prime SAM",
        "SPYDER QR-SAM",
        "Igla-S & L-70 Counter-UAS"
      ],
      "radars": [
        "Rohini / Rajendra 3D Radars",
        "Valley Gap-Filler LLTR",
        "IACCS WAC Grid"
      ],
      "units": [
        "IAF Akash Air Defence Flight (XV Corps Axis)"
      ],
      "notes": "Defends MiG-29UPG Valley interceptors and XV Chinar Corps air bridge."
    }
  },
  {
    "id": "sulur",
    "name": "Sulur AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "SAC",
    "commandFull": "Southern Air Command",
    "location": "Sulur / Coimbatore, Tamil Nadu",
    "state": "Tamil Nadu",
    "lat": 11.01361,
    "lng": 77.15972,
    "elevation": 381,
    "elevationFt": 1250,
    "icao": "VOSX",
    "usage": "Military only",
    "yearBuilt": 1942,
    "squadrons": "No. 5 Base Repair Depot, No. 43 Wing, No. 33 Squadron, No. 45 Squadron, No. 109 Helicopter Unit, No. 151 Helicopter Unit",
    "units": [
      "No. 5 Base Repair Depot",
      "No. 43 Wing",
      "No. 33 Squadron",
      "No. 45 Squadron",
      "No. 109 Helicopter Unit",
      "No. 151 Helicopter Unit"
    ],
    "aircraft": [
      "HAL Tejas Mk1",
      "An-32",
      "Mi-17"
    ],
    "runways": "05/23 · 2,516 m (8,255 ft) · Asphalt",
    "runwayList": [
      "05/23 · 2,516 m (8,255 ft) · Asphalt"
    ],
    "summary": "Sulur AFS (ICAO VOSX) is an active military air base in India, operated by the Indian Air Force. It has 1 runway (2,516 m). Home to No. 43 Wing, No. 33 Squadron, No. 45 Squadron, No. 109 Helicopter Unit and 1 other unit, flying An-32 Cline, Tejas, Mi-17 Hip-H.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "SAC Peninsular / Maritime AD (Point SAM/SHORAD + IACCS)",
      "systems": [
        "Akash / SHORAD Point Defence",
        "Anti-Drone & Island/Coastal Air Defence"
      ],
      "radars": [
        "3D Coastal Surveillance Radars",
        "IACCS Southern Air Command"
      ],
      "notes": "Southern Air Command hub protecting peninsular and island air corridors."
    }
  },
  {
    "id": "suratgarh",
    "name": "Suratgarh AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "SWAC",
    "commandFull": "South Western Air Command",
    "location": "Suratgarh, Rajasthan",
    "state": "Rajasthan",
    "lat": 29.38778,
    "lng": 73.90389,
    "elevation": 169,
    "elevationFt": 554,
    "usage": "Military only",
    "squadrons": "31 Wing, No. 104 Helicopter Squadron, No. 155 Helicopter Unit",
    "units": [
      "31 Wing",
      "No. 104 Helicopter Squadron",
      "No. 155 Helicopter Unit"
    ],
    "aircraft": [
      "Mi-35M Hind",
      "MiG-21 Bison (Legacy)"
    ],
    "runways": "05/23 · 2,740 m (8,990 ft) · Concrete",
    "runwayList": [
      "05/23 · 2,740 m (8,990 ft) · Concrete"
    ],
    "summary": "Suratgarh Air Force Station is a military air base operated by the Indian Air Force (IAF). It is located in Suratgarh, Sri Ganganagar, Rajasthan, India. The air force station primarily operates the MiG 21 Bison aircraft. It features one concrete runway.",
    "operationalStatus": "Active",
    "status": "ELEVATED_ALERT",
    "airDefence": {
      "tier": "SWAC Sector AD (Point SAM/SHORAD + IACCS)",
      "systems": [
        "Akash / Pechora Sector Coverage",
        "Regional S-400 Western Desert Shield",
        "L-70 / Anti-Drone Point Defence"
      ],
      "radars": [
        "SWAC LLTR & Gap-Filler Radars",
        "IACCS South Western Air Command"
      ],
      "notes": "South Western Air Command base tied into integrated desert/littoral IACCS radar coverage."
    }
  },
  {
    "id": "tambaram",
    "name": "Tambaram AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "TC",
    "commandFull": "Training Command",
    "location": "Tambaram / Chennai, Tamil Nadu",
    "state": "Tamil Nadu",
    "lat": 12.90694,
    "lng": 80.12111,
    "elevation": 27,
    "elevationFt": 89,
    "icao": "VOTX",
    "usage": "Military only",
    "yearBuilt": 1942,
    "squadrons": "Flying Instructors School, An-32 transport squadron",
    "units": [
      "Flying Instructors School",
      "An-32 transport squadron"
    ],
    "aircraft": [
      "Pilatus PC-7 Mk II",
      "An-32",
      "Kiran Mk I/II",
      "HAL Chetak / Cheetah"
    ],
    "runways": "05/23 · 1,513 m (4,964 ft) · Asphalt | 12/30 · 1,818 m (5,965 ft) · Asphalt",
    "runwayList": [
      "05/23 · 1,513 m (4,964 ft) · Asphalt",
      "12/30 · 1,818 m (5,965 ft) · Asphalt"
    ],
    "summary": "Tambaram Air Force Station is an Indian Air Force airfield located in Tambaram, Chennai, Tamil Nadu, India. It originated as RAF Station Tambaram during the British India period and was subsequently designated Tambaram Air Force Station after the British departed. The station's primary role is the training of pilots as Qualified Flying Instructors and providing mechanical training for airmen.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "TC Base Security & National IACCS Coverage",
      "systems": [
        "Station SHORAD / L-70 & Counter-UAS Point Defence",
        "National IACCS Command Umbrella"
      ],
      "radars": [
        "ATC / Military Surveillance Radar Fusion",
        "National IACCS Backbone"
      ],
      "notes": "Training Command base (Military only) integrated into India's national IACCS radar and air defence reporting grid."
    }
  },
  {
    "id": "tawang",
    "name": "Tawang AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "EAC",
    "commandFull": "Eastern Air Command",
    "location": "Tawang, Arunachal Pradesh",
    "state": "Arunachal Pradesh",
    "lat": 27.58861,
    "lng": 91.87778,
    "elevation": 2669,
    "elevationFt": 8757,
    "icao": "VETW",
    "usage": "Dual",
    "squadrons": "Tawang ALG & Heliport",
    "units": [
      "Tawang ALG & Heliport"
    ],
    "aircraft": [
      "C-130J Super Hercules",
      "Mi-17",
      "HAL Dhruv"
    ],
    "runways": "ALG / Heliport (C-130J & Helicopter Capable)",
    "runwayList": [
      "ALG / Heliport (C-130J & Helicopter Capable)"
    ],
    "summary": "Tawang Air Force Station is located in Tawang, Arunachal Pradesh, India. It functions as a heliport and an Advanced Landing Ground (ALG) for fixed-wing aircraft. The base is operated by the Indian Air Force (IAF) and is capable of handling transport aircraft such as the Lockheed Martin C-130J Super Hercules. The establishment of Tawang AFS was driven by border security requirements along India's northeastern frontier with China.",
    "operationalStatus": "Active",
    "status": "ELEVATED_ALERT",
    "airDefence": {
      "tier": "EAC Eastern Corridor AD (Akash Sector + SHORAD)",
      "systems": [
        "Akash / Pechora Sector Coverage",
        "Eastern LAC S-400 Axis Shield",
        "Igla-S & L-70 SHORAD"
      ],
      "radars": [
        "Mountain / Valley LLTR Net",
        "IACCS Eastern Air Command"
      ],
      "notes": "Eastern Air Command base supporting LAC logistics/combat operations with regional SAM and point defence."
    }
  },
  {
    "id": "tezpur",
    "name": "Tezpur AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "EAC",
    "commandFull": "Eastern Air Command",
    "location": "Tezpur, Assam",
    "state": "Assam",
    "lat": 26.71222,
    "lng": 92.78722,
    "elevation": 73,
    "elevationFt": 240,
    "icao": "VETZ",
    "iata": "TEZ",
    "usage": "Dual",
    "yearBuilt": 1942,
    "squadrons": "11 Wing, No. 2 Squadron \"Winged Arrows\", No. 106 Squadron \"Lynx\", No. 115 Helicopter Unit",
    "units": [
      "11 Wing",
      "No. 2 Squadron \"Winged Arrows\"",
      "No. 106 Squadron \"Lynx\"",
      "No. 115 Helicopter Unit"
    ],
    "aircraft": [
      "Su-30MKI",
      "HAL Dhruv"
    ],
    "runways": "05/23 · 2,746 m (9,009 ft) · Asphalt",
    "runwayList": [
      "05/23 · 2,746 m (9,009 ft) · Asphalt"
    ],
    "summary": "Tezpur AFS (ICAO VETZ) is an active joint civil-military airfield in India, operated by the Indian Air Force. It has 1 runway (2,746 m). Home to No. 2 Squadron \"Winged Arrows\", No. 106 Squadron \"Lynx\", No. 115 Helicopter Unit.",
    "operationalStatus": "Active",
    "status": "ELEVATED_ALERT",
    "website": "www.aai.aero/en/airports/tezpur",
    "airDefence": {
      "tier": "Eastern Frontline AD (MR-SAM + Akash + Pechora)",
      "systems": [
        "Barak-8 MR-SAM (100 km)",
        "Akash SAM",
        "Upgraded Pechora / SHORAD"
      ],
      "radars": [
        "EL/M-2248 MF-STAR",
        "Rajendra 3D Array",
        "IACCS Eastern Air Command"
      ],
      "units": [
        "IAF 506th Air Defence Squadron"
      ],
      "notes": "Co-located with IV Gajraj Corps protecting Su-30MKI air superiority wings opposite Arunachal LAC."
    }
  },
  {
    "id": "thanjavur",
    "name": "Thanjavur AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "SAC",
    "commandFull": "Southern Air Command",
    "location": "Thanjavur, Tamil Nadu",
    "state": "Tamil Nadu",
    "lat": 10.72222,
    "lng": 79.10139,
    "elevation": 77,
    "elevationFt": 253,
    "icao": "VOTJ",
    "iata": "TJV",
    "usage": "Military only",
    "yearBuilt": 1940,
    "squadrons": "47 Wing, No. 222 Squadron, Helicopter Unit, No. 131 Helicopter Flight",
    "units": [
      "47 Wing",
      "No. 222 Squadron",
      "Helicopter Unit",
      "No. 131 Helicopter Flight"
    ],
    "aircraft": [
      "Su-30MKI (BrahMos-A)",
      "HAL Chetak"
    ],
    "runways": "07/25 · 1,731 m (5,679 ft) · Concrete | 14/32 · 1,450 m (4,757 ft) · Concrete",
    "runwayList": [
      "07/25 · 1,731 m (5,679 ft) · Concrete",
      "14/32 · 1,450 m (4,757 ft) · Concrete"
    ],
    "summary": "Thanjavur Air Force Station is an Indian Air Force base located in Pilaiyarpatti, Thanjavur, Tamil Nadu, India. The airfield was constructed in 1940 by the Royal Indian Air Force (RAAF) during World War II, serving as a base for various aircraft types. After India's independence, the airfield was transferred to the Government of India for civilian use and later came under the Airports Authority of India (AAI).",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "SAC Peninsular / Maritime AD (Point SAM/SHORAD + IACCS)",
      "systems": [
        "Akash / SHORAD Point Defence",
        "Anti-Drone & Island/Coastal Air Defence"
      ],
      "radars": [
        "3D Coastal Surveillance Radars",
        "IACCS Southern Air Command"
      ],
      "notes": "Southern Air Command hub protecting peninsular and island air corridors."
    }
  },
  {
    "id": "thiruvananthapuram",
    "name": "Thiruvananthapuram AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "SAC",
    "commandFull": "Southern Air Command",
    "location": "Thiruvananthapuram, Kerala",
    "state": "Kerala",
    "lat": 8.48,
    "lng": 76.92,
    "elevation": 4,
    "elevationFt": 13,
    "icao": "VOTV",
    "iata": "TRV",
    "usage": "Dual",
    "yearBuilt": 1932,
    "squadrons": "HQ Southern Air Command, Southern Air Command (India), Indian Coast Guard",
    "units": [
      "HQ Southern Air Command",
      "Southern Air Command (India)",
      "Indian Coast Guard"
    ],
    "aircraft": [
      "Command HQ & Maritime Support"
    ],
    "runways": "14/32 · 3,398 m (11,148 ft) · Asphalt",
    "runwayList": [
      "14/32 · 3,398 m (11,148 ft) · Asphalt"
    ],
    "summary": "Thiruvananthapuram AFS (ICAO VOTV) is an active joint civil-military airfield in India, operated by the Indian Air Force. It has 1 runway (3,398 m). Home to Southern Air Command (India), Indian Coast Guard.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "website": "www.adani.com/thiruvananthapuram-airport",
    "airDefence": {
      "tier": "SAC Peninsular / Maritime AD (Point SAM/SHORAD + IACCS)",
      "systems": [
        "Akash / SHORAD Point Defence",
        "Anti-Drone & Island/Coastal Air Defence"
      ],
      "radars": [
        "3D Coastal Surveillance Radars",
        "IACCS Southern Air Command"
      ],
      "notes": "Southern Air Command hub protecting peninsular and island air corridors."
    }
  },
  {
    "id": "udhampur",
    "name": "Udhampur AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "WAC",
    "commandFull": "Western Air Command",
    "location": "Udhampur, Jammu & Kashmir",
    "state": "Jammu & Kashmir",
    "lat": 32.90194,
    "lng": 75.15611,
    "elevation": 630,
    "elevationFt": 2067,
    "icao": "VIUM",
    "usage": "Military only",
    "squadrons": "HQ AOC J&K, 39 Wing, No. 153 Helicopter Unit, No. 132 Helicopter Flight",
    "units": [
      "HQ AOC J&K",
      "39 Wing",
      "No. 153 Helicopter Unit",
      "No. 132 Helicopter Flight"
    ],
    "aircraft": [
      "Mi-17",
      "HAL Chetak / Cheetah"
    ],
    "runways": "18/36 · 2,743 m (8,999 ft) · Concrete",
    "runwayList": [
      "18/36 · 2,743 m (8,999 ft) · Concrete"
    ],
    "summary": "Udhampur AFS (ICAO VIUM) is an active military air base in India, operated by the Indian Air Force. It has 1 runway (2,743 m). Home to No. 153 Helicopter Unit, No. 132 Helicopter Flight.",
    "operationalStatus": "Active",
    "status": "ELEVATED_ALERT",
    "airDefence": {
      "tier": "WAC Forward Layered AD (Pechora / SHORAD + IACCS)",
      "systems": [
        "Upgraded S-125 Pechora / Akash Detachment",
        "Regional S-400 WAC Coverage",
        "L-70 / Counter-UAS Point Defence"
      ],
      "radars": [
        "Rohini 3D / LLTR Western Sensor Net",
        "IACCS Western Air Command"
      ],
      "notes": "Western Air Command base covered under regional S-400/IACCS surveillance and local point defence (Military only airfield)."
    }
  },
  {
    "id": "uttarlai",
    "name": "Uttarlai AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "SWAC",
    "commandFull": "South Western Air Command",
    "location": "Uttarlai / Barmer, Rajasthan",
    "state": "Rajasthan",
    "lat": 25.81278,
    "lng": 71.48222,
    "elevation": 152,
    "elevationFt": 499,
    "icao": "VIUT",
    "usage": "Military only",
    "yearBuilt": 1935,
    "squadrons": "5 FBSU, No. 4 Squadron",
    "units": [
      "5 FBSU",
      "No. 4 Squadron"
    ],
    "aircraft": [
      "Su-30MKI"
    ],
    "runways": "02/20 · 2,744 m (9,003 ft) · Concrete",
    "runwayList": [
      "02/20 · 2,744 m (9,003 ft) · Concrete"
    ],
    "summary": "Uttarlai Air Force Station is an Indian Air Force (IAF) base located in Uttarlai, Barmer, Rajasthan, India. During the 1971 India-Pakistan War, this airfield was developed into a forward air base, suitable for strike purposes. It facilitated the operation of HF-24 Maruts, Gnats, Hunters, and MiGs. The base is operated by the Indian Air Force. It has one concrete runway, 02/20, measuring 2,744 meters.",
    "operationalStatus": "Active",
    "status": "ELEVATED_ALERT",
    "airDefence": {
      "tier": "Forward Desert Shield (S-400 + Akash + Pechora)",
      "systems": [
        "S-400 Western Desert Umbrella",
        "Akash SAM",
        "Upgraded S-125 Pechora",
        "OSA-AK-M SHORAD"
      ],
      "radars": [
        "SWAC Low-Level Transportable Radar (LLTR)",
        "IACCS Border Radar Chain"
      ],
      "notes": "Deep desert forward interceptor base along the Barmer sector protected by SWAC layered air defence."
    }
  },
  {
    "id": "yelahanka",
    "name": "Yelahanka AFS",
    "operator": "Indian Air Force",
    "branch": "IAF",
    "command": "TC",
    "commandFull": "Training Command",
    "location": "Yelahanka / Bengaluru, Karnataka",
    "state": "Karnataka",
    "lat": 13.13583,
    "lng": 77.6075,
    "elevation": 888,
    "elevationFt": 2913,
    "icao": "VOYK",
    "usage": "Military only",
    "yearBuilt": 1942,
    "squadrons": "HQ Training Command, Training Command, No. 112 Helicopter Unit",
    "units": [
      "HQ Training Command",
      "Training Command",
      "No. 112 Helicopter Unit"
    ],
    "aircraft": [
      "An-32",
      "Dornier 228",
      "Mi-8"
    ],
    "runways": "09/27 · 2,196 m (7,205 ft) · Asphalt",
    "runwayList": [
      "09/27 · 2,196 m (7,205 ft) · Asphalt"
    ],
    "summary": "Yelahanka Air Force Station is an Indian Air Force airfield located in Yelahanka, Bengaluru, Karnataka, India. Its primary role is to train pilots for transport aircraft and conduct type-conversion training for navigators on the Antonov An-32 . The station also provides logistics support as directed by Air Headquarters and Training Command. Since 2013, Mi-8 , An-32 , and Dornier aircraft have been stationed at the base.",
    "operationalStatus": "Active",
    "status": "OPTIMAL",
    "airDefence": {
      "tier": "TC Base Security & National IACCS Coverage",
      "systems": [
        "Station SHORAD / L-70 & Counter-UAS Point Defence",
        "National IACCS Command Umbrella"
      ],
      "radars": [
        "ATC / Military Surveillance Radar Fusion",
        "National IACCS Backbone"
      ],
      "notes": "Training Command base (Military only) integrated into India's national IACCS radar and air defence reporting grid."
    }
  }
];
