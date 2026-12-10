import type { SavedPreset } from '../types';

/** Treat entity attributes as data, never markup or executable pattern commands. */
export function savedPresets(value: unknown): SavedPreset[] {
  if (!Array.isArray(value)) return [];
  return value.filter((p): p is SavedPreset => {
    if (
      !p ||
      typeof p !== 'object' ||
      typeof p.id !== 'string' ||
      !p.id ||
      typeof p.name !== 'string' ||
      !p.name.trim() ||
      p.name.length > 60 ||
      !['Solid', 'Christmas Red & White'].includes(p.effect)
    )
      return false;
    if (
      p.brightness != null &&
      (!Number.isInteger(p.brightness) || p.brightness < 1 || p.brightness > 255)
    )
      return false;
    if (
      p.effect === 'Solid' &&
      (!Array.isArray(p.hs_color) ||
        p.hs_color.length !== 2 ||
        !p.hs_color.every((v: unknown) => typeof v === 'number' && Number.isFinite(v)) ||
        p.hs_color[0] < 0 ||
        p.hs_color[0] > 360 ||
        p.hs_color[1] < 0 ||
        p.hs_color[1] > 100)
    )
      return false;
    return true;
  });
}
