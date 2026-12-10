import type { ColorPreset, LightAction } from '../types';
import { hsToHex } from './colors';

export const CHRISTMAS_EFFECT = 'Christmas Red & White';
// HS commands are canonical. Thumbnails are derived, not copied from vendor assets.
const definitions: ColorPreset[] = [
  { id: 'white', name: 'Bright white', hs: [0, 0] },
  { id: 'red', name: 'Christmas red', hs: [0, 100] },
  { id: 'orange', name: 'Halloween orange', hs: [11, 100] },
  { id: 'amber', name: 'Amber', hs: [35, 55] },
  { id: 'yellow', name: 'Yellow', hs: [55, 90] },
  { id: 'lime', name: 'Lime', hs: [85, 70] },
  { id: 'green', name: 'Green', hs: [140, 85] },
  { id: 'cyan', name: 'Cyan', hs: [185, 70] },
  { id: 'blue', name: 'Blue', hs: [220, 55] },
  { id: 'purple', name: 'Purple', hs: [275, 55] },
  { id: 'pink', name: 'Pink', hs: [315, 45] },
  { id: 'christmas', name: CHRISTMAS_EFFECT, effect: CHRISTMAS_EFFECT },
];
export const COLOR_PRESETS: readonly ColorPreset[] = Object.freeze(
  definitions.map((p) => Object.freeze({ ...p, color: p.hs ? hsToHex(p.hs) : undefined })),
);

export function presetAction(preset: ColorPreset): LightAction {
  if (preset.effect) return { service: 'turn_on', data: { effect: preset.effect } };
  if (!preset.hs) throw new Error('Preset needs a color or effect');
  return { service: 'turn_on', data: { hs_color: [...preset.hs] } };
}
