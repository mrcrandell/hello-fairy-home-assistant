import { errorMessage } from '../domain/errors';
import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import type { CardConfig, HomeAssistant, LightAction, PresetAction, SavedPreset } from '../types';
import { backendModel, candidatePresets, sendBackendAction } from './backend-adapter';
import { savedPresets } from '../domain/saved-presets';
import type { ControlTab } from '../components/hello-fairy-controls';
import '../components/hello-fairy-controls';
import '../components/saved-presets';
import '../components/pattern-editor';
import { isPattern } from '../domain/patterns';

export const CARD_VERSION = '0.5.1';

/** HA-specific wrapper. Device communication remains in the Python integration. */
export class HelloFairyCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    _config: { state: true },
    _pending: { state: true },
    _clientError: { state: true },
    _failedAction: { state: true },
    _tab: { state: true },
    _editingPattern: { state: true },
    _duplicate: { state: true },
  };
  declare hass?: HomeAssistant;
  declare private _config?: CardConfig;
  declare private _pending: boolean;
  declare private _clientError: string | null;
  declare private _failedAction: LightAction | null;
  private _sequence = 0;
  declare private _tab?: ControlTab;
  declare private _editingPattern: SavedPreset | null | undefined;
  declare private _duplicate: boolean;
  static styles = css`
    :host {
      display: block;
    }
    ha-card {
      display: block;
    }
    .recall-presets {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
    .recall-presets[hidden] {
      display: none;
    }
    .recall-presets button {
      min-height: 48px;
      padding: 10px;
      border: 1px solid var(--divider-color, #ccc);
      border-radius: 10px;
      color: var(--primary-text-color, #212121);
      background: var(--secondary-background-color, #eef1f4);
      font: inherit;
      cursor: pointer;
    }
    .recall-presets button:disabled {
      opacity: 0.5;
      cursor: default;
    }
    .recall-presets button:focus-visible {
      outline: 2px solid var(--primary-color, #03a9f4);
      outline-offset: 2px;
    }
  `;

  setConfig(config: CardConfig) {
    if (typeof config?.entity !== 'string' || !config.entity.startsWith('light.'))
      throw new Error('Choose a light entity');
    if (
      config.backend !== undefined &&
      !['hello_fairy', 'hello_fairy_ble'].includes(config.backend)
    )
      throw new Error('Choose a supported backend');
    for (const key of ['preset_entity', 'speed_entity'] as const) {
      if (
        config[key] !== undefined &&
        (typeof config[key] !== 'string' || !config[key].startsWith('number.'))
      )
        throw new Error(`${key} must be a number entity`);
    }
    for (const key of ['name', 'theme_entity', 'schedule_entity', 'schedule_label'] as const) {
      if (config[key] != null && typeof config[key] !== 'string')
        throw new Error(`${key} must be text`);
    }
    if (
      ['entity', 'backend', 'preset_entity', 'speed_entity'].some(
        (key) => this._config?.[key as keyof CardConfig] !== config[key as keyof CardConfig],
      )
    ) {
      this._sequence++;
      this._pending = false;
      this._clientError = null;
      this._failedAction = null;
      this._tab = 'colors';
      this._editingPattern = undefined;
      this._duplicate = false;
    }
    this._config = { ...config };
  }

  getCardSize() {
    return 7;
  }
  getGridOptions() {
    return { columns: 12, rows: 'auto', min_columns: 12 };
  }
  static getStubConfig(): CardConfig {
    return { entity: 'light.hello_fairy', name: 'Hello Fairy' };
  }

  protected shouldUpdate(changes: PropertyValues<this>) {
    if (changes.size !== 1 || !changes.has('hass') || !this._config) return true;
    const previous = changes.get('hass') as HomeAssistant | undefined;
    if (!previous) return true;
    return [
      this._config.entity,
      this._config.theme_entity,
      this._config.schedule_entity,
      this._config.preset_entity,
      this._config.speed_entity,
    ].some((id) => id && previous.states[id] !== this.hass?.states[id]);
  }

  protected willUpdate(changes: PropertyValues<this>) {
    if (!changes.has('hass') || !this._clientError || this._pending || !this._config) return;
    const previous = changes.get('hass') as HomeAssistant | undefined;
    const current = this.hass?.states[this._config.entity];
    if (
      current &&
      current !== previous?.states[this._config.entity] &&
      ['on', 'off'].includes(current.state) &&
      !current.attributes.last_command_error
    ) {
      this._clientError = null;
      this._failedAction = null;
    }
  }

  protected render() {
    if (!this.hass || !this._config) return nothing;
    const entity = this.hass.states[this._config.entity],
      model = backendModel(this.hass, this._config);
    const original = this._config.backend !== 'hello_fairy_ble';
    const recalls = candidatePresets(this.hass, this._config);
    const presets = original ? savedPresets(entity?.attributes.saved_presets) : [];
    const active = presets.find((p) => p.id === entity?.attributes.active_preset_id);
    if (active) model.name = active.name;
    const target = this._config.entity;
    const entityKey = [
      target,
      this._config.backend || 'hello_fairy',
      this._config.preset_entity || '',
      this._config.speed_entity || '',
    ].join('|');
    const execute = (action: PresetAction) => {
      if (!original)
        return Promise.reject(new Error('Preset editing is unavailable on this backend'));
      return this.hass!.callService('hello_fairy', action.service, {
        entity_id: target,
        ...action.data,
      }).then(() => undefined);
    };
    const capability = entity?.attributes.diy_capabilities as
      { version?: unknown; motions?: unknown } | undefined;
    const supportsDiy = original && capability?.version === 1;
    const motions = Array.isArray(capability?.motions)
      ? capability.motions.filter((m): m is string => typeof m === 'string')
      : ['still'];
    if (this._editingPattern !== undefined) {
      return html`<ha-card
        ><hf-pattern-editor
          .entityKey=${entityKey}
          .preset=${this._editingPattern}
          .presets=${presets}
          .blocked=${model.blocked || !supportsDiy}
          .motions=${motions}
          .brightness=${Number(entity?.attributes.brightness || (entity?.attributes.remembered_state as Record<string, unknown>)?.brightness || 255)}
          .execute=${execute}
          .duplicate=${this._duplicate}
          @editor-close=${() => {
            this._editingPattern = undefined;
            this._tab = 'saved';
          }}
          @editor-saved=${() => {
            this._editingPattern = undefined;
            this._tab = 'saved';
          }}
        ></hf-pattern-editor
      ></ha-card>`;
    }
    const theme = this._config.theme_entity
      ? this.hass.states[this._config.theme_entity]?.state
      : undefined;
    const schedule = this._config.schedule_entity
      ? this.hass.states[this._config.schedule_entity]
      : undefined;
    const footer: string[] = [];
    if (theme && !['unknown', 'unavailable'].includes(theme)) footer.push(`${theme} theme`);
    if (schedule)
      footer.push(
        schedule.state === 'on'
          ? this._config.schedule_label || 'Schedule enabled'
          : schedule.state === 'off'
            ? 'Schedule paused'
            : 'Schedule unavailable',
      );
    const friendlyName = entity?.attributes.friendly_name;
    const canSave =
      !model.blocked &&
      model.state !== 'unknown' &&
      !model.error &&
      !this._pending &&
      model.lastCommand?.result !== 'pending';
    return html`<ha-card
      ><hf-light-controls
        .name=${this._config.name || (typeof friendlyName === 'string' ? friendlyName : 'Hello Fairy')}
        .model=${model}
        .tab=${this._tab || 'colors'}
        .entityKey=${entityKey}
        .supportsPresets=${original ? Array.isArray(entity?.attributes.saved_presets) : recalls.length > 0}
        .canEditPresets=${original}
        .canSave=${canSave}
        @tab-selected=${(event: CustomEvent<ControlTab>) => (this._tab = event.detail)}
        @save-current=${() => this.renderRoot.querySelector('hf-saved-presets')?.openSave()}
        .pending=${Boolean(this._pending) || model.lastCommand?.result === 'pending'}
        .error=${this._clientError || model.error}
        .canRetry=${!model.blocked && Boolean(this._failedAction)}
        .footer=${footer.join(' · ')}
        @light-action=${(event: CustomEvent<LightAction>) => void this._send(event.detail)}
        @retry-command=${() => {
          if (this._failedAction) void this._send(this._failedAction);
        }}
        @show-details=${() =>
          this.dispatchEvent(
            new CustomEvent('hass-more-info', {
              detail: { entityId: this._config?.entity },
              bubbles: true,
              composed: true,
            }),
          )}
        >${
          original && Array.isArray(entity?.attributes.saved_presets)
            ? html`<hf-saved-presets
                slot="saved-presets"
                .entityKey=${entityKey}
                .compact=${true}
                .libraryVisible=${this._tab === 'saved'}
                .presets=${presets}
                .activeId=${model.error || model.state === 'unknown' ? null : active?.id}
                .blocked=${model.blocked}
                .canSave=${canSave}
                .supportsDiy=${supportsDiy}
                .execute=${execute}
                @create-pattern=${() => {
                  this._editingPattern = null;
                  this._duplicate = false;
                }}
                @edit-pattern=${(e: CustomEvent<SavedPreset>) => {
                  if (isPattern(e.detail.pattern)) {
                    this._editingPattern = e.detail;
                    this._duplicate = false;
                  }
                }}
                @duplicate-pattern=${(e: CustomEvent<SavedPreset>) => {
                  if (isPattern(e.detail.pattern)) {
                    this._editingPattern = e.detail;
                    this._duplicate = true;
                  }
                }}
              ></hf-saved-presets>`
            : recalls.length
              ? html`<div
                  slot="saved-presets"
                  class="recall-presets"
                  ?hidden=${this._tab !== 'saved'}
                >
                  ${recalls.map(
                    (preset) =>
                      html`<button
                        type="button"
                        data-recall=${preset.id}
                        ?disabled=${model.blocked || Boolean(this._pending)}
                        @click=${() => void this._send({ domain: 'hello_fairy_ble', service: 'recall_preset', data: { preset_id: preset.id } })}
                      >
                        ${preset.name}
                      </button>`,
                  )}
                </div>`
              : nothing
        }</hf-light-controls
      ></ha-card
    >`;
  }

  private async _send(action: LightAction) {
    if (!this.hass || !this._config || backendModel(this.hass, this._config).blocked) return;
    const sequence = ++this._sequence;
    this._pending = true;
    this._clientError = null;
    this._failedAction = null;
    try {
      await sendBackendAction(this.hass, this._config, action);
    } catch (error: unknown) {
      if (sequence !== this._sequence) return;
      this._clientError = errorMessage(error);
      this._failedAction = structuredClone(action);
    } finally {
      if (sequence === this._sequence) this._pending = false;
    }
  }
}

if (!customElements.get('hello-fairy-card'))
  customElements.define('hello-fairy-card', HelloFairyCard);
window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === 'hello-fairy-card'))
  window.customCards.push({
    type: 'hello-fairy-card',
    name: 'Hello Fairy',
    description: 'Color swatches, patterns and custom color controls',
  });

declare global {
  interface Window {
    customCards?: { type: string; name: string; description: string }[];
  }
  interface HTMLElementTagNameMap {
    'hello-fairy-card': HelloFairyCard;
  }
}
