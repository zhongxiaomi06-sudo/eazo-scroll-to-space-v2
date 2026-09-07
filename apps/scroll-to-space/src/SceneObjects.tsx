import { memo, useMemo, type ReactNode } from 'react';

/* ------------------------------------------------------------------ *
 * SceneObjects: altitude-triggered silhouettes that drift across the
 * frame while climbing — drones over the city, airliners through the
 * tropopause, a hot-air balloon in the stratosphere, meteors in the
 * mesosphere, a satellite and a space station in orbit. Pure SVG art,
 * positioned in viewport %, driven by the current real height (m).
 * ------------------------------------------------------------------ */

export type SceneDef = {
  id: string;
  enterM: number;   // first height at which the object fades in
  exitM: number;    // height at which it has fully faded out
  x0: number;       // horizontal start (viewport %)
  dx: number;       // horizontal travel while visible (viewport %)
  y: number;        // vertical position (viewport %)
  dy?: number;      // extra vertical drift across the window
  size: number;     // rendered width (px)
  fadeIn?: number;  // share of the window used to fade in (default .15)
  fadeOut?: number; // share used to fade out (default .18)
  float?: number;   // gentle bob amplitude (px, default 8)
  floatDur?: number;// bob period (s, default 5)
  z?: number;
  flip?: boolean;   // mirror horizontally (object heads left)
  glow?: boolean;   // drop-shadow glow for high-altitude objects
  body: ReactNode;
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => v * v * (3 - 2 * v);

export function sceneState(def: SceneDef, heightM: number) {
  if (heightM < def.enterM || heightM > def.exitM) return { visible: false, t: 0, opacity: 0 };
  const span = Math.max(1, def.exitM - def.enterM);
  const t = (heightM - def.enterM) / span;
  const fadeIn = clamp01(t / (def.fadeIn ?? 0.15));
  const fadeOut = clamp01((1 - t) / (def.fadeOut ?? 0.18));
  return { visible: true, t, opacity: smooth(Math.min(fadeIn, fadeOut)) };
}

/* ---- shared palette ------------------------------------------------- */
const INK = '#0b1420';        // near-black silhouette for bright skies
const HULL = '#121f33';       // dark hull for mid-altitude craft
const GLASS = '#dfe9f5';      // lit cabin windows
const NAV_RED = '#ff5f5f';
const NAV_GREEN = '#6fffae';
const GOLD = '#ffd166';
const PANEL = '#4f9dff';
const PANEL_DARK = '#2f6fd0';

const AIRLINER = (
  <svg viewBox="0 0 220 66" role="presentation">
    <defs>
      <linearGradient id="so-contrail" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#eaf2fb" stopOpacity=".95" />
        <stop offset="1" stopColor="#eaf2fb" stopOpacity="0" />
      </linearGradient>
    </defs>
    <g stroke="url(#so-contrail)" strokeWidth="7" strokeLinecap="round" fill="none" opacity=".75">
      <path d="M78 32 C 44 30 8 26 -58 24" />
      <path d="M88 42 C 58 44 30 46 -40 50" strokeWidth="4.5" opacity=".5" />
    </g>
    <g fill={INK}>
      <path d="M6 36 Q 18 25 66 26 L 132 27 Q 170 29 196 38 Q 160 46 56 46 Q 18 46 6 36 Z" />
      <path d="M84 30 L 24 52 L 8 46 L 66 34 Z" />
      <path d="M150 30 L 168 16 L 172 30 Z" />
      <rect x="104" y="42" width="20" height="8" rx="3" />
      <rect x="150" y="42" width="18" height="8" rx="3" />
    </g>
    <g fill={GLASS} opacity=".9">
      {[38, 52, 66, 80, 94, 108, 122, 136].map((x) => <circle key={x} cx={x} cy="34" r="1.7" />)}
    </g>
    <circle cx="178" cy="34" r="2.6" fill={NAV_RED} />
  </svg>
);

const CONCORDE = (
  <svg viewBox="0 0 200 54" role="presentation">
    <defs>
      <linearGradient id="so-conc-trail" x1="1" y1="0" x2="0" y2="0">
        <stop offset="0" stopColor="#eaf2fb" stopOpacity=".85" />
        <stop offset="1" stopColor="#eaf2fb" stopOpacity="0" />
      </linearGradient>
    </defs>
    <g stroke="url(#so-conc-trail)" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".7">
      <path d="M40 34 C 0 34 -40 34 -92 36" />
    </g>
    <g fill={INK}>
      <path d="M8 26 Q 18 24 60 27 L 156 28 Q 186 32 196 38 L 130 40 L 16 40 Q 6 38 8 26 Z" />
      <path d="M26 28 L 60 46 L 82 32 Z" />
      <path d="M16 34 L 20 46 L 8 44 Z" />
    </g>
    <path d="M34 32 L 158 33" stroke={GLASS} strokeWidth="1.6" opacity=".8" />
  </svg>
);

const HELICOPTER = (
  <svg viewBox="0 0 150 60" role="presentation">
    <g fill={INK}>
      <path d="M16 42 Q 16 30 38 27 L 88 27 Q 104 29 106 38 L 106 46 Q 60 46 16 46 Z" />
      <rect x="100" y="31" width="30" height="5" rx="2" />
      <path d="M126 22 L 134 32 L 126 35 Z" />
      <rect x="124" y="14" width="16" height="4" rx="2" />
      <path d="M16 46 L 26 56 L 34 46" />
      <path d="M96 46 L 106 56 L 114 46" />
    </g>
    <g className="so-rotor">
      <rect x="2" y="22" width="74" height="5" rx="2.5" fill={INK} />
      <rect x="34" y="18" width="10" height="12" rx="3" fill={HULL} />
    </g>
    <circle cx="30" cy="36" r="2.6" fill={GOLD} />
  </svg>
);

const DRONE = (
  <svg viewBox="0 0 130 64" role="presentation">
    <g fill={INK}>
      <rect x="52" y="26" width="30" height="11" rx="4" />
      <rect x="34" y="14" width="5" height="35" rx="2.5" />
      <rect x="95" y="14" width="5" height="35" rx="2.5" />
      <rect x="18" y="11" width="30" height="5" rx="2.5" />
      <rect x="86" y="11" width="30" height="5" rx="2.5" />
      <path d="M40 26 L 24 40 L 12 34 L 36 22 Z" />
      <path d="M94 26 L 108 40 L 120 34 L 98 22 Z" />
    </g>
    <circle cx="52" cy="48" r="3.2" fill={NAV_RED} />
    <circle cx="68" cy="48" r="3.2" fill={NAV_GREEN} />
  </svg>
);

const BIRDS = (
  <svg viewBox="0 0 180 40" role="presentation">
    <g stroke={INK} strokeWidth="2.6" strokeLinecap="round" fill="none">
      <path d="M4 26 Q 12 8 21 26 Q 29 8 38 26" />
      <path d="M58 20 Q 65 4 73 20 Q 80 4 88 20" />
      <path d="M104 28 Q 111 12 118 28 Q 125 12 132 28" />
    </g>
  </svg>
);

const BALLOON = (
  <svg viewBox="0 0 100 132" role="presentation">
    <defs>
      <linearGradient id="so-balloon" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f29a63" />
        <stop offset="1" stopColor="#c9764e" />
      </linearGradient>
    </defs>
    <path d="M50 6 C 82 6 90 34 86 53 C 82 69 64 80 50 84 C 36 80 18 69 14 53 C 10 34 18 6 50 6 Z" fill="url(#so-balloon)" />
    <path d="M24 42 Q 50 58 76 42" stroke="rgba(255,255,255,.4)" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    <path d="M42 84 L 39 106 M 58 84 L 61 106" stroke={INK} strokeWidth="2" />
    <rect x="32" y="104" width="36" height="16" rx="4" fill={INK} />
    <path d="M36 112 L 64 112" stroke="rgba(255,255,255,.25)" strokeWidth="2" />
  </svg>
);

const SKYDIVER = (
  <svg viewBox="0 0 80 104" role="presentation">
    <path d="M6 18 Q 40 0 74 18 Q 40 32 6 18 Z" fill="#c9764e" />
    <path d="M40 14 L 40 64" stroke={INK} strokeWidth="1.6" />
    <g fill={INK}>
      <circle cx="40" cy="68" r="5.2" />
      <rect x="36" y="72" width="8" height="14" rx="3" />
      <path d="M36 84 L 30 96 M 44 84 L 50 96" />
    </g>
  </svg>
);

const METEORS = (
  <svg viewBox="0 0 220 150" role="presentation">
    <g className="so-meteor">
      <MeteorPath id="so-m1" d="M40 118 L 132 26" />
    </g>
    <g className="so-meteor">
      <MeteorPath id="so-m2" d="M110 132 L 190 52" />
    </g>
    <g className="so-meteor">
      <MeteorPath id="so-m3" d="M12 84 L 88 8" />
    </g>
  </svg>
);

function MeteorPath({ id, d }: { id: string; d: string }) {
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset=".62" stopColor="#cfe9ff" stopOpacity=".95" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="1" />
        </linearGradient>
      </defs>
      <path d={d} stroke={`url(#${id})`} strokeWidth="2.6" strokeLinecap="round" fill="none" />
    </>
  );
}

const SATELLITE = (
  <svg viewBox="0 0 120 46" role="presentation">
    <rect x="5" y="19" width="34" height="8" rx="2" fill={GOLD} />
    <rect x="7" y="19" width="4" height="8" fill="#c9972f" />
    <rect x="81" y="19" width="34" height="8" rx="2" fill={GOLD} />
    <rect x="109" y="19" width="4" height="8" fill="#c9972f" />
    <rect x="39" y="11" width="42" height="24" rx="4" fill="#1a2b45" />
    <rect x="48" y="0" width="4" height="11" fill="#1a2b45" />
    <circle cx="50" cy="0" r="2.4" fill={GLASS} />
    <circle cx="60" cy="23" r="4" fill={PANEL} opacity=".95" />
    <circle cx="52" cy="23" r="2" fill={GOLD} />
  </svg>
);

const STATION = (
  <svg viewBox="0 0 200 62" role="presentation">
    <rect x="40" y="20" width="120" height="24" rx="6" fill="#dde8f4" />
    <rect x="40" y="20" width="120" height="7" fill="#9db4cf" />
    <rect x="72" y="4" width="36" height="52" rx="5" fill="#c4d5e8" />
    <rect x="72" y="4" width="36" height="8" fill="#8aa3c2" />
    <rect x="6" y="26" width="28" height="9" rx="2" fill={PANEL} />
    <rect x="10" y="26" width="4" height="9" fill={PANEL_DARK} />
    <rect x="166" y="26" width="28" height="9" rx="2" fill={PANEL} />
    <rect x="170" y="26" width="4" height="9" fill={PANEL_DARK} />
    <rect x="108" y="-2" width="3" height="8" fill="#dde8f4" />
    <circle cx="109.5" cy="-2" r="2" fill={NAV_GREEN} />
  </svg>
);

const RADIOSONDE = (
  <svg viewBox="0 0 70 112" role="presentation">
    <circle cx="35" cy="26" r="20" fill="#e8eef7" opacity=".95" />
    <path d="M35 46 L 35 76" stroke={INK} strokeWidth="1.6" />
    <rect x="26" y="76" width="18" height="22" rx="3" fill="#1a2b45" />
    <circle cx="35" cy="87" r="3" fill={PANEL} />
    <path d="M30 98 L 25 108 M 40 98 L 45 108" stroke={INK} strokeWidth="1.6" />
  </svg>
);

const ROCKET = (
  <svg viewBox="0 0 70 120" role="presentation">
    <path d="M35 4 Q 42 22 41 52 L 29 52 Q 28 22 35 4 Z" fill="#dfe9f5" />
    <path d="M35 4 Q 38 14 38 24 L 32 24 Q 32 14 35 4 Z" fill="#8fa7c4" />
    <path d="M24 40 L 14 52 L 24 56 Z" fill={INK} />
    <path d="M46 40 L 56 52 L 46 56 Z" fill={INK} />
    <path d="M33 52 L 33 96 Q 35 102 37 96 L 37 52 Z" fill="#c4d5e8" />
    <path d="M35 96 Q 22 116 18 120 L 52 120 Q 48 116 35 96 Z" fill="#ff8f6b" />
    <path d="M35 96 Q 28 110 26 120 L 30 120 Q 34 108 35 96 Z" fill="#ffd166" />
  </svg>
);

/* ---- the cast, in climb order ---------------------------------------- */
export const SCENES: SceneDef[] = [
  { id: 'birds',    enterM: 300,   exitM: 1700,   x0: 68,  dx: -30, y: 24,  size: 74,  float: 5,  floatDur: 4.2, body: BIRDS },
  { id: 'drone',    enterM: 800,   exitM: 2800,   x0: -12, dx: 52,  y: 32,  size: 88,  float: 7,  floatDur: 5.4, body: DRONE },
  { id: 'heli',     enterM: 1200,  exitM: 4200,   x0: -16, dx: 60,  y: 42,  size: 104, float: 6,  floatDur: 4.8, body: HELICOPTER },
  { id: 'radiosonde',enterM: 4500, exitM: 8000,   x0: 82,  dx: -14, y: 19,  size: 56,  float: 9,  floatDur: 6.6, body: RADIOSONDE },
  { id: 'airliner', enterM: 8000,  exitM: 15000,  x0: 108, dx: -70, y: 26,  size: 150, float: 6,  floatDur: 6,   flip: true, body: AIRLINER },
  { id: 'concorde', enterM: 16000, exitM: 20500,  x0: -20, dx: 55,  y: 20,  size: 132, float: 5,  floatDur: 5.6, body: CONCORDE },
  { id: 'balloon',  enterM: 19000, exitM: 34500,  x0: 74,  dx: -18, y: 19,  size: 92,  float: 10, floatDur: 7,   z: 1, body: BALLOON },
  { id: 'skydiver', enterM: 35500, exitM: 42500,  x0: 16,  dx: 26,  y: 22,  size: 66,  float: 4,  floatDur: 3.8, body: SKYDIVER },
  { id: 'rocket',   enterM: 44000, exitM: 57000,  x0: -14, dx: 42,  y: 16,  size: 58,  float: 2,  floatDur: 4,   flip: true, body: ROCKET },
  { id: 'meteors',  enterM: 57500, exitM: 111000, x0: 30,  dx: -8,  y: 34,  size: 200, float: 0,  floatDur: 1,   z: 2, body: METEORS },
  { id: 'satellite',enterM: 112000,exitM: 296000, x0: 106, dx: -58, y: 15,  size: 74,  float: 4,  floatDur: 6.4, glow: true, body: SATELLITE },
  { id: 'station',  enterM: 300000,exitM: 408000, x0: -18, dx: 46,  y: 13,  size: 132, float: 3,  floatDur: 8,   z: 1, glow: true, body: STATION },
];

function SceneItem({ def, heightM }: { def: SceneDef; heightM: number }) {
  const s = sceneState(def, heightM);
  if (!s.visible || s.opacity <= 0.01) return null;
  const x = def.x0 + def.dx * s.t;
  const y = def.y + (def.dy ?? 0) * s.t;
  return (
    <div
      className={`so${def.glow ? ' so--glow' : ''}`}
      data-so={def.id}
      style={{
        left: `${x}%`,
        top: `${y}%`,
        opacity: s.opacity,
        width: def.size,
        zIndex: def.z ?? 0,
        transform: def.flip ? 'scaleX(-1)' : undefined,
        ['--so-float' as string]: `${def.float ?? 8}px`,
        ['--so-dur' as string]: `${def.floatDur ?? 5}s`,
      }}
    >
      <div className="so-body">{def.body}</div>
    </div>
  );
}

export const SceneObjects = memo(function SceneObjects({ heightM }: { heightM: number }) {
  const visible = useMemo(
    () => SCENES.filter((def) => heightM >= def.enterM && heightM <= def.exitM),
    [heightM],
  );
  if (visible.length === 0) return null;
  return (
    <div className="scene-objects" aria-hidden="true">
      {visible.map((def) => <SceneItem key={def.id} def={def} heightM={heightM} />)}
    </div>
  );
});
