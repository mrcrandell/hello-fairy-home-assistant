import { LitElement, css, html, type PropertyValues } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { SCENE_PREVIEWS, sceneEffect } from '../domain/scene-previews';
import type { LightAction } from '../types';
import './scene-thumbnail';

/** Paginated scene selection; rendering never sends commands. */
export class SceneBrowser extends LitElement {
  static properties = {
    selected: { type: Number },
    speed: { type: Number },
    disabled: { type: Boolean },
    supported: { attribute: false },
    entityKey: { type: String },
    _page: { state: true },
  };
  declare selected?: number | null;
  declare speed: number;
  declare disabled: boolean;
  declare supported: readonly number[];
  declare entityKey?: string;
  declare private _page: number;
  constructor() {
    super();
    this.speed = 54;
    this.supported = [];
    this._page = 0;
  }
  static styles = css`
    :host {
      display: block;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
    }
    button {
      font: inherit;
      color: inherit;
      cursor: pointer;
      touch-action: manipulation;
    }
    .tile {
      padding: 4px;
      border: 2px solid transparent;
      border-radius: 11px;
      background: var(--secondary-background-color, #eef1f4);
      min-width: 0;
      min-height: 60px;
    }
    .tile[aria-pressed='true'] {
      border-color: var(--primary-color, #03a9f4);
      outline: 2px solid color-mix(in srgb, var(--primary-color, #03a9f4) 18%, transparent);
      outline-offset: 2px;
    }
    button:disabled {
      opacity: 0.45;
      cursor: default;
    }
    .pager {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      font-size: 12px;
      color: var(--secondary-text-color, #666);
      font-variant-numeric: tabular-nums;
    }
    .pager button {
      min-width: 44px;
      min-height: 44px;
      border: 0;
      background: transparent;
      color: var(--primary-color, #03a9f4);
    }
    .empty {
      font-size: 13px;
      color: var(--secondary-text-color, #666);
    }
  `;
  protected willUpdate(changes: PropertyValues<this>) {
    if (changes.has('entityKey')) this._page = 0;
    if (changes.has('selected') || changes.has('entityKey')) {
      const index = this.supported.indexOf(this.selected ?? -1);
      if (index >= 0) this._page = Math.floor(index / 12);
    }
    this._page = Math.max(0, Math.min(this._page, Math.ceil(this.supported.length / 12) - 1));
  }
  render() {
    const start = this._page * 12;
    if (!this.supported.length)
      return html`<p class="empty">App scenes are not available on this integration version.</p>`;
    return html`<div class="grid" role="group" aria-label="App scene thumbnails">
        ${repeat(
          this.supported.slice(start, start + 12),
          (id) => id,
          (id) =>
            html`<button
              class="tile"
              type="button"
              aria-label=${`${sceneEffect(id)}: ${SCENE_PREVIEWS[id - 1]!.label}`}
              title=${`${sceneEffect(id)}: ${SCENE_PREVIEWS[id - 1]!.label}`}
              aria-pressed=${String(id === this.selected)}
              ?disabled=${this.disabled}
              @click=${() => this.dispatchEvent(new CustomEvent<LightAction>('light-action', { detail: { service: 'turn_on', data: { effect: sceneEffect(id) } }, bubbles: true, composed: true }))}
            >
              <hf-scene-thumbnail .scene=${id} .speed=${this.speed}></hf-scene-thumbnail>
            </button>`,
        )}
      </div>
      <div class="pager">
        <button
          type="button"
          aria-label="Previous scenes"
          ?disabled=${this._page === 0}
          @click=${() => this._page--}
        >
          ‹
        </button>
        <span
          >${start + 1}–${Math.min(start + 12, this.supported.length)} of
          ${this.supported.length}</span
        >
        <button
          type="button"
          aria-label="Next scenes"
          ?disabled=${start + 12 >= this.supported.length}
          @click=${() => this._page++}
        >
          ›
        </button>
      </div>`;
  }
}
customElements.define('hf-scene-browser', SceneBrowser);
