export type CityId = 'washington-dc';
export type StageId = 'S1' | 'S2' | 'S3' | 'S4' | 'S5';
export type WaypointKind = 'city' | 'terrain' | 'weather' | 'flight' | 'record' | 'china' | 'space';

export type KnowledgeCard = {
  id: string;
  stage: StageId;
  title: string;
  body: string;
  factType: 'scale' | 'atmosphere' | 'record' | 'orbit' | 'city';
  value: number;
  unit: 'm' | 'km' | '°C' | '%';
  sourceUrl: string;
  sourceTitle: string;
  sourceDate: string;
  assetId: string;
  reviewStatus: 'approved';
  cityId?: CityId;
};

export const cities = {
  'washington-dc': {
    id: 'washington-dc',
    name: 'Washington, D.C.',
    kicker: '38.9072° N · 77.0369° W',
    scene: 'The National Mall, Potomac River, and gridded avenues slowly merge beneath you.',
    assets: ['DC-MALL-001', 'DC-MONUMENT-001', 'DC-POTOMAC-001'],
    copyIds: ['DC-COPY-001', 'DC-COPY-002', 'DC-COPY-003'],
  },
} as const;

export const stages = [
  { id: 'S1', name: '街道高度', range: '0–2 km', heightM: 420, atmosphere: '对流层', claimId: 'CLAIM-S1-CITY', prompt: '城市还有边界。' },
  { id: 'S2', name: '飞行高度', range: '2–12 km', heightM: 10_000, atmosphere: '对流层', claimId: 'CLAIM-S2-FLIGHT', prompt: '天气成了脚下的地板。' },
  { id: 'S3', name: '平流层', range: '12–50 km', heightM: 39_000, atmosphere: '平流层', claimId: 'CLAIM-S3-STRATOSPHERE', prompt: '蔚蓝渐渐让位给墨色。' },
  { id: 'S4', name: '边缘地带', range: '50–100 km', heightM: 100_000, atmosphere: '中间层', claimId: 'CLAIM-S4-KARMAN', prompt: '这里并没有一堵天然的墙。' },
  { id: 'S5', name: '轨道静默', range: '100–408 km', heightM: 408_000, atmosphere: '热层', claimId: 'CLAIM-S5-ORBIT', prompt: '地球，成了你眼前的风景。' },
] as const;

const nasaLayers = 'https://science.nasa.gov/earth/earth-atmosphere/earths-atmosphere-a-multi-layered-cake/';
const nasaAtmosphere = 'https://www.nasa.gov/general/what-is-earths-atmosphere/';
const noaaJet = 'https://www.nesdis.noaa.gov/about/k-12-education/atmosphere/what-the-jet-stream';
const nasaIss = 'https://www.nasa.gov/international-space-station/space-station-facts-and-figures/';

export const knowledgeCards: KnowledgeCard[] = [
  { id:'CARD-01', stage:'S1', cityId:'washington-dc', title:'A city, not a location', body:'Your starting point is a choice stored on this device. The experience never requests your precise location.', factType:'city', value:0, unit:'m', sourceUrl:'project-authored://privacy-contract', sourceTitle:'Scroll to Space privacy contract', sourceDate:'2026-09-04', assetId:'DC-MALL-001', reviewStatus:'approved' },
  { id:'CARD-02', stage:'S1', cityId:'washington-dc', title:"The capital's vertical marker", body:'The Washington Monument rises about 169 meters above the National Mall and is already below your viewpoint.', factType:'city', value:169, unit:'m', sourceUrl:'https://www.nps.gov/wamo/learn/historyculture/index.htm', sourceTitle:'National Park Service — Washington Monument', sourceDate:'2026-09-04', assetId:'DC-MONUMENT-001', reviewStatus:'approved' },
  { id:'CARD-05', stage:'S1', title:'天气，与我们同住', body:'几乎所有天气都发生在对流层——你此刻仍身处其中的、最稠密的最底层。', factType:'atmosphere', value:12, unit:'km', sourceUrl:nasaLayers, sourceTitle:'NASA — 地球大气：一块多层蛋糕', sourceDate:'2024-10-22', assetId:'SCI-TROPO-001', reviewStatus:'approved' },
  { id:'CARD-06', stage:'S2', title:'头顶的急流', body:'湍急的急流通常在地球上空约 8 到 14 千米处奔涌。', factType:'atmosphere', value:9, unit:'km', sourceUrl:noaaJet, sourceTitle:'NOAA NESDIS — 什么是急流？', sourceDate:'2026-08-27', assetId:'SCI-JET-001', reviewStatus:'approved' },
  { id:'CARD-07', stage:'S2', title:'可供呼吸的一层很薄', body:'对流层平均约 12 千米厚，其高度会随纬度和季节变化。', factType:'atmosphere', value:12, unit:'km', sourceUrl:nasaLayers, sourceTitle:'NASA — 地球大气：一块多层蛋糕', sourceDate:'2024-10-22', assetId:'SCI-TROPO-002', reviewStatus:'approved' },
  { id:'CARD-08', stage:'S2', title:'云，已经在下方', body:'几乎所有的天气云都在对流层中生成。你正接近它的上边界。', factType:'atmosphere', value:12, unit:'km', sourceUrl:nasaAtmosphere, sourceTitle:'NASA — 什么是地球大气？', sourceDate:'2024-05-13', assetId:'SCI-CLOUD-001', reviewStatus:'approved' },
  { id:'CARD-09', stage:'S2', title:'客机借用这份平静', body:'平流层下部比对流层更少湍流，这正是高空飞行偏爱这一区域的原因。', factType:'atmosphere', value:12, unit:'km', sourceUrl:nasaAtmosphere, sourceTitle:'NASA — 什么是地球大气？', sourceDate:'2024-05-13', assetId:'SCI-FLIGHT-001', reviewStatus:'approved' },
  { id:'CARD-10', stage:'S3', title:'臭氧把光变成热', body:'平流层随高度升高而变暖，因为臭氧吸收了太阳的紫外线辐射。', factType:'atmosphere', value:50, unit:'km', sourceUrl:nasaLayers, sourceTitle:'NASA — 地球大气：一块多层蛋糕', sourceDate:'2024-10-22', assetId:'SCI-OZONE-001', reviewStatus:'approved' },
  { id:'CARD-11', stage:'S3', title:'天空在进入太空前就已变暗', body:'越过大部分散射光的空气之后，即使离卡门线约定还很远，蔚蓝也已向漆黑褪去。', factType:'scale', value:39, unit:'km', sourceUrl:nasaAtmosphere, sourceTitle:'NASA — 什么是地球大气？', sourceDate:'2024-05-13', assetId:'SCI-SKY-001', reviewStatus:'approved' },
  { id:'CARD-12', stage:'S3', title:'气球曾抵达这片高度', body:'高空气球在平流层工作，高于普通天气，也高于大多数航空活动。', factType:'record', value:39, unit:'km', sourceUrl:'https://www.nasa.gov/scientificballoons/', sourceTitle:'NASA 科学气球', sourceDate:'2026-08-27', assetId:'SCI-BALLOON-001', reviewStatus:'approved' },
  { id:'CARD-13', stage:'S3', title:'一整层大气，几乎已消失', body:'到了 50 千米高度，只剩极小一部分大气还留在表层之上。', factType:'scale', value:50, unit:'km', sourceUrl:'https://www.giss.nasa.gov/edu/icp/education/cloudintro/pressure.html', sourceTitle:'NASA GISS — 大气压强', sourceDate:'2026-08-27', assetId:'SCI-PRESSURE-001', reviewStatus:'approved' },
  { id:'CARD-14', stage:'S4', title:'大气层最冷的区域', body:'在中间层顶附近，平均温度约为 −85°C——这是地球大气中最冷的区域。', factType:'record', value:-85, unit:'°C', sourceUrl:nasaLayers, sourceTitle:'NASA — 地球大气：一块多层蛋糕', sourceDate:'2024-10-22', assetId:'SCI-COLD-001', reviewStatus:'approved' },
  { id:'CARD-15', stage:'S4', title:'流星在这里燃尽光芒', body:'大多数流星在中间层烧毁，大约在地球上空 50 到 80 千米之间。', factType:'atmosphere', value:80, unit:'km', sourceUrl:nasaLayers, sourceTitle:'NASA — 地球大气：一块多层蛋糕', sourceDate:'2024-10-22', assetId:'SCI-METEOR-001', reviewStatus:'approved' },
  { id:'CARD-16', stage:'S4', title:'最高的云', body:'夜光云在中间层顶附近生成，在合适的条件下可于日落后被观测到。', factType:'atmosphere', value:80, unit:'km', sourceUrl:nasaLayers, sourceTitle:'NASA — 地球大气：一块多层蛋糕', sourceDate:'2024-10-22', assetId:'SCI-NLC-001', reviewStatus:'approved' },
  { id:'CARD-17', stage:'S4', title:'100 千米只是一个约定', body:'卡门线是一个方便使用的 100 千米约定。大气在那里并没有一条实实在在的边界。', factType:'scale', value:100, unit:'km', sourceUrl:nasaLayers, sourceTitle:'NASA — 地球大气：一块多层蛋糕', sourceDate:'2024-10-22', assetId:'SCI-KARMAN-001', reviewStatus:'approved' },
  { id:'CARD-18', stage:'S5', title:'极光生活在这上面', body:'当高能粒子激发大气气体时，极光便在热层中出现。', factType:'atmosphere', value:100, unit:'km', sourceUrl:nasaAtmosphere, sourceTitle:'NASA — 什么是地球大气？', sourceDate:'2024-05-13', assetId:'SCI-AURORA-001', reviewStatus:'approved' },
  { id:'CARD-19', stage:'S5', title:'所谓入轨，其实是向侧面坠落', body:'空间站之所以停留在高空，是因为它向前飞得足够快，使它的坠落始终擦过地球而不落下。', factType:'orbit', value:408, unit:'km', sourceUrl:nasaIss, sourceTitle:'NASA — 空间站数据与图表', sourceDate:'2026-08-27', assetId:'SCI-ORBIT-001', reviewStatus:'approved' },
  { id:'CARD-20', stage:'S5', title:'你已跨越 408 千米', body:'国际空间站的轨道高度会有波动，但典型值大约在地球上空 400 千米左右。', factType:'orbit', value:408, unit:'km', sourceUrl:nasaIss, sourceTitle:'NASA — 空间站数据与图表', sourceDate:'2026-08-27', assetId:'SCI-ISS-001', reviewStatus:'approved' },
];

export const formatHeight = (heightM: number) => heightM >= 1000
  ? `${Math.round(heightM / 100) / 10} km`
  : `${Math.round(heightM)} m`;

export const progressToHeight = (progress: number) => {
  if (progress <= 0) return 0;
  if (progress >= 1) return 408_000;
  const boundaries = [0, 2_000, 12_000, 50_000, 100_000, 408_000];
  const segment = Math.min(4, Math.floor(progress * 5));
  const local = progress * 5 - segment;
  const start = boundaries[segment]!;
  const end = boundaries[segment + 1]!;
  return Math.round(Math.exp(Math.log(start + 1) + (Math.log(end + 1) - Math.log(start + 1)) * local) - 1);
};

export const stageIndexForProgress = (progress: number) => Math.min(4, Math.floor(Math.max(0, progress) * 5));

export const cardsForJourney = (cityId: CityId, seen: string[] = []) => {
  const eligible = knowledgeCards.filter((card) => !card.cityId || card.cityId === cityId);
  const unseen = eligible.filter((card) => !seen.includes(card.id));
  const previouslySeen = eligible.filter((card) => seen.includes(card.id));
  return [...unseen, ...previouslySeen].slice(0, 12);
};

/* ------------------------------------------------------------------ *
 * Waypoints: altitude-triggered info markers along the climb.
 * `epilogue` waypoints sit beyond 408 km and only appear in the list.
 * ------------------------------------------------------------------ */

export type Waypoint = {
  id: string;
  heightM: number;
  kind: WaypointKind;
  sourceUrl: string;
  sourceTitle: string;
  epilogue?: boolean;
};

export const waypoints: Waypoint[] = [
  { id: 'WP-FORT-RENO', heightM: 125, kind: 'terrain', sourceUrl: 'https://www.nps.gov/places/fort-reno.htm', sourceTitle: 'National Park Service — Fort Reno' },
  { id: 'WP-WASHINGTON-MONUMENT', heightM: 169, kind: 'city', sourceUrl: 'https://www.nps.gov/wamo/learn/historyculture/index.htm', sourceTitle: 'National Park Service — Washington Monument' },
  { id: 'WP-HELO', heightM: 1_500, kind: 'flight', sourceUrl: 'https://en.wikipedia.org/wiki/Helicopter', sourceTitle: 'Wikipedia — Helicopter' },
  { id: 'WP-LHASA', heightM: 3_650, kind: 'terrain', sourceUrl: 'https://en.wikipedia.org/wiki/Lhasa', sourceTitle: 'Wikipedia — Lhasa' },
  { id: 'WP-EVEREST', heightM: 8_848.86, kind: 'terrain', sourceUrl: 'https://en.wikipedia.org/wiki/Mount_Everest', sourceTitle: 'Wikipedia — Mount Everest' },
  { id: 'WP-JET', heightM: 10_000, kind: 'flight', sourceUrl: 'https://en.wikipedia.org/wiki/Jet_airliner', sourceTitle: 'Wikipedia — Jet airliner' },
  { id: 'WP-CONCORDE', heightM: 18_000, kind: 'flight', sourceUrl: 'https://en.wikipedia.org/wiki/Concorde', sourceTitle: 'Wikipedia — Concorde' },
  { id: 'WP-MOTHERC', heightM: 20_000, kind: 'weather', sourceUrl: 'https://en.wikipedia.org/wiki/Polar_stratospheric_cloud', sourceTitle: 'Wikipedia — Polar stratospheric cloud' },
  { id: 'WP-BALLOON', heightM: 21_000, kind: 'record', sourceUrl: 'https://en.wikipedia.org/wiki/Hot_air_balloon', sourceTitle: 'Wikipedia — Hot air balloon records' },
  { id: 'WP-SR71', heightM: 25_900, kind: 'record', sourceUrl: 'https://en.wikipedia.org/wiki/Lockheed_SR-71_Blackbird', sourceTitle: 'Wikipedia — SR-71 Blackbird' },
  { id: 'WP-LOON', heightM: 30_000, kind: 'flight', sourceUrl: 'https://en.wikipedia.org/wiki/Loon_LLC', sourceTitle: 'Wikipedia — Loon LLC' },
  { id: 'WP-SKYDIVE', heightM: 38_969, kind: 'record', sourceUrl: 'https://en.wikipedia.org/wiki/Red_Bull_Stratos', sourceTitle: 'Wikipedia — Red Bull Stratos' },
  { id: 'WP-MAXQ', heightM: 55_000, kind: 'flight', sourceUrl: 'https://en.wikipedia.org/wiki/Max_Q', sourceTitle: 'Wikipedia — Max Q' },
  { id: 'WP-X15', heightM: 107_800, kind: 'record', sourceUrl: 'https://en.wikipedia.org/wiki/North_American_X-15', sourceTitle: 'Wikipedia — X-15' },
  { id: 'WP-REENTRY', heightM: 120_000, kind: 'china', sourceUrl: 'https://en.wikipedia.org/wiki/Shenzhou_(spacecraft)', sourceTitle: 'Wikipedia — Shenzhou' },
  { id: 'WP-AURORA', heightM: 150_000, kind: 'weather', sourceUrl: 'https://www.swpc.noaa.gov/phenomena/aurora', sourceTitle: 'NOAA SWPC — Aurora' },
  { id: 'WP-TIANGONG', heightM: 340_000, kind: 'china', sourceUrl: 'https://en.wikipedia.org/wiki/Tiangong_space_station', sourceTitle: 'Wikipedia — Tiangong space station' },
  { id: 'WP-ISS', heightM: 400_000, kind: 'space', sourceUrl: 'https://www.nasa.gov/international-space-station/space-station-facts-and-figures/', sourceTitle: 'NASA — Station Facts and Figures' },
  { id: 'WP-GEO', heightM: 35_786_000, kind: 'space', sourceUrl: 'https://en.wikipedia.org/wiki/Geostationary_orbit', sourceTitle: 'Wikipedia — Geostationary orbit', epilogue: true },
];

export const scrollWaypoints = waypoints.filter((wp) => !wp.epilogue);

/* ------------------------------------------------------------------ *
 * Atmosphere telemetry: simplified ISA model for real-time readouts.
 * ------------------------------------------------------------------ */

export type AtmosphereSample = { tempC: number; pressureHpa: number; densityPct: number; o2Pct: number };

export const atmosphereAt = (heightM: number): AtmosphereSample => {
  const km = Math.max(0, heightM) / 1000;
  let tempC: number;
  if (km <= 11) tempC = 15 - 6.5 * km;
  else if (km <= 20) tempC = -56.5;
  else if (km <= 32) tempC = -56.5 + (km - 20);
  else if (km <= 47) tempC = -44.5 + 2.8 * (km - 32);
  else if (km <= 51) tempC = -2.5;
  else if (km <= 71) tempC = -2.5 - 2.8 * (km - 51);
  else if (km <= 84.85) tempC = -58.5 - 2 * (km - 71);
  else tempC = -86.2;
  const pressureHpa = 1013.25 * Math.exp(-Math.max(0, heightM) / 8434);
  const densityPct = Math.max(0, (pressureHpa / 1013.25) * (288.15 / (tempC + 273.15)) * 100);
  return { tempC, pressureHpa, densityPct, o2Pct: densityPct };
};

export const formatTelemetry = (tempC: number, pressureHpa: number, pct: number) => {
  const temp = `${Math.round(tempC)}°C`;
  const pressure = pressureHpa >= 100 ? `${Math.round(pressureHpa)}` : pressureHpa >= 1 ? pressureHpa.toFixed(2) : pressureHpa >= 0.001 ? pressureHpa.toFixed(3) : '<0.001';
  const density = pct >= 100 ? pct.toFixed(0) : pct >= 10 ? pct.toFixed(1) : pct >= 0.1 ? pct.toFixed(2) : pct >= 0.001 ? pct.toPrecision(2) : '<0.001';
  return { temp, pressure, density };
};
