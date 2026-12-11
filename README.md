# Hello Fairy for Home Assistant

Experimental, local Bluetooth control for Hello Fairy / SSLight light strings.

**Development prototype, not a production release.** The protocol packets were captured on a BMSL20 controller (firmware 1.0.8, 50 bulbs). The HA Bluetooth transport and entity implementation passed an initial live command/state test on this model on 2026-12-09; physical appearance has not been independently confirmed. See [live test results](docs/live-testing.md). A separate ESPHome implementation provided the original working command reference.

## Current foundation

- Independent command encoders for power, static HS color, numbered effects, brightness and individual bulbs.
- One experimental HA light with Solid, Christmas Red & White, and 58 numbered app scenes.
- Shared DIY editor with per-bulb painting, multiple palette colors, undo/redo, create/edit/duplicate, local motion previews and saved patterns. See [DIY patterns](docs/diy-patterns.md).
- Scene speed, pause/resume, animated thumbnails and named scene presets. See [app scene controls](docs/app-scenes.md).
- Last successful power, brightness, color and pattern are persisted independently of HA’s off-state attributes. Startup restores assumed state without sending hardware commands.
- Brightness-only changes preserve the Christmas pattern.
- Serialized Bluetooth transactions; newer requests supersede pending work, including off interrupting uploads.
- Golden packet fixtures and simulated transport tests.
- Optional Lit/TypeScript dashboard card with common color swatches, pattern
  selection, brightness, custom colors, and command error feedback. Colors, Scenes and Saved tabs keep labels beside the selected status.
- Shared, persistent named color/pattern presets with save, rename, replace, apply and delete actions. See [saved presets](docs/saved-presets.md).
- Command timing, outcomes and preserved HA request context, with ten recent
  outcomes and a redacted diagnostics download. See [reliability and diagnostics](docs/reliability.md).

No cloud account or vendor app is required by this implementation. Connection setup is manual until discovery fingerprints and model compatibility are established.

## Architecture

The Python integration owns device communication and requested state. Conductor (a separate Vue/TypeScript project) consumes normal HA entities and actions. A reusable Lit/TypeScript editor creates saved DIY patterns through the integration; its draft and preview logic has no direct Bluetooth access.

`custom_components/hello_fairy/protocol.py` and `controller.py` have no Home Assistant dependencies. They are bundled in the integration for development so installation doesn't depend on an unpublished Python package. They can be extracted into a separately versioned library later.

## Development

For dashboard card development, installation, and a local device-free playground,
see [the frontend guide](docs/frontend.md). The source uses Lit, TypeScript, SCSS,
and Vite; runtime assets are bundled with the integration.

Python 3.12 or later:

```sh
python -m unittest discover -s tests -v
python -m compileall -q custom_components
```

Tests do not connect to hardware. No dependencies are required for the protocol tests. Running the integration requires a compatible Home Assistant installation with Bluetooth support.

For an isolated development HA instance, copy `custom_components/hello_fairy` into its `config/custom_components` directory, restart, and add **Hello Fairy** through Devices & services. Enter the controller address. Setup currently validates address syntax only; reachability and writes are tested when controlling the light.

Before a live test, disable existing commands/automations targeting that controller and disconnect the vendor app. Concurrent owners can interfere with BLE connections. The ESP32 must provide an active standard Bluetooth proxy; the integration uses HA's Bluetooth stack, not the bespoke ESPHome API actions.

## Known limits

- No physical-state readback has been established. Entity state is assumed/requested; successful GATT writes do not prove the bulbs changed.
- Restored state is still assumed. The first pattern command after startup or a failed write resends the complete pattern.
- Transport uses characteristic handle `0x0009`, observed on one controller. Other firmware may differ.
- Only a 50-bulb model is accepted by the built-in pattern encoder.
- Initial hardware command/state smoke tests passed for one model. Real HA integration tests cover services, nightly scheduling, restoration, cancellation, competing requests and diagnostics with Bluetooth mocked. Automatic discovery and multi-frame animation editing are not implemented yet. Single-arrangement DIY editing and the captured motion modes are available, pending their dedicated physical validation. A runtime ZIP build is available.
- No continuous availability probe. Failed commands mark the power state unknown, expose `last_command_error`, and preserve the last successful settings for an explicit retry. Transactions are limited to 40 seconds, individual writes to 10 seconds, and unload cancels active transactions.
- No automatic retry of partial uploads: errors propagate and the next explicit pattern request resends the complete pattern.

See [architecture and milestones](docs/architecture.md) and [protocol evidence](docs/protocol.md).

This project is independent of the device/app manufacturer. No vendor code, app assets, raw system captures, credentials, or Apple diagnostic profiles are included.
