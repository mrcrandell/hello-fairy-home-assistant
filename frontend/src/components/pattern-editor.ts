import { errorMessage } from '../domain/errors';
import { LitElement, css, html, type PropertyValues } from 'lit';
import { live } from 'lit/directives/live.js';
import type { DiyPattern, PresetAction, SavedPreset } from '../types';
import {
  blankPattern,
  codeHex,
  colorCode,
  copyPattern,
  MOTIONS,
  type PatternMotion,
} from '../domain/patterns';
import './pattern-preview';

interface Draft {
  name: string;
  pattern: DiyPattern;
  palette: number[];
  brightness?: number;
}
function clone(d: Draft): Draft {
  return { ...d, pattern: copyPattern(d.pattern), palette: [...d.palette] };
}

/** Reusable editor: local drafts and visual playback only. Saving is host-supplied. */
export class PatternEditor extends LitElement {
  static properties = {
    preset: { attribute: false },
    presets: { attribute: false },
    entityKey: { attribute: false },
    brightness: { type: Number },
    blocked: { type: Boolean },
    execute: { attribute: false },
    motions: { attribute: false },
    _draft: { state: true },
    _brush: { state: true },
    duplicate: { type: Boolean },
    _inputColor: { state: true },
    _busy: { state: true },
    _error: { state: true },
    _playing: { state: true },
    _discard: { state: true },
  };
  declare preset: SavedPreset | null;
  declare presets: SavedPreset[];
  declare entityKey: string;
  declare brightness: number;
  declare blocked: boolean;
  declare motions: readonly string[];
  declare duplicate: boolean;
  declare execute?: (action: PresetAction) => Promise<void>;
  declare private _draft: Draft;
  declare private _brush: number;
  declare private _inputColor: string;
  declare private _busy: boolean;
  declare private _error: string;
  declare private _playing: boolean;
  declare private _discard: boolean;
  private _initial = '';
  private _past: Draft[] = [];
  private _future: Draft[] = [];
  private _sequence = 0;
  private _origin?: SavedPreset;
  constructor() {
    super();
    this.preset = null;
    this.presets = [];
    this.entityKey = '';
    this.brightness = 255;
    this.blocked = false;
    this.duplicate = false;
    this.motions = ['still'];
    this._draft = { name: '', pattern: blankPattern(), palette: [0, 255, 60, 120] };
    this._brush = 0;
    this._inputColor = '#ff0000';
    this._busy = false;
    this._error = '';
    this._playing = false;
    this._discard = false;
  }
  static styles = css`
    :host {
      display: block;
      font: inherit;
      color: var(--primary-text-color, #212121);
      padding: 24px;
    }
    * {
      box-sizing: border-box;
    }
    [hidden] {
      display: none !important;
    }
    h2 {
      font-size: 20px;
      font-weight: 500;
      margin: 0 0 4px;
    }
    p {
      margin: 8px 0;
    }
    button,
    input,
    select {
      font: inherit;
      color: inherit;
    }
    button {
      min-height: 44px;
      border: 1px solid var(--divider-color, #ddd);
      border-radius: 9px;
      padding: 9px 12px;
      background: var(--card-background-color, #fff);
      cursor: pointer;
    }
    button:disabled {
      opacity: 0.45;
      cursor: default;
    }
    input[type='text'],
    select {
      width: 100%;
      min-height: 44px;
      border: 1px solid var(--divider-color, #ddd);
      border-radius: 8px;
      padding: 9px 11px;
      background: var(--card-background-color, #fff);
    }
    input[type='range'] {
      width: 100%;
      min-height: 32px;
      accent-color: var(--primary-color, #03a9f4);
    }
    .heading,
    .row,
    footer {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .heading {
      margin-bottom: 22px;
    }
    .heading .back {
      border: 0;
      color: var(--primary-color, #03a9f4);
    }
    .field {
      display: grid;
      gap: 7px;
      font-size: 13px;
      min-width: 0;
    }
    .muted,
    .caption {
      color: var(--secondary-text-color, #666);
      font-size: 12px;
    }
    .caption {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      margin: 18px 0 10px;
    }
    .bulbs {
      display: grid;
      grid-template-columns: repeat(10, minmax(0, 1fr));
      gap: 6px;
    }
    .bulb {
      aspect-ratio: 1;
      padding: 0;
      min-width: 0;
      min-height: 44px;
      border-radius: 50%;
      background: var(--paint);
      color: var(--paint-ink);
      font-size: 11px;
    }
    .palette {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
    }
    .swatch {
      padding: 4px;
      display: grid;
      place-items: center;
      width: 44px;
      height: 44px;
      border: 2px solid transparent;
      border-radius: 50%;
    }
    .swatch[aria-pressed='true'] {
      border-color: var(--primary-color, #03a9f4);
    }
    .swatch span {
      display: block;
      width: 30px;
      height: 30px;
      border: 1px solid #aaa;
      border-radius: 50%;
      background: var(--paint);
    }
    .custom {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
    }
    input[type='color'] {
      width: 44px;
      height: 44px;
      padding: 3px;
      border: 1px solid var(--divider-color, #ddd);
      border-radius: 8px;
      background: var(--card-background-color, #fff);
    }
    .tools {
      margin-top: 14px;
    }
    .playback {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-top: 22px;
      padding-top: 18px;
      border-top: 1px solid var(--divider-color, #ddd);
    }
    .speed-head {
      display: flex;
      justify-content: space-between;
      gap: 8px;
      font-size: 13px;
    }
    .check {
      display: flex;
      gap: 8px;
      align-items: center;
      min-height: 44px;
      font-size: 13px;
      margin-top: 14px;
    }
    footer {
      justify-content: space-between;
      margin-top: 18px;
      padding-top: 18px;
      border-top: 1px solid var(--divider-color, #ddd);
    }
    .primary {
      background: var(--primary-color, #03a9f4);
      color: var(--text-primary-color, #fff);
      border-color: var(--primary-color, #03a9f4);
    }
    .error {
      color: var(--error-color, #b00020);
      font-size: 13px;
      overflow-wrap: anywhere;
    }
    @media (max-width: 620px) {
      :host {
        padding: 16px;
      }
      .bulbs {
        grid-template-columns: repeat(5, minmax(0, 1fr));
      }
      .playback {
        grid-template-columns: 1fr;
        gap: 12px;
      }
    }
  `;
  protected updated() {
    // Options are created during rendering. Set the value after they exist;
    // binding the select value before its children leaves the first option shown.
    const playback = this.renderRoot.querySelector<HTMLSelectElement>('#pattern-motion');
    if (playback) playback.value = this._draft.pattern.motion;
  }

  protected willUpdate(changes: PropertyValues) {
    if (changes.has('entityKey') || changes.has('preset') || changes.has('duplicate')) {
      this._sequence++;
      this._origin = this.preset && !this.duplicate ? structuredClone(this.preset) : undefined;
      const pattern = this.preset?.pattern ? copyPattern(this.preset.pattern) : blankPattern();
      this._draft = {
        name: this.preset?.name || '',
        pattern,
        palette: [...(pattern.palette || new Set(pattern.pixels))],
        ...(this.preset?.brightness != null ? { brightness: this.preset.brightness } : {}),
      };
      if (!this.preset) this._draft.palette = [0, 255, 60, 120];
      if (this.duplicate) {
        const base = (this.preset?.name || 'Pattern').slice(0, 48);
        let name = base + ' copy',
          n = 2;
        while (this.presets.some((p) => p.name.toLowerCase() === name.toLowerCase()))
          name = base + ' copy ' + n++;
        this._draft.name = name;
      }
      this._initial = JSON.stringify(this._draft);
      this._past = [];
      this._future = [];
      this._brush = this._draft.palette[0]!;
      this._inputColor = codeHex(this._brush);
      this._busy = false;
      this._error = '';
      this._playing = false;
      this._discard = false;
    }
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this._sequence++;
  }
  private _change(edit: (d: Draft) => void) {
    this._past.push(clone(this._draft));
    if (this._past.length > 50) this._past.shift();
    this._future = [];
    const d = clone(this._draft);
    edit(d);
    this._draft = d;
    this._error = '';
    this._discard = false;
    this._playing = false;
  }
  private _history(redo = false) {
    const from = redo ? this._future : this._past,
      to = redo ? this._past : this._future;
    if (from.length) {
      to.push(clone(this._draft));
      this._draft = from.pop()!;
      this._playing = false;
      this._discard = false;
    }
  }
  private _close() {
    if (this._busy) return;
    if (JSON.stringify(this._draft) !== this._initial && !this._discard) {
      this._discard = true;
      return;
    }
    this.dispatchEvent(new CustomEvent('editor-close', { bubbles: true, composed: true }));
  }
  private async _save() {
    if (this._busy || this.blocked || !this.execute) return;
    const name = this._draft.name.trim();
    if (!name || name.length > 60) {
      this._error = 'Enter a name of 1–60 characters.';
      return;
    }
    if (
      this.presets.some(
        (p) => p.id !== this._origin?.id && p.name.toLowerCase() === name.toLowerCase(),
      )
    ) {
      this._error = 'A preset with that name already exists.';
      return;
    }
    if (
      this._origin &&
      !this.presets.some(
        (p) => p.id === this._origin!.id && JSON.stringify(p) === JSON.stringify(this._origin),
      )
    ) {
      this._error = 'This preset changed in another client. Reopen it before saving.';
      return;
    }
    const sequence = ++this._sequence;
    this._busy = true;
    this._error = '';
    this._playing = false;
    try {
      await this.execute({
        service: 'save_pattern',
        data: {
          name,
          pattern: {
            ...copyPattern(this._draft.pattern),
            palette: [...new Set([...this._draft.palette, ...this._draft.pattern.pixels])],
          },
          ...(this._origin
            ? { preset_id: this._origin.id, expected_pattern: this._origin.pattern }
            : {}),
          ...(this._draft.brightness != null ? { brightness: this._draft.brightness } : {}),
        },
      });
      if (sequence === this._sequence)
        this.dispatchEvent(new CustomEvent('editor-saved', { bubbles: true, composed: true }));
    } catch (error) {
      if (sequence === this._sequence) this._error = errorMessage(error, 'Could not save pattern');
    } finally {
      if (sequence === this._sequence) this._busy = false;
    }
  }
  protected render() {
    const d = this._draft,
      p = d.pattern,
      disabled = this._busy || this.blocked;
    return html`<div class="heading">
        <button
          class="back"
          aria-label="Back to saved patterns"
          ?disabled=${this._busy}
          @click=${this._close}
        >
          ←
        </button>
        <div>
          <h2>${this._origin ? 'Edit pattern' : 'Create pattern'}</h2>
          <span class="muted">${this._origin?.name || 'New saved pattern'}</span>
        </div>
      </div>
      <label class="field" for="pattern-name"
        >Pattern name<input
          id="pattern-name"
          type="text"
          maxlength="60"
          .value=${live(d.name)}
          ?disabled=${disabled}
          @input=${(e: Event) =>
            this._change((v) => {
              v.name = (e.target as HTMLInputElement).value;
            })}
      /></label>
      <div class="caption">
        <span>Illustrative preview</span
        ><button
          ?disabled=${p.motion === 'still' || p.speed === 0}
          @click=${() => (this._playing = !this._playing)}
        >
          ${this._playing ? 'Pause preview' : 'Play preview'}
        </button>
      </div>
      <hf-pattern-preview .pattern=${p} .playing=${this._playing}></hf-pattern-preview>
      <div class="caption"><span>Paint bulbs</span><span>1 → 50</span></div>
      <div class="bulbs" role="group" aria-label="Paint individual bulbs">
        ${p.pixels.map(
          (c, i) =>
            html`<button
              class="bulb"
              style=${`--paint:${codeHex(c)};--paint-ink:${c === 255 || (c >= 15 && c <= 95) ? '#202020' : '#fff'}`}
              aria-label=${`Bulb ${i + 1}: ${codeHex(c)}. Paint ${codeHex(this._brush)}.`}
              ?disabled=${disabled}
              @click=${() =>
                this._change((v) => {
                  v.pattern.pixels[i] = this._brush;
                })}
            >
              ${i + 1}
            </button>`,
        )}
      </div>
      <div class="caption">
        <span>Paint color</span><span>Device color ${codeHex(this._brush).toUpperCase()}</span>
      </div>
      <div class="row">
        <div class="palette" role="group" aria-label="Paint palette">
          ${d.palette.map(
            (c) =>
              html`<button
                class="swatch"
                aria-label=${`Paint ${codeHex(c)}`}
                aria-pressed=${String(c === this._brush)}
                ?disabled=${disabled}
                @click=${() => {
                  this._brush = c;
                  this._inputColor = codeHex(c);
                }}
              >
                <span style=${`--paint:${codeHex(c)}`}></span>
              </button>`,
          )}
        </div>
        <label class="custom"
          >Custom<input
            type="color"
            aria-label="Choose a custom paint color"
            .value=${live(this._inputColor)}
            ?disabled=${disabled}
            @input=${(e: Event) => {
              this._inputColor = (e.target as HTMLInputElement).value;
              this._brush = colorCode(this._inputColor);
            }}
        /></label>
        <button
          ?disabled=${disabled || d.palette.includes(this._brush)}
          @click=${() =>
            this._change((v) => {
              v.palette.push(this._brush);
            })}
        >
          ＋ Add color
        </button>
      </div>
      <p class="muted">
        DIY colors use full-color hues or bright white. The device color above shows the supported
        result.
      </p>
      <div class="row tools">
        <button
          ?disabled=${disabled}
          @click=${() =>
            this._change((v) => {
              v.pattern.pixels = Array.from(
                { length: 50 },
                (_, i) => v.palette[i % v.palette.length]!,
              );
            })}
        >
          Repeat palette</button
        ><button
          ?disabled=${disabled}
          @click=${() =>
            this._change((v) => {
              v.pattern.pixels.fill(this._brush);
            })}
        >
          Fill</button
        ><button ?disabled=${disabled || !this._past.length} @click=${() => this._history()}>
          Undo</button
        ><button ?disabled=${disabled || !this._future.length} @click=${() => this._history(true)}>
          Redo
        </button>
      </div>
      <div class="playback">
        <label class="field" for="pattern-motion"
          >Playback<select
            id="pattern-motion"
            ?disabled=${disabled}
            @change=${(e: Event) =>
              this._change((v) => {
                v.pattern.motion = (e.target as HTMLSelectElement).value as PatternMotion;
              })}
          >
            ${Object.entries(MOTIONS)
              .filter(([key]) => this.motions.includes(key))
              .map(([key, label]) => html`<option value=${key}>${label}</option>`)}
          </select></label
        >
        <div ?hidden=${p.motion === 'still'}>
          <div class="speed-head">
            <label for="pattern-speed">Speed</label
            ><output for="pattern-speed">${p.speed === 0 ? 'Still · 0%' : p.speed + '%'}</output>
          </div>
          <input
            id="pattern-speed"
            type="range"
            min="0"
            max="100"
            .value=${live(String(p.speed))}
            ?disabled=${disabled}
            @input=${(e: Event) =>
              this._change((v) => {
                v.pattern.speed = Number((e.target as HTMLInputElement).value);
              })}
          />
        </div>
      </div>
      <label class="check"
        ><input
          type="checkbox"
          .checked=${live(d.brightness != null)}
          ?disabled=${disabled}
          @change=${(e: Event) =>
            this._change((v) => {
              v.brightness = (e.target as HTMLInputElement).checked ? this.brightness : undefined;
            })}
        />Include current brightness (${Math.round((this.brightness / 255) * 100)}%)</label
      >
      <p class="error" role="alert">${this._error}</p>
      <footer>
        <span class="muted"
          >${this._discard ? 'Discard unsaved changes?' : 'Saving leaves the lights unchanged'}</span
        >
        <div class="row">
          ${this._discard ? html`<button @click=${() => (this._discard = false)}>Keep editing</button><button @click=${this._close}>Discard changes</button>` : html`<button ?disabled=${this._busy} @click=${this._close}>Cancel</button><button class="primary" ?disabled=${disabled} @click=${() => void this._save()}>${this._busy ? 'Saving…' : this._origin ? 'Save changes' : 'Save pattern'}</button>`}
        </div>
      </footer>`;
  }
}
if (!customElements.get('hf-pattern-editor'))
  customElements.define('hf-pattern-editor', PatternEditor);
declare global {
  interface HTMLElementTagNameMap {
    'hf-pattern-editor': PatternEditor;
  }
}
