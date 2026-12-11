import { errorMessage } from '../domain/errors';
import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { live } from 'lit/directives/live.js';
import type { PresetAction, SavedPreset } from '../types';
import { hsToHex } from '../domain/colors';
import { sceneId } from '../domain/scene-previews';
import './scene-thumbnail';
import './pattern-preview';

type Mode = 'save' | 'manage' | 'rename' | 'replace' | 'delete' | null;

/** Shared presentation. The host executes actions and supplies canonical HA state. */
export class SavedPresets extends LitElement {
  static properties = {
    presets: { attribute: false },
    activeId: { attribute: false },
    entityKey: { attribute: false },
    canSave: { type: Boolean },
    blocked: { type: Boolean },
    execute: { attribute: false },
    _mode: { state: true },
    _name: { state: true },
    _includeBrightness: { state: true },
    _busy: { state: true },
    _error: { state: true },
    _message: { state: true },
    compact: { type: Boolean, reflect: true },
    libraryVisible: { type: Boolean },
    supportsDiy: { type: Boolean },
  };
  declare presets: SavedPreset[];
  declare activeId?: string | null;
  declare entityKey?: string;
  declare canSave: boolean;
  declare blocked: boolean;
  declare execute?: (action: PresetAction) => Promise<void>;
  declare private _mode: Mode;
  declare private _name: string;
  declare private _includeBrightness: boolean;
  declare private _busy: boolean;
  declare private _error: string;
  declare private _message: string;
  declare compact: boolean;
  declare libraryVisible: boolean;
  declare supportsDiy: boolean;
  private _editing: SavedPreset | null = null;
  private _sequence = 0;
  private _returnFocus: HTMLElement | null = null;
  constructor() {
    super();
    this.presets = [];
    this._mode = null;
    this._name = '';
    this._includeBrightness = true;
    this._busy = false;
    this._error = '';
    this._message = '';
    this.compact = false;
    this.libraryVisible = true;
    this.supportsDiy = false;
  }
  openSave() {
    if (this.canSave && !this._busy && !this.blocked) this._open('save');
  }

  static styles = css`
    :host {
      display: block;
      margin: 20px 0;
      color: var(--primary-text-color, #212121);
      font: inherit;
    }
    [hidden] {
      display: none !important;
    }
    :host([compact]) {
      margin: 0;
    }
    .compact-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
    }
    .row.compact {
      position: relative;
      display: block;
      padding: 4px;
      border: 2px solid transparent;
      border-radius: 11px;
      background: var(--secondary-background-color, #eef1f4);
      min-width: 0;
    }
    .row.compact.selected {
      border-color: var(--primary-color, #03a9f4);
    }
    .compact .apply {
      display: block;
      width: 100%;
      padding: 0;
      min-height: 60px;
    }
    .compact .preview {
      display: block;
      width: 100%;
      height: auto;
      aspect-ratio: 2.2;
      border-radius: 6px;
    }
    .compact .menu {
      display: block;
      margin-left: auto;
      margin-top: 2px;
      padding: 0;
      min-width: 44px;
      min-height: 44px;
      border-radius: 8px;
      background: color-mix(in srgb, var(--card-background-color, #fff) 85%, transparent);
      color: var(--primary-text-color, #212121);
    }
    * {
      box-sizing: border-box;
    }
    button,
    input {
      font: inherit;
    }
    button {
      cursor: pointer;
      color: inherit;
    }
    button:disabled {
      cursor: default;
      opacity: 0.45;
    }
    h3 {
      margin: 0;
      font-size: 15px;
      font-weight: 500;
    }
    .heading,
    .row,
    .actions {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .heading {
      justify-content: space-between;
      flex-wrap: wrap;
      margin-bottom: 8px;
    }
    .text-button {
      min-height: 44px;
      border: 0;
      background: transparent;
      color: var(--primary-color, #03a9f4);
      padding: 4px 6px;
    }
    .row {
      border-radius: 10px;
      padding: 2px 6px;
    }
    .row.selected {
      background: var(--secondary-background-color, #f5f5f5);
    }
    .apply {
      flex: 1;
      min-width: 0;
      text-align: left;
      display: flex;
      gap: 12px;
      align-items: center;
      min-height: 60px;
      padding: 8px 0;
      background: transparent;
      border: 0;
    }
    .preview {
      width: 34px;
      height: 34px;
      flex-shrink: 0;
      border-radius: 9px;
      border: 1px solid var(--divider-color, #ddd);
      background: var(--preview);
    }
    .name {
      display: block;
      overflow-wrap: anywhere;
      font-size: 14px;
    }
    .meta,
    .empty,
    .message {
      display: block;
      font-size: 12px;
      color: var(--secondary-text-color, #666);
    }
    .meta {
      margin-top: 3px;
    }
    .menu {
      min-width: 44px;
      min-height: 44px;
      background: transparent;
      border: 0;
    }
    .error {
      color: var(--error-color, #db4437);
      font-size: 13px;
      overflow-wrap: anywhere;
    }
    .message {
      margin: 8px 0 0;
    }
    dialog {
      width: 380px;
      max-width: calc(100vw - 32px);
      max-height: calc(100dvh - 48px);
      overflow: auto;
      padding: 24px;
      border: 1px solid var(--divider-color, #ddd);
      border-radius: 16px;
      background: var(--card-background-color, #fff);
      color: var(--primary-text-color, #212121);
    }
    dialog::backdrop {
      background: rgba(0, 0, 0, 0.45);
    }
    dialog h3 {
      font-size: 20px;
      margin-bottom: 20px;
    }
    dialog p {
      font-size: 14px;
      overflow-wrap: anywhere;
    }
    label {
      display: block;
      font-size: 14px;
    }
    input[type='text'] {
      width: 100%;
      min-height: 44px;
      margin: 8px 0 16px;
      padding: 10px 12px;
      border: 1px solid var(--divider-color, #ddd);
      border-radius: 8px;
      background: var(--card-background-color, #fff);
      color: inherit;
    }
    .check {
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: 44px;
    }
    input[type='checkbox'] {
      accent-color: var(--primary-color, #03a9f4);
    }
    .actions {
      justify-content: flex-end;
      flex-wrap: wrap;
      margin-top: 20px;
    }
    .button {
      min-height: 44px;
      border: 1px solid var(--divider-color, #ddd);
      border-radius: 24px;
      padding: 8px 16px;
      background: transparent;
    }
    .primary {
      background: var(--primary-color, #03a9f4);
      color: var(--text-primary-color, #fff);
      border-color: transparent;
    }
    .danger {
      color: var(--error-color, #db4437);
    }
    .manage {
      display: block;
      width: 100%;
      min-height: 48px;
      text-align: left;
      border: 0;
      border-bottom: 1px solid var(--divider-color, #ddd);
      background: transparent;
    }
  `;

  protected willUpdate(changes: PropertyValues<this>) {
    if (changes.has('entityKey')) {
      this._sequence++;
      this._mode = null;
      this._editing = null;
      this._busy = false;
      this._error = '';
      this._message = '';
    }
  }
  protected updated(changes: PropertyValues) {
    const dialog = this.shadowRoot?.querySelector('dialog');
    if (this._mode && dialog && !dialog.open) {
      dialog.showModal();
      (dialog.querySelector('input') || dialog.querySelector('button'))?.focus();
    } else if (!this._mode && dialog?.open) dialog.close();
    if (this._mode && changes.has('_mode'))
      (dialog?.querySelector('input') || dialog?.querySelector('button'))?.focus();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this._sequence++;
  }

  private _open(mode: Mode, preset: SavedPreset | null = null) {
    this._returnFocus = this.shadowRoot?.activeElement as HTMLElement | null;
    this._editing = preset;
    this._mode = mode;
    this._name = mode === 'rename' ? preset!.name : '';
    this._includeBrightness = true;
    this._error = '';
    this._message = '';
  }
  private _close() {
    if (this._busy) return;
    this._mode = null;
    this._error = '';
    this.shadowRoot?.querySelector('dialog')?.close();
    this._returnFocus?.focus();
  }
  private async _run(action: PresetAction, message: string) {
    if (this._busy || this.blocked || !this.execute) return;
    const sequence = ++this._sequence;
    this._busy = true;
    this._error = '';
    this._message = '';
    try {
      await this.execute(action);
      if (sequence !== this._sequence) return;
      this._mode = null;
      this._message = message;
      this.shadowRoot?.querySelector('dialog')?.close();
      this._returnFocus?.focus();
    } catch (error) {
      if (sequence === this._sequence) this._error = errorMessage(error);
    } finally {
      if (sequence === this._sequence) this._busy = false;
    }
  }
  private _submit(event: Event) {
    event.preventDefault();
    const name = this._name.trim();
    if (!name || name.length > 60) {
      this._error = 'Enter a name of 1–60 characters.';
      return;
    }
    if (
      this.presets.some(
        (p) =>
          p.name.toLocaleLowerCase() === name.toLocaleLowerCase() && p.id !== this._editing?.id,
      )
    ) {
      this._error = 'A preset with that name already exists.';
      return;
    }
    void this._run(
      this._mode === 'rename'
        ? { service: 'rename_preset', data: { preset_id: this._editing!.id, name } }
        : { service: 'save_preset', data: { name, include_brightness: this._includeBrightness } },
      'Preset saved · Lights unchanged',
    );
  }
  private _dialog() {
    const mode = this._mode,
      preset = this._editing;
    const editName = mode === 'save' || mode === 'rename';
    const exists = !preset || this.presets.some((p) => p.id === preset.id);
    return html`<dialog
      @cancel=${(event: Event) => {
        event.preventDefault();
        this._close();
      }}
      aria-labelledby="preset-title"
    >
      <h3 id="preset-title">
        ${mode === 'save' ? 'Save preset' : mode === 'rename' ? 'Rename preset' : mode === 'delete' ? 'Delete preset?' : mode === 'replace' ? 'Replace preset settings?' : preset?.name}
      </h3>
      ${
        editName
          ? html`<form @submit=${this._submit}>
              <label for="preset-name">Name</label
              ><input
                id="preset-name"
                type="text"
                maxlength="60"
                required
                .value=${live(this._name)}
                ?disabled=${this._busy}
                @input=${(e: Event) => {
                  this._name = (e.target as HTMLInputElement).value;
                }}
              />
              ${mode === 'save' ? this._brightnessCheck() : nothing}
              <p class="error" role="alert">${this._error}</p>
              <div class="actions">
                <button class="button" type="button" ?disabled=${this._busy} @click=${this._close}>
                  Cancel</button
                ><button
                  class="button primary"
                  type="submit"
                  ?disabled=${this._busy || this.blocked || !exists || (mode === 'save' && !this.canSave)}
                >
                  ${this._busy ? 'Saving…' : mode === 'save' ? 'Save' : 'Rename'}
                </button>
              </div>
            </form>`
          : mode === 'manage'
            ? html`
                ${
                  preset?.pattern && this.supportsDiy
                    ? html`<button
                          class="manage"
                          ?disabled=${this._busy || this.blocked || !exists}
                          @click=${() => {
                            this._close();
                            this.dispatchEvent(
                              new CustomEvent('edit-pattern', {
                                detail: structuredClone(preset),
                                bubbles: true,
                                composed: true,
                              }),
                            );
                          }}
                        >
                          Edit pattern</button
                        ><button
                          class="manage"
                          ?disabled=${this._busy || this.blocked || !exists}
                          @click=${() => {
                            this._close();
                            this.dispatchEvent(
                              new CustomEvent('duplicate-pattern', {
                                detail: structuredClone(preset),
                                bubbles: true,
                                composed: true,
                              }),
                            );
                          }}
                        >
                          Duplicate pattern
                        </button>`
                    : nothing
                }
                <button
                  class="manage"
                  ?disabled=${this._busy || !exists}
                  @click=${() => {
                    this._mode = 'rename';
                    this._name = preset!.name;
                  }}
                >
                  Rename
                </button>
                <button
                  class="manage"
                  ?disabled=${this._busy || !this.canSave || !exists}
                  @click=${() => {
                    this._mode = 'replace';
                  }}
                >
                  Replace with current settings
                </button>
                <button
                  class="manage danger"
                  ?disabled=${this._busy || !exists}
                  @click=${() => {
                    this._mode = 'delete';
                  }}
                >
                  Delete preset
                </button>
                <div class="actions">
                  <button class="button" @click=${this._close}>Done</button>
                </div>
              `
            : html`<p>${preset?.name}</p>
                <p>
                  ${mode === 'delete' ? 'The lights will keep their current settings. Actions using this preset ID will need updating.' : 'The name and ID stay the same. Automations using this preset will use the new settings.'}
                </p>
                ${mode === 'replace' ? this._brightnessCheck() : nothing}
                <p class="error" role="alert">${this._error}</p>
                <div class="actions">
                  <button class="button" ?disabled=${this._busy} @click=${this._close}>
                    Cancel</button
                  ><button
                    class=${`button ${mode === 'delete' ? 'danger' : 'primary'}`}
                    ?disabled=${this._busy || this.blocked || !exists || (mode === 'replace' && !this.canSave)}
                    @click=${() => void this._run({ service: mode === 'delete' ? 'delete_preset' : 'replace_preset', data: { preset_id: preset!.id, ...(mode === 'replace' ? { include_brightness: this._includeBrightness } : {}) } }, mode === 'delete' ? 'Preset deleted · Lights unchanged' : 'Preset settings replaced · Lights unchanged')}
                  >
                    ${this._busy ? 'Saving…' : mode === 'delete' ? 'Delete' : 'Replace'}
                  </button>
                </div>`
      }
      ${!exists ? html`<p class="error" role="alert">This preset was deleted in another client.</p>` : nothing}
    </dialog>`;
  }
  private _brightnessCheck() {
    return html`<label class="check"
      ><input
        type="checkbox"
        .checked=${live(this._includeBrightness)}
        ?disabled=${this._busy}
        @change=${(e: Event) => {
          this._includeBrightness = (e.target as HTMLInputElement).checked;
        }}
      />Include brightness</label
    >`;
  }
  protected render() {
    return html`<div ?hidden=${!this.libraryVisible}>
        ${this.supportsDiy ? html`<div class="heading"><button class="text-button" ?disabled=${this.blocked || this._busy} @click=${() => this.dispatchEvent(new CustomEvent('create-pattern', { bubbles: true, composed: true }))}>＋ Create pattern</button></div>` : nothing}
        <div class="heading" ?hidden=${this.compact}>
          <h3>Saved presets</h3>
          <button
            class="text-button save"
            ?disabled=${!this.canSave || this._busy}
            @click=${() => this._open('save')}
          >
            ＋ Save current
          </button>
        </div>
        ${
          !this.presets.length
            ? html`<p class="empty">Save a color or pattern to use it again.</p>`
            : html`<div class=${this.compact ? 'compact-grid' : 'list'}>
                ${this.presets.map(
                  (p) =>
                    html`<div
                      class=${`row ${this.compact ? 'compact' : ''} ${p.id === this.activeId ? 'selected' : ''}`}
                    >
                      <button
                        class="apply"
                        aria-label=${`Apply ${p.name}`}
                        title=${`${p.name} · ${sceneId(p.effect) ? p.effect + ' · Speed ' + p.scene_speed + '%' : p.effect} · ${p.brightness == null ? 'Keeps brightness' : Math.round((p.brightness / 255) * 100) + '%'}`}
                        aria-pressed=${String(p.id === this.activeId)}
                        ?disabled=${this.blocked || this._busy}
                        @click=${() => void this._run({ service: 'apply_preset', data: { preset_id: p.id } }, 'Preset applied')}
                      >
                        ${
                          p.pattern
                            ? html`<hf-pattern-preview
                                .pattern=${p.pattern}
                                .playing=${p.pattern.motion !== 'still' && p.pattern.speed > 0}
                              ></hf-pattern-preview>`
                            : sceneId(p.effect)
                              ? html`<hf-scene-thumbnail
                                  .scene=${sceneId(p.effect)!}
                                  .speed=${p.scene_speed ?? 54}
                                ></hf-scene-thumbnail>`
                              : html`<span
                                  class="preview"
                                  style=${`--preview:${p.effect !== 'Solid' ? 'repeating-linear-gradient(120deg,#df2638 0 8px,#fafafa 8px 16px)' : hsToHex(p.hs_color || [0, 0])}`}
                                ></span>`
                        }
                        ${
                          !this.compact
                            ? html`<span
                                ><span class="name">${p.name}</span
                                ><span class="meta"
                                  >${sceneId(p.effect) ? p.effect + ' · Speed ' + p.scene_speed + '%' : p.effect === 'Solid' ? 'Color' : 'Pattern'}
                                  ·
                                  ${p.brightness == null ? 'Keeps brightness' : Math.round((p.brightness / 255) * 100) + '%'}</span
                                ></span
                              >`
                            : nothing
                        }</button
                      ><button
                        class="menu"
                        aria-label=${`Manage ${p.name}`}
                        ?disabled=${this.blocked || this._busy}
                        @click=${() => this._open('manage', p)}
                      >
                        •••
                      </button>
                    </div>`,
                )}
              </div>`
        }
      </div>
      <p class="message" role="status" aria-live="polite">${this._message}</p>
      ${this._error && !this._mode ? html`<p class="error" role="alert">${this._error}</p>` : nothing}
      ${this._mode ? this._dialog() : nothing}`;
  }
}
if (!customElements.get('hf-saved-presets'))
  customElements.define('hf-saved-presets', SavedPresets);
declare global {
  interface HTMLElementTagNameMap {
    'hf-saved-presets': SavedPresets;
  }
}
