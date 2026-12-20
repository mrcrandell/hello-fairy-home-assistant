# Architecture and milestones

## Boundaries

- Protocol: pure byte encoding and explicit model capabilities. No household names or schedules.
- Controller: one connection and ordered transaction per device, bounded pacing and cancellation between writes. The latest request supersedes earlier work; off can preempt uploads after the current write.
- HA adapter: device configuration, Bluetooth adapter selection through HA, entities, pattern persistence and diagnostics.
- Conductor: everyday touch controls, subscribed HA state, named patterns and command errors.
- Editor: reusable Lit component with TypeScript pattern/palette functions. Its host supplies persistence actions; the browser has no raw BLE access.

DIY pattern schema v1 contains exactly 50 palette codes, an optional reusable palette, a captured motion mode and speed. Red is 0, white is 255, and erased is 254. The protocol model is intentionally narrower than the future editor model. Arbitrary saturation and animation frame semantics need more evidence before being exposed as general capabilities. See [DIY patterns](diy-patterns.md) for color conversion, concurrency and playback semantics.

Version 0.3.0's [saved preset library](saved-presets.md) stores named Solid colors
or references to the existing built-in Christmas pattern, with optional brightness.
Version 0.5.0 extends that same library with DIY records and the shared 50-bulb editor; existing IDs and entries are retained. Storage is per config
entry; normal HA entity actions enforce permissions and publish shared attributes.
Atomic writes complete before publishing library changes. A small Store subclass
surfaces errors HA normally only logs; real HA tests guard this protected hook.

## Original delivery plan

This sequence records the original implementation plan. The protocol, HA tests, saved library, dashboard and editor are implemented. A later comparison selected a separately maintained backend for the household deployment; the reference backend remains experimental. See the [case study](case-study.md) for the current outcome and evidence limits.

1. Packet-tested protocol and prototype HA adapter (this foundation).
2. Isolated HA integration tests for config flow, state restoration, errors, overlapping requests and unload.
3. Controlled hardware transport proof through an ESPHome proxy: power, neutral white, static red/white, brightness, off, reconnect.
4. Preserve selected pattern, brightness and availability consistently across restarts; define command result reporting for Conductor.
5. Migrate one existing accessory with explicit entity-ID preservation and rollback instructions.
6. Add native HA dashboard controls, saved-pattern storage/actions, and Conductor controls.
7. Build the separate pattern editor, then expand animation and device compatibility.

## Reference-backend release considerations

- Resolve characteristic UUID dynamically after collecting service metadata; retain handle only as a documented model-specific fallback.
- Add retry/recovery without replaying stale intent or delaying off indefinitely.
- Cancel in-flight work on integration unload.
- Decide whether a wake/power event restores the selected pattern or the last known physical state. No physical-state confirmation currently exists.
- Restore patterns independently of color-mode-dependent light attributes.
- Keep device firmware playback autonomous once a supported pattern is uploaded.

No live home configuration is modified by this repository's tests or setup scripts.
