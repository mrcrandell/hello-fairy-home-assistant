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
  service: 'turn_on' | 'turn_off';
  data: {
    hs_color?: HsColor;
    brightness?: number;
    brightness_pct?: number;
    effect?: string;
  };
}
export interface ColorPreset {
  id: string;
  name: string;
  hs?: HsColor;
  effect?: string;
  color?: string;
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
}
