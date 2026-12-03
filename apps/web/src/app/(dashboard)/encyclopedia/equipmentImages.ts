// Instant local high-resolution military hardware artwork resolver (0ms CDN wait, zero network errors)

const LOCAL_CATEGORY_IMAGES: Record<string, string> = {
  LONG_RANGE: '/images/equipment/sam_long_range.png',
  MEDIUM_RANGE: '/images/equipment/sam_medium_range.png',
  SHORT_RANGE: '/images/equipment/sam_short_range.png',
  VERY_SHORT_RANGE: '/images/equipment/manpads_vshorad.png',
  RADAR: '/images/equipment/military_radar.png',
  FIGHTER: '/images/equipment/fighter_jet.png',
  FIGHTER_AIRCRAFT: '/images/equipment/fighter_jet.png',
  STEALTH: '/images/equipment/stealth_fighter.png',
  BOMBER: '/images/equipment/bomber_aircraft.png',
  BOMBER_AIRCRAFT: '/images/equipment/bomber_aircraft.png',
  BALLISTIC: '/images/equipment/ballistic_missile.png',
  BALLISTIC_MISSILE: '/images/equipment/ballistic_missile.png',
  HYPERSONIC: '/images/equipment/tactical_missile.png',
  CRUISE: '/images/equipment/cruise_missile.png',
  CRUISE_MISSILE: '/images/equipment/cruise_missile.png',
  UAV: '/images/equipment/military_uav.png',
  LOITERING_MUNITION: '/images/equipment/loitering_munition.png',
  TACTICAL_MISSILE: '/images/equipment/tactical_missile.png',
  SWARM: '/images/equipment/drone_swarm.png',
  DRONE_SWARM: '/images/equipment/drone_swarm.png',
};

const FALLBACK_IMAGE = '/fallback-military.svg';

/**
 * Resolves equipment artwork instantaneously from local bundled assets in public/images/equipment/.
 */
export function getEquipmentImageUrl(name: string, category?: string): string {
  const n = (name || '').toLowerCase();

  // Specific smart model matching -> instant local PNG
  if (n.includes('f-35') || n.includes('j-20') || n.includes('j-35') || n.includes('stealth') || n.includes('neuron') || n.includes('b-2')) {
    return LOCAL_CATEGORY_IMAGES.STEALTH;
  }
  if (n.includes('h-6') || n.includes('b-52') || n.includes('b-1') || n.includes('tu-') || n.includes('bomber') || n.includes('tornado')) {
    return LOCAL_CATEGORY_IMAGES.BOMBER;
  }
  if (n.includes('rafale') || n.includes('su-') || n.includes('f-15') || n.includes('f-16') || n.includes('f-2') || n.includes('j-1') || n.includes('jf-17') || n.includes('tejas') || n.includes('typhoon') || n.includes('mirage') || n.includes('kf-21') || n.includes('fa-50')) {
    return LOCAL_CATEGORY_IMAGES.FIGHTER;
  }
  if (n.includes('radar') || n.includes('arudhra') || n.includes('tps-') || n.includes('tpy-2') || n.includes('ylc-') || n.includes('swordfish') || n.includes('awacs')) {
    return LOCAL_CATEGORY_IMAGES.RADAR;
  }
  if (n.includes('s-400') || n.includes('s-500') || n.includes('s-300') || n.includes('thaad') || n.includes('patriot') || n.includes('arrow') || n.includes('hq-9') || n.includes('l-sam') || n.includes('aegis') || n.includes('sm-3') || n.includes('sm-6') || n.includes('david')) {
    return LOCAL_CATEGORY_IMAGES.LONG_RANGE;
  }
  if (n.includes('barak') || n.includes('mrsam') || n.includes('akash') || n.includes('buk') || n.includes('nasams') || n.includes('iris-t') || n.includes('samp') || n.includes('cheongung') || n.includes('hq-16') || n.includes('ly-80') || n.includes('hq-22') || n.includes('pechora')) {
    return LOCAL_CATEGORY_IMAGES.MEDIUM_RANGE;
  }
  if (n.includes('igla') || n.includes('vshorad') || n.includes('mistral') || n.includes('anza') || n.includes('stinger') || n.includes('rbs-70') || n.includes('starstreak')) {
    return LOCAL_CATEGORY_IMAGES.VERY_SHORT_RANGE;
  }
  if (n.includes('spyder') || n.includes('qrsam') || n.includes('avenger') || n.includes('iron dome') || n.includes('pant') || n.includes('mantis') || n.includes('c-ram') || n.includes('spada') || n.includes('hq-17') || n.includes('fm-90')) {
    return LOCAL_CATEGORY_IMAGES.SHORT_RANGE;
  }
  if (n.includes('swarm')) {
    return LOCAL_CATEGORY_IMAGES.SWARM;
  }
  if (n.includes('harop') || n.includes('shahed') || n.includes('lancet') || n.includes('loiter')) {
    return LOCAL_CATEGORY_IMAGES.LOITERING_MUNITION;
  }
  if (n.includes('uav') || n.includes('drone') || n.includes('reaper') || n.includes('predator') || n.includes('global hawk') || n.includes('heron') || n.includes('burraq') || n.includes('shahpar') || n.includes('bayraktar')) {
    return LOCAL_CATEGORY_IMAGES.UAV;
  }
  if (n.includes('df-17') || n.includes('zircon') || n.includes('avangard') || n.includes('hypersonic')) {
    return LOCAL_CATEGORY_IMAGES.HYPERSONIC;
  }
  if (n.includes('brahmos') || n.includes('babur') || n.includes('ra\'ad') || n.includes('nirbhay') || n.includes('tomahawk') || n.includes('kalibr') || n.includes('taimoor') || n.includes('harbah') || n.includes('cm-302') || n.includes('c-802') || n.includes('cj-10') || n.includes('df-100')) {
    return LOCAL_CATEGORY_IMAGES.CRUISE;
  }
  if (n.includes('agni') || n.includes('shaheen') || n.includes('ghauri') || n.includes('df-2') || n.includes('df-1') || n.includes('iskander') || n.includes('prithvi') || n.includes('nasr') || n.includes('atacms')) {
    return LOCAL_CATEGORY_IMAGES.BALLISTIC;
  }

  if (category) {
    const normalized = category.replace(/\s+/g, '_').toUpperCase();
    if (LOCAL_CATEGORY_IMAGES[normalized]) {
      return LOCAL_CATEGORY_IMAGES[normalized];
    }
  }

  return FALLBACK_IMAGE;
}
