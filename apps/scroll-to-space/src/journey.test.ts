import { describe, expect, test } from 'vitest';
import { atmosphereAt, cardsForJourney, cities, formatTelemetry, knowledgeCards, progressToHeight, scrollWaypoints, stageIndexForProgress, stages, waypoints } from './story';
import { mergeInput, nextQualityState } from './journey';
import { SCENES, sceneState } from './SceneObjects';

describe('Scroll to Space production contracts', () => {
  test('caps every merged input frame at 0.03 and supports reverse travel', () => {
    let progress = 0;
    const values: number[] = [];
    for (let i = 0; i < 40; i += 1) {
      const next = mergeInput(progress, 5000);
      expect(next - progress).toBeLessThanOrEqual(0.03);
      values.push(next);
      progress = next;
    }
    expect(values.every((value, index) => index === 0 || value >= values[index - 1]!)).toBe(true);
    expect(mergeInput(progress, -5000)).toBeLessThan(progress);
  });

  test('maps progress logarithmically and preserves ordered stage boundaries', () => {
    expect(progressToHeight(0)).toBe(0);
    expect(progressToHeight(1)).toBe(408_000);
    expect([0, .2, .4, .6, .999].map(stageIndexForProgress)).toEqual([0, 1, 2, 3, 4]);
  });

  test('ships exactly 18 fully sourced, approved cards', () => {
    expect(knowledgeCards).toHaveLength(18);
    for (const card of knowledgeCards) {
      expect(card).toMatchObject({ reviewStatus: 'approved' });
      expect(card.sourceUrl).toBeTruthy();
      expect(card.sourceTitle).toBeTruthy();
      expect(card.sourceDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(card.assetId).toBeTruthy();
    }
  });

  test('prioritizes unseen content with no within-journey duplicates', () => {
    const first = cardsForJourney('washington-dc');
    const second = cardsForJourney('washington-dc', first.map((card) => card.id));
    expect(first).toHaveLength(12);
    expect(new Set(second.map((card) => card.id)).size).toBe(second.length);
    expect(second.filter((card) => !first.some((seen) => seen.id === card.id)).length).toBeGreaterThanOrEqual(4);
  });

  test('keeps the Washington opening distinct and upper-atmosphere claims shared', () => {
    expect(cities['washington-dc'].assets).toHaveLength(3);
    expect(cities['washington-dc'].copyIds).toHaveLength(3);
    expect(stages.slice(2).map((stage) => stage.claimId)).toEqual(['CLAIM-S3-STRATOSPHERE', 'CLAIM-S4-KARMAN', 'CLAIM-S5-ORBIT']);
  });

  test('degrades deterministically without changing journey state', () => {
    expect(nextQualityState(20, 'full3d')).toBe('degraded3d');
    expect(nextQualityState(28, 'degraded3d')).toBe('static');
    expect(nextQualityState(40, 'degraded3d')).toBe('degraded3d');
  });

  test('ships 18 scroll waypoints plus one epilogue, all sourced and ordered', () => {
    expect(waypoints).toHaveLength(19);
    expect(scrollWaypoints).toHaveLength(18);
    expect(waypoints.filter((wp) => wp.epilogue)).toHaveLength(1);
    const heights = waypoints.map((wp) => wp.heightM);
    expect([...heights].sort((a, b) => a - b)).toEqual(heights);
    expect(new Set(waypoints.map((wp) => wp.id)).size).toBe(waypoints.length);
    for (const wp of waypoints) {
      expect(wp.sourceUrl).toMatch(/^https:\/\//);
      expect(wp.sourceTitle).toBeTruthy();
      expect(wp.heightM).toBeGreaterThan(0);
    }
    expect(scrollWaypoints.every((wp) => wp.heightM <= 408_000)).toBe(true);
  });

  test('atmosphere model behaves like the ISA reference points', () => {
    const sea = atmosphereAt(0);
    expect(sea.tempC).toBeCloseTo(15, 1);
    expect(sea.pressureHpa).toBeCloseTo(1013.25, 1);
    expect(sea.densityPct).toBeCloseTo(100, 1);
    const tropopause = atmosphereAt(12_000);
    expect(tropopause.tempC).toBeCloseTo(-56.5, 1);
    const mesopause = atmosphereAt(85_000);
    expect(mesopause.tempC).toBeLessThan(-80);
    expect(mesopause.pressureHpa).toBeLessThan(1);
    expect(mesopause.densityPct).toBeLessThan(0.01);
    const orbit = atmosphereAt(408_000);
    expect(orbit.densityPct).toBeGreaterThan(0);
    expect(orbit.densityPct).toBeLessThan(1e-4);
    const seaTel = formatTelemetry(sea.tempC, sea.pressureHpa, sea.densityPct);
    expect(seaTel.temp).toBe('15°C');
    expect(seaTel.pressure).toBe('1013');
    expect(seaTel.density).toBe('100');
  });

  test('scene objects cover every climb band with valid windows and fade math', () => {
    expect(SCENES.length).toBeGreaterThanOrEqual(9);
    expect(new Set(SCENES.map((scene) => scene.id)).size).toBe(SCENES.length);
    const sorted = SCENES.map((scene) => scene.enterM);
    expect([...sorted].sort((a, b) => a - b)).toEqual(sorted);
    for (const scene of SCENES) {
      expect(scene.exitM).toBeGreaterThan(scene.enterM);
      expect(scene.enterM).toBeGreaterThanOrEqual(0);
      expect(scene.exitM).toBeLessThanOrEqual(408_000);
      expect(scene.size).toBeGreaterThan(0);
    }
    // continuous coverage: no altitude gap larger than 5 km between objects
    // (the widest real-world void — between low-orbit satellites and the
    // space station — is kept below this bound)
    for (let i = 1; i < SCENES.length; i += 1) {
      expect(SCENES[i]!.enterM - SCENES[i - 1]!.exitM).toBeLessThanOrEqual(5000);
    }
  });

  test('sceneState fades in/out within its window and hides outside it', () => {
    const airliner = SCENES.find((scene) => scene.id === 'airliner')!;
    expect(sceneState(airliner, airliner.enterM - 1).visible).toBe(false);
    expect(sceneState(airliner, airliner.exitM + 1).visible).toBe(false);
    const mid = sceneState(airliner, (airliner.enterM + airliner.exitM) / 2);
    expect(mid.visible).toBe(true);
    expect(mid.opacity).toBeCloseTo(1, 1);
    const early = sceneState(airliner, airliner.enterM + (airliner.exitM - airliner.enterM) * 0.05);
    expect(early.opacity).toBeLessThan(1);
    expect(early.opacity).toBeGreaterThan(0);
    // altitude ordering: station only appears once the orbit chapter is reached
    const station = SCENES.find((scene) => scene.id === 'station')!;
    expect(station.enterM).toBeGreaterThanOrEqual(250_000);
    expect(sceneState(station, 200_000).visible).toBe(false);
  });
});
