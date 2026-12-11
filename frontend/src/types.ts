/** The narrow HA interface this card uses; no dependency on HA frontend internals. */
export type HsColor = readonly [number, number];
export interface HassEntity {
  state: string;
  attributes: Record<string, unknown>;
}
export interface HomeAssistant {
  states: Record<string, HassEntity | undefined>;
  callService(domain: string, service: string, data: Record<string, unknown>): Promise<unknown>;
}
export interface CardConfig {
  type?: string;
  entity: string;
  name?: string;
  theme_entity?: string;
  schedule_entity?: string;
  schedule_label?: string;
}
export interface LightAction {
  domain?: 'light' | 'hello_fairy';
  service: 'turn_on' | 'turn_off' | 'set_scene_speed' | 'pause_scene';
  data: {
    hs_color?: HsColor;
    brightness?: number;
    brightness_pct?: number;
    effect?: string;
    speed?: number;
    paused?: boolean;
  };
}
export interface ColorPreset {
  id: string;
  name: string;
  hs?: HsColor;
  effect?: string;
  color?: string;
}
export interface SavedPreset {
  id: string;
  name: string;
  effect: string;
  scene_speed?: number;
  hs_color?: HsColor;
  brightness?: number;
}
export interface PresetAction {
  service: 'save_preset' | 'rename_preset' | 'replace_preset' | 'apply_preset' | 'delete_preset';
  data: { name?: string; preset_id?: string; include_brightness?: boolean };
}
export interface LightModel {
  lastCommand?: { action: string; result: string; startedAt: string; finishedAt: string | null };
  exists: boolean;
  blocked: boolean;
  state: string;
  isOn: boolean;
  level: number;
  effect: string;
  hs: HsColor;
  hex: string;
  preset: string | null;
  name: string;
  error: string | null;
  supportsPattern: boolean;
  sceneId?: number | null;
  sceneSpeed?: number;
  scenePaused?: boolean;
  supportedScenes?: readonly number[];
  description?: string;
}
