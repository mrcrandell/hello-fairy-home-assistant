import type { DiyPattern } from '../types';
import { hexToHs, hsToHex } from './colors';

export const DIY_EFFECT = 'DIY pattern';
export const MOTIONS = {
  still: 'Still',
  cycle_left: 'Cycle left',
  cycle_right: 'Cycle right',
  move_left: 'Move left',
  move_right: 'Move right',
  flicker: 'Flicker',
  breathe: 'Breathe',
} as const;
export type PatternMotion = keyof typeof MOTIONS;
export function isPattern(value: unknown): value is DiyPattern {
  if (!value || typeof value !== 'object') return false;
  const p = value as Partial<DiyPattern>;
  return (
    (p.palette === undefined ||
      (Array.isArray(p.palette) &&
        p.palette.length > 0 &&
        p.palette.length <= 181 &&
        new Set(p.palette).size === p.palette.length &&
        p.palette.every((c) => Number.isInteger(c) && ((c >= 0 && c < 180) || c === 255)))) &&
    p.version === 1 &&
    Array.isArray(p.pixels) &&
    p.pixels.length === 50 &&
    p.pixels.every((c) => Number.isInteger(c) && ((c >= 0 && c < 180) || c === 255)) &&
    typeof p.motion === 'string' &&
    Object.hasOwn(MOTIONS, p.motion) &&
    Number.isInteger(p.speed) &&
    p.speed! >= 0 &&
    p.speed! <= 100
  );
}
export function copyPattern(p: DiyPattern): DiyPattern {
  return { ...p, pixels: [...p.pixels], ...(p.palette ? { palette: [...p.palette] } : {}) };
}
export function blankPattern(): DiyPattern {
  return { version: 1, pixels: Array<number>(50).fill(255), motion: 'still', speed: 40 };
}
/** The captured DIY palette has hue plus a white sentinel, not RGB saturation. */
export function colorCode(hex: string): number {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error('Choose a valid color');
  const [hue, saturation] = hexToHs(hex);
  return saturation === 0 ? 255 : Math.round(hue / 2) % 180;
}
export function codeHex(code: number): string {
  return code === 255 ? '#ffffff' : hsToHex([code * 2, 100]);
}
export function patternDescription(p: DiyPattern): string {
  return `50 bulbs · ${p.speed === 0 ? 'Still' : MOTIONS[p.motion]}${p.motion !== 'still' && p.speed > 0 ? ` · ${p.speed}%` : ''}`;
}
/** Approximate visual only; browser frames never send device commands. */
export function patternFrame(p: DiyPattern, elapsed: number): string[] {
  const phase = (Math.max(0, elapsed) / 1000) * (0.15 + (p.speed / 100) * 2.8);
  const moving = p.speed > 0 && p.motion !== 'still';
  const shift = Math.floor(phase * 10) % 50;
  const left = p.motion.endsWith('left');
  return p.pixels.map((_, i) => {
    let index = i,
      level = 100;
    if (moving && (p.motion.startsWith('cycle') || p.motion.startsWith('move'))) {
      index = i + (left ? shift : -shift);
      if (p.motion.startsWith('move') && (index < 0 || index >= 50)) return '#26333b';
      index = (index + 50) % 50;
    }
    if (moving && p.motion === 'breathe')
      level = 22 + 78 * (0.5 + 0.5 * Math.cos(phase * Math.PI * 2));
    if (moving && p.motion === 'flicker') level = Math.floor(phase * 5) % 2 ? 100 : 20;
    const code = p.pixels[index]!;
    return hsToHex(code === 255 ? [0, 0] : [code * 2, 100], level);
  });
}
