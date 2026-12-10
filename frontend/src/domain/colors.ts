import type { HsColor, LightAction } from '../types';

export function hexToHs(hex: string): HsColor {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error('Expected a six-digit color');
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b),
    delta = max - min;
  let hue = 0;
  if (delta) {
    if (max === r) hue = ((g - b) / delta) % 6;
    else if (max === g) hue = (b - r) / delta + 2;
    else hue = (r - g) / delta + 4;
    hue = (hue * 60 + 360) % 360;
  }
  return [Math.round(hue * 10) / 10, max ? Math.round((delta / max) * 1000) / 10 : 0];
}

export function hsToHex([hue, saturation]: HsColor, brightness = 100): string {
  const h = (((hue % 360) + 360) % 360) / 60,
    s = Math.max(0, Math.min(100, saturation)) / 100;
  const x = s * (1 - Math.abs((h % 2) - 1)),
    m = 1 - s;
  const rgb =
    h < 1
      ? [s, x, 0]
      : h < 2
        ? [x, s, 0]
        : h < 3
          ? [0, s, x]
          : h < 4
            ? [0, x, s]
            : h < 5
              ? [x, 0, s]
              : [s, 0, x];
  const level = Math.max(0, Math.min(100, brightness)) / 100;
  return (
    '#' +
    rgb
      .map((v) =>
        Math.round((v + m) * 255 * level)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}

export function customColorAction(hex: string): LightAction {
  const hs = hexToHs(hex);
  const brightness = Math.max(...[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)));
  return brightness === 0
    ? { service: 'turn_off', data: {} }
    : { service: 'turn_on', data: { hs_color: hs, brightness } };
}

export function matchesHs(a: HsColor, b: HsColor, tolerance = 1): boolean {
  if (a[1] <= tolerance && b[1] <= tolerance) return true;
  const difference = Math.abs(a[0] - b[0]) % 360;
  return Math.min(difference, 360 - difference) <= tolerance && Math.abs(a[1] - b[1]) <= tolerance;
}
