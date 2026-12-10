import './src/ha/hello-fairy-card';
import type { HassEntity, HomeAssistant, HsColor, SavedPreset } from './src/types';
import { COLOR_PRESETS } from './src/domain/presets';

// HA supplies this element in production. The playground supplies only its frame.
if (!customElements.get('ha-card'))
  customElements.define(
    'ha-card',
    class extends HTMLElement {
      constructor() {
        super();
        this.attachShadow({ mode: 'open' }).innerHTML =
          '<style>:host{display:block;background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:14px}</style><slot></slot>';
      }
    },
  );

const card = document.querySelector('hello-fairy-card')!;
const scenario = document.querySelector<HTMLSelectElement>('#scenario')!;
const failNext = document.querySelector<HTMLInputElement>('#fail-next')!;
const entity = 'light.demo';
const saved = {
  on: true,
  brightness: 255,
  hs_color: [0, 0] as HsColor,
  effect: 'Christmas Red & White',
};
let error: string | null = null;
let missing = false;
let presets: SavedPreset[] = [
  {
    id: 'demo-christmas',
    name: 'Christmas Red & White',
    effect: 'Christmas Red & White',
    brightness: 255,
  },
  { id: 'demo-blue', name: 'Evening blue', effect: 'Solid', hs_color: [220, 55] },
];
let selected: string | null = 'demo-christmas';

function update() {
  const state = scenario.value;
  const light: HassEntity = {
    state,
    attributes: {
      effect: state === 'on' ? saved.effect : null,
      brightness: state === 'on' ? saved.brightness : null,
      hs_color: state === 'on' ? saved.hs_color : null,
      effect_list: ['Solid', 'Christmas Red & White'],
      remembered_state: { ...saved },
      last_command_error: error,
      saved_presets: presets.map((p) => ({ ...p })),
      active_preset_id: selected,
    },
  };
  const hass: HomeAssistant = {
    states: {
      ...(missing ? {} : { [entity]: light }),
      'input_select.demo_theme': { state: 'Christmas', attributes: {} },
      'automation.demo': { state: 'on', attributes: {} },
    },
    callService: async (domain, service, data) => {
      document.querySelector('#last-action')!.textContent = JSON.stringify(
        { domain, service, data },
        null,
        2,
      );
      if (failNext.checked) {
        failNext.checked = false;
        if (domain === 'hello_fairy' && service !== 'apply_preset')
          throw new Error('Simulated preset storage failure');
        error = 'Simulated connection failure';
        scenario.value = 'unknown';
        update();
        throw new Error(error);
      }
      error = null;
      if (domain === 'hello_fairy') {
        const preset = presets.find((p) => p.id === data.preset_id);
        const capture = () => ({
          effect: saved.effect as SavedPreset['effect'],
          ...(saved.effect === 'Solid' ? { hs_color: saved.hs_color } : {}),
          ...(data.include_brightness !== false ? { brightness: saved.brightness } : {}),
        });
        if (service === 'save_preset') {
          if (presets.some((p) => p.name.toLowerCase() === String(data.name).trim().toLowerCase()))
            throw new Error('A preset with that name already exists');
          presets = [
            ...presets,
            { id: crypto.randomUUID(), name: String(data.name).trim(), ...capture() },
          ];
        } else {
          if (!preset) throw new Error('Preset no longer exists');
          if (service === 'rename_preset') preset.name = String(data.name).trim();
          if (service === 'replace_preset')
            presets = presets.map((p) =>
              p.id === preset.id ? { id: p.id, name: p.name, ...capture() } : p,
            );
          if (service === 'delete_preset') {
            presets = presets.filter((p) => p.id !== preset.id);
            if (selected === preset.id) selected = null;
          }
          if (service === 'apply_preset') {
            saved.on = true;
            saved.effect = preset.effect;
            if (preset.hs_color) saved.hs_color = preset.hs_color;
            if (preset.brightness != null) saved.brightness = preset.brightness;
            selected = preset.id;
            scenario.value = 'on';
          }
        }
        update();
        return;
      }
      selected = null;
      saved.on = service !== 'turn_off';
      if (Array.isArray(data.hs_color)) {
        saved.hs_color = data.hs_color as unknown as HsColor;
        saved.effect = 'Solid';
      }
      if (typeof data.effect === 'string') saved.effect = data.effect;
      if (typeof data.brightness === 'number') saved.brightness = data.brightness;
      if (typeof data.brightness_pct === 'number')
        saved.brightness = Math.round((data.brightness_pct * 255) / 100);
      scenario.value = saved.on ? 'on' : 'off';
      update();
    },
  };
  card.hass = hass;
}
card.setConfig({
  entity,
  name: 'Christmas Light',
  theme_entity: 'input_select.demo_theme',
  schedule_entity: 'automation.demo',
  schedule_label: 'Off at 11:00 PM',
});
scenario.addEventListener('change', () => {
  missing = scenario.value === 'missing';
  error = null;
  update();
});
document.querySelector('#external')!.addEventListener('click', () => {
  selected = null;
  saved.hs_color = COLOR_PRESETS.find((p) => p.id === 'blue')!.hs!;
  saved.effect = 'Solid';
  saved.on = true;
  missing = false;
  error = null;
  scenario.value = 'on';
  update();
});
card.addEventListener('hass-more-info', () => {
  document.querySelector('#last-action')!.textContent =
    'HA would open the standard light dialog here.';
});
update();
