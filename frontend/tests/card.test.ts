import { afterEach, describe, expect, it } from 'vitest';
import '../src/ha/hello-fairy-card';
import type { HelloFairyCard } from '../src/ha/hello-fairy-card';
import type { CardConfig, HassEntity, HomeAssistant } from '../src/types';

const ENTITY = 'light.test';
const entity = (state = 'on', attrs: Record<string, unknown> = {}): HassEntity => ({
  state,
  attributes: {
    effect: 'Christmas Red & White',
    brightness: 255,
    hs_color: null,
    effect_list: ['Solid', 'Christmas Red & White'],
    ...attrs,
  },
});
async function settle(card: HelloFairyCard) {
  await card.updateComplete;
  const controls = card.shadowRoot!.querySelector('hf-light-controls');
  await controls?.updateComplete;
  await controls?.shadowRoot?.querySelector('hf-color-swatches')?.updateComplete;
}
async function makeCard(state = entity(), config: Partial<CardConfig> = {}) {
  const card = document.createElement('hello-fairy-card');
  const calls: unknown[][] = [];
  card.setConfig({ entity: ENTITY, ...config });
  const hass: HomeAssistant = {
    states: { [ENTITY]: state },
    callService: async (...args) => {
      calls.push(args);
    },
  };
  card.hass = hass;
  document.body.append(card);
  await settle(card);
  const query = <T extends HTMLElement = HTMLElement>(selector: string): T => {
    const root = card.shadowRoot!.querySelector('hf-light-controls')!.shadowRoot!;
    const element =
      root.querySelector(selector) ||
      root.querySelector('hf-color-swatches')?.shadowRoot?.querySelector(selector);
    if (!element) throw new Error(`Missing element ${selector}`);
    return element as T;
  };
  return { card, hass, calls, query };
}
afterEach(() => document.body.replaceChildren());

describe('HA card integration boundary', () => {
  it('shows transmission evidence without claiming physical confirmation', async () => {
    const { query } = await makeCard(
      entity('off', {
        last_command: {
          action: 'turn_off',
          result: 'completed',
          started_at: '2026-12-10T04:00:00Z',
          finished_at: '2026-12-10T04:00:01Z',
        },
      }),
    );
    expect(query('.command-diagnostics summary').textContent).toContain('transmitted');
    expect(query('.command-diagnostics').textContent).toContain('Bulb output is not confirmed');
    expect(query('.command-diagnostics time').getAttribute('datetime')).toBe(
      '2026-12-10T04:00:01Z',
    );
  });
  it('shows an external pending command and lets off interrupt it', async () => {
    const { card, query, calls } = await makeCard(
      entity('off', {
        last_command: {
          action: 'turn_on',
          result: 'pending',
          started_at: '2026-12-10T04:00:00Z',
        },
      }),
    );
    expect(query('.status').textContent).toBe('Sending command…');
    query('.power').click();
    await settle(card);
    expect(calls).toEqual([['light', 'turn_off', { entity_id: ENTITY }]]);
  });
  it('validates the configured light domain', () => {
    const card = document.createElement('hello-fairy-card');
    expect(() => card.setConfig({ entity: 'switch.invalid' })).toThrow('Choose a light entity');
  });
  it('clears a local error after a successful external state change', async () => {
    const { card, hass, query } = await makeCard();
    hass.callService = async () => {
      throw new Error('Connection lost');
    };
    query('[data-preset=blue]').click();
    await settle(card);
    expect(query('.status').textContent).toBe('State unknown');
    card.hass = {
      ...hass,
      states: {
        [ENTITY]: entity('on', { effect: 'Solid', hs_color: [220, 55], last_command_error: null }),
      },
    };
    await settle(card);
    expect(query('.status').textContent).toBe('On · Blue');
    expect(query('.error').hidden).toBe(true);
  });
  it('powers on a swatch without resetting brightness or showing duplicate labels', async () => {
    const { card, query, calls } = await makeCard(entity('off'));
    query('[data-preset=blue]').click();
    await settle(card);
    expect(calls).toEqual([['light', 'turn_on', { entity_id: ENTITY, hs_color: [220, 55] }]]);
    expect(query('[data-preset=blue]').textContent?.trim()).toBe('');
  });
  it('sends a single brightness-only action when dragging finishes', async () => {
    const { card, query, calls } = await makeCard();
    const range = query<HTMLInputElement>('#level');
    for (const n of [80, 60, 40]) {
      range.value = String(n);
      range.dispatchEvent(new Event('input'));
    }
    expect(calls).toHaveLength(0);
    range.dispatchEvent(new Event('change'));
    await settle(card);
    expect(calls).toEqual([['light', 'turn_on', { entity_id: ENTITY, brightness_pct: 40 }]]);
  });
  it('follows changes from Apple Home or other HA controls', async () => {
    const { card, hass, query } = await makeCard();
    card.hass = {
      ...hass,
      states: { [ENTITY]: entity('on', { effect: 'Solid', hs_color: [220, 55] }) },
    };
    await settle(card);
    expect(query('.status').textContent).toBe('On · Blue');
    expect(query('[data-preset=blue]').getAttribute('aria-pressed')).toBe('true');
    expect(query('[data-preset=christmas]').getAttribute('aria-pressed')).toBe('false');
  });
  it('commits a custom picker action including its brightness', async () => {
    const { card, query, calls } = await makeCard();
    const picker = query<HTMLInputElement>('#custom-color');
    picker.value = '#ff0000';
    picker.dispatchEvent(new Event('change'));
    await settle(card);
    expect(calls).toEqual([
      ['light', 'turn_on', { entity_id: ENTITY, hs_color: [0, 100], brightness: 255 }],
    ]);
  });
  it('shows plain Home Assistant WebSocket error messages', async () => {
    const { card, hass, query } = await makeCard();
    hass.callService = async () => {
      throw { code: 'home_assistant_error', message: 'Bluetooth timed out' };
    };
    query('[data-preset=blue]').click();
    await settle(card);
    expect(query('.error').textContent).toContain('Bluetooth timed out');
    expect(query('.error').textContent).not.toContain('[object Object]');
  });
  it('shows command errors and retries the same failed request', async () => {
    const { card, hass, query, calls } = await makeCard();
    hass.callService = async (...args) => {
      calls.push(args);
      throw new Error('Connection lost');
    };
    query('[data-preset=blue]').click();
    await settle(card);
    expect(query('.status').textContent).toBe('State unknown');
    expect(query('.error').hidden).toBe(false);
    expect(query('.retry').hidden).toBe(false);
    hass.callService = async (...args) => {
      calls.push(args);
    };
    query('.retry').click();
    await settle(card);
    expect(calls[1]).toEqual(calls[0]);
    expect(query('.error').hidden).toBe(true);
  });
  it('allows off to interrupt a pattern and ignores stale failures', async () => {
    const { card, hass, query, calls } = await makeCard(entity('off'));
    let failUpload!: (error: Error) => void;
    hass.callService = (...args) => {
      calls.push(args);
      return args[1] === 'turn_on'
        ? new Promise((resolve, reject) => {
            failUpload = reject;
          })
        : Promise.resolve();
    };
    query('[data-preset=christmas]').click();
    await settle(card);
    query('.power').click();
    await settle(card);
    failUpload(new Error('Old upload cancelled'));
    await settle(card);
    expect(calls[1][1]).toBe('turn_off');
    expect(query('.error').hidden).toBe(true);
  });
  it('disables missing/unavailable entities and escapes configured names', async () => {
    const { card, hass, query } = await makeCard(entity('unavailable'), {
      name: '<img src=x onerror=alert(1)>',
    });
    expect(query('h2').querySelector('img')).toBeNull();
    expect(query<HTMLButtonElement>('.power').disabled).toBe(true);
    card.hass = { ...hass, states: {} };
    await settle(card);
    expect(query('.status').textContent).toBe('Entity not found');
  });
  it('reports paused schedules rather than promising shutoff', async () => {
    const { card, hass, query } = await makeCard(entity(), {
      theme_entity: 'input_select.theme',
      schedule_entity: 'automation.schedule',
      schedule_label: 'Off at 11 PM',
    });
    card.hass = {
      ...hass,
      states: {
        ...hass.states,
        'input_select.theme': { state: 'Christmas', attributes: {} },
        'automation.schedule': { state: 'off', attributes: {} },
      },
    };
    await settle(card);
    expect(query('.footer').textContent?.trim()).toBe('Christmas theme · Schedule paused');
  });
  it('shows a persisted backend error without inventing a retry action', async () => {
    const { query } = await makeCard(entity('unknown', { last_command_error: 'TimeoutError' }));
    expect(query('.error').hidden).toBe(false);
    expect(query('.retry').hidden).toBe(true);
  });
  it('opens standard HA more-info for this entity', async () => {
    const { card, query } = await makeCard();
    let detail: unknown;
    card.addEventListener('hass-more-info', (event) => {
      detail = (event as CustomEvent).detail;
    });
    query('.details').click();
    expect(detail).toEqual({ entityId: ENTITY });
  });
});
