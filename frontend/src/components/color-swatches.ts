import { LitElement, css, html } from 'lit';
import { COLOR_PRESETS } from '../domain/presets';

export class ColorSwatches extends LitElement {
  static properties = {
    selected: { attribute: false },
    disabled: { type: Boolean },
    supportsPattern: { type: Boolean },
  };
  declare selected: string | null;
  declare disabled: boolean;
  declare supportsPattern: boolean;

  static styles = css`
    :host {
      display: block;
    }
    .swatches {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 12px 10px;
      justify-items: center;
    }
    button {
      box-sizing: border-box;
      width: min(100%, 58px);
      aspect-ratio: 1;
      min-height: 44px;
      border: 2px solid transparent;
      padding: 5px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      background: transparent;
      cursor: pointer;
      touch-action: manipulation;
    }
    button:disabled {
      opacity: 0.4;
      cursor: default;
    }
    button:focus-visible {
      outline: 2px solid var(--hf-accent);
      outline-offset: 3px;
    }
    span {
      box-sizing: border-box;
      display: block;
      width: 100%;
      aspect-ratio: 1;
      border-radius: 50%;
      border: 1px solid color-mix(in srgb, var(--primary-text-color, #212121) 20%, transparent);
    }
    button[aria-pressed='true'] {
      border-color: var(--hf-accent);
    }
    .striped {
      background: repeating-linear-gradient(110deg, #f00 0 7px, #fff 7px 14px);
    }
  `;

  protected render() {
    return html`<div class="swatches" role="group" aria-label="Common colors and Christmas pattern">
      ${COLOR_PRESETS.map(
        (preset) =>
          html`<button
            type="button"
            data-preset=${preset.id}
            aria-label=${preset.name}
            aria-pressed=${String(this.selected === preset.id)}
            ?disabled=${this.disabled || Boolean(preset.effect && !this.supportsPattern)}
            @click=${() =>
              this.dispatchEvent(
                new CustomEvent('preset-selected', {
                  detail: { id: preset.id },
                  bubbles: true,
                  composed: true,
                }),
              )}
          >
            <span
              class=${preset.effect ? 'striped' : ''}
              style=${preset.color ? `background:${preset.color}` : ''}
              aria-hidden="true"
            ></span>
          </button>`,
      )}
    </div>`;
  }
}
if (!customElements.get('hf-color-swatches'))
  customElements.define('hf-color-swatches', ColorSwatches);

declare global {
  interface HTMLElementTagNameMap {
    'hf-color-swatches': ColorSwatches;
  }
}
