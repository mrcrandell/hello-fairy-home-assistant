# App scene controls — 0.4.0

The light advertises `Scene 01` through `Scene 58` as standard HA effects,
alongside Solid and Christmas Red & White. These refer to the captured **House**
scene family. They are not HA `scene.*` entities and do not upload DIY patterns.
The integration sends the existing numbered-effect command with brightness and
speed, plus explicit power-on and resume. Unknown initialization data is not sent.

## Dashboard

- **Colors** keeps the common swatches and custom color picker.
- **Scenes** shows 12 animated thumbnails per page, covering all 58 IDs.
  Tapping one turns on that scene. Changing pages or tabs sends no command.
- **Saved** shows saved color, pattern and scene thumbnails. The selected name
  and description appear once beside On/Off/Paused. Accessible labels and tooltips
  identify the other tiles; each saved tile retains a management menu.
- Brightness works in every tab. Speed appears for scenes; select a scene before
  changing it. Slider drags commit once on release, rather than per animation frame.
- Pause/Resume applies only to a running app scene, and is disabled during a
  pending command. Power off remains available to supersede an in-flight command.
- Save current opens the existing named-preset dialog from any tab. Editing the
  library never changes the light output. Existing preset IDs remain stable.

Thumbnails are original, **approximate** illustrations, not footage of the lights
or authoritative firmware simulations. They animate only while visible and honor
reduced-motion preferences. See [preview evidence and limits](scene-previews.md).
The animations have no service calls; choosing a tile is the separate user action
that sends a command. Browser animation time never drives hardware playback.

## Actions

```yaml
action: light.turn_on
target:
  entity_id: light.christmas_light
data:
  effect: Scene 23
  brightness_pct: 75
```

```yaml
action: hello_fairy.set_scene_speed
target:
  entity_id: light.christmas_light
data:
  speed: 54
```

```yaml
action: hello_fairy.pause_scene
target:
  entity_id: light.christmas_light
data:
  paused: true  # false resumes
```

Speed is an integer from 1–100, sent as an explicit protocol value. Default speed
is 54. The vendor app has display-rounding quirks, so matching its displayed
percentage exactly is not promised. Speed adjustment while off explicitly starts
the remembered scene. While on, speed/brightness adjustments preserve pause and
send only the corresponding direct adjustment frame when device state is trusted.
Explicitly selecting a scene or applying a saved scene starts playback unpaused.

`scene_id`, `scene_speed` and `scene_paused` expose current assumed scene settings.
`remembered_state` includes scene speed/pause while a scene is selected; startup
restores them without sending commands. The first adjustment after restart or a
failed write reconstructs the scene, preserving pause if it is an adjustment.
Off clears pause and retains the scene and speed for the next power-on.

Scene presets store `effect: Scene NN` and `scene_speed`, with optional brightness.
They do not store a paused playback flag: applying a preset always starts it.
An omitted brightness keeps the last successful brightness. The library remains
per-device and uses the same HA-managed atomic storage as 0.3.0; existing presets
load without conversion. **Downgrading to 0.3.0 after saving scene presets is not
supported**: its validator rejects the new effect type rather than overwriting
the library. Keep a pre-upgrade backup if a downgrade may be needed.

## Validation and deployment

Automated tests exercise captured command bytes, effect selection from off,
brightness/speed while paused, off superseding playback, reload restoration,
failure/recovery and durable scene presets. Radio writes are mocked. Physical
scene playback, speed and pause still require the household live check; an
accepted write does not independently confirm bulb output. The capture notes also
leave a possible vendor initialization sequence unresolved.

Install the complete runtime, check HA configuration and restart Core. Update
the module resource to `/hello_fairy_static/hello-fairy-card.js?v=0.4.0` and refresh
clients. Existing entity IDs, schedules and Apple Home pairing are unchanged.
Disconnect the vendor app before HA radio testing so there is one BLE owner.
Restore the existing light settings and check the nightly schedule after testing.

Calendar-style variants, custom scene palettes, reverse, firmware favorites/looping
and music control are outside this release. Their incomplete captures are not
presented as working controls.
