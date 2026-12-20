import { describe, expect, it, vi } from 'vitest';
import { backendModel, candidatePresets, sendBackendAction } from '../src/ha/backend-adapter';
import type { CardConfig, HomeAssistant, LightAction } from '../src/types';

const config: CardConfig = {
  entity: 'light.candidate',
  backend: 'hello_fairy_ble',
  preset_entity: 'number.preset',
  speed_entity: 'number.speed',
};
function host(): HomeAssistant {
  return {
    states: {
      'light.candidate': { state: 'on', attributes: { brightness: 127, hs_color: [220, 55] } },
      'number.preset': { state: '1', attributes: { min: 1, max: 130 } },
      'number.speed': { state: '54', attributes: { min: 0, max: 100 } },
    },
    callService: vi.fn(async () => undefined),
  };
}

describe('candidate backend boundary', () => {
  it('recalls only backend-reported preset IDs with one entity-scoped service', async () => {
    const hass = host();
    Object.assign(hass.states['light.candidate']!.attributes, {
      recall_presets_version: 1,
      recall_presets: [{ id: 'rainbow', name: 'Rainbow flow' }],
    });
    expect(candidatePresets(hass, config)).toEqual([{ id: 'rainbow', name: 'Rainbow flow' }]);
    await sendBackendAction(hass, config, {
      domain: 'hello_fairy_ble',
      service: 'recall_preset',
      data: { preset_id: 'rainbow' },
    });
    expect(hass.callService).toHaveBeenCalledExactlyOnceWith('hello_fairy_ble', 'recall_preset', {
      entity_id: 'light.candidate',
      preset_id: 'rainbow',
    });
    await expect(
      sendBackendAction(hass, config, {
        domain: 'hello_fairy_ble',
        service: 'recall_preset',
        data: { preset_id: 'missing' },
      }),
    ).rejects.toThrow('unavailable');
    await expect(
      sendBackendAction(hass, config, {
        domain: 'hello_fairy_ble',
        service: 'recall_preset',
        data: { preset_id: 'rainbow', brightness: 255 },
      }),
    ).rejects.toThrow('unavailable');
    expect(hass.callService).toHaveBeenCalledTimes(1);
  });
  it('rejects malformed or duplicate reported presets and version mismatches', () => {
    const hass = host();
    for (const value of [
      null,
      [{ id: '', name: 'White' }],
      [
        { id: 'x', name: 'A' },
        { id: 'x', name: 'B' },
      ],
    ]) {
      Object.assign(hass.states['light.candidate']!.attributes, {
        recall_presets_version: 1,
        recall_presets: value,
      });
      expect(candidatePresets(hass, config)).toEqual([]);
    }
    Object.assign(hass.states['light.candidate']!.attributes, {
      recall_presets_version: 2,
      recall_presets: [{ id: 'x', name: 'A' }],
    });
    expect(candidatePresets(hass, config)).toEqual([]);
  });
  it('preserves standard light brightness units and targets only the configured light', async () => {
    const hass = host();
    await sendBackendAction(hass, config, { service: 'turn_on', data: { brightness_pct: 25 } });
    await sendBackendAction(hass, config, {
      service: 'turn_on',
      data: { hs_color: [11, 100], brightness: 128 },
    });
    await sendBackendAction(hass, config, { service: 'turn_off', data: {} });
    expect(hass.callService).toHaveBeenNthCalledWith(1, 'light', 'turn_on', {
      entity_id: 'light.candidate',
      brightness_pct: 25,
    });
    expect(hass.callService).toHaveBeenNthCalledWith(2, 'light', 'turn_on', {
      entity_id: 'light.candidate',
      hs_color: [11, 100],
      brightness: 128,
    });
    expect(hass.callService).toHaveBeenNthCalledWith(3, 'light', 'turn_off', {
      entity_id: 'light.candidate',
    });
    expect(backendModel(hass, config).level).toBe(50);
  });
  it('leaves remembered brightness to the backend without a lossy HA round trip', async () => {
    const hass = host();
    await sendBackendAction(hass, config, { service: 'turn_on', data: { hs_color: [0, 0] } });
    expect(hass.callService).toHaveBeenCalledWith('light', 'turn_on', {
      entity_id: 'light.candidate',
      hs_color: [0, 0],
    });
  });
  it('does not invent remembered brightness while off or override an explicit level', async () => {
    const hass = host();
    hass.states['light.candidate']!.state = 'off';
    hass.states['light.candidate']!.attributes.brightness = null;
    await sendBackendAction(hass, config, { service: 'turn_on', data: { hs_color: [0, 0] } });
    expect(hass.callService).toHaveBeenNthCalledWith(1, 'light', 'turn_on', {
      entity_id: 'light.candidate',
      hs_color: [0, 0],
    });
    hass.states['light.candidate']!.state = 'on';
    hass.states['light.candidate']!.attributes.brightness = 127;
    await sendBackendAction(hass, config, {
      service: 'turn_on',
      data: { hs_color: [0, 0], brightness_pct: 75 },
    });
    expect(hass.callService).toHaveBeenNthCalledWith(2, 'light', 'turn_on', {
      entity_id: 'light.candidate',
      hs_color: [0, 0],
      brightness_pct: 75,
    });
  });
  it('routes compared scenes and zero speed to their respective number entities', async () => {
    const hass = host();
    await sendBackendAction(hass, config, { service: 'turn_on', data: { effect: 'Scene 23' } });
    await sendBackendAction(hass, config, {
      domain: 'hello_fairy',
      service: 'set_scene_speed',
      data: { speed: 0 },
    });
    expect(hass.callService).toHaveBeenNthCalledWith(1, 'number', 'set_value', {
      entity_id: 'number.preset',
      value: 23,
    });
    expect(hass.callService).toHaveBeenNthCalledWith(2, 'number', 'set_value', {
      entity_id: 'number.speed',
      value: 0,
    });
  });
  it('blocks legacy operations and unverified scene selection before writes', async () => {
    const hass = host();
    const actions: LightAction[] = [
      { domain: 'hello_fairy', service: 'pause_scene', data: { paused: true } },
      { domain: 'hello_fairy', service: 'set_pattern_speed', data: { speed: 20 } },
      { service: 'turn_on', data: { effect: 'Christmas Red & White' } },
      { service: 'turn_on', data: { effect: 'Scene 58' } },
      { service: 'turn_on', data: { effect: 'Scene 01', brightness_pct: 50 } },
    ];
    for (const action of actions)
      await expect(sendBackendAction(hass, config, action)).rejects.toThrow();
    expect(hass.callService).not.toHaveBeenCalled();
  });
  it('handles absent or unavailable auxiliary entities without disabling power', async () => {
    const hass = host();
    delete hass.states['number.preset'];
    hass.states['number.speed'] = { state: 'unavailable', attributes: {} };
    const model = backendModel(hass, config);
    expect(model.supportedScenes).toEqual([]);
    expect(model.supportsSpeed).toBe(false);
    expect(model.blocked).toBe(false);
    await expect(
      sendBackendAction(hass, config, {
        domain: 'hello_fairy',
        service: 'set_scene_speed',
        data: { speed: 30 },
      }),
    ).rejects.toThrow();
    await sendBackendAction(hass, config, { service: 'turn_off', data: {} });
    expect(hass.callService).toHaveBeenCalledTimes(1);
  });
  it('does not invent a scene from unknown numeric state or label a saved pattern as solid', () => {
    const hass = host();
    hass.states['number.preset'] = { state: 'unknown', attributes: { min: 1, max: 130 } };
    hass.states['light.candidate']!.attributes.effect = 'Saved endpoint pattern';
    const model = backendModel(hass, config);
    expect(model.sceneId).toBeNull();
    // Unknown current preset is normal in solid-color mode; selection must remain available.
    expect(model.supportedScenes).toEqual([1, 23]);
    expect(model.name).toBe('Saved endpoint pattern');
    expect(model.description).toBe('Saved endpoint pattern');
    expect(model.supportsPause).toBe(false);
    expect(model.supportsPattern).toBe(false);
  });
  it('allows scene selection from solid mode and constrains it to reported bounds', async () => {
    const hass = host();
    hass.states['number.preset'] = { state: 'unknown', attributes: { min: 1, max: 20 } };
    expect(backendModel(hass, config).supportedScenes).toEqual([1]);
    await sendBackendAction(hass, config, { service: 'turn_on', data: { effect: 'Scene 01' } });
    await expect(
      sendBackendAction(hass, config, { service: 'turn_on', data: { effect: 'Scene 23' } }),
    ).rejects.toThrow();
    expect(hass.callService).toHaveBeenCalledTimes(1);
  });
  it('rejects writes to unknown light states and propagates service failures', async () => {
    const hass = host();
    hass.states['light.candidate']!.state = 'unknown';
    await expect(sendBackendAction(hass, config, { service: 'turn_on', data: {} })).rejects.toThrow(
      'unavailable',
    );
    expect(hass.callService).not.toHaveBeenCalled();
    hass.states['light.candidate']!.state = 'on';
    hass.callService = vi.fn(async () => {
      throw new Error('Connection lost');
    });
    await expect(
      sendBackendAction(hass, config, { service: 'turn_off', data: {} }),
    ).rejects.toThrow('Connection lost');
  });
  it('preserves original custom service routing when backend is omitted', async () => {
    const hass = host();
    await sendBackendAction(
      hass,
      { entity: 'light.original' },
      { domain: 'hello_fairy', service: 'pause_scene', data: { paused: true } },
    );
    expect(hass.callService).toHaveBeenCalledWith('hello_fairy', 'pause_scene', {
      entity_id: 'light.original',
      paused: true,
    });
  });
});
