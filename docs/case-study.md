# Engineering case study: local lighting controls

## Problem and outcome

[Try the interactive demo](https://mrcrandell.github.io/hello-fairy-home-assistant/) · [Read the investigation](reverse-engineering.md)

A Bluetooth string-light controller exposed more behavior than a generic color picker could describe: per-bulb patterns, scene speed and saved settings. A usable interface also needed to handle delayed writes, interrupted uploads and uncertain physical state.

The resulting project combines a reusable dashboard, a Python reference integration and an explicit adapter boundary. A device-free playground makes the interaction model reviewable without access to a house, a controller or credentials. Representative household workflows passed a controlled comparison and rollback rehearsal on one device configuration. The [reverse-engineering walkthrough](reverse-engineering.md) explains how correlated app actions and PacketLogger captures became protocol fixtures and implementation decisions.

## Decisions that shaped the implementation

**Separate presentation from transport.** Lit components emit bounded intents. The host routes them to HA services; Python owns device I/O. Preview tools operate on local data and cannot accidentally address a controller.

**Model backend capabilities explicitly.** Two backends can share power and color actions while differing in scene controls, saved libraries and interruption behavior. The adapter opts in by configuration and exposes only available operations. Rendering never creates presets or sends commands.

**Keep OFF authoritative.** Pending work must not replay after a newer OFF intent. The card rejects stale failures from superseded requests. Separate backend validation exercised interruption at preparation and write boundaries, rather than relying on external tool-call timing as a substitute for concurrency.

**Own brightness in the backend.** HA's rounded 0–255 representation can lose precision when repeatedly converted back to the controller's percentage units. A preserving recall omits brightness; an explicit user choice overrides it. OFF and reload must not erase the last known level.

**Preserve semantics before migrating.** A legacy movement value was retained as its exact protocol code, rather than guessed to mean another backend's similarly named direction. Equivalent settings were compared at equal brightness. A visually similar output was not treated as proof of an undocumented hardware channel.

**Choose reuse when it reduces household maintenance.** I discovered [nzrutman/hello_fairy_ble](https://github.com/nzrutman/hello_fairy_ble) after building the original integration. It provided a more complete backend for my needs, so the household comparison evaluated migration rather than assuming every feature should be rebuilt here. The original integration remains a reference implementation; the selected backend with local compatibility fixes now runs the house. Privately modified backend code is maintained separately and is not part of this repository's MIT distribution.

## Validation strategy

| Layer | What it establishes | What it does not establish |
| --- | --- | --- |
| Protocol fixtures | Exact known command encoding and input bounds | Physical controller behavior |
| Fake transport | Ordering, failure cleanup and interruption rules | Radio reliability |
| Real HA tests with mocked Bluetooth | Service contracts, state restoration and integration lifecycle | What bulbs actually displayed |
| Frontend tests and fake-host browser checks | Correct targeting, capability gating and pending/error behavior | Live backend compatibility by themselves |
| Controlled observation | Selected output, brightness, motion, OFF and recovery on one controller | Every scene, firmware or outage scenario |

The physical comparison confirmed the custom four-color pattern at equal brightness, a dimmed recall across OFF/reload, a stationary multicolor scene, cancelled work staying off, and explicit recovery. Temporary consumers and files were then removed and the original setup verified. A subsequent permanent cutover moved the household schedule, dashboard and single Apple Home control to the selected backend, with the original retained disabled for rollback. The private backend's full-suite counts belong to that separate checkout; they are not represented as this repository's CI coverage.

## Scope and limits

The validated controller has 50 bulbs and firmware 1.0.8, identified on its label as BMSL20 and reported by the device as M4. Hardware state can differ from requested HA state. Broad device support, forced power-outage behavior and native warm-white capability are not established.

Household identifiers, deployment snapshots, bridge settings and raw captures are intentionally excluded from the public tree. The demo and documentation use simulated or generic entities. See [publishing boundaries](publishing.md) for the reproducible public checks.
