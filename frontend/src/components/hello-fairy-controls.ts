import { LitElement, html, nothing, unsafeCSS, type PropertyValues } from 'lit';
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
import './scene-browser';
export type ControlTab = 'colors' | 'scenes' | 'saved';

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
    _draftSpeed: { state: true },
    tab: { type: String },
    entityKey: { type: String },
    supportsPresets: { type: Boolean },
    canEditPresets: { type: Boolean },
    canSave: { type: Boolean },
  };
  declare model?: LightModel;
  declare name?: string;
  declare pending: boolean;
  declare error: string | null;
  declare canRetry: boolean;
  declare footer?: string;
  declare private _draftLevel?: number;
  declare private _draftSpeed?: number;
  declare tab?: ControlTab;
  declare entityKey?: string;
  declare supportsPresets: boolean;
  declare canEditPresets: boolean;
  declare canSave: boolean;
  static styles = unsafeCSS(styles);
  protected willUpdate(changes: PropertyValues<this>) {
    if (changes.has('entityKey')) {
      this._draftLevel = undefined;
      this._draftSpeed = undefined;
    }
  }

  private _selectTab(tab: ControlTab) {
    this.tab = tab;
    this._draftSpeed = undefined;
    this._draftLevel = undefined;
    this.dispatchEvent(
      new CustomEvent('tab-selected', { detail: tab, bubbles: true, composed: true }),
    );
  }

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
            : `${m.isOn ? (m.scenePaused ? 'Paused' : 'On') : 'Off'} · ${m.name}`;
    const tab = this.tab || 'colors';
    return html` <div class="heading">
        ${icon(mdiLightbulbOutline, 'bulb')}
        <div class="identity">
          <h2>${this.name || 'Hello Fairy'}</h2>
          <div class="status" role="status" aria-live="polite">${status}</div>
          ${m.exists && !m.blocked && m.description !== m.name ? html`<div class="selection-description">${m.description}</div>` : nothing}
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
      <div class="tabs" role="tablist" aria-label="Light controls">
        ${(['colors', 'scenes', 'saved'] as const).map(
          (name, i) =>
            html`<button
              class="tab"
              type="button"
              id=${`tab-${name}`}
              role="tab"
              aria-controls=${`panel-${name}`}
              aria-selected=${String(tab === name)}
              ?disabled=${name === 'saved' && !this.supportsPresets}
              @click=${() => this._selectTab(name)}
              @keydown=${(event: KeyboardEvent) => {
                if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
                event.preventDefault();
                const tabs = [
                  'colors',
                  'scenes',
                  ...(this.supportsPresets ? ['saved'] : []),
                ] as ControlTab[];
                const index =
                  event.key === 'Home'
                    ? 0
                    : event.key === 'End'
                      ? tabs.length - 1
                      : (i + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
                this._selectTab(tabs[index]!);
                void this.updateComplete.then(() =>
                  this.shadowRoot?.querySelector<HTMLButtonElement>(`#tab-${tabs[index]}`)?.focus(),
                );
              }}
            >
              ${name === 'colors' ? 'Colors' : name === 'scenes' ? 'Scenes' : 'Saved'}
            </button>`,
        )}
      </div>
      <div class="levels">
        <div>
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
        </div>
        ${
          tab === 'scenes' ||
          (tab === 'saved' && (m.sceneId || (m.pattern && m.pattern.motion !== 'still')))
            ? html`<div>
                <div class="brightness-header">
                  <label for="scene-speed">Speed</label
                  ><output for="scene-speed"
                    >${this._draftSpeed ?? m.pattern?.speed ?? m.sceneSpeed ?? 54}%</output
                  >
                </div>
                <input
                  id="scene-speed"
                  type="range"
                  min=${m.pattern ? '0' : String(m.speedMin ?? 1)}
                  max="100"
                  step="1"
                  .value=${live(String(this._draftSpeed ?? m.pattern?.speed ?? m.sceneSpeed ?? 54))}
                  ?disabled=${m.blocked || m.supportsSpeed === false || !(m.sceneId || m.pattern) || this.pending}
                  @input=${(e: Event) => (this._draftSpeed = Number((e.target as HTMLInputElement).value))}
                  @change=${(e: Event) => {
                    this._draftSpeed = undefined;
                    this._intent({
                      domain: 'hello_fairy',
                      service: m.pattern ? 'set_pattern_speed' : 'set_scene_speed',
                      data: { speed: Number((e.target as HTMLInputElement).value) },
                    });
                  }}
                  @blur=${() => (this._draftSpeed = undefined)}
                />
              </div>`
            : nothing
        }
      </div>
      <section
        id="panel-colors"
        role="tabpanel"
        aria-labelledby="tab-colors"
        ?hidden=${tab !== 'colors'}
      >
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
      </section>
      <section
        id="panel-scenes"
        role="tabpanel"
        aria-labelledby="tab-scenes"
        ?hidden=${tab !== 'scenes'}
      >
        ${
          tab === 'scenes'
            ? html`<hf-scene-browser
                  .entityKey=${this.entityKey}
                  .selected=${m.error || m.state === 'unknown' ? null : m.sceneId}
                  .speed=${m.sceneSpeed ?? 54}
                  .supported=${m.supportedScenes || []}
                  .disabled=${m.blocked}
                ></hf-scene-browser>
                <p class="scene-note">Approximate previews · Tap a thumbnail to play</p>`
            : nothing
        }
      </section>
      <div class="panel-actions">
        ${m.supportsPause !== false && (m.sceneId || (m.pattern && m.pattern.motion !== 'still' && m.pattern.speed > 0)) ? html`<button class="scene-pause" type="button" ?disabled=${m.blocked || !m.isOn || this.pending || Boolean(this.error) || m.state === 'unknown'} @click=${() => this._intent({ domain: 'hello_fairy', service: 'pause_scene', data: { paused: !m.scenePaused } })}>${m.scenePaused ? 'Resume scene' : 'Pause scene'}</button>` : nothing}
        ${this.supportsPresets && this.canEditPresets !== false ? html`<button class="save-current" type="button" ?disabled=${!this.canSave} @click=${() => this.dispatchEvent(new CustomEvent('save-current', { bubbles: true, composed: true }))}>＋ Save current</button>` : nothing}
      </div>
      <div
        id="panel-saved"
        role=${tab === 'saved' ? 'tabpanel' : nothing}
        aria-labelledby=${tab === 'saved' ? 'tab-saved' : nothing}
      >
        <slot name="saved-presets"></slot>
      </div>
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
                ${m.lastCommand.action === 'turn_off' ? 'Turn off' : m.lastCommand.action === 'pause_scene' ? 'Pause / resume scene' : 'Turn on / adjust'}
                ·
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
