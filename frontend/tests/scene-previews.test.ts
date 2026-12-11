import { describe, expect, it } from 'vitest';
import { SCENE_PREVIEWS, scenePreviewFrame } from '../src/domain/scene-previews';

describe('original scene illustrations', () => {
  it('covers every captured House ID once, marking every preview approximate', () => {
    expect(SCENE_PREVIEWS.map((s) => s.id)).toEqual(Array.from({ length: 58 }, (_, i) => i + 1));
    expect(SCENE_PREVIEWS.every((s) => s.approximate && s.label && s.colors.length)).toBe(true);
  });
  it('produces bounded pixels for all scenes over time and speed', () => {
    for (const scene of SCENE_PREVIEWS)
      for (const seconds of [0, 0.4, 2.3, 18, 10000])
        for (const speed of [1, 54, 100]) {
          const pixels = scenePreviewFrame(scene, seconds, speed, 50);
          expect(pixels).toHaveLength(50);
          for (const [r, g, b, opacity] of pixels) {
            expect([r, g, b].every((v) => Number.isFinite(v) && v >= 0 && v <= 255)).toBe(true);
            expect(opacity).toBeGreaterThanOrEqual(0);
            expect(opacity).toBeLessThanOrEqual(1);
          }
        }
  });
  it('moves the observed rainbow flow and changes its rate with speed', () => {
    const scene = SCENE_PREVIEWS[22]!;
    expect(scenePreviewFrame(scene, 1)).not.toEqual(scenePreviewFrame(scene, 2));
    expect(scenePreviewFrame(scene, 2, 1)).not.toEqual(scenePreviewFrame(scene, 2, 100));
    expect(scenePreviewFrame(scene, 2)).toEqual(scenePreviewFrame(scene, 2));
  });
  it('keeps the observed single-color sparkle palettes distinct', () => {
    const blue = scenePreviewFrame(SCENE_PREVIEWS[55]!, 1);
    const white = scenePreviewFrame(SCENE_PREVIEWS[56]!, 1);
    const orange = scenePreviewFrame(SCENE_PREVIEWS[57]!, 1);
    expect(blue.some((p) => p[3] > 0.9)).toBe(true);
    expect(blue.some((p) => p[3] < 0.1)).toBe(true);
    expect(blue.map((p) => p.slice(0, 3))).not.toEqual(white.map((p) => p.slice(0, 3)));
    expect(orange.map((p) => p.slice(0, 3))).not.toEqual(white.map((p) => p.slice(0, 3)));
  });
  it('rejects invalid clocks and geometry rather than emitting broken canvas data', () => {
    const scene = SCENE_PREVIEWS[0]!;
    expect(() => scenePreviewFrame(scene, NaN)).toThrow();
    expect(() => scenePreviewFrame(scene, 0, Infinity)).toThrow();
    expect(() => scenePreviewFrame(scene, 0, 50, 0)).toThrow();
    expect(() => scenePreviewFrame(scene, 0, 50, 2.5)).toThrow();
  });
});
