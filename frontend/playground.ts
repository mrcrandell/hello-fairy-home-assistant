import './src/ha/hello-fairy-card';
import type { HassEntity, HomeAssistant, HsColor, SavedPreset, DiyPattern } from './src/types';
import { DIY_EFFECT, MOTIONS, isPattern } from './src/domain/patterns';
import { COLOR_PRESETS } from './src/domain/presets';
import { SCENE_PREVIEWS, sceneId, sceneEffect } from './src/domain/scene-previews';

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
const candidate = new URLSearchParams(location.search).get('backend') === 'hello_fairy_ble';
if (candidate) {
  document.querySelector('h1')!.textContent = 'Hello Fairy — backend adapter';
  document.querySelector('h1 + p')!.textContent =
    'Simulated extended backend · no devices connected';
  document.querySelector('#demo-guide')!.textContent =
    'Try the four presets in Saved. This simulates a locally extended backend; upstream installation and compatibility guidance is in the repository. Nothing here controls real lights.';
}
const candidateRecalls = [
  { id: 'demo-christmas', name: 'Christmas Red & White' },
  { id: 'demo-white', name: 'Bright white' },
  { id: 'demo-rainbow', name: 'Rainbow flow' },
  { id: 'demo-festive', name: 'Festive four-color stripe' },
];
const saved = {
  on: true,
  brightness: 255,
  hs_color: [0, 0] as HsColor,
  effect: 'Scene 23',
  scene_speed: 54,
  scene_paused: false,
  pattern: undefined as DiyPattern | undefined,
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
  { id: 'demo-scene', name: 'Rainbow evening', effect: 'Scene 23', scene_speed: 54 },
];
presets.push({
  id: 'demo-diy',
  name: 'Garden stripe',
  effect: DIY_EFFECT,
  pattern: {
    version: 1,
    pixels: Array.from({ length: 50 }, (_, i) => [0, 255, 60][i % 3]!),
    palette: [0, 255, 60],
    motion: 'cycle_right',
    speed: 40,
  },
});
let selected: string | null = 'demo-scene';

function update() {
  const state = scenario.value;
  const light: HassEntity = {
    state,
    attributes: {
      effect: state === 'on' ? saved.effect : null,
      brightness: state === 'on' ? saved.brightness : null,
      hs_color: state === 'on' ? saved.hs_color : null,
      effect_list: [
        'Solid',
        'Christmas Red & White',
        DIY_EFFECT,
        ...SCENE_PREVIEWS.map((s) => sceneEffect(s.id)),
      ],
      diy_capabilities: { version: 1, bulb_count: 50, motions: Object.keys(MOTIONS) },
      diy_pattern: saved.effect === DIY_EFFECT ? saved.pattern : null,
      scene_id: sceneId(saved.effect),
      scene_speed: sceneId(saved.effect) ? saved.scene_speed : null,
      scene_paused:
        sceneId(saved.effect) || saved.effect === DIY_EFFECT ? saved.scene_paused : false,
      remembered_state: { ...saved },
      last_command_error: error,
      saved_presets: presets.map((p) => ({ ...p })),
      active_preset_id: selected,
    },
  };
  if (candidate) {
    light.attributes = {
      brightness: saved.brightness,
      hs_color: saved.hs_color,
      effect: sceneId(saved.effect) ? 'Demo scene' : saved.effect === 'Solid' ? null : saved.effect,
      recall_presets_version: 1,
      recall_presets: candidateRecalls,
      friendly_name: 'Candidate demo light',
    };
  }
  const hass: HomeAssistant = {
    states: {
      ...(missing ? {} : { [entity]: light }),
      ...(candidate
        ? {
            'number.demo_preset': {
              state: sceneId(saved.effect)?.toString() || 'unknown',
              attributes: { min: 1, max: 130 },
            },
            'number.demo_speed': {
              state: String(saved.scene_speed),
              attributes: { min: 0, max: 100 },
            },
          }
        : {}),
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
        if (
          domain === 'hello_fairy' &&
          [
            'save_pattern',
            'save_preset',
            'rename_preset',
            'replace_preset',
            'delete_preset',
          ].includes(service)
        )
          throw new Error('Simulated preset storage failure');
        error = 'Simulated connection failure';
        scenario.value = 'unknown';
        update();
        throw new Error(error);
      }
      error = null;
      if (candidate && domain === 'hello_fairy_ble' && service === 'recall_preset') {
        const preset = candidateRecalls.find((item) => item.id === data.preset_id);
        if (!preset) throw new Error('Unknown simulated preset');
        if (preset.id === 'demo-christmas') {
          saved.effect = 'Christmas Red & White';
          saved.brightness = 255;
        } else if (preset.id === 'demo-white') {
          saved.effect = 'Solid';
          saved.hs_color = [0, 0];
        } else if (preset.id === 'demo-rainbow') {
          saved.effect = sceneEffect(23);
          saved.scene_speed = 55;
        } else saved.effect = preset.name;
        saved.on = true;
        scenario.value = 'on';
        update();
        return;
      }
      if (candidate && domain === 'number' && service === 'set_value') {
        if (data.entity_id === 'number.demo_preset') saved.effect = sceneEffect(Number(data.value));
        else if (data.entity_id === 'number.demo_speed') saved.scene_speed = Number(data.value);
        else throw new Error('Unknown simulated number entity');
        saved.on = true;
        scenario.value = 'on';
        update();
        return;
      }
      if (domain === 'hello_fairy' && service === 'set_pattern_speed') {
        if (!saved.pattern || saved.effect !== DIY_EFFECT) throw new Error('Select a DIY pattern');
        saved.pattern = { ...saved.pattern, speed: Number(data.speed) };
        saved.on = true;
        scenario.value = 'on';
        selected = null;
        update();
        return;
      }
      if (domain === 'hello_fairy' && ['set_scene_speed', 'pause_scene'].includes(service)) {
        if (!sceneId(saved.effect) && saved.effect !== DIY_EFFECT)
          throw new Error('Select an app scene first');
        if (service === 'set_scene_speed') {
          saved.scene_speed = Number(data.speed);
          saved.on = true;
          scenario.value = 'on';
          selected = null;
        } else {
          if (!saved.on) throw new Error('Scene must be on');
          saved.scene_paused = data.paused === true;
        }
        update();
        return;
      }
      if (domain === 'hello_fairy' && service === 'save_pattern') {
        if (!isPattern(data.pattern)) throw new Error('Invalid pattern');
        const name = String(data.name).trim();
        const old = presets.find((p) => p.id === data.preset_id);
        if (presets.some((p) => p.id !== old?.id && p.name.toLowerCase() === name.toLowerCase()))
          throw new Error('Name already exists');
        if (
          data.preset_id &&
          (!old || JSON.stringify(old.pattern) !== JSON.stringify(data.expected_pattern))
        )
          throw new Error('Pattern changed in another client');
        const item: SavedPreset = {
          id: old?.id || crypto.randomUUID(),
          name,
          effect: DIY_EFFECT,
          pattern: structuredClone(data.pattern),
          ...(typeof data.brightness === 'number' ? { brightness: data.brightness } : {}),
        };
        presets = old ? presets.map((p) => (p.id === old.id ? item : p)) : [...presets, item];
        update();
        return;
      }
      if (domain === 'hello_fairy') {
        const preset = presets.find((p) => p.id === data.preset_id);
        const capture = () => ({
          effect: saved.effect as SavedPreset['effect'],
          ...(sceneId(saved.effect) ? { scene_speed: saved.scene_speed } : {}),
          ...(saved.effect === DIY_EFFECT && saved.pattern
            ? { pattern: structuredClone(saved.pattern) }
            : {}),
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
            if (preset.pattern) saved.pattern = structuredClone(preset.pattern);
            if (preset.hs_color) saved.hs_color = preset.hs_color;
            if (preset.brightness != null) saved.brightness = preset.brightness;
            if (preset.scene_speed != null) saved.scene_speed = preset.scene_speed;
            saved.scene_paused = false;
            selected = preset.id;
            scenario.value = 'on';
          }
        }
        update();
        return;
      }
      selected = null;
      saved.on = service !== 'turn_off';
      if (!saved.on || typeof data.effect === 'string' || Array.isArray(data.hs_color))
        saved.scene_paused = false;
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
  ...(candidate
    ? {
        backend: 'hello_fairy_ble' as const,
        preset_entity: 'number.demo_preset',
        speed_entity: 'number.demo_speed',
      }
    : {}),
  name: candidate ? 'Backend demo light' : 'Christmas Light',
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
