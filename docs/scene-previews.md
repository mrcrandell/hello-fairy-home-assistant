# Original animated scene thumbnails

The device-free gallery is at `/scenes.html` when running `npm run dev`.
It uses the reusable Lit `hf-scene-thumbnail` component and a pure TypeScript
time-sampling function. Selecting a thumbnail never calls Home Assistant or
Bluetooth. Version 0.4.0 also includes these previews in the HA card’s Scenes and Saved tabs; household deployment and physical replay checks are still pending.

## Evidence and limits — 2026-12-11

All 58 numbered House thumbnails were inspected in the running macOS SSLight
app, sampling successive screen frames while scrolling through the list. No
individual scene was selected for this inspection; the app's Scene home page was
restored afterward. Opening a scene family may itself send app navigation/setup
commands. Physical light output was not independently observed.

The observed families included moving blocks/wipes, intermittent trails, solid
color stepping and fading, sparse sparkles, rainbow flow, alternating colors,
and contrasting trails on a colored base. Scenes 56, 57, and 58 showed sparse blue,
white, and orange sparkles respectively. Scene 23 showed a moving rainbow sequence.
The catalog retains the original scene IDs; descriptive labels are our own.

Every entry is explicitly **approximate**. Short visual samples do not establish
complete cycles, exact palette values, gamma, timing, direction, or physical bulb
ordering. Similar pairs such as 31/34, 32/38, and 49/52 may have distinct timing or
direction that this first pass does not resolve. Their schematic models are
deliberately shared rather than pretending those differences were verified.
Single-color accent scenes and the ordering of multicolor cycles need longer
comparison too. A further app-versus-gallery review should refine these entries
before presenting them as faithful representations of controller behavior.

## Original implementation

The thumbnails draw a simple two-row wire with 32 schematic bulbs. They use our
own geometry, rendering code, and motion models. No vendor house/tree artwork,
screenshots, GIF frames, app JSON, or extracted assets are included. App resources
were inspected locally for reference structure; none were copied into this repo.
The 32 schematic bulbs do not imply the device has 32 bulbs.

The gallery is independent of the captured effect-selection protocol. The future
scene action will send the scene ID, brightness and speed to the controller; the
thumbnail illustrates an expected appearance and cannot confirm the actual lights.
Other scene families and calendar-style variants are outside this catalog.

## Rendering behavior

- Animate only intersecting thumbnails; stop when the document is hidden or the
  component disconnects. Rendering is capped at 24 frames per second.
- Honor `prefers-reduced-motion`; a static representative frame remains visible.
- Provide a manual animation switch and speed control in the gallery.
- Use gentle illustration timing, including capped color stepping. Speed is a
  preview parameter, not a claim about the controller's firmware timing.
- Keep the renderer free of service calls, remote assets, network connections,
  and any raw packet interface.

The source gallery remains a device-free development page. Version 0.4.0 adds scene playback and saved scene settings to the integration; see [app scene controls](app-scenes.md).
