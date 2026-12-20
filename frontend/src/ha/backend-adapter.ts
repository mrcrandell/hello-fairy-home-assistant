import type { CardConfig, HassEntity, HomeAssistant, LightAction, LightModel } from '../types';
import { lightModel } from '../domain/light-state';
import { sceneEffect, sceneId } from '../domain/scene-previews';

const candidate = (config: CardConfig) => config.backend === 'hello_fairy_ble';
const available = (entity?: HassEntity) =>
  Boolean(entity && !['unknown', 'unavailable'].includes(entity.state));

function numberState(entity?: HassEntity): number | undefined {
  if (!available(entity) || !entity!.state.trim()) return undefined;
  const value = Number(entity!.state);
  return Number.isFinite(value) ? value : undefined;
}

/** Read-only backend-owned preset IDs. Rendering never creates or edits presets. */
export function candidatePresets(
  hass: HomeAssistant,
  config: CardConfig,
): { id: string; name: string }[] {
  if (!candidate(config)) return [];
  const attrs = hass.states[config.entity]?.attributes;
  const values = attrs?.recall_presets;
  if (attrs?.recall_presets_version !== 1 || !Array.isArray(values) || values.length > 32)
    return [];
  const ids = new Set<string>();
  const names = new Set<string>();
  const result: { id: string; name: string }[] = [];
  for (const value of values) {
    if (
      !value ||
      typeof value !== 'object' ||
      typeof value.id !== 'string' ||
      !value.id.trim() ||
      value.id.length > 64 ||
      typeof value.name !== 'string' ||
      !value.name.trim() ||
      value.name.length > 64 ||
      ids.has(value.id) ||
      names.has(value.name)
    )
      return [];
    ids.add(value.id);
    names.add(value.name);
    result.push({ id: value.id, name: value.name });
  }
  return result;
}

/** Explicit opt-in: no entity discovery, migration, or writes during rendering. */
export function backendModel(hass: HomeAssistant, config: CardConfig): LightModel {
  const entity = hass.states[config.entity];
  const model = lightModel(entity);
  if (!candidate(config)) return model;
  const preset = config.preset_entity ? hass.states[config.preset_entity] : undefined;
  const speed = config.speed_entity ? hass.states[config.speed_entity] : undefined;
  const id = numberState(preset);
  const value = numberState(speed);
  // These are the two physically compared scenes, not the complete preset range.
  const supported =
    preset && preset.state !== 'unavailable'
      ? [1, 23].filter(
          (n) => n >= Number(preset!.attributes.min) && n <= Number(preset!.attributes.max),
        )
      : [];
  const attrs = entity?.attributes;
  const effect = typeof attrs?.effect === 'string' ? attrs.effect : '';
  const current = id !== undefined && Number.isInteger(id) && supported.includes(id) ? id : null;
  const normalized = entity
    ? lightModel({
        ...entity,
        attributes: {
          ...attrs,
          remembered_state:
            entity.state === 'off'
              ? {
                  effect: current ? sceneEffect(current) : effect || 'Solid',
                  brightness: attrs?.brightness,
                  hs_color: attrs?.hs_color,
                }
              : undefined,
          effect: current ? sceneEffect(current) : effect || 'Solid',
          brightness: attrs?.brightness,
          hs_color: attrs?.hs_color,
        },
      })
    : model;
  if (effect && !current) {
    normalized.name = effect;
    normalized.description = effect;
    normalized.preset = null;
  }
  normalized.sceneId = current;
  normalized.supportedScenes = supported;
  normalized.sceneSpeed = value !== undefined && value >= 0 && value <= 100 ? value : undefined;
  normalized.supportsSpeed = available(speed) && normalized.sceneSpeed !== undefined;
  normalized.speedMin = 0;
  normalized.supportsPause = false;
  normalized.scenePaused = false;
  normalized.supportsPattern = false;
  normalized.pattern = undefined;
  normalized.lastCommand = undefined;
  normalized.error = null;
  normalized.blocked = !entity || !['on', 'off'].includes(entity.state);
  return normalized;
}

/** Translate one intent, rejecting unsupported custom operations before any write. */
export async function sendBackendAction(
  hass: HomeAssistant,
  config: CardConfig,
  action: LightAction,
): Promise<void> {
  if (!candidate(config)) {
    if (action.service === 'recall_preset') throw new Error('Preset backend changed');
    await hass.callService(action.domain || 'light', action.service, {
      entity_id: config.entity,
      ...action.data,
    });
    return;
  }
  const model = backendModel(hass, config);
  if (model.blocked) throw new Error('Light is unavailable');
  if (action.service === 'recall_preset') {
    if (
      action.domain !== 'hello_fairy_ble' ||
      Object.keys(action.data).length !== 1 ||
      !candidatePresets(hass, config).some((preset) => preset.id === action.data.preset_id)
    )
      throw new Error('This preset is unavailable');
    await hass.callService('hello_fairy_ble', 'recall_preset', {
      entity_id: config.entity,
      preset_id: action.data.preset_id,
    });
    return;
  }
  if (action.service === 'set_scene_speed') {
    const speed = action.data.speed;
    if (
      !model.sceneId ||
      !model.supportsSpeed ||
      !Number.isInteger(speed) ||
      speed! < 0 ||
      speed! > 100
    )
      throw new Error('Scene speed is unavailable');
    await hass.callService('number', 'set_value', { entity_id: config.speed_entity, value: speed });
    return;
  }
  if (action.domain && action.domain !== 'light')
    throw new Error('This control is not supported by this backend');
  if (!['turn_on', 'turn_off'].includes(action.service))
    throw new Error('Unsupported light action');
  if (action.data.effect) {
    const id = sceneId(action.data.effect);
    if (!id || !model.supportedScenes?.includes(id) || Object.keys(action.data).length !== 1)
      throw new Error('This scene is not available in the candidate dashboard');
    await hass.callService('number', 'set_value', { entity_id: config.preset_entity, value: id });
    return;
  }
  // The patched backend owns remembered brightness in controller percent units.
  // Re-sending HA's rounded 0-255 attribute can dim each successive color recall.
  await hass.callService('light', action.service, { entity_id: config.entity, ...action.data });
}
