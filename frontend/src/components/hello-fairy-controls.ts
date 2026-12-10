import { LitElement, html, nothing, unsafeCSS } from 'lit';
import { live } from 'lit/directives/live.js';
import {
  mdiLightbulbOutline,
  mdiPower,
  mdiPaletteOutline,
  mdiClockOutline,
  mdiAlertOutline,
} from '@mdi/js';
const icon = (path: string, className = '') =>
  html`<svg class=${className} viewBox="0 0 24 24" aria-hidden="true">
    <path d=${path}></path>
  </svg>`;
import styles from '../styles.scss?inline';
import type { LightAction, LightModel } from '../types';
import { lightModel } from '../domain/light-state';
import { COLOR_PRESETS, presetAction } from '../domain/presets';
import { customColorAction } from '../domain/colors';
import './color-swatches';

/** Presentation only. The host supplies state and handles action events. */
export class HelloFairyControls extends LitElement {
  static properties = {
    model: { attribute: false },
    name: { type: String },
    pending: { type: Boolean },
    error: { attribute: false },
    canRetry: { type: Boolean },
    footer: { type: String },
    _draftLevel: { state: true },
  };
  declare model?: LightModel;
  declare name?: string;
  declare pending: boolean;
  declare error: string | null;
  declare canRetry: boolean;
  declare footer?: string;
  declare private _draftLevel?: number;
  static styles = unsafeCSS(styles);

  private _intent(action: LightAction) {
    this.dispatchEvent(
      new CustomEvent<LightAction>('light-action', {
        detail: action,
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _preset(event: CustomEvent<{ id: string }>) {
    const preset = COLOR_PRESETS.find((p) => p.id === event.detail.id);
    if (preset) this._intent(presetAction(preset));
  }

  protected render() {
    const m = this.model || lightModel();
    const status = !m.exists
      ? 'Entity not found'
      : m.blocked
        ? 'Unavailable'
        : this.pending
          ? 'Sending command…'
          : this.error || m.state === 'unknown'
            ? 'State unknown'
            : `${m.isOn ? 'On' : 'Off'} · ${m.name}`;
    return html` <div class="heading">
        ${icon(mdiLightbulbOutline, 'bulb')}
        <div class="identity">
          <h2>${this.name || 'Hello Fairy'}</h2>
          <div class="status" role="status" aria-live="polite">${status}</div>
        </div>
        <button
          class="power"
          type="button"
          aria-label=${m.isOn || this.pending ? 'Turn light off' : 'Turn light on'}
          aria-pressed=${String(m.isOn)}
          ?disabled=${m.blocked}
          @click=${() => this._intent({ service: m.isOn || this.pending ? 'turn_off' : 'turn_on', data: {} })}
        >
          ${icon(mdiPower)}
        </button>
      </div>
      <div class="brightness-header">
        <label for="level">Brightness</label
        ><output for="level">${this._draftLevel ?? m.level}%</output>
      </div>
      <input
        id="level"
        type="range"
        min="1"
        max="100"
        step="1"
        .value=${live(String(this._draftLevel ?? m.level))}
        ?disabled=${m.blocked}
        @input=${(event: Event) => {
          this._draftLevel = Number((event.target as HTMLInputElement).value);
        }}
        @change=${(event: Event) => {
          this._draftLevel = undefined;
          this._intent({
            service: 'turn_on',
            data: { brightness_pct: Number((event.target as HTMLInputElement).value) },
          });
        }}
        @blur=${() => {
          this._draftLevel = undefined;
        }}
      />
      <h3>Colors &amp; patterns</h3>
      <hf-color-swatches
        .selected=${m.state === 'unknown' || this.error ? null : m.preset}
        .disabled=${m.blocked}
        .supportsPattern=${m.supportsPattern}
        @preset-selected=${this._preset}
      ></hf-color-swatches>
      <label class="custom" for="custom-color"
        >${icon(mdiPaletteOutline)}<span>Custom color</span>
        <input
          id="custom-color"
          type="color"
          .value=${live(m.hex)}
          aria-label="Choose a custom light color"
          ?disabled=${m.blocked}
          @change=${(event: Event) => this._intent(customColorAction((event.target as HTMLInputElement).value))}
      /></label>
      <slot name="saved-presets"></slot>
      <div class="footer" ?hidden=${!this.footer}>
        ${icon(mdiClockOutline)}<span>${this.footer}</span>
      </div>
      ${
        m.lastCommand
          ? html`<details class="command-diagnostics">
              <summary>
                Last command:
                ${m.lastCommand.result === 'completed' ? 'transmitted' : m.lastCommand.result}
              </summary>
              <p>
                ${m.lastCommand.action === 'turn_off' ? 'Turn off' : 'Turn on / adjust'} ·
                <time datetime=${m.lastCommand.finishedAt || m.lastCommand.startedAt}
                  >${new Date(
                    m.lastCommand.finishedAt || m.lastCommand.startedAt,
                  ).toLocaleString()}</time
                >
              </p>
              <p>Bluetooth transmission status only. Bulb output is not confirmed.</p>
            </details>`
          : nothing
      }
      <div class="error" role="status" aria-live="polite" ?hidden=${!this.error}>
        ${icon(mdiAlertOutline)}<span>${this.error ? `Command failed: ${this.error}` : ''}</span>
        <button
          class="retry"
          type="button"
          ?hidden=${!this.canRetry || this.pending}
          @click=${() => this.dispatchEvent(new CustomEvent('retry-command', { bubbles: true, composed: true }))}
        >
          Retry
        </button>
      </div>
      <button
        class="details"
        type="button"
        @click=${() => this.dispatchEvent(new CustomEvent('show-details', { bubbles: true, composed: true }))}
      >
        More light controls
      </button>`;
  }
}
if (!customElements.get('hf-light-controls'))
  customElements.define('hf-light-controls', HelloFairyControls);
declare global {
  interface HTMLElementTagNameMap {
    'hf-light-controls': HelloFairyControls;
  }
}
