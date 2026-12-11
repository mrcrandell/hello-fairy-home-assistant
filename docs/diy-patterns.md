# DIY patterns — 0.5.1

Create and edit 50-bulb patterns from the **Saved** tab. **Scenes** continues to
show the 58 numbered House presets; a DIY upload is a different command family.
No ESPHome firmware or household schedule change is required.

## Editor and library

- Create pattern and Manage → Edit pattern use the same reusable Lit editor.
- Choose a palette swatch or a custom color, paint individual numbered bulbs,
  fill the string, or repeat the palette. Undo/redo retain up to 50 draft steps.
- Added palette colors are stored, including unused colors. Colors painted
  directly from the custom picker are included in the saved palette as well.
- Saving changes metadata only. Apply the saved thumbnail separately to upload
  and power on. Playback previews remain local and never send radio commands.
- Edit retains the preset ID. Duplicate creates a new ID, with a suggested unique
  name. Existing rename/replace/delete actions remain available.
- Unsaved edits require a discard decision. Save errors retain the draft.
  Changes/deletion from another client block a stale save; the backend checks the
  original pattern again under the store's write lock. Entity changes invalidate
  pending editor responses so they cannot close a different light's editor.
- Brightness is optional: omitted means keep the current brightness when applying.
  An active upload or unknown physical state does not prevent authoring metadata.

## Colors and playback

DIY uses the captured palette, not arbitrary per-bulb RGB: integer saturated hue
codes `0–179` represent `hue / 2`, and `255` is bright white. The custom picker maps
its hue to the nearest supported code and explicitly shows the **Device color**.
Achromatic choices map to white; darkness and partial saturation are not encoded.
Overall brightness remains a separate control. Pastels, individual dim bulbs,
warm-white calibration, and the erased (`254`) state are not supported by this UI.
Color conversion is based on capture evidence and still needs physical checks.

One arrangement can play Still, Cycle left/right, Move left/right, Flicker, or
Breathe. The seven playback mode bytes are matched against the captured DIY
fixture. Speed controls the selected motion, rather than choosing a motion type.
**Speed zero explicitly selects the static mode with its known default wire speed**;
the positive-speed motion and the user's zero value remain in saved data. Raising
speed resumes that motion. This does not assume the controller understands raw
speed zero. With Still selected, speed is hidden and ignored during upload.

The controller plays the uploaded pattern autonomously; HA and the browser do
not stream animation frames. Preview timing and visual interpretation are
illustrative. Reduced-motion preferences stop preview animation.

Multi-frame animation upload/save is not sufficiently decoded and is deliberately
absent from the editor and rejected by the API. The concept's frame-sequence
example remains a design for a later release, not a working hardware feature.

## Data and actions

DIY presets extend the existing per-device atomic HA Store library, using
`effect: DIY pattern` and an embedded version 1 `pattern`. The current remembered
pattern is independent of that library, so deleting/editing a preset does not
change the current output or lose the arrangement needed for the next power-on.

```yaml
action: hello_fairy.save_pattern
target:
  entity_id: light.christmas_light
data:
  name: Our pattern
  pattern:
    version: 1
    pixels: # Exactly 50 integer codes, in physical bulb order
      [0,255,60,120,30, 0,255,60,120,30, 0,255,60,120,30, 0,255,60,120,30,
       0,255,60,120,30, 0,255,60,120,30, 0,255,60,120,30, 0,255,60,120,30,
       0,255,60,120,30, 0,255,60,120,30]
    palette: [0,255,60,120,30] # Optional, unique palette codes
    motion: cycle_right
    speed: 40
```

Use `preset_id` **and** `expected_pattern` to edit an existing DIY preset. The
expected value is the complete original stored pattern. The editor supplies it.
Use `apply_preset` with the saved ID to upload. `set_pattern_speed` takes an integer
`speed: 0–100`; it applies to the current DIY pattern and powers it on if off.
`pause_scene` supports app scenes and DIY patterns. All actions use HA entity
control permissions. Neither action accepts raw Bluetooth packets.

An upload writes every bulb in order inside one serialized Bluetooth transaction.
Off can supersede it. A partial failure marks state unknown and retains the last
successful pattern; the next explicit request uploads the whole arrangement.
Startup/reload restore assumed settings without sending a hardware command.
Brightness adjustments preserve pattern/pause and use only a brightness command
when the state is trusted; otherwise the full arrangement is reconstructed.

## Validation and deployment

Automated tests cover the seven captured playback contexts, strict data bounds,
durable edits, stale/concurrent clients, permissions, disk failure, reload,
brightness/pause, speed zero, partial upload retry and off supersession. Local UI
checks cover create/edit/duplicate, multi-color painting, previews, failed saves,
the original scene catalog, and a 320px layout. Bluetooth is mocked in tests.

Install the complete runtime, check HA configuration, restart Core, and update
the existing resource URL to `/hello_fairy_static/hello-fairy-card.js?v=0.5.1`.
Take a private backup first. Existing color/app-scene presets keep their IDs.
**Downgrading to 0.4.0 with DIY presets in the library is unsupported**: its older
validator rejects them. Keep the previous runtime and pre-upgrade library backup.

Before calling this hardware-tested, verify the uploaded colors and each motion
on the string, including off/on, positive speed → zero → positive speed,
brightness while paused, and reconnection. Restore the household settings and
check the nightly automation afterward. Accepted writes are not physical readback.
