import { afterEach, describe, expect, it } from 'vitest';
import '../src/components/saved-presets';
import '../src/ha/hello-fairy-card';
import type { PresetAction, SavedPreset } from '../src/types';
import { savedPresets } from '../src/domain/saved-presets';

const blue: SavedPreset = {
  id: 'blue',
  name: 'Evening blue',
  effect: 'Solid',
  hs_color: [220, 55],
};
async function make() {
  const element = document.createElement('hf-saved-presets');
  element.entityKey = 'light.one';
  element.presets = [blue];
  element.canSave = true;
  element.blocked = false;
  const calls: PresetAction[] = [];
  element.execute = async (action) => {
    calls.push(action);
  };
  document.body.append(element);
  await element.updateComplete;
  const query = <T extends HTMLElement = HTMLElement>(selector: string) =>
    element.shadowRoot!.querySelector<T>(selector)!;
  const click = async (selector: string) => {
    query<HTMLButtonElement>(selector).click();
    await element.updateComplete;
  };
  const name = (value: string) => {
    const input = query<HTMLInputElement>('#preset-name');
    input.value = value;
    input.dispatchEvent(new Event('input'));
  };
  const submit = async () => {
    query('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await element.updateComplete;
    await element.updateComplete;
  };
  return { element, calls, query, click, name, submit };
}
afterEach(() => document.body.replaceChildren());

describe('saved presets', () => {
  it('validates incoming attributes and preserves names as text', async () => {
    expect(
      savedPresets([
        blue,
        { ...blue, id: 'bad', hs_color: [NaN, 3] },
        { ...blue, id: 'raw', effect: 'Raw packet' },
        null,
      ]),
    ).toEqual([blue]);
    const { element, query } = await make();
    element.presets = [{ ...blue, name: '<img src=x onerror=alert(1)>' }];
    await element.updateComplete;
    expect(query('.name').textContent).toBe('<img src=x onerror=alert(1)>');
    expect(query('img')).toBeNull();
  });
  it('applies by stable ID, never by editable name', async () => {
    const { calls, click } = await make();
    await click('.apply');
    expect(calls).toEqual([{ service: 'apply_preset', data: { preset_id: 'blue' } }]);
  });
  it('saves a named preset without brightness and sends no light action', async () => {
    const { calls, click, query, name, submit } = await make();
    await click('.save');
    name('  Night blue  ');
    const check = query<HTMLInputElement>('input[type=checkbox]');
    check.checked = false;
    check.dispatchEvent(new Event('change'));
    await submit();
    expect(calls).toEqual([
      { service: 'save_preset', data: { name: 'Night blue', include_brightness: false } },
    ]);
    expect(query('.message').textContent).toContain('Lights unchanged');
  });
  it('renames by ID and rejects duplicate names without a request', async () => {
    const { element, calls, click, name, submit, query } = await make();
    element.presets = [blue, { ...blue, id: 'other', name: 'Other' }];
    await element.updateComplete;
    await click('.menu');
    await click('.manage');
    name('Other');
    await submit();
    expect(calls).toHaveLength(0);
    expect(query('.error').textContent).toContain('already exists');
    name('Renamed blue');
    await submit();
    expect(calls).toEqual([
      { service: 'rename_preset', data: { preset_id: 'blue', name: 'Renamed blue' } },
    ]);
  });
  it('requires confirmation before deletion and keeps settings actions separate', async () => {
    const { calls, click, query } = await make();
    await click('.menu');
    await click('.manage.danger');
    expect(calls).toHaveLength(0);
    expect(query('dialog').textContent).toContain('lights will keep');
    await click('dialog .button.danger');
    expect(calls).toEqual([{ service: 'delete_preset', data: { preset_id: 'blue' } }]);
  });
  it('replaces settings with the same ID after confirmation', async () => {
    const { calls, click } = await make();
    await click('.menu');
    await click('button.manage:nth-of-type(2)');
    await click('dialog .button.primary');
    expect(calls).toEqual([
      { service: 'replace_preset', data: { preset_id: 'blue', include_brightness: true } },
    ]);
  });
  it('leaves failed saves open for correction without pretending success', async () => {
    const { element, click, name, submit, query } = await make();
    element.execute = async () => {
      throw new Error('Disk full');
    };
    await click('.save');
    name('New');
    await submit();
    expect(query('dialog')).not.toBeNull();
    expect(query('.error').textContent).toBe('Disk full');
    expect(query('.message').textContent).toBe('');
  });
  it('ignores late request results after switching entities', async () => {
    const { element, click, name, submit, query } = await make();
    let done!: () => void;
    element.execute = () =>
      new Promise<void>((resolve) => {
        done = resolve;
      });
    await click('.save');
    name('Old entity');
    await submit();
    element.entityKey = 'light.two';
    await element.updateComplete;
    done();
    await element.updateComplete;
    expect(query('dialog')).toBeNull();
    expect(query('.message').textContent).toBe('');
  });
  it('disables save and replace when current state cannot be captured', async () => {
    const { element, query, click } = await make();
    element.canSave = false;
    await element.updateComplete;
    expect(query<HTMLButtonElement>('.save').disabled).toBe(true);
    await click('.menu');
    expect(query<HTMLButtonElement>('button.manage:nth-of-type(2)').disabled).toBe(true);
  });
  it('detects a preset removed by another client while its dialog is open', async () => {
    const { element, calls, click, query } = await make();
    await click('.menu');
    await click('.manage.danger');
    element.presets = [];
    await element.updateComplete;
    expect(query<HTMLButtonElement>('dialog .button.danger').disabled).toBe(true);
    expect(calls).toHaveLength(0);
  });
  it('connects the HA card to entity-targeted preset actions and active names', async () => {
    const card = document.createElement('hello-fairy-card');
    const calls: unknown[] = [];
    card.setConfig({ entity: 'light.demo' });
    card.hass = {
      states: {
        'light.demo': {
          state: 'on',
          attributes: {
            saved_presets: [blue],
            active_preset_id: blue.id,
            effect: 'Solid',
            hs_color: [220, 55],
          },
        },
      },
      callService: async (...args) => {
        calls.push(args);
      },
    };
    document.body.append(card);
    await card.updateComplete;
    const component = card.shadowRoot!.querySelector('hf-saved-presets')!;
    await component.updateComplete;
    component.shadowRoot!.querySelector<HTMLButtonElement>('.apply')!.click();
    await component.updateComplete;
    expect(calls).toEqual([
      ['hello_fairy', 'apply_preset', { entity_id: 'light.demo', preset_id: 'blue' }],
    ]);
    const controls = card.shadowRoot!.querySelector('hf-light-controls')!;
    await controls.updateComplete;
    expect(controls.shadowRoot!.querySelector('.status')!.textContent).toContain('Evening blue');
  });
});
