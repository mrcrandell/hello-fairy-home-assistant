import { LitElement, css, html } from 'lit';
import { SCENE_PREVIEWS, scenePreviewFrame } from '../domain/scene-previews';

/** Local illustration only: no HA service calls, vendor assets or radio access. */
export class SceneThumbnail extends LitElement {
  static properties = {
    scene: { type: Number },
    speed: { type: Number },
    playing: { type: Boolean },
  };
  declare scene: number;
  declare speed: number;
  declare playing: boolean;
  private _frame = 0;
  private _visible = false;
  private _lastPaint = -Infinity;
  private _observer?: IntersectionObserver;
  private _motion?: MediaQueryList;
  constructor() {
    super();
    this.scene = 1;
    this.speed = 54;
    this.playing = true;
  }
  static styles = css`
    :host {
      display: block;
    }
    canvas {
      display: block;
      width: 100%;
      height: auto;
      aspect-ratio: 2.2;
      border-radius: 8px;
      background: #111e28;
    }
  `;
  render() {
    const scene = SCENE_PREVIEWS[this.scene - 1];
    return html`<canvas
      width="264"
      height="120"
      role="img"
      aria-label=${scene ? `Scene ${scene.id}: ${scene.label}. Approximate animation.` : 'Scene preview unavailable'}
    ></canvas>`;
  }
  connectedCallback() {
    super.connectedCallback();
    this._motion = matchMedia('(prefers-reduced-motion: reduce)');
    this._motion.addEventListener('change', this._sync);
    document.addEventListener('visibilitychange', this._sync);
    this._observer = new IntersectionObserver(([entry]) => {
      this._visible = entry?.isIntersecting ?? false;
      this._sync();
    });
    this._observer.observe(this);
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    cancelAnimationFrame(this._frame);
    this._observer?.disconnect();
    this._motion?.removeEventListener('change', this._sync);
    document.removeEventListener('visibilitychange', this._sync);
  }
  protected updated() {
    this._sync();
  }
  private _sync = () => {
    cancelAnimationFrame(this._frame);
    this._paint(2.3);
    if (
      this.isConnected &&
      this.playing &&
      this._visible &&
      !document.hidden &&
      !this._motion?.matches
    )
      this._frame = requestAnimationFrame(this._tick);
  };
  private _tick = (now: number) => {
    if (now - this._lastPaint >= 1000 / 24) {
      this._paint(now / 1000);
      this._lastPaint = now;
    }
    this._frame = requestAnimationFrame(this._tick);
  };
  private _paint(seconds: number) {
    const canvas = this.renderRoot.querySelector('canvas'),
      context = canvas?.getContext('2d');
    const scene = SCENE_PREVIEWS[this.scene - 1];
    if (!canvas || !context || !scene) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    const pixels = scenePreviewFrame(scene, seconds, this.speed);
    const positions = pixels.map((_, i) => ({
      x: 18 + (i < 16 ? i : 31 - i) * 15.2,
      y: i < 16 ? 33 : 87,
    }));
    context.strokeStyle = '#53606a';
    context.lineWidth = 1.5;
    context.beginPath();
    positions.forEach((p, i) => (i ? context.lineTo(p.x, p.y) : context.moveTo(p.x, p.y)));
    context.stroke();
    pixels.forEach(([r, g, b, opacity], i) => {
      const p = positions[i]!;
      context.fillStyle = '#34424d';
      context.beginPath();
      context.arc(p.x, p.y, 3.4, 0, Math.PI * 2);
      context.fill();
      context.shadowColor = `rgba(${r},${g},${b},${opacity})`;
      context.shadowBlur = opacity > 0.3 ? 9 : 0;
      context.fillStyle = `rgba(${r},${g},${b},${opacity})`;
      context.beginPath();
      context.arc(p.x, p.y, 3.4, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;
    });
  }
}
customElements.define('hf-scene-thumbnail', SceneThumbnail);
