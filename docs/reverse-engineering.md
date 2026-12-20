# How I investigated the Hello Fairy Bluetooth protocol

The starting point was a working app and a string of lights, rather than a published protocol specification. I wanted local Home Assistant control and enough understanding to build a per-bulb editor. This page describes the method supported by the project's retained evidence, including where the evidence stops.

## Observe one app action at a time

The capture record identifies the macOS app as **SSLight**. I correlated deliberate app actions with outgoing Bluetooth ATT writes inspected locally in Apple's **PacketLogger**: power, a solid color, brightness, scene selection, an individual bulb edit and DIY playback.

Holding other settings constant made comparisons useful. For example, changing the selected bulb while keeping its color fixed exposed an index field; changing the color of that same bulb exposed a palette field. Selecting all 58 House effects at the same brightness and speed produced a comparable scene catalog instead of a collection of unrelated packets.

The tested configuration was a 50-bulb controller labeled BMSL20, device-reported M4, firmware 1.0.8. The observed write handle was `0x0009`. A handle observed on one controller is not a portable discovery strategy for every model.

## Turn byte differences into small hypotheses

The [packet table](protocol.md) records concrete examples. A power change differs in a single value. Individual-bulb writes separate index and palette code: red uses `0`, white uses `255`, and a captured erased state uses `254`. Hue encoding and brightness scaling needed their own rules rather than treating every command as an RGB value.

Scene selection also demonstrated why one framing rule was insufficient. The captured scene frames use an additive low-byte checksum, including a wrap at scene 42; other command families have fixed trailers. App percentages and wire units can round differently, so the integration keeps those conversions explicit.

These are conclusions about observed packets. An unexplained byte stays unexplained until a controlled comparison supports its meaning. Visually similar RGB output does not demonstrate a dedicated warm-white channel, and an accepted write does not demonstrate physical-state readback.

## Keep the evidence reproducible and small

The public fixtures contain extracted command payloads, rather than raw Bluetooth logs:

- [House scene fixture](../tests/fixtures/house.json): the 58 captured selections at fixed settings.
- [DIY fixture](../tests/fixtures/diy.json): 95 extracted writes covering bulb editing and playback contexts.
- [Protocol tests](../tests/): repeatable encoding and transaction checks.

Device addresses, timestamps and unrelated traffic are excluded from those fixtures. Vendor app binaries, app assets and full system captures are not distributed. This walkthrough documents traffic comparison; it does not claim a decompilation workflow that the retained evidence does not establish.

## Build a reference implementation, then test the boundaries

Pure Python encoders turn known settings into known bytes. A separate controller layer handles ordered transactions, connection failures and interruption. Home Assistant entities and services sit above that layer; the browser sends service intentions and never raw Bluetooth packets.

The tests distinguish four kinds of evidence: exact packet fixtures, simulated Bluetooth behavior, real HA service/lifecycle contracts with mocked radio access, and observed bulb output. Each answers a different question. In particular, a pattern upload must stop being authoritative after a newer OFF request; testing only its final happy-path bytes misses that behavior.

Physical comparisons used equivalent brightness and included colors, motion direction, OFF and recovery. They covered selected workflows on one controller, not every scene or firmware. Unresolved initialization bytes, additional command families and broad model support remain documented limits. See [compatibility evidence](live-testing.md) and [command reliability](reliability.md).

## Discover the existing solution and compare honestly

I discovered [nzrutman/hello_fairy_ble](https://github.com/nzrutman/hello_fairy_ble) after developing this reference integration and dashboard. Its backend was more complete for the house: discovery, a broader set of device controls and a Studio for custom designs. Rebuilding all of that here would have increased the maintenance burden.

The comparison still had to preserve actual behavior. Saved motion codes, remembered brightness and cancellation needed focused compatibility work before migration. My house now uses a locally modified version of that backend; this public repository does not distribute the private extension or promise its extended recall service in stock upstream.

If you are starting with similar lights, inspect upstream first. Use this repository to understand the investigation, examine the service/UI boundaries or reproduce the demo. Only start new protocol research for a concrete gap after checking existing documentation and model support. The [case study](case-study.md) connects those decisions to the final architecture.
