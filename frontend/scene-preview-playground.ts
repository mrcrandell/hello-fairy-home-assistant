import './src/components/scene-thumbnail';
import type { SceneThumbnail } from './src/components/scene-thumbnail';
import { SCENE_PREVIEWS } from './src/domain/scene-previews';

const catalog = document.querySelector('#catalog')!;
const animate = document.querySelector<HTMLInputElement>('#animate')!;
const speed = document.querySelector<HTMLInputElement>('#speed')!;
for (const scene of SCENE_PREVIEWS) {
  const button = document.createElement('button');
  button.className = 'scene';
  button.type = 'button';
  button.setAttribute('aria-label', `Preview scene ${scene.id}: ${scene.label}`);
  button.setAttribute('aria-pressed', 'false');
  const thumbnail = document.createElement('hf-scene-thumbnail') as SceneThumbnail;
  thumbnail.scene = scene.id;
  thumbnail.speed = Number(speed.value);
  thumbnail.playing = animate.checked;
  const label = document.createElement('strong');
  label.textContent = `Scene ${String(scene.id).padStart(2, '0')}`;
  const description = document.createElement('span');
  description.textContent = scene.label;
  button.append(thumbnail, label, description);
  button.addEventListener('click', () => {
    catalog
      .querySelectorAll('button')
      .forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    document.querySelector('#selection')!.textContent =
      `Scene ${scene.id} · ${scene.label} · Approximate preview only`;
  });
  catalog.append(button);
}
function update() {
  document.querySelector('#speed-value')!.textContent = `${speed.value}%`;
  catalog.querySelectorAll<SceneThumbnail>('hf-scene-thumbnail').forEach((thumbnail) => {
    thumbnail.playing = animate.checked;
    thumbnail.speed = Number(speed.value);
  });
}
animate.addEventListener('change', update);
speed.addEventListener('input', update);
