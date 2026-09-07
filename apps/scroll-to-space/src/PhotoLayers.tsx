import { useEffect, useRef, useState } from 'react';

const LAYERS = [
  './washington-dc-ascent-v1.webp', // ~300m Washington, D.C. blue-hour ascent
  './layers/f02.png', // ~1km 城市光毯 + 低云
  './layers/f03.png', // ~4km 云隙城市光
  './layers/f04.png', // ~10km 机窗云海日落
  './layers/f05.png', // ~20km 地平线初显弯曲
  './layers/f06.png', // ~35km 平流层地球曲率
  './layers/f07.png', // ~55km 中间层大气蓝弧
  './layers/f08.png', // ~75km 黑空 + 极光弧
  './layers/f09.png', // ~95km 边缘流星划过
  './layers/f10.png', // ~250km 轨道极光 + 城市夜灯
  './layers/f11.png', // ~408km 轨道日出 + 风暴云
];

// Five real photographic layers crossfade + slow Ken-Burns push as the
// journey progresses. Replaces the old procedural WebGL look.
export function PhotoLayers({ progress, quality }: { progress: number; quality: 'full3d' | 'degraded3d' | 'static' }) {
  const targetRef = useRef(progress);
  targetRef.current = progress;
  const [disp, setDisp] = useState(progress);
  const dispRef = useRef(progress);

  useEffect(() => {
    const reduce = quality === 'static' || (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
    if (reduce) { dispRef.current = targetRef.current; setDisp(targetRef.current); return; }
    let raf = 0; let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const k = 1 - Math.exp(-dt * 3.2);
      const next = dispRef.current + (targetRef.current - dispRef.current) * k;
      const settled = Math.abs(targetRef.current - dispRef.current) < 0.0004;
      const nextVal = settled ? targetRef.current : next;
      if (nextVal !== dispRef.current) { dispRef.current = nextVal; setDisp(nextVal); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [quality]);

  const seg = disp * (LAYERS.length - 1); // 0..4 position on the layer track

  return (
    <div className="photo-layers" aria-hidden="true">
      {LAYERS.map((src, i) => {
        const d = Math.abs(seg - i);
        const opacity = Math.max(0, 1 - d);            // crossfade with neighbour
        const local = Math.max(-1, Math.min(1, seg - i)); // -1..1 around this layer
        // slow cinematic push: scale up + drift as we pass through the layer
        const scale = 1.08 + local * 0.06;
        const shift = local * -3;                      // subtle vertical parallax %
        return (
          <img
            key={src}
            src={src}
            alt=""
            style={{
              opacity,
              transform: `scale(${scale}) translateY(${shift}%)`,
              zIndex: Math.round(opacity * 10),
            }}
          />
        );
      })}
      <div className="photo-grade" />
      <div className="sky-glow" />
    </div>
  );
}
