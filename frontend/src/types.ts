/** The narrow HA interface this card uses; no dependency on HA frontend internals. */
export type HsColor = readonly [number, number];
export interface DiyPattern {
  version: 1;
  pixels: number[];
  palette?: number[];
  motion: import('./domain/patterns').PatternMotion;
  speed: number;
}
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
  backend?: 'hello_fairy' | 'hello_fairy_ble';
  preset_entity?: string;
  speed_entity?: string;
  name?: string;
  theme_entity?: string;
  schedule_entity?: string;
  schedule_label?: string;
}
export interface LightAction {
  domain?: 'light' | 'hello_fairy' | 'hello_fairy_ble';
  service:
    | 'turn_on'
    | 'turn_off'
    | 'set_scene_speed'
    | 'set_pattern_speed'
    | 'pause_scene'
    | 'recall_preset';
  data: {
    hs_color?: HsColor;
    brightness?: number;
    brightness_pct?: number;
    effect?: string;
    speed?: number;
    paused?: boolean;
    preset_id?: string;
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
  pattern?: DiyPattern;
}
export interface PresetAction {
  service:
    | 'save_preset'
    | 'rename_preset'
    | 'replace_preset'
    | 'apply_preset'
    | 'delete_preset'
    | 'save_pattern';
  data: {
    name?: string;
    preset_id?: string;
    include_brightness?: boolean;
    pattern?: DiyPattern;
    expected_pattern?: DiyPattern;
    brightness?: number;
  };
}
export interface LightModel {
  pattern?: DiyPattern;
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
  supportsPause?: boolean;
  supportsSpeed?: boolean;
  speedMin?: number;
  supportedScenes?: readonly number[];
  description?: string;
}
