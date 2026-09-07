import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { selectHostAdapter } from '@eazo/platform';
import { clampProgress, mergeInput } from './journey';
import { PhotoLayers } from './PhotoLayers';
import { SceneObjects } from './SceneObjects';
import { LocaleProvider, useLocale } from './i18n';
import { cardsForJourney, cities, formatHeight, knowledgeCards, progressToHeight, stageIndexForProgress, stages, atmosphereAt, formatTelemetry, scrollWaypoints, waypoints, type CityId, type KnowledgeCard, type Waypoint } from './story';

type RouteMode = 'cinematic' | 'static';
type SensoryState = 'ready' | 'playing' | 'muted' | 'blocked';
const STORAGE_KEY = 'eazo.scroll-to-space.v2';
type StoredState = { cityId?: CityId; seen?: string[]; sound?: boolean; vibration?: boolean; progress?: number };

const readState = (): StoredState => {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as StoredState; }
  catch { return {}; }
};

function CityMark({ cityId }: { cityId: CityId }) {
  const { t } = useLocale();
  return (
    <span className="city-mark-wrap">
      <img className="city-photo" src={`./cities/${cityId}.png`} alt="" aria-hidden="true" loading="lazy" />
      {(t.cities[cityId].marks ?? []).map((mark) => (
        <i key={mark.name} className="landmark" style={{ left: `${mark.x}%`, top: `${mark.y}%` }}><em>{mark.name}</em></i>
      ))}
    </span>
  );
}

function SourceLink({ card }: { card: KnowledgeCard }) {
  const { t } = useLocale();
  return card.sourceUrl.startsWith('https://')
    ? <a href={card.sourceUrl} target="_blank" rel="noreferrer">{t.ui.viewSource}</a>
    : <span>{t.ui.projectSource}</span>;
}

export function App() {
  return <LocaleProvider><Experience /></LocaleProvider>;
}

function Experience() {
  const { t } = useLocale();
  const initial = useMemo(readState, []);
  const prefersReducedMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const [cityId, setCityId] = useState<CityId>(initial.cityId === 'washington-dc' ? initial.cityId : 'washington-dc');
  const [started, setStarted] = useState(false);
  const [progress, setProgress] = useState(initial.progress ?? 0);
  const [routeMode, setRouteMode] = useState<RouteMode>(prefersReducedMotion ? 'static' : 'cinematic');
  const [sound, setSound] = useState(initial.sound ?? true);
  const [vibration, setVibration] = useState(initial.vibration ?? true);
  const [audioState, setAudioState] = useState<SensoryState>('ready');
  const [journeyCards, setJourneyCards] = useState<KnowledgeCard[]>([]);
  const [activeCard, setActiveCard] = useState(0);
  const [scaleOpen, setScaleOpen] = useState(false);
  const [wpQueue, setWpQueue] = useState<Waypoint[]>([]);
  const [wpSeen, setWpSeen] = useState<string[]>([]);
  const [wpOpen, setWpOpen] = useState<Waypoint | null>(null);
  const [wpListOpen, setWpListOpen] = useState(false);
  const [complete, setComplete] = useState(false);
  const [shareState, setShareState] = useState('');
  const [online, setOnline] = useState(navigator.onLine);
  const [quality, setQuality] = useState<'full3d' | 'degraded3d' | 'static'>(prefersReducedMotion ? 'static' : 'full3d');
  const audioRef = useRef<AudioContext | null>(null);
  const lastStageRef = useRef(stageIndexForProgress(progress));
  const host = useMemo(selectHostAdapter, []);

  const stageIndex = stageIndexForProgress(progress);
  const stage = stages[stageIndex]!;
  const heightM = progressToHeight(progress);
  const atm = atmosphereAt(heightM);
  const tel = formatTelemetry(atm.tempC, atm.pressureHpa, atm.densityPct);
  const unlockedWps = scrollWaypoints.filter((wp) => heightM >= wp.heightM);
  const queuedWp = wpQueue[0] ?? null;
  const currentStageCards = journeyCards.filter((card) => card.stage === stage.id);
  const currentCard = currentStageCards[activeCard % Math.max(1, currentStageCards.length)];
  const cityName = t.cities[cityId].name;
  const stageCopy = t.stages[stage.id];
  const currentCardCopy = currentCard ? t.cards[currentCard.id] : null;

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    addEventListener('online', onOnline); addEventListener('offline', onOffline);
    return () => { removeEventListener('online', onOnline); removeEventListener('offline', onOffline); };
  }, []);

  useEffect(() => {
    if (!started) return;
    const fresh = scrollWaypoints.filter((wp) => heightM >= wp.heightM && !wpQueue.some((q) => q.id === wp.id) && !wpSeen.includes(wp.id));
    if (fresh.length) setWpQueue((q) => [...q, ...fresh]);
  }, [heightM, started, wpQueue, wpSeen]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...initial, cityId, sound, vibration, progress }));
  }, [cityId, initial, progress, sound, vibration]);

  useEffect(() => {
    if (!started) return;
    const nextStage = stageIndexForProgress(progress);
    if (nextStage !== lastStageRef.current) {
      const direction = nextStage > lastStageRef.current ? 'up' : 'down';
      lastStageRef.current = nextStage; setActiveCard(0);
      if (vibration) navigator.vibrate?.(18);
      void host.track({ name: 'stage_entered', eventVersion: 1, anonymousSessionId: 'local-session', properties: { stageId: stages[nextStage]!.id, direction } });
    }
    if (progress >= .995 && !complete) {
      setComplete(true);
      const seen = Array.from(new Set([...(initial.seen ?? []), ...journeyCards.map((card) => card.id)]));
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...initial, cityId, seen, sound, vibration, progress: 1 }));
      void host.track({ name: 'experience_complete', eventVersion: 1, anonymousSessionId: 'local-session', properties: { cityId, cardsSeen: journeyCards.length } });
    }
  }, [cityId, complete, host, initial, journeyCards, progress, sound, started, vibration]);

  // Gesture pass: no tap-to-climb buttons — the ascent is driven purely by
  // touch drag (the finger maps 1:1 to progress, no inertia drift) and by the
  // mouse wheel. Arrow keys and the chapter rail stay as non-gesture inputs.
  const GESTURE_PX = 0.0003;    // progress per pixel dragged upward
  const WHEEL_SCALE = 0.0001;   // progress per wheel unit
  const WHEEL_CAP = 0.035;      // max progress a single wheel event may add
  useEffect(() => {
    if (!started || routeMode !== 'cinematic') return;
    let lastY = 0; let tracking = false;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const delta = Math.max(-WHEEL_CAP, Math.min(WHEEL_CAP, event.deltaY * WHEEL_SCALE));
      setProgress((value) => clampProgress(value + delta));
    };
    const onTouchStart = (event: TouchEvent) => { lastY = event.touches[0]!.clientY; tracking = true; };
    const onTouchMove = (event: TouchEvent) => {
      if (!tracking) return;
      const y = event.touches[0]!.clientY;
      event.preventDefault();
      const dy = lastY - y; lastY = y;
      if (dy) setProgress((value) => clampProgress(value + dy * GESTURE_PX));
    };
    const onTouchEnd = () => { tracking = false; };
    addEventListener('wheel', onWheel, { passive: false });
    addEventListener('touchstart', onTouchStart, { passive: true });
    addEventListener('touchmove', onTouchMove, { passive: false });
    addEventListener('touchend', onTouchEnd, { passive: true });
    addEventListener('touchcancel', onTouchEnd, { passive: true });
    return () => {
      removeEventListener('wheel', onWheel);
      removeEventListener('touchstart', onTouchStart);
      removeEventListener('touchmove', onTouchMove);
      removeEventListener('touchend', onTouchEnd);
      removeEventListener('touchcancel', onTouchEnd);
    };
  }, [routeMode, started]);

  const beginAudio = async () => {
    if (!sound) { setAudioState('muted'); return; }
    try {
      const context = new AudioContext(); const oscillator = context.createOscillator(); const gain = context.createGain();
      oscillator.type = 'sine'; oscillator.frequency.value = 55; gain.gain.value = .018;
      oscillator.connect(gain).connect(context.destination); oscillator.start(); await context.resume();
      audioRef.current = context; setAudioState('playing');
    } catch { setSound(false); setAudioState('blocked'); }
  };

  const startJourney = async () => {
    setJourneyCards(cardsForJourney(cityId, initial.seen ?? [])); setStarted(true); setComplete(false); setProgress(0.004);
    setWpQueue([]); setWpSeen([]); setWpOpen(null); setWpListOpen(false);
    await beginAudio();
    void host.track({ name: 'city_selected', eventVersion: 1, anonymousSessionId: 'local-session', properties: { cityId } });
    requestAnimationFrame(() => document.querySelector<HTMLElement>('.journey')?.focus());
  };

  const consumeWp = (wp: Waypoint) => {
    setWpSeen((seen) => (seen.includes(wp.id) ? seen : [...seen, wp.id]));
    setWpQueue((q) => q.filter((item) => item.id !== wp.id));
  };

  // Immersive pass: an unhandled waypoint banner fades away on its own instead
  // of squatting on the picture; tapping it still opens the detail.
  const [wpLeaving, setWpLeaving] = useState(false);
  useEffect(() => {
    if (!queuedWp) return;
    setWpLeaving(false);
    const leave = window.setTimeout(() => setWpLeaving(true), 11000);
    const drop = window.setTimeout(() => {
      setWpSeen((seen) => (seen.includes(queuedWp.id) ? seen : [...seen, queuedWp.id]));
      setWpQueue((q) => q.filter((item) => item.id !== queuedWp.id));
    }, 12500);
    return () => { window.clearTimeout(leave); window.clearTimeout(drop); };
  }, [queuedWp]);

  const setStage = useCallback((index: number) => setProgress(index === 4 ? .98 : index / 5 + .02), []);
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (['ArrowUp', 'ArrowRight', 'PageDown', ' '].includes(event.key)) { event.preventDefault(); setProgress((value) => mergeInput(value, 1200)); }
    if (['ArrowDown', 'ArrowLeft', 'PageUp'].includes(event.key)) { event.preventDefault(); setProgress((value) => mergeInput(value, -1200)); }
    if (event.key === 'Home') setProgress(0); if (event.key === 'End') setProgress(.995);
  };

  const toggleSound = async () => {
    const next = !sound; setSound(next);
    if (!next) { await audioRef.current?.suspend(); setAudioState('muted'); }
    else if (audioRef.current) { await audioRef.current.resume(); setAudioState('playing'); }
    else await beginAudio();
  };

  const shareResult = async () => {
    setShareState(t.ui.shareOpening);
    try {
      const { share } = await import('@eazo/sdk');
      const result = await share.compose({ text: t.ui.shareText(cityName), sourceAppId: 'scroll-to-space', targetPath: `/?city=${cityId}` });
      if (result.accepted) setShareState(t.ui.shareReady);
      else { await navigator.clipboard?.writeText(`Scroll to Space · ${cityName} → 408 km`); setShareState(t.ui.shareCopied); }
    } catch { setShareState(t.ui.shareLocal); }
  };

  const restart = (nextCity = cityId) => {
    setCityId(nextCity); setJourneyCards(cardsForJourney(nextCity, readState().seen ?? [])); setProgress(.004);
    setComplete(false); setActiveCard(0); setShareState('');
    setWpQueue([]); setWpOpen(null); setWpListOpen(false);
  };

  if (!started) return <div className="launch-shell">
    <a className="skip-link" href="#launch-main">{t.ui.skipToLaunch}</a>
    <div className="launch-visual" aria-hidden="true"><img src="./layers/s5.png" alt=""/><span className="visual-coordinate visual-coordinate--top">{t.ui.orbitCoordinate}</span><span className="visual-coordinate visual-coordinate--bottom">{t.ui.groundCoordinate}</span></div>
    <main id="launch-main" className="launch-main" tabIndex={-1}>
      <section className="launch-copy"><p className="launch-line">{t.ui.launchLine}</p></section>
      <section className="city-picker" aria-labelledby="city-title">
        <div className="picker-head"><span id="city-title">{t.ui.pickerTitle}</span></div>
        <div className="city-grid">{(Object.keys(cities) as CityId[]).map((id) => { const selected = cityId === id; return <button className="city-card" data-selected={selected} key={id} onClick={() => setCityId(id)} aria-pressed={selected}><CityMark cityId={id}/><strong>{t.cities[id].name}</strong><span className="selection-mark">{selected ? t.ui.selected : t.ui.select}</span></button>; })}</div>
        {prefersReducedMotion && <p className="route-note" role="status">{t.ui.reducedMotionNote}</p>}
        <button className="launch-button" onClick={() => void startJourney()}><span>{t.ui.beginAscent}</span></button>
        <p className="microcopy">{t.ui.microcopy}</p>
      </section>
    </main><div className="launch-scroll-cue" aria-hidden="true"><i/>{t.ui.scrollCue}</div>
  </div>;

  return <div className={`journey quality-${quality}`} data-stage={stage.id} data-progress={progress} data-audio-state={audioState} tabIndex={0} onKeyDown={onKeyDown}>
    <a className="skip-link" href="#nonvisual-route">{t.ui.skipJourney}</a><PhotoLayers progress={progress} quality={quality}/><SceneObjects heightM={heightM}/><div className="grain" aria-hidden="true"/>
    <header className="journey-nav"><button className="wordmark button-reset" onClick={() => setStarted(false)}>Scroll to Space</button><div className="nav-tools"><span className="network-state" data-online={online}>{online ? t.ui.cached : t.ui.offline}</span><button className="tool-button" onClick={() => void toggleSound()} aria-pressed={sound}>{sound ? t.ui.soundOn : t.ui.soundOff}</button><button className="tool-button" onClick={() => setVibration((value) => !value)} aria-pressed={vibration}>{vibration ? t.ui.vibrateOn : t.ui.vibrateOff}</button></div></header>
    <main className="journey-overlay">
      <section className="altimeter" aria-live="polite" aria-atomic="true"><p><span>{stage.id} / 05</span>{cityName} · {stageCopy.atmosphere}</p><strong>{formatHeight(heightM)}</strong><span>{t.ui.altitudeNote}</span></section>
      <aside className="telemetry" aria-label={t.ui.telemetryLabel}><p className="telemetry-title">{t.ui.telemetryLabel}</p><dl><div><dt>{t.ui.telTemp}</dt><dd>{tel.temp}</dd></div><div><dt>{t.ui.telPress}</dt><dd>{tel.pressure}<small>hPa</small></dd></div><div><dt>{t.ui.telDensity}</dt><dd>{tel.density}%</dd></div><div><dt>{t.ui.telO2}</dt><dd>{tel.density}%</dd></div></dl></aside>
      <section className="chapter-card">{queuedWp && !wpOpen && !wpListOpen && (() => { const qc = t.waypoints[queuedWp.id]!; return (
        <div className="wp-banner" role="status" data-kind={queuedWp.kind} data-leaving={wpLeaving}>
          <span className="wp-banner-tag"><i/><span>{t.ui.wpNew} · {formatHeight(queuedWp.heightM)}</span></span>
          <button className="wp-banner-main" onClick={() => { setWpOpen(queuedWp); consumeWp(queuedWp); }}><strong>{qc.title}</strong><small>{qc.line}</small></button>
          <div className="wp-banner-actions"><button onClick={() => { setWpOpen(queuedWp); consumeWp(queuedWp); }}>{t.ui.wpView}</button><button onClick={() => consumeWp(queuedWp)}>{t.ui.wpLater}</button></div>
        </div>); })()}<div className="chapter-grip" aria-hidden="true"/><div className="chapter-label"><span>{stage.id}</span><span>{stageCopy.range}</span></div><h1>{stageCopy.prompt}</h1><p>{stageIndex < 2 ? t.cities[cityId].scene : currentCardCopy?.body ?? t.ui.continueClimbing}</p>{currentCard && currentCardCopy && <div className="fact-source"><span>{currentCardCopy.title}</span><SourceLink card={currentCard}/></div>}{currentStageCards.length > 1 && <button className="next-discovery" onClick={() => setActiveCard((value) => value + 1)}>{t.ui.nextDiscovery} <span>{(activeCard % currentStageCards.length) + 1}/{currentStageCards.length}</span></button>}<button className="discoveries-row" onClick={() => setWpListOpen(true)}><span>{t.ui.wpList}</span><span className="discoveries-count">{t.ui.wpProgress(unlockedWps.length, scrollWaypoints.length)}</span></button></section>
      <div className="journey-controls" aria-hidden="true"><span className="drag-glyph"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14"/><path d="M19 12l-7 7-7-7"/></svg><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg></span><small>{routeMode === 'cinematic' ? t.ui.dragHint : t.ui.tapHint}</small></div>
      <nav className="stage-rail" aria-label="Journey chapters">{stages.map((item, index) => <button key={item.id} aria-label={`Go to ${item.id}: ${t.stages[item.id].name}`} aria-current={index === stageIndex ? 'step' : undefined} onClick={() => setStage(index)}><span>{item.id}</span><i/><small>{t.stages[item.id].name}</small></button>)}</nav>
      <button className="scale-button" aria-label={t.ui.scaleNotes} onClick={() => setScaleOpen(true)}>{t.ui.scaleNotes}</button><div className="progress-track" aria-label={`${Math.round(progress * 100)} percent complete`}><i style={{ height: `${progress * 100}%` }}/></div>
    </main>
    <p className="image-credit">{t.ui.imageCredit}</p>
    <section id="nonvisual-route" className="sr-route" aria-label={t.ui.srTitle}><h2>{t.ui.srTitle}</h2><ol>{stages.map((item, index) => <li key={item.id}><button onClick={() => setStage(index)}>{item.id}: {t.stages[item.id].name}, {t.stages[item.id].range}. {t.stages[item.id].prompt}</button></li>)}</ol></section>
    {wpOpen && (() => { const oc = t.waypoints[wpOpen.id]!; return (
      <div className="modal-backdrop" role="presentation" onMouseDown={() => setWpOpen(null)}><section className="wp-modal" role="dialog" aria-modal="true" aria-labelledby={`wp-title-${wpOpen.id}`} onMouseDown={(event) => event.stopPropagation()}>
        <button className="modal-close" onClick={() => setWpOpen(null)} aria-label={t.ui.wpClose}>×</button>
        <p className="chapter">{t.ui.wpHeight(formatHeight(wpOpen.heightM))}</p>
        <h2 id={`wp-title-${wpOpen.id}`}>{oc.title}</h2>
        <p className="wp-line">{oc.line}</p>
        <p className="wp-detail">{oc.detail}</p>
        <div className="fact-source"><span>{oc.sourceTitle}</span><a href={wpOpen.sourceUrl} target="_blank" rel="noreferrer">{t.ui.viewSource}</a></div>
        <div className="wp-modal-actions"><button onClick={() => setWpOpen(null)}>{t.ui.wpClose}</button><button onClick={() => { setWpOpen(null); setWpListOpen(true); }}>{t.ui.wpAll}</button></div>
      </section></div>); })()}
    {wpListOpen && (
      <div className="modal-backdrop" role="presentation" onMouseDown={() => setWpListOpen(false)}><section className="wp-modal wp-list" role="dialog" aria-modal="true" aria-labelledby="wp-list-title" onMouseDown={(event) => event.stopPropagation()}>
        <button className="modal-close" onClick={() => setWpListOpen(false)} aria-label={t.ui.wpClose}>×</button>
        <p className="chapter">{t.ui.wpList} · {t.ui.wpProgress(unlockedWps.length, scrollWaypoints.length)}</p>
        <h2 id="wp-list-title">{t.ui.wpList}</h2>
        {unlockedWps.length === 0 ? <p className="wp-empty">{t.ui.wpEmpty}</p> : <ol className="wp-list-items">{[...unlockedWps].sort((a, b) => a.heightM - b.heightM).map((wp) => { const c = t.waypoints[wp.id]!; return <li key={wp.id}><button onClick={() => setWpOpen(wp)} data-kind={wp.kind}><span className="wp-kind">{formatHeight(wp.heightM)}</span><strong>{c.title}</strong><small>{c.line}</small></button></li>; })}</ol>}
        <div className="wp-further"><p className="wp-further-title">{t.ui.wpFurther}</p><button onClick={() => { const geo = waypoints.find((w) => w.epilogue); if (geo) setWpOpen(geo); }} data-kind="space"><span className="wp-kind">{formatHeight(35_786_000)}</span><strong>{t.waypoints['WP-GEO']!.title}</strong><small>{t.waypoints['WP-GEO']!.line}</small></button></div>
      </section></div>)}
    {audioState === 'blocked' && <div className="toast" role="status">{t.ui.toastBlocked}</div>}
    {scaleOpen && <div className="modal-backdrop" role="presentation" onMouseDown={() => setScaleOpen(false)}><section className="scale-modal" role="dialog" aria-modal="true" aria-labelledby="scale-title" onMouseDown={(event) => event.stopPropagation()}><button className="modal-close" onClick={() => setScaleOpen(false)} aria-label={t.ui.scaleNotes}>×</button><p className="chapter">{t.ui.scaleEyebrow}</p><h2 id="scale-title">{t.ui.scaleTitle1}<br/>{t.ui.scaleTitle2}</h2><dl><div><dt>{t.ui.scaleHeight}</dt><dd>{heightM}</dd></div><div><dt>{t.ui.scaleDisplay}</dt><dd>{formatHeight(heightM)}</dd></div><div><dt>{t.ui.scaleMapping}</dt><dd>{t.ui.scaleLog}</dd></div><div><dt>{t.ui.scaleLayer}</dt><dd>{stageCopy.atmosphere}</dd></div></dl><p>{t.ui.scaleNote}</p><a href={(currentCard?.sourceUrl.startsWith('https') ?? false) ? currentCard!.sourceUrl : knowledgeCards[16]!.sourceUrl} target="_blank" rel="noreferrer">{currentCardCopy?.sourceTitle ?? t.cards['CARD-17']!.sourceTitle} · {currentCard?.sourceDate ?? knowledgeCards[16]!.sourceDate}</a></section></div>}
    {complete && <div className="completion-backdrop"><section className="completion" role="dialog" aria-modal="true" aria-labelledby="completion-title"><p className="chapter">{t.ui.completeEyebrow(cityName)}</p><h2 id="completion-title">{t.ui.completeTitle1}<br/><em>{t.ui.completeTitle2}</em></h2><p>{t.ui.completeNote(journeyCards.length)}</p><div className="completion-stats"><div><strong>5/5</strong><span>{t.ui.statChapters}</span></div><div><strong>{journeyCards.length}</strong><span>{t.ui.statDiscoveries}</span></div><div><strong>{unlockedWps.length}/{scrollWaypoints.length}</strong><span>{t.ui.completeStatWaypoints}</span></div><div><strong>0</strong><span>{t.ui.statLocation}</span></div></div><p className="completion-geo">{t.ui.wpFurther}：{t.waypoints['WP-GEO']!.line}</p>      <div className="completion-actions"><button className="primary-action" onClick={() => void shareResult()}>{t.ui.shareEazo}</button><button onClick={() => restart()}>{t.ui.rollAgain}</button></div>{shareState && <p className="share-state" role="status">{shareState}</p>}</section></div>}
    <div className="route-switch"><button onClick={() => { const next = routeMode === 'cinematic' ? 'static' : 'cinematic'; setRouteMode(next); setQuality(next === 'static' ? 'static' : 'degraded3d'); }}>{routeMode === 'cinematic' ? t.ui.useStatic : t.ui.useCinematic}</button></div>
  </div>;
}
