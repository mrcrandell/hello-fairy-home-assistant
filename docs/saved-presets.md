# Saved presets

Version 0.4.0 extends the same library with the 58 numbered app scenes and their
speed settings. The card now uses Colors, Scenes and Saved tabs; Save current is
available from each. See [app scene controls](app-scenes.md) for the actions,
restoration rules and downgrade limitation. The existing color and pattern actions
below retain their behavior.

Version 0.3.0 adds a shared preset library for each Hello Fairy light. Install the
integration, restart HA, and update the dashboard resource URL to
`/hello_fairy_static/hello-fairy-card.js?v=0.3.0`, then refresh clients.
No existing light entity IDs or schedules need changing.

## Using the card

- Choose a common swatch, custom color, or Christmas Red & White pattern.
- Select **Save current**, enter a name, and optionally include brightness.
- Tap a saved preset to apply it and turn on the light.
- Use its **•••** button to rename, replace with current settings, or delete it.
  Replace and delete require confirmation in the card.

Saving captures the last successful settings, even while the light is off.
Unknown state or a pending command prevents capture. Saving, renaming, replacing,
and deleting never transmit Bluetooth commands or change the current output.
An omitted brightness keeps the light's remembered brightness when applied;
an included brightness restores that value. Names are trimmed, case-insensitively
unique per light, and limited to 60 characters. Each light supports 100 presets.

The library starts empty and persists across HA restarts in HA-managed storage,
included in normal HA configuration backups. Do not edit `.storage` manually.
Failed writes leave the published library unchanged and return an error. Changes
made in another client appear through normal HA entity updates.

## Actions and automation references

All actions target Hello Fairy light entities and honor HA entity permissions.

| Action | Fields |
| --- | --- |
| `hello_fairy.save_preset` | `name`, optional `include_brightness` (default true) |
| `hello_fairy.rename_preset` | `preset_id`, `name` |
| `hello_fairy.replace_preset` | `preset_id`, optional `include_brightness` (default true) |
| `hello_fairy.apply_preset` | `preset_id` |
| `hello_fairy.delete_preset` | `preset_id` |

Find IDs in the light's `saved_presets` attribute in Developer Tools → States.
Renaming or replacing preserves the ID, so automation references remain valid.
Deletion removes that ID permanently; any referencing automation must be updated.
Applying a missing ID fails rather than choosing a different color.

```yaml
action: hello_fairy.apply_preset
target:
  entity_id: light.christmas_light
data:
  preset_id: YOUR_SAVED_PRESET_ID
```

`saved_presets` contains objects with `id`, `name`, `effect`, optional `hs_color`
(for Solid), and optional `brightness` (1–255). `active_preset_id` identifies a
matching remembered setting; it does not confirm physical output. Diagnostics
redact user-supplied preset names. The same actions and attributes are available
to Conductor or other HA clients.

## Scope

Presets save solid colors and the currently supported Christmas Red & White
pattern. This feature does not add arbitrary bulb editing, new effects, editable
common swatches, or custom Apple Home controls. Apple Home retains ordinary light
controls; an HA automation can apply a preset through the action above.

Applying uses the existing serialized command path, including reconnects,
timeouts, off cancellation, and command-source diagnostics. Successful writes
still do not prove physical output: the controller has no established state
readback. The selected name and preview represent HA's remembered settings.

Version 0.5.0 adds embedded DIY patterns, editor actions and conflict detection. See [DIY patterns](diy-patterns.md).
