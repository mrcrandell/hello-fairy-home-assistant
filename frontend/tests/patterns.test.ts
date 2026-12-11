import { afterEach, describe, expect, it, vi } from 'vitest';
import '../src/components/pattern-editor';
import '../src/ha/hello-fairy-card';
import {
  blankPattern,
  codeHex,
  colorCode,
  copyPattern,
  DIY_EFFECT,
  isPattern,
  MOTIONS,
  patternFrame,
} from '../src/domain/patterns';
import { savedPresets } from '../src/domain/saved-presets';
import { lightModel } from '../src/domain/light-state';
import type { DiyPattern, PresetAction, SavedPreset } from '../src/types';

const pattern = (): DiyPattern => ({
  ...blankPattern(),
  pixels: Array.from({ length: 50 }, (_, i) => (i % 2 ? 255 : 0)),
  palette: [0, 255, 60],
});
const saved = (): SavedPreset => ({
  id: 'custom',
  name: 'Stripe',
  effect: DIY_EFFECT,
  pattern: pattern(),
});
async function make(preset: SavedPreset | null = null, duplicate = false) {
  const editor = document.createElement('hf-pattern-editor');
  editor.entityKey = 'light.one';
  editor.preset = preset;
  editor.duplicate = duplicate;
  editor.presets = preset ? [structuredClone(preset)] : [];
  editor.motions = Object.keys(MOTIONS);
  const execute = vi.fn<(a: PresetAction) => Promise<void>>().mockResolvedValue(undefined);
  editor.execute = execute;
  document.body.append(editor);
  await editor.updateComplete;
  const q = <T extends HTMLElement = HTMLElement>(s: string) =>
    editor.shadowRoot!.querySelector<T>(s)!;
  const input = async (s: string, value: string, event = 'input') => {
    const el = q<HTMLInputElement>(s);
    el.value = value;
    el.dispatchEvent(new Event(event));
    await editor.updateComplete;
  };
  const button = async (label: string) => {
    const b = [...editor.shadowRoot!.querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === label,
    )!;
    expect(b).toBeTruthy();
    b.click();
    await editor.updateComplete;
    return b;
  };
  return { editor, q, input, button, execute };
}
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('DIY data and palette', () => {
  it('quantizes saturated hue and explicit white without silently storing arbitrary RGB', () => {
    expect(colorCode('#ff0000')).toBe(0);
    expect(colorCode('#00ff00')).toBe(60);
    expect(colorCode('#0000ff')).toBe(120);
    expect(colorCode('#ffffff')).toBe(255);
    expect(codeHex(colorCode('#a08080'))).toBe('#ff0000');
    expect(() => colorCode('red')).toThrow();
  });
  it('validates independent patterns and preview bounds, with speed zero explicitly still', () => {
    const p = pattern();
    expect(isPattern(p)).toBe(true);
    const copy = copyPattern(p);
    copy.pixels[0] = 60;
    copy.palette!.push(120);
    expect(p.pixels[0]).toBe(0);
    expect(p.palette).toHaveLength(3);
    for (const bad of [
      { ...p, pixels: [254, ...p.pixels.slice(1)] },
      { ...p, speed: 101 },
      { ...p, motion: 'frames' },
      { ...p, palette: [true] },
    ])
      expect(isPattern(bad)).toBe(false);
    expect(savedPresets([saved()])).toHaveLength(1);
    expect(savedPresets([{ ...saved(), pattern: { ...p, version: 2 } }])).toHaveLength(0);
    const still = { ...p, motion: 'cycle_right' as const, speed: 0 };
    expect(patternFrame(still, 0)).toEqual(patternFrame(still, 9999));
    for (const motion of Object.keys(MOTIONS)) {
      const frame = patternFrame({ ...p, motion: motion as DiyPattern['motion'] }, 1234);
      expect(frame).toHaveLength(50);
      expect(frame.every((c) => /^#[0-9a-f]{6}$/.test(c))).toBe(true);
    }
  });
  it('normalizes DIY off state from remembered attributes', () => {
    const p = pattern();
    const m = lightModel({
      state: 'off',
      attributes: {
        remembered_state: { pattern: p, effect: DIY_EFFECT, brightness: 64 },
        diy_pattern: p,
      },
    });
    expect(m.pattern).toEqual(p);
    expect(m.level).toBe(25);
    expect(m.description).toBe('50 bulbs · Still');
  });
});

describe('shared create and edit editor', () => {
  it('opens every saved motion with the matching selected option for edit and duplicate', async () => {
    for (const motion of Object.keys(MOTIONS)) {
      for (const duplicate of [false, true]) {
        const p = saved();
        p.pattern!.motion = motion as DiyPattern['motion'];
        const { editor, q } = await make(p, duplicate);
        expect(q<HTMLSelectElement>('#pattern-motion').value).toBe(motion);
        editor.remove();
      }
    }
  });
  it('paints multiple custom colors, fills, undoes/redoes and only saves on explicit action', async () => {
    const { q, input, button, execute } = await make();
    expect(q('.bulbs').querySelectorAll('button')).toHaveLength(50);
    await input('input[type=color]', '#ff00ff');
    await button('＋ Add color');
    await button('Repeat palette');
    expect(execute).not.toHaveBeenCalled();
    await button('Fill');
    await button('Undo');
    await button('Redo');
    await input('#pattern-name', 'Magenta');
    await button('Save pattern');
    expect(execute).toHaveBeenCalledTimes(1);
    const action = execute.mock.calls[0]![0];
    expect(action.service).toBe('save_pattern');
    expect(action.data.preset_id).toBeUndefined();
    expect(action.data.pattern!.pixels.every((c) => c === 150)).toBe(true);
    expect(action.data.pattern!.palette).toContain(150);
  });
  it('saves an edit with stable ID and original-data precondition while preview sends nothing', async () => {
    const p = saved();
    const { editor, q, input, button, execute } = await make(p);
    await input('#pattern-motion', 'cycle_right', 'change');
    await button('Play preview');
    expect(execute).not.toHaveBeenCalled();
    await button('Pause preview');
    await input('#pattern-speed', '0');
    expect(q('output').textContent).toContain('Still');
    expect(q<HTMLButtonElement>('.caption button').disabled).toBe(true);
    await button('Save changes');
    expect(execute.mock.calls[0]![0].data).toMatchObject({
      preset_id: p.id,
      expected_pattern: p.pattern,
      pattern: { motion: 'cycle_right', speed: 0 },
    });
    expect(editor.presets[0]).toEqual(p);
  });
  it('duplicates into a new record without modifying the original', async () => {
    const { q, button, execute } = await make(saved(), true);
    expect(q<HTMLInputElement>('#pattern-name').value).toBe('Stripe copy');
    await button('Save pattern');
    expect(execute.mock.calls[0]![0].data.preset_id).toBeUndefined();
    expect(execute.mock.calls[0]![0].data.name).toBe('Stripe copy');
  });
  it('keeps a failed save open and blocks a stale edit', async () => {
    const { editor, input, button, execute, q } = await make(saved());
    execute.mockRejectedValueOnce(new Error('Disk full'));
    await input('#pattern-name', 'Changed');
    await button('Save changes');
    await editor.updateComplete;
    expect(q('.error').textContent).toContain('Disk full');
    expect(q<HTMLInputElement>('#pattern-name').value).toBe('Changed');
    editor.presets = [];
    await editor.updateComplete;
    await button('Save changes');
    expect(execute).toHaveBeenCalledTimes(1);
    expect(q('.error').textContent).toContain('another client');
  });
  it('asks before discarding, validates names, and ignores save completion after entity changes', async () => {
    const { editor, input, button, execute, q } = await make();
    const closed = vi.fn();
    editor.addEventListener('editor-close', closed);
    await button('Save pattern');
    expect(q('.error').textContent).toContain('name');
    await input('#pattern-name', 'New');
    await button('Cancel');
    expect(closed).not.toHaveBeenCalled();
    await button('Keep editing');
    let finish!: () => void;
    execute.mockImplementation(
      () =>
        new Promise<void>((r) => {
          finish = r;
        }),
    );
    const savedEvent = vi.fn();
    editor.addEventListener('editor-saved', savedEvent);
    await button('Save pattern');
    editor.entityKey = 'light.two';
    editor.preset = null;
    await editor.updateComplete;
    finish();
    await Promise.resolve();
    expect(savedEvent).not.toHaveBeenCalled();
    expect(q<HTMLInputElement>('#pattern-name').value).toBe('');
  });
  it('opens from Saved, leaves the 58 scene catalog intact, and routes saving through HA', async () => {
    const card = document.createElement('hello-fairy-card');
    card.setConfig({ entity: 'light.one' });
    const call = vi.fn().mockResolvedValue(undefined);
    card.hass = {
      states: {
        'light.one': {
          state: 'off',
          attributes: {
            saved_presets: [saved()],
            diy_capabilities: { version: 1, motions: Object.keys(MOTIONS) },
            effect_list: [
              'Solid',
              ...Array.from({ length: 58 }, (_, i) => `Scene ${String(i + 1).padStart(2, '0')}`),
            ],
          },
        },
      },
      callService: call,
    };
    document.body.append(card);
    await card.updateComplete;
    const controls = card.shadowRoot!.querySelector('hf-light-controls')!;
    await controls.updateComplete;
    controls.shadowRoot!.querySelector<HTMLButtonElement>('#tab-saved')!.click();
    await card.updateComplete;
    const library = card.shadowRoot!.querySelector('hf-saved-presets')!;
    await library.updateComplete;
    [...library.shadowRoot!.querySelectorAll('button')]
      .find((b) => b.textContent?.includes('Create pattern'))!
      .click();
    await card.updateComplete;
    const editor = card.shadowRoot!.querySelector('hf-pattern-editor')!;
    await editor.updateComplete;
    const name = editor.shadowRoot!.querySelector<HTMLInputElement>('#pattern-name')!;
    name.value = 'Created';
    name.dispatchEvent(new Event('input'));
    await editor.updateComplete;
    [...editor.shadowRoot!.querySelectorAll('button')]
      .find((b) => b.textContent?.trim() === 'Save pattern')!
      .click();
    await editor.updateComplete;
    await card.updateComplete;
    expect(call.mock.calls[0]).toMatchObject([
      'hello_fairy',
      'save_pattern',
      { entity_id: 'light.one', name: 'Created' },
    ]);
    await vi.waitFor(() => expect(card.shadowRoot!.querySelector('hf-pattern-editor')).toBeNull());
    expect(lightModel(card.hass.states['light.one']).supportedScenes).toHaveLength(58);
  });
});
