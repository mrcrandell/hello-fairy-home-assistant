# Dashboard card development

The optional dashboard card uses **Lit 3, TypeScript, SCSS, and Vite**. It bundles
its runtime and icons locally; it needs no CDN, extra credentials, or Node server
on Home Assistant. The Python integration continues working without the card.

## Start locally

Use Node 24 LTS (minimum supported Node 22.13) and npm:

```sh
npm ci
npm run dev
```

Open the printed localhost URL. The playground uses simulated HA state and cannot
control real devices. Try the common swatches, custom picker, external color
change, unavailable state, and simulated connection failure/Retry. It is suitable
for UI work without a Home Assistant installation.

Open `/scenes.html` for the original animated scene-thumbnail gallery. All 58
House IDs have provisional schematic previews; see [evidence and limits](scene-previews.md).
This page does not control devices or alter the deployed dashboard.

```sh
npm run check                 # lint, formatting, tests, typecheck and production build
npm run test:watch
npm run format
npm run pack:integration      # creates dist/hello-fairy-0.5.1.zip
npm run build:demo            # creates only the simulated website in dist/demo
```

The built browser module and third-party notices are committed in
`custom_components/hello_fairy/frontend/` so installing the integration does not
require a frontend build on the HA host. Rebuild before committing source changes.
CI checks that the committed assets match the source and provides an installable
archive as a workflow artifact. Artifacts are not published releases.

The public [interactive demo](https://mrcrandell.github.io/hello-fairy-home-assistant/) is deployed separately through the Demo workflow. Its build uses relative asset/navigation URLs so the site works under a repository path. Only `dist/demo` is uploaded: two fake-host pages, compiled browser assets, the project license and dependency notices. No HA Python runtime, house configuration, raw captures or private backend is part of the website. Demo presets exist only in memory and reset on reload.

## Boundaries

| Location | Responsibility |
| --- | --- |
| `frontend/src/ha/hello-fairy-card.ts` | HA configuration, relevant entity updates, action calls, command errors |
| `frontend/src/components/hello-fairy-controls.ts` | Reusable Lit control panel; receives a model and emits intentions |
| `frontend/src/components/saved-presets.ts` | Shared preset list and dialogs; receives data and an action callback |
| `frontend/src/components/color-swatches.ts` | Accessible color/pattern buttons with no visible duplicate names |
| `frontend/src/domain/` | Pure color conversion, preset definitions and light-state normalization |
| `frontend/src/types.ts` | Narrow typed interfaces rather than importing HA frontend internals |
| `frontend/src/styles.scss` | Scoped styling that follows HA theme variables |
| `frontend/playground.ts` | Local simulated HA adapter, never included in the production entry point |

The controls emit `light-action` with `{ service, data }`, `retry-command`, and
`show-details`. Another host, including Conductor, can supply the same normalized
model and handle these events. The controls do not open a WebSocket connection or
talk to Bluetooth. Python remains the owner of device state and communication.

### Reading Lit code

- `render()` returns an `html` template. Lit updates changed expressions while
  retaining the surrounding DOM and focus.
- `static properties` declares reactive inputs and internal state. TypeScript
  `declare` fields avoid shadowing Lit's generated property accessors.
- `.model=${value}` passes a JavaScript property; `?disabled=${value}` sets a
  boolean attribute; `@click=${handler}` connects an event handler.
- Each component owns a shadow root, so its styles remain scoped.
- The HA wrapper skips unrelated household state updates. It waits for entity
  updates instead of optimistically claiming the physical lights changed.

## Install the card in Home Assistant

Install/update the integration files, then restart HA once to register the static
asset route. In dashboard Resources, add a **JavaScript module**:

```text
/hello_fairy_static/hello-fairy-card.js?v=0.5.1
```

Add a manual dashboard card using `examples/dashboard-card.yaml`, substituting the
desired entity ID. Household context is optional:

```yaml
type: custom:hello-fairy-card
entity: light.hello_fairy
name: Outdoor lights
theme_entity: input_select.house_theme
schedule_entity: automation.my_light_schedule
schedule_label: "Off at 11:00 PM"
```

The schedule label is configured text, not a calculated next-run prediction. It is
shown only when the referenced automation is enabled; a disabled automation shows
“Schedule paused”. The card never creates or changes schedules.

Bump the resource URL version when deploying a new build so browsers and the
Companion app request the new module. Updating a file at an unchanged URL may
leave an already-open client running its previous module until refreshed.

## Behavior and current limits

- Power and swatches use standard HA light actions. Selecting a swatch powers on
  the light and preserves brightness. The Christmas pattern is available only
  when the entity advertises the corresponding effect.
- Brightness is sent once when the slider is released and contains no color or
  effect, so it preserves an active pattern.
- The custom picker converts RGB into hue, saturation **and brightness**. Picking
  black sends off. Use Save current to store the resulting color.
- The selected swatch and its name follow HA state, including changes made in
  Apple Home. Colors that do not match a preset show “Custom color”.
- Amber is a solid-color preset, not a calibrated warm-white mode. On-screen
  thumbnails are approximate; controller color response needs physical validation.
- Unknown state remains controllable; unavailable/missing entities disable
  commands. Retry repeats only a failed action captured by this card. A backend
  error loaded from elsewhere is displayed without inventing an unknown request.
- Power off can interrupt a pending upload. An older failed action cannot
  overwrite the result of a newer action.
- Expand **Last command** for the latest transmission outcome and local time.
  Pending requests from other clients are shown too. Full command evidence and
  privacy details are in [reliability and diagnostics](reliability.md).
- The controller still has no physical-state readback. Successful service calls
  and selected swatches do not prove the physical output.

The Saved tab supports named colors, the existing Christmas pattern, and app
scenes with their speed. The Scenes tab offers all 58 House scenes with original
animated previews, speed, and pause/resume. See [app scenes](app-scenes.md).
Data belongs to the integration and is shared across clients; it is never stored
only in the browser. See [saved presets](saved-presets.md) for actions and behavior.
The Saved tab also opens the shared DIY editor. See [DIY patterns](diy-patterns.md). Multi-frame editing and editable common swatches remain future work.

## Optional backend adapter

The opt-in `hello_fairy_ble` adapter has been exercised through the card during a controlled single-device comparison. Omitting `backend` preserves the reference integration's behavior. Its source and generated bundle are included here; privately modified third-party backend code is not.

Run the fake-host version at `/?backend=hello_fairy_ble`. It demonstrates four simulated presets without HA or Bluetooth access. Configure a compatible backend with `backend: hello_fairy_ble`, its light `entity`, and optional `preset_entity` / `speed_entity` number entities. Missing auxiliary entities disable only their associated controls.

Standard power, HS color, HA brightness and the compared scene IDs 1 and 23 use their native services. Extended preset buttons appear only when the backend advertises `recall_presets_version: 1` and validated ID/name pairs. Each button sends one entity-scoped `hello_fairy_ble.recall_preset` call. This interface requires a separate backend extension and is not a stock upstream compatibility promise. Saved-library mutation, arbitrary DIY upload and native pause remain unavailable through this adapter.

A preserving swatch leaves brightness omitted. The tested backend owns remembered controller percentages across OFF and reload; repeatedly feeding HA's rounded 0–255 value back can introduce rounding drift. OFF remains available while recall is pending, and a stale error cannot replace a newer action's result.

The [case study](case-study.md) explains the comparison and evidence limits. [Publishing boundaries](publishing.md) separates this public source tree from household deployment material.
