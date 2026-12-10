import { describe, expect, it } from 'vitest';
import { customColorAction, hexToHs, hsToHex, matchesHs } from '../src/domain/colors';
import { COLOR_PRESETS, presetAction } from '../src/domain/presets';
import { lightModel } from '../src/domain/light-state';

describe('color commands and state mapping', () => {
  it('preserves the established seasonal commands', () => {
    expect(presetAction(COLOR_PRESETS.find((p) => p.id === 'red')!).data).toEqual({
      hs_color: [0, 100],
    });
    expect(presetAction(COLOR_PRESETS.find((p) => p.id === 'orange')!).data).toEqual({
      hs_color: [11, 100],
    });
    expect(presetAction(COLOR_PRESETS.find((p) => p.id === 'christmas')!).data).toEqual({
      effect: 'Christmas Red & White',
    });
  });
  it('round-trips RGB hue, saturation and picker brightness', () => {
    for (const hex of ['#ffffff', '#ff0000', '#1280e0', '#5d2344', '#7f3f3f']) {
      const { data } = customColorAction(hex);
      const back = hsToHex(data.hs_color!, (data.brightness! / 255) * 100);
      for (const i of [1, 3, 5])
        expect(
          Math.abs(parseInt(hex.slice(i, i + 2), 16) - parseInt(back.slice(i, i + 2), 16)),
        ).toBeLessThanOrEqual(1);
    }
    expect(customColorAction('#000000')).toEqual({ service: 'turn_off', data: {} });
    expect(() => hexToHs('invalid')).toThrow();
    expect(matchesHs([359.9, 100], [0, 100])).toBe(true);
    expect(matchesHs([100, 0], [0, 0])).toBe(true);
  });
  it('prioritizes effects over stale color and remembers them while off', () => {
    const model = lightModel({
      state: 'on',
      attributes: { effect: 'Christmas Red & White', hs_color: [0, 100], brightness: 64 },
    });
    expect(model.preset).toBe('christmas');
    expect(model.level).toBe(25);
    const off = lightModel({
      state: 'off',
      attributes: {
        effect: null,
        brightness: null,
        remembered_state: { effect: 'Christmas Red & White', brightness: 64, hs_color: [0, 0] },
      },
    });
    expect(off.name).toBe('Christmas Red & White');
    expect(off.level).toBe(25);
  });
  it('normalizes bad attributes and permits explicit recovery from unknown', () => {
    expect(lightModel({ state: 'on', attributes: { hs_color: [123, 45] } }).name).toBe(
      'Custom color',
    );
    expect(
      lightModel({ state: 'on', attributes: { hs_color: ['bad'], brightness: 'bad' } }).hex,
    ).toBe('#ffffff');
    expect(lightModel({ state: 'unknown', attributes: {} }).blocked).toBe(false);
    expect(lightModel({ state: 'unavailable', attributes: {} }).blocked).toBe(true);
    expect(lightModel().blocked).toBe(true);
  });
});
