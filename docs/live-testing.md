# Compatibility evidence

A later controlled comparison on 2026-12-20 confirmed representative physical workflows on the same 50-bulb/firmware 1.0.8 controller: custom four-color pattern equivalence at equal brightness, remembered dimming across OFF/reload, a stationary multicolor scene, OFF supersession without delayed replay and explicit Christmas-pattern recovery. Those results apply to the reviewed configurations; they do not establish broad device compatibility or physical readback. See the [case study](case-study.md).

The initial test record below is retained as a historical software-transport checkpoint. Its then-unconfirmed observations are not a statement that later physical validation was never performed.

## Initial live test — 2026-12-09

Model: BMSL20, firmware 1.0.8, 50 bulbs. Integration code revision: `11eb57b`.

The integration was installed on Home Assistant as a separate test light. The pre-existing ESPHome-based accessory and seasonal schedule were retained. The schedule was temporarily paused, then restored to its original enabled state. No household credentials or raw Bluetooth traffic are included here.

## Results

- Six automated packet/transaction tests passed both locally and on the HA server.
- Home Assistant configuration check passed before restart.
- Config flow created a loaded integration and a light entity without an import/setup error.
- Bright white at full brightness: service returned successfully, state became on with neutral HS color.
- Christmas Red & White: full command sequence completed; HA reported the selected effect and full brightness.
- Brightness 64/255: selected effect remained Christmas Red & White.
- Brightness 255/255: selected effect remained Christmas Red & White.
- Off, then on without specifying an effect: selected pattern was retained and resent.
- Overlapping pattern upload and off request: final state was off, followed by a successful full pattern restore.
- Native HA more-info controls displayed the brightness slider, color controls, and the Solid / Christmas Red & White effect menu.
- Final state: on, Christmas Red & White, brightness 255.

Service calls returned without a Bluetooth transport exception. Connections were re-established across successive transactions. This validates an initial command path, not every adapter/model combination or prolonged reliability.

## Evidence limits and next checks

State is explicitly assumed: no independent camera/user confirmation of the physical output was available to the test runner. In particular, returning the expected effect attribute does not prove that every bulb displayed the intended color.

The existing scheduled accessory still owns the production automation. The prototype is not yet a replacement for that accessory, and its state will not follow commands issued through the existing accessory. Migration and entity identity preservation are a separate step.

Remaining checks: physical red/white and dimming confirmation; restore across HA restart; adapter/proxy selection evidence; unavailable/reconnect behavior; failure/retry policy; cancellation during unload; integration-level automated tests.

The native UI shows a generic light icon/color for an effect, rather than a red/white pattern preview. A Conductor preview is future work.

## State hardening — 2026-12-09

Runtime revision `7ebcea0`; 14 local automated tests cover packet encoding, cancellation,
transaction timeout, missing advertisements, connection cleanup, state restoration and
failure/retry behavior. All 14 tests also passed on the HA host.

Live checks passed:

- A failed Bluetooth request produced unknown power state and `last_command_error:
  TimeoutError`, retaining the previous successful settings.
- The transport was changed to HA's recommended `bleak-retry-connector` helper,
  with two connection attempts and bounded disconnect cleanup.
- Christmas Red & White at brightness 64/255 survived a full Core restart, without
  a startup command to the controller.
- Turning off, reloading the integration, and turning on without a new effect
  restored the same pattern at 64/255.
- A subsequent brightness-only request restored 255/255 while keeping the pattern.

The first restart test runner received HTTP 502 when Core shut down. Verification
continued after startup; this was not treated as a failed persistence assertion.
Restored state remains assumed: there is no hardware state readback.

A household migration then replaced the old template light with the integration,
retaining its existing HA entity ID, area, label and exposure options. The old registry
entry was disabled and kept for rollback. The seasonal schedule now selects the named
pattern directly instead of mixing a template color command with a delayed ESPHome
pattern upload. Configuration checks and a command through the retained entity ID passed.

HomeKit identity is separate from HA entity identity: the prototype already had a
new HomeKit accessory ID. Keeping an HA entity ID does not transfer the old template
accessory's HomeKit ID or Apple Home assignments. Bridge pairing must be verified
separately during migration; never reset a bridge solely to rename an HA entity.

The paired bridge reloaded successfully and retained both pairing records. On macOS
Apple Home, the old template accessory disappeared and the replacement was identified
as manufacturer Hello Fairy, model BMSL20 (experimental), serial `light.christmas_light`.
Its display name and room were restored to Christmas Light / Front Yard. An Apple Home
off request was confirmed as off in HA with the pattern still remembered.

The subsequent Apple Home on request was confirmed in HA as on, Christmas Red &
White, brightness 255/255, with no command error. The 11 PM schedule remained
enabled and the HA configuration repository was clean at revision `72ebde6`.
Rollback configuration and entity metadata were saved privately on the HA host.

## Lit control panel deployment — 2026-12-09

Version `0.2.0`, source revision `3f4f9a9`, was installed on the HA host after a
private backup of the previous component and configuration. The household dashboard
configuration was fast-forwarded to `3a20482`; its working tree was clean afterward.
The frontend module resource was registered once through HA's resource API.

Validation passed:

- 16 frontend tests, strict TypeScript checks, linting, formatting, and the production
  build passed locally and in GitHub CI. The packaged runtime archive was inspected.
- All 16 Python tests passed locally and on the HA host.
- HA's configuration check passed before the Core restart.
- After restart, the existing production light retained Christmas Red & White at
  brightness 255/255, with no command error.
- The live dashboard rendered the common swatches, selected pattern, brightness,
  custom color picker, house theme, and configured 11 PM shutoff label.
- Selecting Blue changed HA state to the matching solid color. Keyboard brightness
  changes reached 1% and 100% without changing the selected solid color.
- Selecting Christmas Red & White completed the pattern upload. Power off retained
  the pattern; selecting that pattern while off turned the light back on.
- A custom RGB selection of `93, 35, 68` reached HA as HS `325.9, 62.4` and
  brightness 93/255, matching the color picker's brightness semantics.
- Final state was restored to on, Christmas Red & White, brightness 255/255, with
  no command error. The seasonal automation remained enabled.

The dashboard was left open in Chrome. These checks verify UI interactions, HA
state, and successful command completion; physical bulb output was not independently
observed. The narrow-screen layout and failure/retry UI were tested in the local
device-free playground, not by deliberately breaking the production Bluetooth link.
No Bluetooth protocol or ESPHome firmware changes were made for this deployment.

## Reliability diagnostics deployment — 2026-12-10

Version `0.2.1`, runtime source revision `38b164f`, was backed up and deployed to
Core 2026.12.1. All 18 fast Python tests passed on the HA host, and HA's configuration
check passed before the approved Core restart. The 15 real-HA tests (Core 2026.10.4
with mocked Bluetooth), 18 fast tests, and 18 frontend tests passed locally and in CI.

Live checks passed:

- Restart restored off, the remembered Christmas Red & White pattern, brightness
  255/255 and the previous solid-color setting without a startup command.
- White from off, full pattern upload, and brightness changes completed with the
  expected HA state. Brightness changes retained the selected pattern.
- Off interrupted a pending pattern upload. The journal recorded that upload as
  `superseded` and the off request as `completed`.
- A subsequent complete pattern upload took about six seconds. Its final entity
  context and recorded command context both matched the initiating WebSocket
  service request, beyond HA's normal five-second entity-context window.
- Another explicit off command while already off produced a new completed
  command record, confirming that assumed off state does not suppress the write.
- The live diagnostics endpoint returned evidence with request contexts redacted.
- The integration entry was loaded, and no Hello Fairy errors appeared in HA's
  system-log buffer. The MCP connection also recovered after startup.

The card resource was updated to `v=0.2.1`; its expandable result and local timestamp
rendered correctly. Exact original power, brightness, pattern and remembered solid
color were restored. Final state was off with no command error; the 11 PM automation
remained enabled. The household configuration working tree was clean. Private
rollback and initial/final state copies were retained on the HA host.

These are successful command, context, and state checks, without independent bulb
observation. No physical radio outage was induced; failure/timeout paths were tested
in the automated suites. No household schedule or ESPHome firmware was changed.

## Saved presets deployment — 2026-12-10

Version `0.3.0`, runtime revision `bdf6ad1`, was backed up and deployed through
Studio Code Server to Core 2026.12.1. The 18 fast Python tests passed on the host;
HA's configuration check passed before Core restarted. All 18 runtime files
matched the pushed source. The dashboard resource now uses `v=0.3.0`.

Live checks passed:

- Core startup preserved the existing on state, Christmas Red & White pattern,
  full brightness, remembered solid color, and previous command record.
- The dashboard saved a pattern with brightness and a solid white color without
  brightness. Rename and replace worked through their dialogs, leaving output
  unchanged. Both saved presets powered the light on from off.
- Applying Bright white retained a test brightness of 128/255. Applying the
  Christmas preset restored 255/255 and recorded its stable ID in the command.
- Integration reload retained both preset records and their IDs without sending
  a startup command. The dashboard rendered the same library afterward.
- A transient scene restored the starting output; the remembered solid color
  was restored separately because a pattern's normal HA color attributes are
  null. Final remembered settings exactly matched the initial snapshot: on,
  Christmas Red & White, 255/255, and the previous solid HS setting.
- The light reported no command error, the schedule remained enabled, and the
  household configuration working tree was clean. Runtime and state rollback
  copies were retained privately on the HA host.

The browser briefly disconnected during the last checks and recovered after a
refresh; the server-side checks completed successfully. Save, rename, replace,
apply, brightness semantics, and persistence were tested live. Delete, permission,
disk-failure, and invalid-input paths are covered by automated tests; no live
presets were deleted and no physical radio outage was induced. The final library
contains Christmas Red & White (100%) and Bright white (keeps brightness).

These checks verify commands and HA state, without independent bulb observation.
No schedules, entity IDs, Apple Home pairing, or ESPHome firmware were changed.

## Animated scene controls deployment — 2026-12-11

Version `0.4.0`, runtime revision `0ad9d1d`, was backed up and deployed through
Studio Code Server to Core 2026.12.1. All 19 fast Python tests passed on the host,
and the HA configuration check passed before Core restarted. All 18 deployed
runtime files matched the pushed source. The existing module resource was updated
to `v=0.4.0`; the household configuration repository remained clean.

Live checks passed:

- Chrome rendered Colors / Scenes / Saved, all five scene pages, original animated
  previews, and the disabled final-page Next button. Browsing pages did not change
  the selected effect.
- Scenes 01, 23, and 58 completed their Bluetooth transactions and reported their
  expected effect IDs. Scene 01 powered on from off.
- Speed 55%, pause, brightness while paused, and resume reached the entity.
- The UI saved a Rainbow flow preset (Scene 23, speed 55%, keeping brightness),
  rendered its thumbnail, and applied it successfully from off. The two existing
  presets retained their IDs and settings.
- Integration reload preserved Scene 23, brightness, speed, paused state, the
  complete preset library, and the last command without issuing a startup write.
- The first speed adjustment after reload reconstructed the scene and retained
  pause. Explicit resume and a subsequent solid-white selection completed.
- Original remembered settings were restored exactly: off, Christmas Red & White,
  brightness 255/255, solid HS `[325.9, 62.4]`. The 11 PM automation remained enabled.

During the initial checks, Chrome and API connections became intermittent. One
resume request took about 124 seconds, then completed without a recorded command
error. The cause was not established; the user reported normal access from their
phone. After recovery, sequential pause/speed/solid/off calls completed in roughly
0.5–0.9 seconds and the full Christmas upload in 6.5 seconds. A final filtered Core
log check found no Hello Fairy or blocking-call entries; Core then reported about
1% CPU and 780 MB memory usage. No outage was deliberately induced.

These checks validate UI wiring, accepted writes, and HA state, not independently
observed physical animations. The preview models remain approximate. No entity IDs,
schedules, Apple Home pairing, or ESPHome firmware were changed. Private rollback
files and local check evidence were retained outside this public repository.

## DIY editor and playback deployment — 2026-12-11

The 0.5.0 runtime (`c601d46`) was backed up and installed through Studio Code
Server. All 21 fast Python tests passed on the host, and the HA configuration
check passed before Core restarted. The active Core version was 2026.12.2.
All 19 runtime files were verified against the packaged source.

Live checks passed:

- Chrome rendered the 50-bulb create form, four-color palette, repeat operation,
  local animated preview, named save and saved thumbnail. Saving left the active
  Christmas output unchanged. Scenes retained the original 58-preset gallery.
- The first browser apply timed out. HA marked state unknown, retained the previous
  successful Christmas settings and recorded `TimeoutError`. Direct Mac HTTP and
  browser connections also stalled; other integrations logged connection errors.
  This correlation does not establish a cause. The existing SSH connection and
  HA's internal API provided a working verification route without changing access.
- An explicit Christmas restore completed in 6.6 seconds. Subsequent uploads of
  Still, Cycle left/right, Move left/right, Flicker and Breathe all completed in
  roughly 6.3–6.6 seconds and reported the expected DIY data.
- Positive speed → zero → positive speed, pause, brightness while paused and resume
  completed. Reload preserved the remembered pattern, brightness, pause, library
  and last command without a startup write. The first speed change after reload
  rebuilt the paused pattern. Off/on rebuilt it again successfully.
- A numbered app scene remained usable. The temporary API verification preset was
  removed; all three original preset IDs/settings were preserved. Chrome's named
  example, **Festive four-color stripe**, remains available in Saved.
- Exact household output/settings were restored: on, Christmas Red & White,
  brightness 255/255, remembered solid HS `[325.9, 62.4]`. The 11 PM automation
  remained enabled, and the household configuration working tree was clean.

Live inspection found that reopening a saved animated pattern displayed Still in
its dropdown even though its stored motion was correct. Patch 0.5.1 (`798c552`)
synchronizes the native select after its options render. It also reads HA's plain
WebSocket error messages rather than showing `[object Object]`, and includes the
exception type when a backend exception has an empty message. Regression checks
cover all seven saved motion selections in edit/duplicate mode and plain-object
service errors. All 50 frontend and 21 fast Python tests passed locally; the full
protocol/frontend/real-HA CI suite passed. The 0.5.1 package passed configuration
checking and all 19 installed file hashes matched it.
The subsequent Core restart preserved the exact remembered settings, library
and last command without issuing a startup write. The enabled nightly schedule
and clean household working tree were verified again afterward.
After Chrome became accessible again, a hard refresh loaded the patched card.
Both Edit pattern and Duplicate pattern correctly displayed Cycle right at 40%
for the saved four-color example. The duplicate form suggested a new name and
retained the original palette and bulb arrangement. Local preview play/pause
worked, and both forms were cancelled without saving. A final internal API check
confirmed unchanged remembered settings, preset library and command record: these
visual checks sent no hardware commands. Christmas Red & White remained on at
100%, with no command error and the 11 PM automation enabled.

No physical radio outage was induced. Successful GATT writes and HA attributes
are not independent confirmation of the actual bulb colors or motion. Preview
animations are illustrative; multi-frame DIY remains unsupported. No entity IDs,
HomeKit pairing, ESPHome firmware or schedules were changed. Private backups,
initial/final state and check scripts remain outside this public repository.
