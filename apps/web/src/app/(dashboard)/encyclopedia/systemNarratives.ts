export interface SystemNarrative {
  description: string;
  history: string;
  achievements: string;
  breakthrough: string;
}

/**
 * Exact system name overrides (checked with optional ::country suffix first, then exact system name).
 * Prevents cross-country collisions (e.g. China HQ-22 MRSAM vs India MRSAM, or CJ-20 ALCM vs J-20 fighter).
 */
const EXACT_NARRATIVES: Record<string, SystemNarrative> = {
  // --- INDIA AIR DEFENCE ---
  'S-400 Triumf Regiment::india': {
    description:
      'Long-range mobile surface-to-air missile regiment operated by the Indian Air Force (Sudarshan Chakra). Engages aircraft, stealth platforms, cruise missiles, and ballistic targets up to 400 km.',
    history:
      'India signed a $5.43 billion contract with Russia in October 2018 for five S-400 Triumf squadrons, with operational induction beginning in Punjab Sector from 2021 onward.',
    achievements:
      'Forms the apex strategic umbrella over India’s Western and Northern corridors, cued by 91N6E Big Bird acquisition radar and integrated into IAF IACCS.',
    breakthrough:
      'Multi-missile tiered loadout including 40N6E active-homing interceptors capable of beyond-horizon over-the-land engagement.',
  },
  'S-400 Triumf Regiment::russia': {
    description:
      'Premier Russian Aerospace Forces (VKS) mobile long-range SAM regiment built by Almaz-Antey for layered A2/AD airspace denial.',
    history:
      'Entered Russian service in 2007 as the deeply modernized successor to the S-300P family, forming core coastal and inland defense bubbles.',
    achievements:
      'Operationalized across western military districts, Kaliningrad, Crimea, and combat theaters against high-value aerial and standoff targets.',
    breakthrough:
      'Automated target allocation across multi-band radars tracking up to 300 aerial targets simultaneously.',
  },
  'MRSAM / Barak-8 Regiment': {
    description:
      'Medium-Range Surface-to-Air Missile regiment jointly developed by India (DRDO) and Israel (IAI / Rafael) to defend airbases and field armies.',
    history:
      'Initiated under the India-Israel IAF/Army MRSAM collaboration and co-produced with Bharat Dynamics Limited (BDL) alongside naval Barak-8.',
    achievements:
      'Operational across Indian Air Force squadrons and frontline Indian Navy destroyers (Kolkata and Visakhapatnam classes).',
    breakthrough:
      'Dual-pulse smokeless rocket motor paired with an active RF seeker and thrust-vector control for extreme terminal G-maneuvers.',
  },
  'Barak 8 ER SAM Regiment': {
    description:
      'Extended-Range (150 km) evolution of the Indo-Israeli Barak-8 SAM architecture engineered for long-range theater and tactical ballistic defense.',
    history:
      'Developed jointly by IAI and DRDO/Indian industry adding a booster stage to push kinematic intercept envelopes from 70 km to 150 km.',
    achievements:
      'Validated against high-altitude supersonic targets and short-range ballistic profiles with high single-shot kill probability.',
    breakthrough:
      'MF-STAR AESA multi-function radar fusion with 360-degree vertical launch and autonomous active terminal homing.',
  },
  'Akash-NG Regiment': {
    description:
      'Next-generation Indigenous Indian medium-range mobile SAM developed by DRDO for rapid-reaction interception of low-RCS and high-G agile targets.',
    history:
      'Clean-sheet successor to the original ramjet Akash, replacing command guidance with a canisterized dual-pulse solid rocket and AESA radar.',
    achievements:
      'Passed multiple user flight trials by IAF against high-speed manoeuvring unmanned aerial targets across low and medium altitudes.',
    breakthrough:
      'Indigenous Ku-band Active RF seeker and canisterized launch cutting deployment reaction time below 10 seconds.',
  },
  'Akash SAM Regiment': {
    description:
      'Indigenous all-weather medium-range mobile SAM designed by DRDO under India’s IGMDP to shield armored columns and forward airbases.',
    history:
      'Developed by DRDO with Bharat Electronics (BEL) and BDL; inducted into IAF (2015) and Indian Army across multiple squadrons.',
    achievements:
      'Became India’s first indigenously exported SAM system with confirmed deliveries to Armenia and border sector deployments.',
    breakthrough:
      'Integral solid-fuel ramjet sustainer sustaining supersonic speed throughout powered flight toward the intercept point.',
  },
  'QRSAM Regiment': {
    description:
      'Quick-Reaction Surface-to-Air Missile system developed by DRDO to provide shoot-on-the-move protection for mechanized Indian Army battle groups.',
    history:
      'Engineered to fill the mobile tactical gap ahead of static medium-range batteries, mounted on high-mobility 8x8 vehicles.',
    achievements:
      'Completed daytime and night salvo evaluation trials against low-flying high-speed targets in Chandipur.',
    breakthrough:
      '360-degree active AESA Battery Surveillance & Multi-Function Radars permitting search and track on the move.',
  },
  'SPYDER SAM Battery': {
    description:
      'Israeli short-to-medium range mobile quick-reaction SAM system (Surface-to-air Python & Derby) operated by the Indian Air Force.',
    history:
      'Developed by Rafael Advanced Defense Systems and IAI; procured by India from 2017 to protect key Western airbases against low-flying raiders.',
    achievements:
      'Proven against sea-skimming cruise missiles and low-RCS UAVs across 360-degree day/night engagement envelopes.',
    breakthrough:
      'Dual-effector canister firing both IIR imaging-seeker Python-5 and active-radar Derby interceptors from one TEL.',
  },
  'Pechora-2M SAM Battery': {
    description:
      'Modernized digital mobile upgrade of the S-125 Neva/Pechora medium-altitude SAM architecture widely fielded by IAF air defense squadrons.',
    history:
      'Modernized with solid-state digital SNR-125 radar electronics and wheeled MZKT chassis to boost ECCM resilience and mobility.',
    achievements:
      'Historically notable S-125 lineage with verified modernized interceptions of cruise missiles and drones.',
    breakthrough:
      'Solid-state low-sidelobe digital processing and optical-thermal backup channel immune to RF jamming.',
  },
  'Arudhra AESA Radar Station': {
    description:
      'Indigenous Indian Medium-Power S-band 4D Active Electronically Scanned Array (AESA) surveillance radar developed by DRDO LRDE.',
    history:
      'Derived from EL/M-2084 technology transfer and indigenous DRDO T/R modules; ordered in quantity by the Indian Air Force.',
    achievements:
      'Detects and classifies fighter aircraft, stealth cruise missiles, and UAVs out to 400–500 km for IACCS cueing.',
    breakthrough:
      'Digital beamforming rotating & staring modes able to switch instantaneously from wide search to multi-target track.',
  },

  // --- CHINA AIR DEFENCE SYSTEMS (ACCURATE CASIC / NORINCO DATA) ---
  'HQ-22 MRSAM Regiment': {
    description:
      'Chinese medium-to-long-range semi-active/command-guided SAM system developed by CASIC (066 Base / Jiangnan Space Industry). Exported internationally as FK-3.',
    history:
      'Designed in China as a modern, cost-effective replacement for legacy HQ-2 batteries; unveiled at Airshow China 2016 and inducted widely across PLAAF regiments from 2017.',
    achievements:
      'Forms the backbone of China’s high-density mid-to-long-range SAM tier alongside HQ-9B, and exported operationally to Serbia (FK-3), Thailand, and Turkmenistan.',
    breakthrough:
      'Uses slant-mounted quad-canister TELs guided by an H-200 phased-array radar combining command guidance and semi-active radar homing inside strong ECCM environments.',
  },
  'HQ-9B Regiment': {
    description:
      'Flagship PLAAF long-range road-mobile SAM system developed by CASIC (China Aerospace Science & Industry Corp) providing 260 km area air & missile denial.',
    history:
      'Evolved from the original HQ-9 through improved dual-pulse solid propulsion and seeker electronics; fielded across Western and Eastern Theater Commands.',
    achievements:
      'Deployed regularly at high-altitude Tibetan Plateau airbases (Lhasa, Hotan, Shigatse) and aboard Type 052D/055 destroyers (HHQ-9B).',
    breakthrough:
      'Active radar seeker paired with HT-233 phased-array guidance enabling multi-target terminal salvo engagement beyond radar line-of-sight.',
  },
  'HQ-9C LRAD Regiment': {
    description:
      'Modernized active-homing Chinese long-range air defense variant optimized against low-observable fighters, standoff missiles, and maneuvering tactical warheads.',
    history:
      'Developed by CASIC upgrading HQ-9B TELs and active Ka/Ku-band seekers for improved high-altitude border defense and anti-stealth performance.',
    achievements:
      'Integrates into integrated PLAAF plateau A2/AD radar grids alongside KJ-500 AEW&C datalink relays.',
    breakthrough:
      'Smaller, higher-packing active seeker interceptors boosting salvo density and terminal resistance against EA/ECM pods.',
  },
  'HQ-16B MRAD Regiment': {
    description:
      'Chinese medium-range vertical-launch SAM developed by CASC (Shanghai Academy of Spaceflight Technology) bridging short-range SHORAD and HQ-9/HQ-22 layers.',
    history:
      'Developed in the 2000s with Buk-derived aerodynamic architecture; upgraded from HQ-16A (40 km) to HQ-16B (70–80 km) and export variant LY-80.',
    achievements:
      'Standard PLA Army Group Air Defense Brigade workhorse guarding mechanized columns and forward Tibetan staging hubs.',
    breakthrough:
      'Cold-ejection vertical launch canisters guided by an IBIS-200 3D AESA search radar for simultaneous multi-azimuth defense.',
  },
  'HQ-17A SAM Battery': {
    description:
      'All-in-one tracked/wheeled short-range tactical air defense vehicle developed in China (indigenized and modernized evolution of the Tor-M1 architecture).',
    history:
      'Produced by China’s Second Academy of CASIC; upgraded into wheeled 6x6 HQ-17A for rapid plateau highway redeployment.',
    achievements:
      'Defends armored brigades and static airfields against low-flying helicopters, precision glide bombs, cruise missiles, and loitering swarms.',
    breakthrough:
      'Electronically scanned roof search radar plus phased-array tracker supporting fire-on-the-move vertical cold launches.',
  },
  'HQ-11 SAM Battery (Red Flag-11)': {
    description:
      'Modern Chinese universal terminal air-defense system replacing aging HQ-6A batteries, designed to intercept stealth munitions, PGMs, and cruise missiles.',
    history:
      'Unveiled at Airshow China Zhuhai 2022 as the PLA’s next-generation 8-cell vertically launched point defense battalion paired with Type 1130 close-in guns.',
    achievements:
      'Adopted across coastal and strategic PLAAF airbase perimeters for hard-kill PGM and loitering munition interception.',
    breakthrough:
      'High-mobility 8-cell vertical-launch canisters achieving instant 360-degree terminal intercept reactivity.',
  },
  'HQ-19 ABM System': {
    description:
      'China’s upper-tier exoatmospheric & high-endoatmospheric anti-ballistic missile defense system built by CASIC for theater and midcourse ICBM interception.',
    history:
      'Unveiled publicly at Zhuhai Airshow 2024 following over a decade of midcourse kinetic kill-vehicle flight tests in western China.',
    achievements:
      'Evaluated in multiple high-altitude kinetic interception tests comparable in mission role to US THAAD.',
    breakthrough:
      'Cold-launched high-acceleration dual-pulse booster carrying a dual-window infrared kinetic kill vehicle (KKV) for hit-to-kill interception.',
  },
  'Arrow 2 ABM System': {
    description:
      'Upper-endoatmospheric two-stage theater anti-ballistic missile defense system jointly developed by Israel Aerospace Industries (IAI) and Boeing.',
    history:
      'Entered operational Israel Air Force service in 2000 as the middle/upper-tier layer of Israel’s national missile shield alongside Green Pine radar.',
    achievements:
      'Recorded combat interceptions against medium- and long-range ballistic missiles including exo/upper-atmospheric engagements over the Red Sea corridor.',
    breakthrough:
      'Dual-mode IR/active RF homing warhead with thrust-vectoring supersonic two-stage propulsion up to ~65 km ceiling.',
  },
  "David's Sling Battery": {
    description:
      'All-weather theater ballistic missile, heavy rocket, and low-RCS cruise missile defense battery co-developed by Rafael (Israel) and Raytheon (USA).',
    history:
      'Declared operational in 2017 to bridge the engagement gap between Iron Dome point defense and upper-tier Arrow ABM batteries.',
    achievements:
      'Combat-proven interceptions of heavy tactical rockets and theater ballistic missiles in live Middle East air defense operations.',
    breakthrough:
      'Dolphin-nosed dual-seeker Stunner hit-to-kill interceptor combining imaging infrared/EO and active RF radar seekers without an explosive warhead.',
  },
  'PGZ-09 SPAAA Battery': {
    description:
      'Chinese twin-35mm self-propelled anti-aircraft artillery vehicle built by NORINCO (Type 09) for mobile close-range point air defense.',
    history:
      'Entered PLA service around 2009 replacing Type 95 guns, mounting licensed Oerlikon GDF-002 35mm autocannons on a tracked chassis.',
    achievements:
      'Primary PLA close-in SHORAD gun system defeating low-altitude UAVs, helicopters, and incoming cruise warheads.',
    breakthrough:
      'Programmable AHEAD-type airburst tungsten-pellet munitions dramatically multiplying hit probability against micro-drones.',
  },
  'LD-2000 C-RAM SPAAG': {
    description:
      'Land-based Chinese 7-barrel 30mm rotary close-in weapon system (CS/SA5 / Type 730 derivative) for last-ditch missile and rocket interception.',
    history:
      'Adapted by NORINCO from the PLAN Type 730 naval CIWS onto an 8x8 heavy truck for critical mainland base defense.',
    achievements:
      'Deployed around hardened command hubs and PLA missile bases to shoot down terminal precision munitions.',
    breakthrough:
      '4,200+ rounds/min Gatling fire coupled directly to coaxial Type 347G tracking radar and EO/IR director.',
  },
  'YLC-2V Radar Station': {
    description:
      'Chinese L-band S600-class 3D long-range solid-state air surveillance radar manufactured by CETC Nanjing Research Institute of Electronics Technology (NRIET).',
    history:
      'Fielded extensively by PLAAF radar brigades and exported internationally (including Pakistan and regional air forces) as a high-altitude EW gap-filler.',
    achievements:
      'Provides 500 km long-range volume search against stealth and high-altitude targets in severe terrain clutter.',
    breakthrough:
      'Low-frequency L-band AESA digital array capable of diminishing X-band stealth shaping advantages.',
  },

  // --- PAKISTAN AIR DEFENCE SYSTEMS ---
  'HQ-9P HIMADS Regiment': {
    description:
      'Long-range high-to-medium air defense system (200 km export version of CASIC HQ-9B) operated by the Pakistan Army Air Defence Corps.',
    history:
      'Procured by Pakistan from China’s CPMIEC/CASIC and formally inducted into Pakistan Army service in October 2021.',
    achievements:
      'Anchors Pakistan’s strategic upper-tier air defense shield protecting Sargodha, Islamabad/Rawalpindi, and southern nuclear/air hubs.',
    breakthrough:
      'Integrated multi-band HT-233 radar complex capable of engaging simultaneous aircraft and cruise missile vectors.',
  },
  'LY-80 LOMADS Regiment': {
    description:
      'Export variant of the Chinese HQ-16A medium-range vertically launched SAM operated extensively by Pakistan Army Air Defence regiments.',
    history:
      'Inducted into Pakistan Army service from 2017 onward (including mobile IBIS-150 radar batteries) to provide 40–70 km layered point-area coverage.',
    achievements:
      'Forms the primary medium-range SAM belt protecting PAF main operating bases (Lahore, Rafiqui, Mushaf).',
    breakthrough:
      'Tracked vertical launch with semi-active/active terminal homing effective against low-altitude terrain-hugging cruise missiles.',
  },
  'HQ-17AE SAM Battery': {
    description:
      'Export 6x6 wheeled variant of China’s HQ-17A short-range autonomous SHORAD system operated by Pakistan.',
    history:
      'Modernized wheeled self-propelled missile-radar unit procured to accompany armored maneuver brigades and airfield approaches.',
    achievements:
      'Provides fast-reacting terminal barrier against standoff glide bombs, UAVs, and low-flying raiders.',
    breakthrough:
      'Single-vehicle autonomous engagement (radar + C2 + 8 vertical SAM canisters) with <8 second reaction time.',
  },
  'Spada 2000 SAM Battery': {
    description:
      'Italian MBDA-built all-weather short/medium-range Aspide-2000 surface-to-air missile system operated by Pakistan Air Force airbase defense squadrons.',
    history:
      'Procured by the PAF in the late 2000s (~10 batteries) to modernize point defense around forward operating bases.',
    achievements:
      'Defends PAF airfields alongside legacy Crotale-2000 units against low-level penetration attacks.',
    breakthrough:
      'RAC-3D passive phased-array detection radar queuing Aspide-2000 active/semi-active missiles out to 25 km.',
  },
  'FM-90 SAM Battery': {
    description:
      'Chinese short-range all-weather SAM system (modernized HQ-7B export variant) fielded by Pakistan Army Air Defence.',
    history:
      'Evolution of the French Crotale architecture manufactured by CASIC and inducted widely across Pakistani armored/artillery formations.',
    achievements:
      'Intercepts low-flying drones, helicopters, and subsonic cruise missiles in border sectors.',
    breakthrough:
      'Dual RF + IR/EO optical dual-tracking allowing silent engagement under heavy ECM jamming.',
  },
  'Anza Mk-III MANPADS Team': {
    description:
      'Pakistani indigenous shoulder-fired VSHORAD infrared-homing surface-to-air missile developed by Kahuta Research Laboratories (KRL).',
    history:
      'Mk-III incorporates cooled dual-band infrared seeker technology improving on earlier Anza Mk-I/II models in Pakistan Army service.',
    achievements:
      'Standard infantry & airfield perimeter VSHORAD defense against helicopters and low-altitude tactical drones.',
    breakthrough:
      'Dual-spectrum IR/UV seeker rejecting flare decoys in front-aspect low-altitude shots.',
  },
  'TPS-77 Radar Station': {
    description:
      'Lockheed Martin L-band long-range solid-state 3D air surveillance radar operated by Pakistan Air Force Sector Operations Centers.',
    history:
      'US-supplied high-mobility tactical transportable radar network (MPQ-64 / AN/TPS-77) integrated into PAF C4I early-warning grid.',
    achievements:
      'Continuously monitors western border airspace out to 450+ km with minimal downtime.',
    breakthrough:
      'Gallium-nitride/solid-state distributed transmitter architecture resilient against single-point failure.',
  },

  // --- USA / RUSSIA / EUROPE / ASIA DEFENCE ---
  'S-500 Prometey Regiment': {
    description:
      'Russian next-generation strategic surface-to-air & exoatmospheric anti-ballistic/anti-satellite defense complex built by Almaz-Antey.',
    history:
      'Entered initial operational deployment with Russia’s Moscow Aerospace Defense Ring in the early 2020s.',
    achievements:
      'Designed specifically to engage hypersonic glide vehicles, IRBMs, and AWACS aircraft at 500–600 km.',
    breakthrough:
      'Separated X-band missile defense radars paired with 77N6-N kinetic hit-to-kill interceptors.',
  },
  'S-350E Vityaz Regiment': {
    description:
      'Modern Russian medium-range high-density SAM system developed by Almaz-Antey using 9M96 active radar interceptors.',
    history:
      'Developed to replace aging S-300PS/B1 systems, dramatically increasing ready-missile count per launcher from 4 to 12.',
    achievements:
      'Demonstrated simultaneous saturation defense against dense salvoes of guided rockets and cruise missiles.',
    breakthrough:
      'Fully autonomous 9M96E2 active radar homing seeker paired with aerodynamic gas-dynamic thrusters.',
  },
  'Buk-M3 Viking Regiment': {
    description:
      'Latest Russian 9K317M medium-range tracked/canisterized SAM brigade defending against cruise missiles, tactical fighters, and SRBMs.',
    history:
      'Developed by Tikhomirov NIIP and Almaz-Antey, adding armored launch tubes (6–12 per TELAR) and active 9M317MA interceptors.',
    achievements:
      'Provides high-mobility theater air defense against stealthy cruise missiles and supersonic rockets.',
    breakthrough:
      'Active phased-array radar per TELAR supporting multi-target fire-and-forget engagements.',
  },
  'Patriot PAC-3 MSE Battery': {
    description:
      'US Army mobile air and missile defense battery utilizing Hit-to-Kill PAC-3 MSE kinetic interceptors built by Raytheon & Lockheed Martin.',
    history:
      'Entered US service in 1984 and repeatedly modernized; PAC-3 MSE introduced dual-pulse motors and larger control fins in 2018.',
    achievements:
      'Combat-proven interceptions of Iskander/Kinzhal ballistic threats and supersonic cruise missiles.',
    breakthrough:
      'Direct kinetic Hit-To-Kill (HTK) precision obliterating incoming warheads without relying solely on blast-frag.',
  },
  'Patriot PAC-3 MSE Battery (JASDF)': {
    description:
      'Japan Air Self-Defense Force (JASDF) domestically licensed & operated Patriot PAC-3 MSE ballistic and air defense fire unit.',
    history:
      'Produced under license by Mitsubishi Heavy Industries (MHI) to shield Tokyo and Japanese bases alongside Aegis BMD destroyers.',
    achievements:
      'Maintains 24/7 readiness along the Sea of Japan coast against DPRK ballistic tests.',
    breakthrough:
      'Tight integration into Japan’s JADGE C2 network receiving midcourse track cueing from FPS-3/5 radars.',
  },
  'Patriot PAC-3 Battery (ROKAF)': {
    description:
      'Republic of Korea Air Force (ROKAF) lower-tier ballistic & aerial shield protecting Seoul and airbases under Korea Air and Missile Defense (KAMD).',
    history:
      'ROKAF upgraded legacy PAC-2 units to PAC-3 Configuration-3+ and MSE standards starting in the late 2010s.',
    achievements:
      'Operates in tandem with Cheongung-II M-SAM and THAAD in one of the world’s densest terminal shields.',
    breakthrough:
      'Real-time Link-16 integration with AN/TPY-2 and Green Pine early-warning radars.',
  },
  'THAAD Battery': {
    description:
      'US Terminal High Altitude Area Defense system built by Lockheed Martin for exoatmospheric & high-endoatmospheric hit-to-kill interception.',
    history:
      'Entered service in 2008 after Gulf War Scud threats; deployed globally in Guam, South Korea, Israel, and UAE.',
    achievements:
      'Perfect developmental test record plus first operational combat ballistic intercept in the UAE in 2022.',
    breakthrough:
      'Cued by long-range AN/TPY-2 X-band radar to discriminate real RVs from decoys above 100 km.',
  },
  'Aegis Ashore (SM-3 Battery)': {
    description:
      'Land-based US/NATO strategic midcourse ballistic missile defense complex employing AN/SPY-1 radar and Standard Missile-3 (SM-3) kinetic interceptors.',
    history:
      'Operated operationally in Romania (Deveselu) and Poland (Redzikowo) under European Phased Adaptive Approach.',
    achievements:
      'Proven midcourse exoatmospheric kinetic intercepts against IRBMs and even low-Earth-orbit objects.',
    breakthrough:
      'Three-stage booster launching a Lightweight Exo-Atmospheric Projectile (LEAP) kill vehicle in space.',
  },
  'IRIS-T SLX Regiment': {
    description:
      'Long-range next-generation variant of Germany’s Diehl Defence IRIS-T ground-based air defense family stretching engagement out to 80+ km.',
    history:
      'Developed under Germany’s European Sky Shield Initiative building upon combat-proven IRIS-T SLM.',
    achievements:
      'Adds dual-mode IR + RF seeker capability against supersonic cruise missiles, fighters, and standoff gliders.',
    breakthrough:
      'Plug-and-play open radar architecture seamlessly fusing external AESA track data with passive imaging IR terminal lock.',
  },
  'SAMP/T (Aster 30) Battery': {
    description:
      'Franco-Italian long-range theater air & ballistic missile defense system built by Eurosam (MBDA & Thales) firing vertical Aster 30 interceptors.',
    history:
      'Operated by France, Italy, Singapore, and Ukraine; upgraded with Aster 30 Block 1NT for MRBM/hypersonic defense.',
    achievements:
      'High-G agile terminal interception using PIF-PAF lateral thruster control.',
    breakthrough:
      'Combined Arabel/Kronos phased-array tracking with active RF Aster missiles steering laterally at 60G+.',
  },

  // --- ATTACKERS / MUNITIONS / FIGHTERS ---
  'CJ-20 ALCM (Educational Reference)': {
    description:
      'Chinese long-range air-launched subsonic land-attack cruise missile (KD-20 / air-launched derivative of DH-10) carried under H-6K strategic bombers.',
    history:
      'Developed by CASIC 3rd Academy and entered PLAAF operational service around 2009 to provide 1,500–2,000 km deep-strike reach.',
    achievements:
      'Primary long-range conventional precision cruise weapon of PLAAF H-6K bomber wings patrolling Taiwan and the Indo-Tibetan plateau.',
    breakthrough:
      'Terrain-contour matching (TERCOM) combined with INS/BeiDou/DSMAC terminal optical guidance for sub-10m CEP accuracy.',
  },
  'J-20 Mighty Dragon': {
    description:
      'Chinese fifth-generation, twin-engine heavy stealth air superiority fighter developed by Chengdu Aerospace Corporation (CAC).',
    history:
      'First flew in 2011 and entered operational PLAAF service in 2017; now produced in hundreds of WS-10C/WS-15 powered aircraft.',
    achievements:
      'Establishes PLAAF’s premier stealth penetration and BVR counter-air platform across Western and Eastern Theater Commands.',
    breakthrough:
      'Canard-delta low-observable airframe combining Type 1475 AESA radar, EOTS, and internal bays for PL-15/PL-17 BVR missiles.',
  },
  'JF-17 Thunder Block III': {
    description:
      'Modernized Block III lightweight multi-role combat aircraft jointly co-produced by Pakistan Aeronautical Complex (PAC) and Chengdu (CAC).',
    history:
      'Block III introduced active phased-array radar and advanced fly-by-wire avionics entering PAF frontline squadrons from 2023.',
    achievements:
      'Forms the modernized strike/interceptor backbone of the Pakistan Air Force alongside J-10CE.',
    breakthrough:
      'Integrates KLJ-7A AESA radar, three-axis digital FBW, HMD sight, and PL-15E long-range BVR missile carriage.',
  },
  'F-16C/D Block 52+ (PAF)': {
    description:
      'Pakistan Air Force frontline twin-seat & single-seat supersonic multi-role combat fighter optimized for precision night strike, SEAD, and BVR counter-air missions.',
    history:
      'Operated by PAF No. 5 Squadron (Falcons) at PAF Base Shahbaz (Jacobabad) alongside upgraded MLU Block 15 fleets at Sargodha.',
    achievements:
      'Carries Conformal Fuel Tanks (CFTs), Sniper ATP targeting pods, and long-range standoff precision munitions for all-weather missions.',
    breakthrough:
      'AN/APG-68(V)9 pulse-Doppler radar paired with AIM-120C-5 AMRAAM, AGM-88 HARM, and H-4 SOW standoff strike integration.',
  },
  'Fateh-3': {
    description:
      'Pakistan Army Rocket Force Command (ARFC) supersonic ramjet-propelled land-attack & anti-ship tactical cruise missile with up to 450 km extended reach.',
    history:
      'Unveiled in Pakistan’s Fatah strike family alongside heavy Chinese HD-1 ramjet missile architecture on twin-canister 8x8 TEL trucks.',
    achievements:
      'Delivers Mach 3.5+ low-altitude terrain-hugging precision strikes against high-value fortified military infrastructure and AD hubs.',
    breakthrough:
      'Solid-fuel booster coupled cleanly with a solid-fuel ramjet sustainer sustaining supersonic sea/land skimming velocity.',
  },
  'Fateh-4': {
    description:
      'Indigenous Pakistani long-range ground-launched land-attack cruise missile (GLCM) engineered by NESCOM / GIDS with 750 km strike range.',
    history:
      'Inducted into the Pakistan Army Rocket Force Command (ARFC) from 2025 to extend standoff precision subsonic coverage deep inland.',
    achievements:
      'Designed to hug terrain contours as low as 50–60 meters above ground, minimizing early radar horizon detection.',
    breakthrough:
      'Miniature turbojet propulsion paired with INS/GNSS and DSMAC digital scene-matching optical terminal seeker (<5m CEP).',
  },
  'F-16C/D Fighting Falcon (USA)': {
    description:
      'Versatile US Air Force single-engine supersonic multirole fighter optimized for air superiority, Wild Weasel SEAD, and precision strike.',
    history:
      'Designed by General Dynamics (later Lockheed Martin); over 4,600 aircraft built serving 25+ allied air forces.',
    achievements:
      'Proven in decades of USAF SEAD (AGM-88 HARM) and precision interdiction campaigns worldwide.',
    breakthrough:
      'Relaxed static stability digital fly-by-wire frame with AN/APG-83 SABR AESA upgrade options.',
  },
  'Rafale C (French Air Force)': {
    description:
      'Single-seat twin-engine omnirole combat jet of the French Air and Space Force (Armée de l’Air) built by Dassault Aviation.',
    history:
      'Entered French service in 2004 following multi-role F2/F3/F4 upgrades for strategic nuclear, SCALP deep strike, and Meteor BVR missions.',
    achievements:
      'Combat-tested across Libya, Mali, Iraq, and Syria performing autonomous long-range strikes.',
    breakthrough:
      'RBE2-AA GaAs/GaN AESA radar coupled cleanly with SPECTRA internal self-protection & jamming suite.',
  },
  'Rafale M (French Navy)': {
    description:
      'Carrier-borne maritime strike & air superiority variant of the Dassault Rafale operating from nuclear aircraft carrier Charles de Gaulle.',
    history:
      'Became France’s first operational Rafale variant in 2001 with reinforced landing gear, arrestor hook, and buddy-refueling pods.',
    achievements:
      'Conducts CATOBAR carrier operations projecting SCALP-EG, Exocet AM39, and Meteor force projection.',
    breakthrough:
      'Full carrier compatibility plus unified F4 standard sensor fusion with the French Air Force Rafale C.',
  },
};

const FAMILY_NARRATIVES: { country?: string[]; tokens: string[]; exclude?: string[]; data: SystemNarrative }[] = [
  {
    tokens: ['HQ-9'],
    country: ['china', 'pakistan'],
    data: {
      description:
        'CASIC long-range phased-array surface-to-air missile system providing theater-level area denial against fighters, cruise missiles, and TBMs.',
      history:
        'Developed by China Aerospace Science & Industry Corporation (CASIC); fielded by PLAAF (HQ-9/9B/9C) and exported to Pakistan (HQ-9P).',
      achievements:
        'Backbone of Chinese and Pakistani high-to-medium altitude strategic air defense coverage.',
      breakthrough:
        'HT-233 passive/active phased-array engagement radar managing simultaneous multi-azimuth vertical cold launches.',
    },
  },
  {
    tokens: ['IRIS-T'],
    country: ['germany'],
    data: {
      description:
        'High-agility German ground-based air defense family engineered by Diehl Defence with imaging infrared and active homing interceptors.',
      history:
        'Adapted from the IRIS-T short-range air-to-air missile into SLS, SLM (40 km), and SLX (80 km) ground batteries.',
      achievements:
        'Achieved high combat effectiveness defending urban centers and infrastructure against low-RCS cruise missiles and drones.',
      breakthrough:
        'Passive IIR terminal seeker resistant to flares, dazzlers, and RF electronic jamming.',
    },
  },
  {
    tokens: ['Pantsir'],
    country: ['russia'],
    data: {
      description:
        'Russian hybrid gun-and-missile self-propelled SHORAD system developed by KBP Instrument Design Bureau for point defense.',
      history:
        'Operational since 2003 as the successor to Tunguska; upgraded into Pantsir-S1 and modernized Pantsir-S2.',
      achievements:
        'Protected high-value bases against saturation swarms, loitering munitions, and precision standoff weapons.',
      breakthrough:
        'Combines twin 30mm autocannons (2A38M) with 12 high-acceleration 57E6/19Ya6 command missiles on one chassis.',
    },
  },
  {
    tokens: ['Rafale'],
    country: ['india'],
    data: {
      description:
        'Twin-engine Indian Air Force omnirole fighter (Rafale EH/DH) equipped with Meteor BVRAAM, SCALP cruise missiles, and India-specific enhancements.',
      history:
        'Acquired by India (36 IAF aircraft + 26 Rafale-M naval order); stationed at Ambala AFS (Golden Arrows) and Hasimara AFS.',
      achievements:
        'Forms the tip of the spear for IAF deep strike, cold-start mountain air superiority, and nuclear deterrence.',
      breakthrough:
        'RBE2 AESA radar paired with towed decoys, X-band SPECTRA EW suite, and 200 km Meteor ramjet BVR capability.',
    },
  },
  {
    tokens: ['Su-30MKI'],
    country: ['india'],
    data: {
      description:
        'Heavy twin-engine IAF air dominance fighter customized by Sukhoi and license-manufactured in India by HAL with thrust vectoring.',
      history:
        'Over 260 aircraft fielded as the numerical backbone of Indian Air Force tactical squadrons, continuously upgraded under Super Sukhoi.',
      achievements:
        'First heavy fighter globally cleared to air-launch the Mach 3 BrahMos-A supersonic land-attack/anti-ship cruise missile.',
      breakthrough:
        'Canard-augmented 2D thrust-vectoring airframe carrying multinational Indian, Russian, French, and Israeli avionics.',
    },
  },
  {
    tokens: ['BrahMos'],
    country: ['india'],
    data: {
      description:
        'World-leading Mach 2.8–3.0 ramjet supersonic cruise missile co-developed by India (DRDO) and Russia (NPO Mashinostroyeniya).',
      history:
        'First inducted by the Indian Navy (2005) and subsequently deployed across Indian Army mobile launchers and Su-30MKI strike squadrons.',
      achievements:
        'Operationalized along northern/western borders and exported to international naval/coastal customers.',
      breakthrough:
        'Sustained liquid-ramjet Mach 3.0 sea-skimming / terrain-hugging terminal dive minimizing defender reaction time.',
    },
  },
  {
    tokens: ['JF-17'],
    country: ['pakistan'],
    data: {
      description:
        'Lightweight single-engine multi-role combat fighter co-developed by Pakistan Aeronautical Complex (PAC) and Chengdu Aircraft Corp (CAC).',
      history:
        'First flew in 2003 and continuously upgraded across Block I, Block II, and AESA-equipped Block III standards.',
      achievements:
        'Mainstay multirole workhorse of Pakistan Air Force tactical squadrons.',
      breakthrough:
        'High thrust-to-weight delta-strake airframe carrying long-range BVR missiles, C-802AK, and Ra’ad standoff weapons.',
    },
  },
  {
    tokens: ['F-16'],
    country: ['usa', 'pakistan', 'generic'],
    data: {
      description:
        'Single-engine supersonic multi-role fighter proven across air-to-air interception, precision ground strike, and SEAD roles.',
      history:
        'Developed by General Dynamics / Lockheed Martin; operated by USAF and global partners including Pakistan Air Force (Block 15/52+) and ROKAF.',
      achievements:
        'Over 70 air-to-air victories globally and backbone of allied multirole tactical aviation.',
      breakthrough:
        'Frameless bubble canopy, high-G fly-by-wire agility, and conformal-tank Block 52+/Block 70 long-range avionics.',
    },
  },
];

export function resolveSystemNarrative(
  name: string,
  countryRaw: string,
  categoryRaw: string,
  meta?: { rangeKm?: number | string; ammo?: number; radarRangeKm?: number; speedMach?: number }
): SystemNarrative {
  const n = (name || '').trim();
  const c = (countryRaw || 'generic').trim().toLowerCase();
  const countryLabel: Record<string, string> = {
    india: 'India',
    pakistan: 'Pakistan',
    china: 'China',
    usa: 'USA',
    russia: 'Russia',
    japan: 'Japan',
    south_korea: 'South Korea',
    uk: 'United Kingdom',
    france: 'France',
    germany: 'Germany',
    generic: 'International / Generic',
  };
  const nation = countryLabel[c] || countryRaw;

  // 1. Exact country-specific match first
  if (EXACT_NARRATIVES[`${n}::${c}`]) return EXACT_NARRATIVES[`${n}::${c}`];
  // 2. Exact full name match
  if (EXACT_NARRATIVES[n]) return EXACT_NARRATIVES[n];

  // 3. Country-verified token family match (checks exclude tokens so CJ-20 never matches J-20, HQ-22 never matches MRSAM!)
  const familyHit = FAMILY_NARRATIVES.find((rule) => {
    if (rule.country && !rule.country.includes(c)) return false;
    if (rule.exclude && rule.exclude.some((ex) => n.toUpperCase().includes(ex.toUpperCase()))) return false;
    return rule.tokens.some((tok) => {
      const escaped = tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`(^|[^A-Za-z0-9])${escaped}([^A-Za-z0-9]|$)`, 'i');
      return re.test(n);
    });
  });
  if (familyHit) return familyHit.data;

  // 4. Clean accurate nation-specific dynamic summary (no foreign contractor errors)
  const catClean = (categoryRaw || 'Air Defense').replace(/_/g, ' ').toLowerCase();
  const rngTxt = meta?.rangeKm ? `${meta.rangeKm} km operational reach` : 'theater engagement envelope';
  const rdrTxt = meta?.radarRangeKm ? `${meta.radarRangeKm} km tracking horizon` : 'integrated sensor tracking';
  const machTxt = meta?.speedMach ? `Mach ${meta.speedMach} kinematics` : 'high-velocity profile';

  const isGroundAd =
    categoryRaw.includes('RANGE') ||
    categoryRaw === 'RADAR' ||
    categoryRaw.includes('SHORAD') ||
    categoryRaw.includes('POINT');

  if (isGroundAd) {
    return {
      description: `Indigenous or national ${catClean} system operated by ${nation}, engineered to protect airbases and strategic corridors up to ${rngTxt}.`,
      history: `Commissioned into ${nation}’s integrated air defence inventory to counter modern aircraft, precision standoff munitions, and unmanned systems.`,
      achievements: `Assigned to regional ${nation} air defence regiments delivering continuous multi-tier airspace denial.`,
      breakthrough: `${categoryRaw === 'RADAR' ? 'Long-range AESA digital signal processing' : 'Rapid-reaction launcher battery'} linked across ${rdrTxt} and fire-control nodes.`,
    };
  }

  return {
    description: `${nation} operational ${catClean} strike asset delivering ${machTxt} across an estimated ${rngTxt}.`,
    history: `Deployed within ${nation}’s offensive aerospace order of battle for deep strike, radar suppression, and regional force projection.`,
    achievements: `Evaluated in ${nation} live-fire exercises against layered terminal air defence grids.`,
    breakthrough: `Combines optimized aerodynamic airframe/propulsion (${machTxt}) with mission-specific seekers and navigation.`,
  };
}
