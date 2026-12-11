/** Original schematic previews, based on visual observation of the app.
 * These are approximate illustrations, never controller state or protocol data.
 */
export type PreviewMotion =
  'wipe' | 'comet' | 'steps' | 'breathe' | 'sparkle' | 'gradient' | 'trail' | 'alternate';
export interface ScenePreview {
  id: number;
  label: string;
  motion: PreviewMotion;
  colors: readonly string[];
  approximate: true;
}
const R = '#ff1824',
  G = '#37ff26',
  B = '#3038ff',
  W = '#ffffff',
  O = '#ff6a14',
  Y = '#ffec28',
  C = '#30e8ff',
  P = '#ae27ff';
const rainbow = [R, G, B, Y, C, P, W];
type Definition = readonly [PreviewMotion, readonly string[], string];
// Scene IDs follow the captured House page, not invented effect names.
// Similar IDs intentionally share a model where direction/timing is unresolved.
const definitions: Definition[] = [
  ['wipe', rainbow, 'Multicolor wipe'],
  ['comet', rainbow, 'Color trail'],
  ['steps', rainbow, 'Flashing colors'],
  ['breathe', rainbow, 'Fading colors'],
  ['steps', rainbow, 'Stepped colors'],
  ['sparkle', rainbow, 'Color sparkles'],
  ['sparkle', [W, P], 'White with color accents'],
  ['sparkle', [B, P], 'Blue with color accents'],
  ['wipe', [R, W], 'Red / white wipe'],
  ['gradient', rainbow, 'Full-string color fade'],
  ['comet', [R, G, W], 'Red / green / white trail'],
  ['sparkle', [R, W], 'Red with pale accents'],
  ['sparkle', [G, W], 'Green with pale accents'],
  ['sparkle', [B, W], 'Blue with pale accents'],
  ['wipe', [R, P], 'Red / purple wipe'],
  ['sparkle', [Y, W], 'Yellow with pale accents'],
  ['breathe', rainbow, 'Breathing colors'],
  ['comet', [R, G], 'Red / green chase'],
  ['comet', [R, W], 'Red / white chase'],
  ['comet', [O, P], 'Orange / purple chase'],
  ['breathe', [W], 'White fade'],
  ['comet', [R, Y, G, O, B], 'Multicolor chase'],
  ['gradient', [R, O, Y, G, C, B, P], 'Rainbow flow'],
  ['comet', rainbow, 'Short color trail'],
  ['wipe', [B, Y], 'Blue / yellow wipe'],
  ['sparkle', [G, W], 'Green accents'],
  ['wipe', rainbow, 'Color blocks'],
  ['sparkle', [O, ...rainbow], 'Orange with color accents'],
  ['wipe', [P, W], 'Purple / white wipe'],
  ['trail', [O, R], 'Orange / red trail'],
  ['trail', [B, W], 'Blue / white trail'],
  ['trail', [R, G], 'Red / green trail'],
  ['trail', [O, R], 'Orange / red sweep'],
  ['trail', [B, W], 'Blue / white sweep'],
  ['trail', [G, R], 'Green / red sweep'],
  ['trail', [R, B], 'Red with blue accents'],
  ['trail', [B, W], 'Blue with pale accents'],
  ['trail', [G, R], 'Green with red accents'],
  ['alternate', [R, W, B], 'Red / white / blue'],
  ['alternate', [R, O], 'Red / orange'],
  ['alternate', [B, W], 'Blue / white'],
  ['alternate', [R, G], 'Red / green'],
  ['trail', [W, R], 'White / red trail'],
  ['trail', [W, B], 'White / blue trail'],
  ['trail', [R, O], 'Red / orange trail'],
  ['trail', [C, W], 'Cyan / white trail'],
  ['trail', [G, W], 'Green / white trail'],
  ['trail', [O, W], 'Orange / white trail'],
  ['wipe', [G, W], 'Green / white wipe'],
  ['wipe', [R, B], 'Red / blue wipe'],
  ['wipe', [P, W], 'Purple / white sweep'],
  ['wipe', [G, W], 'Green / white sweep'],
  ['wipe', [O, W], 'Orange / white wipe'],
  ['wipe', [Y, W], 'Gold / white wipe'],
  ['wipe', [R, W], 'Red / white sweep'],
  ['sparkle', [B], 'Blue sparkles'],
  ['sparkle', [W], 'White sparkles'],
  ['sparkle', [O], 'Orange sparkles'],
];
export const SCENE_PREVIEWS: readonly ScenePreview[] = Object.freeze(
  definitions.map(([motion, colors, label], i) =>
    Object.freeze({
      id: i + 1,
      motion,
      colors: Object.freeze([...colors]),
      label,
      approximate: true,
    }),
  ),
);
export type PreviewPixel = readonly [red: number, green: number, blue: number, opacity: number];
export function sceneId(effect: unknown): number | null {
  if (typeof effect !== 'string' || !/^Scene (0[1-9]|[1-4]\d|5[0-8])$/.test(effect)) return null;
  return Number(effect.slice(6));
}
export function sceneEffect(id: number): string {
  if (!Number.isInteger(id) || id < 1 || id > 58) throw new Error('Unknown app scene');
  return `Scene ${String(id).padStart(2, '0')}`;
}
const mod = (n: number, d: number) => ((n % d) + d) % d;
const rgb = (hex: string): readonly [number, number, number] => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

/** Pure time sampling makes pause, speed, thumbnails and future editors reusable. */
export function scenePreviewFrame(
  scene: ScenePreview,
  seconds: number,
  speed = 54,
  count = 32,
): PreviewPixel[] {
  if (
    !Number.isFinite(seconds) ||
    !Number.isFinite(speed) ||
    !Number.isInteger(count) ||
    count < 2 ||
    count > 100
  )
    throw new Error('Invalid preview clock, speed or bulb count');
  const colors = scene.colors.map(rgb);
  // Illustration timing only. Never claim these are the firmware's time units.
  const phase = Math.max(0, seconds) * (0.2 + (Math.min(100, Math.max(1, speed)) / 100) * 1.5);
  const color = (index: number) => colors[mod(Math.floor(index), colors.length)]!;
  return Array.from({ length: count }, (_, i): PreviewPixel => {
    let c = color(0),
      opacity = 1;
    switch (scene.motion) {
      case 'wipe':
        c = color(Math.floor(phase / 2) + (i / count < mod(phase / 2, 1) ? 1 : 0));
        break;
      case 'comet': {
        c = color(i + Math.floor(phase / 3));
        const distance = mod((phase * count) / 2 - i, count);
        opacity = distance < count * 0.48 ? 1 - distance / (count * 0.6) : 0.04;
        break;
      }
      case 'steps':
        c = color(phase * (scene.id === 3 ? 2 : 0.4));
        break;
      case 'breathe':
        c = color(phase / 2);
        opacity = 0.08 + 0.92 * (0.5 - 0.5 * Math.cos(phase * Math.PI));
        break;
      case 'sparkle': {
        const flash = Math.sin(i * 31.73 + Math.floor(phase * 5) * 17.37) > 0.72;
        const sparse = scene.id === 6 || scene.id >= 56;
        c = color(sparse ? Math.floor(phase / 2) : flash ? 1 : 0);
        opacity = flash ? 1 : sparse ? 0.04 : 0.66;
        break;
      }
      case 'gradient': {
        const position = scene.id === 10 ? phase / 3 : (i * colors.length) / count + phase;
        const fraction = mod(position, 1),
          a = color(position),
          b = color(position + 1);
        c = a.map((v, k) =>
          Math.round(v * (1 - fraction) + b[k]! * fraction),
        ) as unknown as readonly [number, number, number];
        break;
      }
      case 'trail': {
        const distance = mod((phase * count) / 3 - i, count);
        c = distance < count * 0.2 ? color(1) : color(0);
        break;
      }
      case 'alternate':
        c = color(i + Math.floor(phase * 2));
        break;
    }
    return [...c, opacity];
  });
}
