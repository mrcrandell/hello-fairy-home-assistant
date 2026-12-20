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

describe('opt-in candidate card', () => {
  const config: Partial<CardConfig> = {
    backend: 'hello_fairy_ble',
    preset_entity: 'number.preset',
    speed_entity: 'number.speed',
  };
  it('shows four one-click presets without editing and keeps OFF available during recall', async () => {
    const recalls = [
      'Christmas Red & White',
      'Bright white',
      'Rainbow flow',
      'Festive four-color stripe',
    ].map((name, index) => ({ id: `preset-${index}`, name }));
    const { card, hass, calls, query } = await makeCard(
      entity('off', {
        recall_presets_version: 1,
        recall_presets: recalls,
      }),
      config,
    );
    expect(calls).toEqual([]);
    query('#tab-saved').click();
    await settle(card);
    const buttons = [...card.shadowRoot!.querySelectorAll<HTMLButtonElement>('[data-recall]')];
    expect(buttons.map((button) => button.textContent?.trim())).toEqual(
      recalls.map((item) => item.name),
    );
    expect(card.shadowRoot!.querySelector('hf-saved-presets')).toBeNull();
    expect(
      card
        .shadowRoot!.querySelector('hf-light-controls')!
        .shadowRoot!.querySelector('.save-current'),
    ).toBeNull();
    let rejectRecall!: (reason: Error) => void;
    hass.callService = async (...args) => {
      calls.push(args);
      if (args[1] === 'recall_preset')
        await new Promise((_, reject) => {
          rejectRecall = reject;
        });
    };
    buttons[2]!.click();
    await settle(card);
    expect(calls[0]).toEqual([
      'hello_fairy_ble',
      'recall_preset',
      { entity_id: ENTITY, preset_id: 'preset-2' },
    ]);
    expect(
      [...card.shadowRoot!.querySelectorAll<HTMLButtonElement>('[data-recall]')].every(
        (button) => button.disabled,
      ),
    ).toBe(true);
    expect(query<HTMLButtonElement>('.power').disabled).toBe(false);
    query('.power').click();
    await settle(card);
    expect(calls[1]).toEqual(['light', 'turn_off', { entity_id: ENTITY }]);
    rejectRecall(new Error('Superseded by OFF'));
    await settle(card);
    expect(query('.error').hidden).toBe(true);
  });
  it('rejects invalid backend and auxiliary entity configuration', () => {
    const card = document.createElement('hello-fairy-card');
    expect(() =>
      card.setConfig({ entity: ENTITY, backend: 'invalid' } as unknown as CardConfig),
    ).toThrow('backend');
    expect(() => card.setConfig({ entity: ENTITY, preset_entity: 'light.other' })).toThrow(
      'number entity',
    );
  });
  it('updates for external number-only changes and hides unsupported operations', async () => {
    // Deliberately include original-only attributes to check backend capability isolation.
    const { card, hass, query, calls } = await makeCard(
      entity('on', { saved_presets: [] }),
      config,
    );
    card.hass = {
      ...hass,
      states: {
        ...hass.states,
        'number.preset': { state: '1', attributes: { min: 1, max: 130 } },
        'number.speed': { state: '54', attributes: { min: 0, max: 100 } },
      },
    };
    await settle(card);
    query<HTMLButtonElement>('#tab-scenes').click();
    await settle(card);
    expect(query('#scene-speed').getAttribute('min')).toBe('0');
    expect(query<HTMLInputElement>('#scene-speed').value).toBe('54');
    const controls = card.shadowRoot!.querySelector('hf-light-controls')!;
    expect(controls.shadowRoot!.querySelector('.scene-pause')).toBeNull();
    expect(controls.shadowRoot!.querySelector('.save-current')).toBeNull();
    expect(card.shadowRoot!.querySelector('hf-saved-presets')).toBeNull();
    expect(query<HTMLButtonElement>('#tab-saved').disabled).toBe(true);
    card.hass = {
      ...card.hass!,
      states: {
        ...card.hass!.states,
        'number.speed': { state: '0', attributes: { min: 0, max: 100 } },
        'number.preset': { state: '23', attributes: { min: 1, max: 130 } },
      },
    };
    await settle(card);
    expect(query<HTMLInputElement>('#scene-speed').value).toBe('0');
    expect(query('.status').textContent).toContain('Scene 23');
    const slider = query<HTMLInputElement>('#scene-speed');
    slider.value = '30';
    slider.dispatchEvent(new Event('change'));
    await settle(card);
    expect(calls).toEqual([['number', 'set_value', { entity_id: 'number.speed', value: 30 }]]);
  });
  it('shows a rejected candidate command and retries the candidate light only', async () => {
    const { card, hass, query, calls } = await makeCard(entity('on', { effect: null }), config);
    hass.callService = async () => {
      throw new Error('Candidate unavailable');
    };
    query('[data-preset=blue]').click();
    await settle(card);
    expect(query('.error').textContent).toContain('Candidate unavailable');
    hass.callService = async (...args) => {
      calls.push(args);
    };
    query<HTMLButtonElement>('.retry').click();
    await settle(card);
    expect(calls).toEqual([['light', 'turn_on', { entity_id: ENTITY, hs_color: [220, 55] }]]);
    expect(query('.error').hidden).toBe(true);
  });
});

it('clears in-flight command feedback when changing backend on the same light', async () => {
  const { card, hass, query } = await makeCard(entity('on', { effect: 'Solid' }));
  let reject!: (error: Error) => void;
  hass.callService = () =>
    new Promise((_, fail) => {
      reject = fail;
    });
  query('[data-preset=blue]').click();
  await settle(card);
  card.setConfig({ entity: ENTITY, backend: 'hello_fairy_ble' });
  await settle(card);
  reject(new Error('Old backend failed'));
  await settle(card);
  expect(query('.error').hidden).toBe(true);
  expect(query('.status').textContent).not.toContain('Sending');
});
