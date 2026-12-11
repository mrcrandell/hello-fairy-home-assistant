import type { HassEntity, HsColor, LightModel } from '../types';
import { COLOR_PRESETS } from './presets';
import { hsToHex, matchesHs } from './colors';
import { SCENE_PREVIEWS, sceneId } from './scene-previews';
import { DIY_EFFECT, isPattern, patternDescription } from './patterns';

function isHs(value: unknown): value is HsColor {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    value.every((v) => typeof v === 'number' && Number.isFinite(v)) &&
    value[0] >= 0 &&
    value[0] <= 360 &&
    value[1] >= 0 &&
    value[1] <= 100
  );
}

/** Normalize off-state attributes and assumed state at the HA boundary. */
export function lightModel(entity?: HassEntity): LightModel {
  if (!entity)
    return {
      exists: false,
      blocked: true,
      state: 'missing',
      isOn: false,
      name: 'Entity not found',
      level: 100,
      effect: 'Solid',
      hs: [0, 0],
      hex: '#ffffff',
      preset: null,
      error: null,
      supportsPattern: false,
    };
  const attrs = entity.attributes;
  const command = attrs.last_command as Record<string, unknown> | null;
  const lastCommand =
    command &&
    typeof command.action === 'string' &&
    typeof command.result === 'string' &&
    typeof command.started_at === 'string'
      ? {
          action: command.action,
          result: command.result,
          startedAt: command.started_at,
          finishedAt: typeof command.finished_at === 'string' ? command.finished_at : null,
        }
      : undefined;
  const saved =
    attrs.remembered_state && typeof attrs.remembered_state === 'object'
      ? (attrs.remembered_state as Record<string, unknown>)
      : {};
  const isOn = entity.state === 'on';
  const rawEffect = (isOn ? attrs.effect : saved.effect) ?? saved.effect;
  const effect = typeof rawEffect === 'string' && rawEffect ? rawEffect : 'Solid';
  const id = sceneId(effect);
  const rawPattern = attrs.diy_pattern ?? saved.pattern;
  const pattern = effect === DIY_EFFECT && isPattern(rawPattern) ? rawPattern : undefined;
  const speed = attrs.scene_speed ?? saved.scene_speed;
  const rawHs = (isOn ? attrs.hs_color : saved.hs_color) ?? saved.hs_color;
  const hs: HsColor = isHs(rawHs) ? rawHs : [0, 0];
  const rawLevel = (isOn ? attrs.brightness : saved.brightness) ?? saved.brightness;
  const raw =
    typeof rawLevel === 'number' && Number.isFinite(rawLevel)
      ? Math.max(0, Math.min(255, rawLevel))
      : 255;
  const preset =
    effect !== 'Solid'
      ? COLOR_PRESETS.find((p) => p.effect === effect)
      : COLOR_PRESETS.find((p) => p.hs && matchesHs(p.hs, hs));
  return {
    exists: true,
    lastCommand,
    blocked: entity.state === 'unavailable',
    state: entity.state,
    isOn,
    effect,
    pattern,
    sceneId: id,
    sceneSpeed:
      typeof speed === 'number' && Number.isInteger(speed) && speed >= 1 && speed <= 100
        ? speed
        : 54,
    scenePaused: Boolean(
      (id || pattern) && isOn && (attrs.scene_paused ?? saved.scene_paused) === true,
    ),
    supportedScenes: Array.isArray(attrs.effect_list)
      ? attrs.effect_list.map(sceneId).filter((id): id is number => id !== null)
      : [],
    description: pattern
      ? patternDescription(pattern)
      : id
        ? SCENE_PREVIEWS[id - 1]!.label
        : effect === 'Christmas Red & White'
          ? 'Alternating red and bright white'
          : 'Solid color',
    hs,
    level: Math.max(1, Math.round((raw / 255) * 100)),
    preset: preset?.id || null,
    name: preset?.name || (effect !== 'Solid' ? effect : 'Custom color'),
    hex: hsToHex(hs, (raw / 255) * 100),
    error: typeof attrs.last_command_error === 'string' ? attrs.last_command_error || null : null,
    supportsPattern:
      Array.isArray(attrs.effect_list) && attrs.effect_list.includes('Christmas Red & White'),
  };
}
