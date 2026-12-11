import { afterEach, describe, expect, it, vi } from 'vitest';
import '../src/ha/hello-fairy-card';
import { sceneEffect } from '../src/domain/scene-previews';
import { savedPresets } from '../src/domain/saved-presets';
import { lightModel } from '../src/domain/light-state';
import type { SceneBrowser } from '../src/components/scene-browser';
import type { HassEntity, HomeAssistant } from '../src/types';

const ENTITY = 'light.one';
const entity = (effect = 'Scene 23', extra: Record<string, unknown> = {}): HassEntity => ({
  state: 'on',
  attributes: {
    effect,
    brightness: 128,
    scene_speed: 54,
    scene_paused: false,
    effect_list: [
      'Solid',
      'Christmas Red & White',
      ...Array.from({ length: 58 }, (_, i) => sceneEffect(i + 1)),
    ],
    saved_presets: [{ id: 'favorite', name: 'Evening scene', effect: 'Scene 23', scene_speed: 54 }],
    ...extra,
  },
});
async function make() {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  const card = document.createElement('hello-fairy-card');
  card.setConfig({ entity: ENTITY });
  const calls: unknown[][] = [];
  const hass: HomeAssistant = {
    states: { [ENTITY]: entity() },
    callService: async (...args) => {
      calls.push(args);
    },
  };
  card.hass = hass;
  document.body.append(card);
  async function settle() {
    await card.updateComplete;
    const controls = card.shadowRoot!.querySelector('hf-light-controls')!;
    await controls.updateComplete;
    await controls.shadowRoot?.querySelector<SceneBrowser>('hf-scene-browser')?.updateComplete;
    await card.shadowRoot?.querySelector('hf-saved-presets')?.updateComplete;
  }
  await settle();
  const controls = card.shadowRoot!.querySelector('hf-light-controls')!;
  const q = <T extends HTMLElement = HTMLElement>(selector: string) =>
    controls.shadowRoot!.querySelector<T>(selector)!;
  return { card, hass, calls, q, settle, controls };
}
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('tabbed scene controls', () => {
  it('browses without sending commands, shows only selected labels, and plays one scene', async () => {
    const { q, settle, calls } = await make();
    q('#tab-scenes').click();
    await settle();
    const browser = q<SceneBrowser>('hf-scene-browser'),
      root = browser.shadowRoot!;
    const tiles = root.querySelectorAll<HTMLButtonElement>('.tile');
    expect(tiles).toHaveLength(12);
    expect([...tiles].every((b) => !b.textContent?.trim())).toBe(true);
    expect(root.textContent?.replace(/\s+/g, ' ')).toContain('13–24 of 58');
    expect(calls).toHaveLength(0);
    expect(q('.status').textContent).toBe('On · Scene 23');
    expect(q('.selection-description').textContent).toBe('Rainbow flow');
    tiles[0]!.click();
    await settle();
    expect(calls).toEqual([['light', 'turn_on', { entity_id: ENTITY, effect: 'Scene 13' }]]);
    expect(q('.status').textContent).toBe('On · Scene 23'); // waits for canonical HA state
  });
  it('uses the integration actions for speed and pause, with one speed commit', async () => {
    const { q, settle, calls, card, hass } = await make();
    q('#tab-scenes').click();
    await settle();
    const range = q<HTMLInputElement>('#scene-speed');
    range.value = '25';
    range.dispatchEvent(new Event('input'));
    expect(calls).toHaveLength(0);
    range.dispatchEvent(new Event('change'));
    await settle();
    q('.scene-pause').click();
    await settle();
    expect(calls).toEqual([
      ['hello_fairy', 'set_scene_speed', { entity_id: ENTITY, speed: 25 }],
      ['hello_fairy', 'pause_scene', { entity_id: ENTITY, paused: true }],
    ]);
    card.hass = { ...hass, states: { [ENTITY]: entity('Scene 23', { scene_paused: true }) } };
    await settle();
    expect(q('.status').textContent).toBe('Paused · Scene 23');
    expect(q('.scene-pause').textContent).toBe('Resume scene');
  });
  it('retains saved-preset dialogs from any tab and uses compact named accessible tiles', async () => {
    const { q, settle, card } = await make();
    q('.save-current').click();
    await settle();
    const library = card.shadowRoot!.querySelector('hf-saved-presets')!;
    expect(library.shadowRoot!.querySelector('dialog')?.open).toBe(true);
    library.shadowRoot!.querySelector<HTMLButtonElement>('.button[type=button]')!.click();
    await settle();
    q('#tab-saved').click();
    await settle();
    const apply = library.shadowRoot!.querySelector('.apply')!;
    expect(apply.getAttribute('aria-label')).toBe('Apply Evening scene');
    expect(apply.textContent?.trim()).toBe('');
    expect(library.libraryVisible).toBe(true);
  });
  it('keeps scene-action retry in the correct namespace and clears state on entity switch', async () => {
    const { q, settle, hass, card, calls } = await make();
    q('#tab-scenes').click();
    await settle();
    hass.callService = async (...args) => {
      calls.push(args);
      throw new Error('radio timeout');
    };
    q('.scene-pause').click();
    await settle();
    hass.callService = async (...args) => {
      calls.push(args);
    };
    q('.retry').click();
    await settle();
    expect(calls[0]).toEqual(calls[1]);
    expect(calls[1]![0]).toBe('hello_fairy');
    card.setConfig({ entity: 'light.two' });
    card.hass = { ...hass, states: { 'light.two': entity('Solid') } };
    await settle();
    expect(q('#tab-colors').getAttribute('aria-selected')).toBe('true');
    expect(q('.error').hidden).toBe(true);
  });
  it('accepts scene presets only with valid speed and restores scene attributes while off', () => {
    expect(
      savedPresets([{ id: 'p', name: 'Scene', effect: 'Scene 58', scene_speed: 25 }]),
    ).toHaveLength(1);
    for (const speed of [undefined, 0, 101, NaN, '25', true])
      expect(
        savedPresets([{ id: 'p', name: 'Scene', effect: 'Scene 58', scene_speed: speed }]),
      ).toHaveLength(0);
    const model = lightModel({
      state: 'off',
      attributes: {
        remembered_state: {
          effect: 'Scene 58',
          brightness: 64,
          scene_speed: 25,
          scene_paused: false,
        },
      },
    });
    expect(model.sceneId).toBe(58);
    expect(model.sceneSpeed).toBe(25);
    expect(model.level).toBe(25);
  });
});
