import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { knowledgeCards, stages, waypoints, type CityId, type StageId } from './story';

/* ------------------------------------------------------------------ *
 * Locale: system / zh-CN / en-US, persisted. Default product locale is en-US.
 * ------------------------------------------------------------------ */

export type LocalePreference = 'system' | 'zh-CN' | 'en-US';
export type Locale = 'zh-CN' | 'en-US';

const LOCALE_STORAGE_KEY = 'eazo.scroll-to-space.locale';

export const readLocalePreference = (): LocalePreference => {
  try {
    const value = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (value === 'zh-CN' || value === 'en-US' || value === 'system') return value;
  } catch { /* ignore */ }
  return 'en-US';
};

export const resolveLocale = (preference: LocalePreference): Locale => {
  if (preference !== 'system') return preference;
  const system = globalThis.matchMedia?.('(prefers-language: zh)')?.matches
    ?? /^zh\b/i.test(globalThis.navigator?.language ?? '');
  return system ? 'zh-CN' : 'en-US';
};

export const writeLocalePreference = (preference: LocalePreference) => {
  try { localStorage.setItem(LOCALE_STORAGE_KEY, preference); } catch { /* ignore */ }
};

/* ------------------------------------------------------------------ *
 * Dictionary. zh-CN reuses the curated Chinese content in story.ts as
 * the single source of truth; en-US is authored below.
 * ------------------------------------------------------------------ */

type CardCopy = { title: string; body: string; sourceTitle: string };

export type WaypointCopy = { title: string; line: string; detail: string; sourceTitle: string };

export type Landmark = { name: string; x: number; y: number };

export type Dict = {
  ui: {
    skipToLaunch: string;
    orbitCoordinate: string;
    groundCoordinate: string;
    homeAria: string;
    hostMobile: string;
    hostWeb: string;
    chapter: string;
    launchLine: string;
    titleLine1: string;
    titleLine2: string;
    lede: string;
    metaChapters: string;
    metaDiscoveries: string;
    metaNoGps: string;
    pickerTitle: string;
    select: string;
    selected: string;
    reducedMotionNote: string;
    beginAscent: string;
    microcopy: string;
    scrollCue: string;
    skipJourney: string;
    cached: string;
    offline: string;
    soundOn: string;
    soundOff: string;
    vibrateOn: string;
    vibrateOff: string;
    altitudeNote: string;
    viewSource: string;
    projectSource: string;
    nextDiscovery: string;
    descend: string;
    ascend: string;
    dragHint: string;
    tapHint: string;
    scaleNotes: string;
    imageCredit: string;
    srTitle: string;
    toastBlocked: string;
    scaleEyebrow: string;
    scaleTitle1: string;
    scaleTitle2: string;
    scaleHeight: string;
    scaleDisplay: string;
    scaleMapping: string;
    scaleLog: string;
    scaleLayer: string;
    scaleNote: string;
    telemetryLabel: string;
    telTemp: string;
    telPress: string;
    telDensity: string;
    telO2: string;
    wpNew: string;
    wpView: string;
    wpLater: string;
    wpList: string;
    wpCount: string;
    wpAll: string;
    wpEmpty: string;
    wpLocked: string;
    wpNextUp: string;
    wpFurther: string;
    wpClose: string;
    wpHeight: (height: string) => string;
    wpProgress: (unlocked: number, total: number) => string;
    completeStatWaypoints: string;
    completeEyebrow: (city: string) => string;
    completeTitle1: string;
    completeTitle2: string;
    completeNote: (count: number) => string;
    statChapters: string;
    statDiscoveries: string;
    statLocation: string;
    shareEazo: string;
    rollAgain: string;
    switchCity: string;
    shareOpening: string;
    shareReady: string;
    shareCopied: string;
    shareLocal: string;
    shareText: (city: string) => string;
    useStatic: string;
    useCinematic: string;
    continueClimbing: string;
    langLabel: string;
    langSystem: string;
    langZh: string;
    langEn: string;
  };
  cities: Record<CityId, { name: string; scene: string; marks?: Landmark[] }>;
  stages: Record<StageId, { name: string; range: string; atmosphere: string; prompt: string }>;
  cards: Record<string, CardCopy>;
  waypoints: Record<string, WaypointCopy>;
};

const zhCards: Record<string, CardCopy> = Object.fromEntries(
  knowledgeCards.map((card) => [card.id, { title: card.title, body: card.body, sourceTitle: card.sourceTitle }]),
);

const zhWaypointCopy: Record<string, Omit<WaypointCopy, 'sourceTitle'>> = {
  'WP-FORT-RENO': { title: '华盛顿的自然高点已在脚下', line: '里诺堡公园约 125 米的高地已经落到你下方。', detail: '里诺堡所在高地是华盛顿特区的自然高点之一，城市地形从这里向波托马克河方向展开。' },
  'WP-WASHINGTON-MONUMENT': { title: '你已经高过华盛顿纪念碑', line: '约 169 米高的纪念碑现在落到你脚下。', detail: '华盛顿纪念碑位于国家广场，是首都天际线上最清晰的垂直标记之一。' },
  'WP-HELO': { title: '直升机的巡航层', line: '城市直升机大多在 300–600 米低空飞掠，少数任务会爬到 1 千米以上。', detail: '受旋翼效率与供氧限制，直升机日常飞行大多在 3,000 米以下。救援与观光飞行常在这一高度盘旋——注意别撞上它们。' },
  'WP-LHASA': { title: '拉萨：世界上最高的大城市', line: '海拔 3,650 米，拉萨是一座把「高原」写进日常的城市。', detail: '拉萨海拔约 3,650 米，是世界上海拔最高的大城市之一。初到者会感到缺氧——而此刻空气的稀薄程度正接近那里的水平。' },
  'WP-EVEREST': { title: '珠穆朗玛峰', line: '8,848.86 米——地球陆地的最高点，现在在你下方。', detail: '2020 年中尼联合测量确认珠峰海拔为 8,848.86 米。它曾是人类最难抵达的地方之一，而你正轻松越过它。' },
  'WP-JET': { title: '与客机同层巡航', line: '喷气客机通常在 10–12 千米巡航，窗外就是你现在的高度。', detail: '民航客机巡航高度多在 10,000–12,000 米，那里的空气密度约为海平面的三分之一。省油、少颠簸，是航空公司偏爱的高度。' },
  'WP-CONCORDE': { title: '协和式曾经飞在这里', line: '18 千米——协和式客机退役前，一直在这个高度巡航。', detail: '协和式客机以约 18 千米的巡航高度、2 马赫的速度飞越大西洋，伦敦到纽约只需约 3.5 小时。它于 2003 年退役。' },
  'WP-MOTHERC': { title: '平流层的珍珠云', line: '15–25 千米处，极地平流层云在极寒中泛出虹彩。', detail: '贝母云（极地平流层云）只在极低温下形成，是地球上最高的云之一。它与臭氧消耗的化学过程也有关联。' },
  'WP-BALLOON': { title: '载人热气球的极限', line: '21 千米——人类乘热气球到过的最高处。', detail: '2005 年，印度飞行员维贾伊帕特·辛加尼亚驾驶热气球升至 21,027 米，创造了至今未被打破的纪录。高空寒冷缺氧，他穿着类似宇航服的保护装备。' },
  'WP-SR71': { title: '黑鸟的巡航高度', line: 'SR-71 黑鸟在 25.9 千米高空以 3 倍音速飞行。', detail: 'SR-71「黑鸟」侦察机巡航高度约 25,900 米，速度在 3 马赫以上。钛合金机身因气动加热而膨胀，落地后要等冷却才能加油。' },
  'WP-LOON': { title: '气球曾在平流层放风筝', line: '谷歌 Loon 用超压气球在 18–25 千米高度飘行，提供网络。', detail: 'Loon 项目用平流层气球为偏远地区提供互联网：气球在约 20 千米高空随风巡航，太阳能供电，单次在空可长达数百天。项目已于 2021 年关闭。' },
  'WP-SKYDIVE': { title: '平流层跳伞', line: '2012 年，鲍姆加特纳从 38,969 米一跃而下。', detail: '「红牛平流层跳跃」中，菲利克斯·鲍姆加特纳从约 39 千米高空跳下，自由落体突破音障，最高速度达 1,357 km/h。' },
  'WP-MAXQ': { title: '火箭最艰难的一刻：Max-Q', line: '约 50–60 千米处，火箭承受最大气动压力。', detail: 'Max-Q 是火箭飞行中气动压力最大的时刻，通常出现在起飞后 1–2 分钟、约 50–60 千米高度。工程上常在此处「节流」以保护箭体。' },
  'WP-X15': { title: 'X-15：飞过 100 千米的飞机', line: '1963 年，X-15 火箭飞机飞到 107.8 千米。', detail: '北美 X-15 是火箭动力研究机，1963 年达到 107,960 米，超过 100 千米的卡门线。8 名飞行员因此获得宇航员翼章。' },
  'WP-REENTRY': { title: '神舟回家的起点', line: '返回舱在约 120 千米高度开始感受到大气阻力。', detail: '神舟飞船返回时，在约 120 千米高度开始再入。稀薄空气逐渐制动，随后经历短暂的黑障区，最后在约 10 千米高度打开降落伞。' },
  'WP-AURORA': { title: '极光的舞台', line: '极光大多出现在 100–300 千米高空。', detail: '太阳风粒子沿磁场注入极区大气，激发氧与氮原子发光。绿色极光常见于 100–200 千米，红色极光出现在更高处。' },
  'WP-TIANGONG': { title: '天宫空间站就在附近', line: '中国空间站「天宫」运行在 340–450 千米轨道。', detail: '天宫空间站由天和核心舱等模块组成，轨道高度约 340–450 千米，约 90 分钟绕地球一圈。航天员在轨驻留通常以月计。' },
  'WP-ISS': { title: '与国际空间站同高', line: '400 千米——国际空间站的典型轨道高度。', detail: '国际空间站轨道高度约 330–435 千米（典型值 400 千米），速度约 7.66 km/s，每 92 分钟绕地球一圈。你正好从它旁边经过。' },
  'WP-GEO': { title: '更远处：地球同步轨道', line: '再向上 35,786 千米，卫星会「悬停」在地球上空。', detail: '地球同步轨道距地表 35,786 千米，卫星绕行周期与地球自转同步，因此看起来固定不动。通信与气象卫星大多在这里。' },
};

const zhWaypoints: Record<string, WaypointCopy> = Object.fromEntries(
  waypoints.map((wp) => [wp.id, { ...zhWaypointCopy[wp.id]!, sourceTitle: wp.sourceTitle }]),
);

const zhCities: Dict['cities'] = {
  'washington-dc': {
    name: '华盛顿特区',
    scene: '国家广场、波托马克河与棋盘般的街道，在脚下渐渐融为一体。',
    marks: [
      { name: '林肯纪念堂', x: 42, y: 70 },
      { name: '华盛顿纪念碑', x: 52, y: 52 },
      { name: '国会山', x: 67, y: 34 },
      { name: '波托马克河', x: 18, y: 78 },
    ],
  },
};

const zhStages: Dict['stages'] = Object.fromEntries(
  stages.map((stage) => [stage.id, { name: stage.name, range: stage.range, atmosphere: stage.atmosphere, prompt: stage.prompt }]),
) as Dict['stages'];

const enCards: Record<string, CardCopy> = {
  'CARD-01': { title: 'A city, not a location', body: 'Your starting point is a choice stored on this device. The experience never asks for your precise location.', sourceTitle: 'Scroll to Space privacy note' },
  'CARD-02': { title: "The capital's vertical marker", body: 'The Washington Monument rises about 169 meters above the National Mall and is already below your viewpoint.', sourceTitle: 'National Park Service — Washington Monument' },
  'CARD-05': { title: 'Weather lives with us', body: 'Nearly all weather happens in the troposphere — the densest lowest layer you are still inside.', sourceTitle: "NASA — Earth's Atmosphere: A Multi-Layered Cake" },
  'CARD-06': { title: 'The jet stream overhead', body: 'The fast jet stream typically races about 8 to 14 km above Earth.', sourceTitle: 'NOAA NESDIS — What is the jet stream?' },
  'CARD-07': { title: 'The breathable layer is thin', body: 'The troposphere averages about 12 km thick, varying with latitude and season.', sourceTitle: "NASA — Earth's Atmosphere: A Multi-Layered Cake" },
  'CARD-08': { title: 'Clouds, already below', body: 'Nearly all weather clouds form in the troposphere. You are approaching its upper edge.', sourceTitle: "NASA — What is Earth's Atmosphere?" },
  'CARD-09': { title: 'Airliners borrow this calm', body: 'The lower stratosphere has less turbulence than the troposphere — which is why high-altitude flight prefers it.', sourceTitle: "NASA — What is Earth's Atmosphere?" },
  'CARD-10': { title: 'Ozone turns light into heat', body: 'The stratosphere warms with height because ozone absorbs ultraviolet radiation from the Sun.', sourceTitle: "NASA — Earth's Atmosphere: A Multi-Layered Cake" },
  'CARD-11': { title: 'The sky darkens before space begins', body: 'Above most of the air that scatters light, the blue fades toward black even far below the Kármán line convention.', sourceTitle: "NASA — What is Earth's Atmosphere?" },
  'CARD-12': { title: 'Balloons have reached this height', body: 'High-altitude balloons work in the stratosphere, above ordinary weather and most aviation.', sourceTitle: 'NASA Scientific Balloons' },
  'CARD-13': { title: 'A whole layer, nearly gone', body: 'By 50 km, only a tiny fraction of the atmosphere remains above you.', sourceTitle: 'NASA GISS — Atmospheric Pressure' },
  'CARD-14': { title: "The atmosphere's coldest place", body: 'Near the mesopause, average temperatures reach about −85°C — the coldest region of Earth\u2019s atmosphere.', sourceTitle: "NASA — Earth's Atmosphere: A Multi-Layered Cake" },
  'CARD-15': { title: 'Meteors burn out here', body: 'Most meteors burn up in the mesosphere, roughly 50 to 80 km above Earth.', sourceTitle: "NASA — Earth's Atmosphere: A Multi-Layered Cake" },
  'CARD-16': { title: 'The highest clouds', body: 'Noctilucent clouds form near the mesopause and can be seen after sunset under the right conditions.', sourceTitle: "NASA — Earth's Atmosphere: A Multi-Layered Cake" },
  'CARD-17': { title: '100 km is a convention', body: 'The Kármán line is a convenient 100 km convention. The atmosphere has no real boundary there.', sourceTitle: "NASA — Earth's Atmosphere: A Multi-Layered Cake" },
  'CARD-18': { title: 'Auroras live up here', body: 'Auroras appear in the thermosphere when energetic particles excite atmospheric gases.', sourceTitle: "NASA — What is Earth's Atmosphere?" },
  'CARD-19': { title: 'Orbit is falling sideways', body: 'The station stays aloft because it flies forward fast enough that its fall keeps missing Earth.', sourceTitle: 'NASA — Station Facts and Figures' },
  'CARD-20': { title: 'You have crossed 408 km', body: 'The ISS orbit varies, but typically sits around 400 km above Earth.', sourceTitle: 'NASA — Station Facts and Figures' },
};

const enWaypoints: Record<string, WaypointCopy> = {
  'WP-FORT-RENO': { title: 'The District’s natural high point is below', line: 'Fort Reno’s roughly 125 m ridge has already slipped beneath you.', detail: 'Fort Reno sits on one of the highest natural points in Washington, D.C., where the city terrain begins falling toward the Potomac.', sourceTitle: 'National Park Service — Fort Reno' },
  'WP-WASHINGTON-MONUMENT': { title: 'Above the Washington Monument', line: 'The roughly 169 m obelisk is now beneath you.', detail: 'The Washington Monument stands at the center of the National Mall and remains the capital skyline’s clearest vertical marker.', sourceTitle: 'National Park Service — Washington Monument' },
  'WP-HELO': { title: 'The helicopter layer', line: 'City helicopters mostly skim 300–600 m; a few missions climb past 1 km.', detail: 'Limited by rotor efficiency and oxygen, helicopters rarely fly above 3,000 m. Rescue and sightseeing flights hover around this band — mind the rotorwash.', sourceTitle: 'Wikipedia — Helicopter' },
  'WP-LHASA': { title: 'Lhasa: the world’s loftiest big city', line: 'At 3,650 m, Lhasa is a city that writes “plateau” into daily life.', detail: 'Lhasa sits about 3,650 m above sea level, one of the highest big cities on Earth. New arrivals feel the thin air — which is exactly what you are flying through now.', sourceTitle: 'Wikipedia — Lhasa' },
  'WP-EVEREST': { title: 'Mount Everest', line: '8,848.86 m — the highest point on land, now below you.', detail: 'A 2020 China–Nepal survey confirmed Everest at 8,848.86 m. Once among the hardest places for humans to reach, you pass it with ease.', sourceTitle: 'Wikipedia — Mount Everest' },
  'WP-JET': { title: 'Cruising with the airliners', line: 'Jetliners cruise at 10–12 km — the window seat is at your altitude.', detail: 'Airliners cruise around 10,000–12,000 m, where air density is roughly a third of sea level. Fuel-efficient and calm, it is the height airlines love.', sourceTitle: 'Wikipedia — Jet airliner' },
  'WP-CONCORDE': { title: 'Where Concorde used to fly', line: '18 km — the cruising altitude of Concorde until it retired.', detail: 'Concorde crossed the Atlantic at about 18 km and Mach 2, making London–New York in about 3.5 hours. It retired in 2003.', sourceTitle: 'Wikipedia — Concorde' },
  'WP-MOTHERC': { title: 'Pearl clouds of the stratosphere', line: 'At 15–25 km, polar stratospheric clouds shimmer with iridescence in the deep cold.', detail: 'Nacreous (polar stratospheric) clouds form only at extreme low temperatures — among the highest clouds on Earth. They are also linked to ozone chemistry.', sourceTitle: 'Wikipedia — Polar stratospheric cloud' },
  'WP-BALLOON': { title: 'The hot-air balloon limit', line: '21 km — the highest a human has climbed in a hot-air balloon.', detail: 'In 2005, Indian pilot Vijaypat Singhania flew a hot-air balloon to 21,027 m, a record that still stands. Near-space cold and hypoxia meant protective gear like an astronaut’s.', sourceTitle: 'Wikipedia — Hot air balloon records' },
  'WP-SR71': { title: 'The Blackbird’s cruising height', line: 'The SR-71 flew at 25.9 km, at more than three times the speed of sound.', detail: 'The SR-71 “Blackbird” cruised at about 25,900 m and above Mach 3. Its titanium skin expanded from aerodynamic heating — the jet had to cool down before refueling.', sourceTitle: 'Wikipedia — SR-71 Blackbird' },
  'WP-LOON': { title: 'Balloons kiting in the stratosphere', line: 'Google Loon drifted super-pressure balloons at 18–25 km to deliver internet.', detail: 'Loon used stratospheric balloons to bring connectivity to remote regions: solar-powered, riding the wind near 20 km, some stayed aloft for hundreds of days. The project shut down in 2021.', sourceTitle: 'Wikipedia — Loon LLC' },
  'WP-SKYDIVE': { title: 'The stratospheric jump', line: 'In 2012, Felix Baumgartner jumped from 38,969 m.', detail: 'In Red Bull Stratos, Felix Baumgartner leapt from about 39 km, breaking the sound barrier in free fall with a top speed of 1,357 km/h.', sourceTitle: 'Wikipedia — Red Bull Stratos' },
  'WP-MAXQ': { title: 'Rockets’ hardest moment: Max-Q', line: 'Near 50–60 km, a rocket feels its greatest aerodynamic pressure.', detail: 'Max-Q is the moment of peak aerodynamic stress during a rocket launch, typically one to two minutes in, around 50–60 km. Engines are often throttled there to protect the vehicle.', sourceTitle: 'Wikipedia — Max Q' },
  'WP-X15': { title: 'X-15: the plane past 100 km', line: 'In 1963, the X-15 rocket plane reached 107.8 km.', detail: 'The North American X-15, a rocket-powered research aircraft, reached 107,960 m in 1963 — above the 100 km Kármán line. Eight of its pilots earned astronaut wings.', sourceTitle: 'Wikipedia — X-15' },
  'WP-REENTRY': { title: 'Where Shenzhou comes home', line: 'A returning capsule first feels the atmosphere near 120 km.', detail: 'Shenzhou capsules begin reentry near 120 km. Thin air brakes the fall, a brief blackout follows, and parachutes open around 10 km.', sourceTitle: 'Wikipedia — Shenzhou' },
  'WP-AURORA': { title: 'The aurora stage', line: 'Auroras mostly shine between 100 and 300 km.', detail: 'Solar-wind particles ride magnetic field lines into polar air, exciting oxygen and nitrogen atoms. Green auroras are common at 100–200 km; red ones appear higher.', sourceTitle: 'NOAA SWPC — Aurora' },
  'WP-TIANGONG': { title: 'Tiangong is right nearby', line: 'China’s Tiangong station orbits at 340–450 km.', detail: 'Tiangong, built around the Tianhe core module, orbits about 340–450 km up, circling Earth every ~90 minutes. Crews typically stay for months.', sourceTitle: 'Wikipedia — Tiangong space station' },
  'WP-ISS': { title: 'Level with the ISS', line: '400 km — the typical orbit of the International Space Station.', detail: 'The ISS orbits at roughly 330–435 km (typically ~400 km), moving at about 7.66 km/s and circling Earth every 92 minutes. You are passing right beside it.', sourceTitle: 'NASA — Station Facts and Figures' },
  'WP-GEO': { title: 'Further up: geostationary orbit', line: 'Another 35,786 km, and satellites appear to hover over Earth.', detail: 'Geostationary orbit sits 35,786 km up, where a satellite’s period matches Earth’s rotation, so it hangs fixed in the sky. Most communications and weather satellites live there.', sourceTitle: 'Wikipedia — Geostationary orbit' },
};

const enCities: Dict['cities'] = {
  'washington-dc': {
    name: 'Washington, D.C.',
    scene: 'The National Mall, Potomac River, and gridded avenues slowly merge beneath you.',
    marks: [
      { name: 'Lincoln Memorial', x: 42, y: 70 },
      { name: 'Washington Monument', x: 52, y: 52 },
      { name: 'U.S. Capitol', x: 67, y: 34 },
      { name: 'Potomac River', x: 18, y: 78 },
    ],
  },
};

const enStages: Dict['stages'] = {
  S1: { name: 'Street level', range: '0–2 km', atmosphere: 'Troposphere', prompt: 'The city still has edges.' },
  S2: { name: 'Flight level', range: '2–12 km', atmosphere: 'Troposphere', prompt: 'Weather becomes the floor beneath you.' },
  S3: { name: 'Stratosphere', range: '12–50 km', atmosphere: 'Stratosphere', prompt: 'The blue gives way to ink.' },
  S4: { name: 'Edge country', range: '50–100 km', atmosphere: 'Mesosphere', prompt: 'There is no natural wall here.' },
  S5: { name: 'Orbital quiet', range: '100–408 km', atmosphere: 'Thermosphere', prompt: 'Earth becomes the view.' },
};

const zhDict: Dict = {
  ui: {
    skipToLaunch: '跳到启动控制',
    orbitCoordinate: '408 km · 近地轨道',
    groundCoordinate: '0 m · 地面起点',
    homeAria: 'Scroll to Space 首页',
    hostMobile: 'Eazo 移动端',
    hostWeb: '网页预览',
    chapter: '一段两分钟的尺度之旅 · 0—408 km',
    launchLine: '一段两分钟的滚动——从街面一路到 408 千米轨道。',
    titleLine1: '一路上滚，',
    titleLine2: '直到地球弯曲。',
    lede: '离开一条熟悉的街道，穿越天气、臭氧、流星，抵达那道我们称之为「太空边缘」的美好虚线。',
    metaChapters: '5 个大气层章节',
    metaDiscoveries: '20 条有据可查的发现',
    metaNoGps: '不获取任何定位',
    pickerTitle: '选择你的地面起点',
    select: '选择',
    selected: '已选择',
    reducedMotionNote: '已开启减弱动效，你的旅程将使用静态章节。',
    beginAscent: '开始上升',
    microcopy: '声音与震动仅在点击后开启，两者随时都能关闭。',
    scrollCue: '选择一座城市，离开地面',
    skipJourney: '跳过视觉旅程',
    cached: '路线已缓存',
    offline: '离线 · 路线就绪',
    soundOn: '声音开',
    soundOff: '声音关',
    vibrateOn: '震动开',
    vibrateOff: '震动关',
    altitudeNote: '真实高度 · 对数视觉比例',
    viewSource: '查看来源',
    projectSource: '项目原创来源',
    nextDiscovery: '下一条发现',
    descend: '下降',
    ascend: '上升',
    dragHint: '滑动 / 滚动',
    tapHint: '点按章节',
    scaleNotes: '比例说明',
    imageCredit: '轨道影像：NASA 科学可视化工作室',
    srTitle: '旅程章节',
    toastBlocked: '浏览器未允许声音，旅程将静默继续。',
    scaleEyebrow: '这个视图如何运作',
    scaleTitle1: '真实的高度，',
    scaleTitle2: '压缩的距离。',
    scaleHeight: '高度(米)',
    scaleDisplay: '显示',
    scaleMapping: '映射方式',
    scaleLog: '对数',
    scaleLayer: '所在层',
    scaleNote: '画面中的物体仅作示意，并非按同一物理比例渲染。高度数字才是这段叙事真正的度量。',
    telemetryLabel: '环境遥测',
    telTemp: '温度',
    telPress: '气压',
    telDensity: '空气密度',
    telO2: '含氧量',
    wpNew: '新航点',
    wpView: '查看',
    wpLater: '稍后',
    wpList: '沿途发现',
    wpCount: '已解锁',
    wpAll: '查看全部',
    wpEmpty: '继续上升，解锁沿途的航点。',
    wpLocked: '尚未到达',
    wpNextUp: '下一站',
    wpFurther: '更远处',
    wpClose: '关闭',
    wpHeight: (height) => `海拔 ${height}`,
    wpProgress: (unlocked, total) => `${unlocked} / ${total}`,
    completeStatWaypoints: '航点',
    completeEyebrow: (city) => `旅程完成 · ${city}`,
    completeTitle1: '408 千米。',
    completeTitle2: '一个薄薄的家。',
    completeNote: (count) => `你穿越了五个大气层章节，揭开了 ${knowledgeCards.length} 条有据可查的发现中的 ${count} 条。`,
    statChapters: '章节',
    statDiscoveries: '发现',
    statLocation: '定位请求',
    shareEazo: '通过 Eazo 分享',
    rollAgain: '再滚一次',
    switchCity: '切换城市',
    shareOpening: '正在打开 Eazo…',
    shareReady: '已在 Eazo 编辑器中就绪。',
    shareCopied: '旅程摘要已复制。打开 Eazo 即可发布。',
    shareLocal: '分享暂留在本地，你的旅程很安全。',
    shareText: (city) => `我从${city}一路滚到了轨道高度——穿越五层天空，抵达 408 千米。`,
    useStatic: '改用静态章节',
    useCinematic: '改用动态旅程',
    continueClimbing: '继续穿越大气层吧。',
    langLabel: '语言',
    langSystem: '跟随系统',
    langZh: '中文',
    langEn: 'English',
  },
  cities: zhCities,
  stages: zhStages,
  cards: zhCards,
  waypoints: zhWaypoints,
};

const enDict: Dict = {
  ui: {
    skipToLaunch: 'Skip to launch controls',
    orbitCoordinate: '408 km · Low Earth orbit',
    groundCoordinate: '0 m · Street level',
    homeAria: 'Scroll to Space home',
    hostMobile: 'Eazo Mobile',
    hostWeb: 'Web preview',
    chapter: 'A two-minute scale journey · 0–408 km',
    launchLine: 'A two-minute scroll from street level to orbit — 0 to 408 km.',
    titleLine1: 'Roll upward,',
    titleLine2: 'until the Earth bends.',
    lede: 'Leave a familiar street, pass through weather, ozone and meteors, and reach the beautiful dotted line we call \u201cthe edge of space\u201d.',
    metaChapters: '5 atmosphere chapters',
    metaDiscoveries: '20 sourced discoveries',
    metaNoGps: 'No location access',
    pickerTitle: 'Choose where you leave the ground',
    select: 'Select',
    selected: 'Selected',
    reducedMotionNote: 'Reduced motion is on \u2014 your journey will use still chapters.',
    beginAscent: 'Begin ascent',
    microcopy: 'Sound and vibration start only after you tap; both can be turned off anytime.',
    scrollCue: 'Choose a city, leave the ground',
    skipJourney: 'Skip the visual journey',
    cached: 'Route cached',
    offline: 'Offline · route ready',
    soundOn: 'Sound on',
    soundOff: 'Sound off',
    vibrateOn: 'Vibration on',
    vibrateOff: 'Vibration off',
    altitudeNote: 'Real altitude · logarithmic visual scale',
    viewSource: 'View source',
    projectSource: 'In-house source',
    nextDiscovery: 'Next discovery',
    descend: 'Descend',
    ascend: 'Ascend',
    dragHint: 'Drag / scroll',
    tapHint: 'Tap chapters',
    scaleNotes: 'Scale notes',
    imageCredit: 'Orbit imagery: NASA Scientific Visualization Studio',
    srTitle: 'Journey chapters',
    toastBlocked: 'Browser did not allow sound; the journey continues in silence.',
    scaleEyebrow: 'How this view works',
    scaleTitle1: 'Real heights,',
    scaleTitle2: 'compressed distance.',
    scaleHeight: 'Height (m)',
    scaleDisplay: 'Display',
    scaleMapping: 'Mapping',
    scaleLog: 'Logarithmic',
    scaleLayer: 'Layer',
    scaleNote: 'Objects in the frame are illustrative, not rendered to the same physical scale. The altitude number is the true measure of this story.',
    telemetryLabel: 'Telemetry',
    telTemp: 'Temp',
    telPress: 'Pressure',
    telDensity: 'Air density',
    telO2: 'Oxygen',
    wpNew: 'Waypoint',
    wpView: 'View',
    wpLater: 'Later',
    wpList: 'Discoveries',
    wpCount: 'Unlocked',
    wpAll: 'View all',
    wpEmpty: 'Keep climbing to unlock waypoints.',
    wpLocked: 'Not reached yet',
    wpNextUp: 'Next up',
    wpFurther: 'Further up',
    wpClose: 'Close',
    wpHeight: (height) => `Altitude ${height}`,
    wpProgress: (unlocked, total) => `${unlocked} / ${total}`,
    completeStatWaypoints: 'Waypoints',
    completeEyebrow: (city) => `Journey complete · ${city}`,
    completeTitle1: '408 km.',
    completeTitle2: 'A thin home.',
    completeNote: (count) => `You crossed five atmosphere chapters and uncovered ${count} of ${knowledgeCards.length} sourced discoveries.`,
    statChapters: 'Chapters',
    statDiscoveries: 'Discoveries',
    statLocation: 'Location requests',
    shareEazo: 'Share through Eazo',
    rollAgain: 'Roll again',
    switchCity: 'Switch city',
    shareOpening: 'Opening Eazo\u2026',
    shareReady: 'Ready in the Eazo editor.',
    shareCopied: 'Journey summary copied. Open Eazo to publish.',
    shareLocal: 'Sharing stays local for now \u2014 your journey is safe.',
    shareText: (city) => `I rolled from ${city} all the way to orbital altitude \u2014 through five skies to 408 km.`,
    useStatic: 'Use still chapters',
    useCinematic: 'Use cinematic journey',
    continueClimbing: 'Keep climbing through the atmosphere.',
    langLabel: 'Language',
    langSystem: 'System',
    langZh: '中文',
    langEn: 'English',
  },
  cities: enCities,
  stages: enStages,
  cards: enCards,
  waypoints: enWaypoints,
};

export const dictionaries: Record<Locale, Dict> = { 'zh-CN': zhDict, 'en-US': enDict };

/* ------------------------------------------------------------------ *
 * Provider + hook
 * ------------------------------------------------------------------ */

type LocaleContextValue = {
  preference: LocalePreference;
  locale: Locale;
  setPreference: (preference: LocalePreference) => void;
  t: Dict;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<LocalePreference>('en-US');
  const locale: Locale = 'en-US';

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setPreference = useCallback((next: LocalePreference) => {
    setPreferenceState(next);
    writeLocalePreference(next);
  }, []);

  const value = useMemo(
    () => ({ preference, locale, setPreference, t: dictionaries[locale] }),
    [locale, preference, setPreference],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const value = useContext(LocaleContext);
  if (!value) throw new Error('useLocale must be used inside LocaleProvider');
  return value;
}
