import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import type { CardConfig, HomeAssistant, LightAction } from '../types';
import { lightModel } from '../domain/light-state';
import '../components/hello-fairy-controls';

export const CARD_VERSION = '0.2.1';

/** HA-specific wrapper. Device communication remains in the Python integration. */
export class HelloFairyCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    _config: { state: true },
    _pending: { state: true },
    _clientError: { state: true },
    _failedAction: { state: true },
  };
  declare hass?: HomeAssistant;
  declare private _config?: CardConfig;
  declare private _pending: boolean;
  declare private _clientError: string | null;
  declare private _failedAction: LightAction | null;
  private _sequence = 0;
  static styles = css`
    :host {
      display: block;
    }
    ha-card {
      display: block;
    }
  `;

  setConfig(config: CardConfig) {
    if (typeof config?.entity !== 'string' || !config.entity.startsWith('light.'))
      throw new Error('Choose a light entity');
    for (const key of ['name', 'theme_entity', 'schedule_entity', 'schedule_label'] as const) {
      if (config[key] != null && typeof config[key] !== 'string')
        throw new Error(`${key} must be text`);
    }
    if (this._config?.entity !== config.entity) {
      this._sequence++;
      this._pending = false;
      this._clientError = null;
      this._failedAction = null;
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
    return [this._config.entity, this._config.theme_entity, this._config.schedule_entity].some(
      (id) => id && previous.states[id] !== this.hass?.states[id],
    );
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
      model = lightModel(entity);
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
    return html`<ha-card
      ><hf-light-controls
        .name=${this._config.name || (typeof friendlyName === 'string' ? friendlyName : 'Hello Fairy')}
        .model=${model}
        .pending=${Boolean(this._pending) || model.lastCommand?.result === 'pending'}
        .error=${this._clientError || model.error}
        .canRetry=${Boolean(this._failedAction)}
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
      ></hf-light-controls
    ></ha-card>`;
  }

  private async _send(action: LightAction) {
    if (!this.hass || !this._config || lightModel(this.hass.states[this._config.entity]).blocked)
      return;
    const sequence = ++this._sequence;
    this._pending = true;
    this._clientError = null;
    this._failedAction = null;
    try {
      await this.hass.callService('light', action.service, {
        entity_id: this._config.entity,
        ...action.data,
      });
    } catch (error: unknown) {
      if (sequence !== this._sequence) return;
      this._clientError = error instanceof Error ? error.message : String(error);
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
