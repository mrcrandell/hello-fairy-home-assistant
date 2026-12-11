import { LitElement, css, html, svg, type PropertyValues } from 'lit';
import type { DiyPattern } from '../types';
import { patternFrame } from '../domain/patterns';

export class PatternPreview extends LitElement {
  static properties = {
    pattern: { attribute: false },
    playing: { type: Boolean },
    _elapsed: { state: true },
  };
  declare pattern?: DiyPattern;
  declare playing: boolean;
  declare private _elapsed: number;
  private _raf = 0;
  private _base = 0;
  private _last = 0;
  private _visible = true;
  private _observer?: IntersectionObserver;
  private _media?: MediaQueryList;
  constructor() {
    super();
    this.playing = false;
    this._elapsed = 0;
  }
  static styles = css`
    :host {
      display: block;
      min-width: 0;
    }
    svg {
      display: block;
      width: 100%;
      height: auto;
      background: #121d25;
      border-radius: 8px;
    }
  `;
  connectedCallback() {
    super.connectedCallback();
    this._media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    this._media?.addEventListener('change', this._sync);
    document.addEventListener('visibilitychange', this._sync);
    if (typeof IntersectionObserver !== 'undefined') {
      this._observer = new IntersectionObserver((entries) => {
        this._visible = entries[0]?.isIntersecting ?? true;
        this._sync();
      });
      this._observer.observe(this);
    }
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._observer?.disconnect();
    this._media?.removeEventListener('change', this._sync);
    document.removeEventListener('visibilitychange', this._sync);
  }
  protected willUpdate(changes: PropertyValues) {
    if (changes.has('pattern')) {
      this._elapsed = 0;
      this._base = performance.now();
    }
  }
  protected updated() {
    this._sync();
  }
  private _sync = () => {
    const animate =
      this.isConnected &&
      this.playing &&
      this._visible &&
      !document.hidden &&
      !this._media?.matches &&
      this.pattern?.motion !== 'still' &&
      this.pattern?.speed !== 0;
    if (animate && !this._raf) {
      this._base = performance.now() - this._elapsed;
      this._raf = requestAnimationFrame(this._tick);
    }
    if (!animate && this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
    }
  };
  private _tick = (now: number) => {
    if (now - this._last >= 1000 / 24) {
      this._elapsed = now - this._base;
      this._last = now;
    }
    this._raf = requestAnimationFrame(this._tick);
  };
  protected render() {
    if (!this.pattern) return html``;
    const colors = patternFrame(this.pattern, this._elapsed);
    return html`<svg viewBox="0 0 1000 150" role="img" aria-label="Approximate DIY pattern preview">
      <path d="M20 45H980V105H20" stroke="#53636e" stroke-width="2" fill="none"></path>
      ${colors.map((c, i) => svg`<circle cx=${i < 25 ? 20 + i * 40 : 980 - (i - 25) * 40} cy=${i < 25 ? 45 : 105} r="7" fill=${c}></circle>`)}
    </svg>`;
  }
}
if (!customElements.get('hf-pattern-preview'))
  customElements.define('hf-pattern-preview', PatternPreview);
