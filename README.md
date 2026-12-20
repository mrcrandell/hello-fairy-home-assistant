# Hello Fairy Bluetooth lights for Home Assistant: protocol research and dashboard

I built this project to control Hello Fairy Bluetooth string lights locally in Home Assistant, understand the app's commands, and create a better interface for individual bulbs, scenes and saved patterns.

**Looking for a working integration for your own lights? Start with [nzrutman/hello_fairy_ble](https://github.com/nzrutman/hello_fairy_ble).** I discovered that project after building my own integration. It had a more complete backend for my needs, including device discovery, broader device support and a pattern Studio. After comparing it with my implementation, I moved my house to that backend with locally maintained compatibility fixes.

This repository preserves how I got there: captured protocol evidence, a Python reference integration, a reusable Lit/TypeScript dashboard, and a demo that runs without hardware. Choosing an existing backend was the outcome of the investigation, rather than a reason to discard what I learned.

## Which path should you take?

| Your goal | Start here |
| --- | --- |
| Control Hello Fairy lights in Home Assistant | Read the [upstream installation and compatibility guide](https://github.com/nzrutman/hello_fairy_ble#installation). Check your model and firmware; brand names alone do not establish compatibility. |
| Understand how the app's Bluetooth commands were decoded | Follow the [reverse-engineering walkthrough](docs/reverse-engineering.md), then the [packet evidence](docs/protocol.md). |
| Explore the dashboard or review the code | Run the device-free playground below, then read the [architecture](docs/architecture.md). |
| Experiment with this reference backend | Read its [installation guide and limits](docs/installation.md). It remains experimental and supports a narrower device configuration. |

My production setup uses a modified upstream backend. The optional dashboard adapter here does **not** include those modifications, and its extended preset recall must not be assumed to work with an unmodified upstream installation. For a new installation, upstream's own controls and Studio are the most direct starting point. The [case study](docs/case-study.md) explains the comparison and migration.

![Device-free dashboard demo](docs/images/dashboard-demo.png)

*The screenshot uses simulated entities. No household connection or credentials are needed to run the demo.*

## Try it without hardware

**[Open the interactive demo](https://mrcrandell.github.io/hello-fairy-home-assistant/)** — try colors, scenes, saved presets and the per-bulb editor in your browser. No account, controller or Home Assistant installation is needed. All state is simulated and resets when the page reloads.

To run it locally:

Use Node.js 22.13 or later:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The default playground exercises the reference integration. Add `?backend=hello_fairy_ble` to explore the optional adapter and its four simulated preset controls. Both hosts are fake: they make no Home Assistant or Bluetooth requests.

## What is here

- A Lit dashboard with colors, scenes, saved presets, a per-bulb editor and pending/error states.
- An explicit backend adapter that keeps unsupported operations out of the interface.
- A Python reference integration with pure protocol encoding, bounded device transactions and command diagnostics.
- Automated tests, reproducible frontend assets, dependency notices and an integration ZIP build.

The original backend and dashboard are this repository's implementation. The optional third-party adapter is separate from that backend. Its extended one-click recall interface requires a separately maintained backend extension; that extension is not distributed here. Stock upstream compatibility must not be inferred from the simulated demo.

## Architecture

```mermaid
flowchart LR
    UI[Lit dashboard] --> Adapter[Explicit backend adapter]
    Adapter --> HA[Home Assistant services and entities]
    HA --> BLE[Bluetooth transport]
    BLE --> Lights[Light controller]
    Fake[Device-free fake HA host] --> UI
```

The browser never sends Bluetooth packets. Domain models and previews are independent of HA frontend internals. The Python protocol and controller modules can be tested without Home Assistant. See [architecture](docs/architecture.md), [frontend development](docs/frontend.md) and the [engineering case study](docs/case-study.md).

## Validation and compatibility

Representative physical checks were completed on a 50-bulb controller identified as BMSL20 / device-reported M4, firmware 1.0.8. They covered custom-pattern equivalence, remembered brightness, OFF interruption and recovery. This is evidence for one device configuration, not a compatibility claim for every Hello Fairy product.

A completed service call proves software execution, not observed light output. Tests and reports distinguish protocol vectors, mocked transport, HA state and physical observation. Native warm-white support is not established.

The reference integration remains experimental. It uses a characteristic handle observed on that controller and accepts a fixed 50-bulb pattern layout. Do not enable two BLE backends for the same device. See [compatibility evidence](docs/live-testing.md) and [reliability limits](docs/reliability.md).

For hardware setup, follow [installation and rollback](docs/installation.md). The playground is the recommended starting point for reviewing the project.

## Develop and verify

```sh
python -m unittest discover -s tests -v
npm run check
python scripts/check_public_content.py
python scripts/package_release.py
```

The real-HA test suite runs separately with Python 3.14 and `requirements-test.txt`:

```sh
python -m pip install -r requirements-test.txt
python -m pytest integration_tests -q --timeout=30
```

CI runs the unit, frontend and HA suites and checks generated asset consistency. The ZIP contains only the reference integration's runtime files and licenses. See [contributing](CONTRIBUTING.md), [publishing boundaries](docs/publishing.md) and [security reporting](SECURITY.md).

## Credits, license and independence

Thanks to [nzrutman/hello_fairy_ble](https://github.com/nzrutman/hello_fairy_ble) for the more complete backend discovered later in this project. Its source, support and distribution terms belong to that project; this repository’s MIT license does not apply to it.

This repository is MIT licensed; bundled frontend dependencies retain their own notices. It is independent of the device/app manufacturer. No vendor app assets, raw system captures, household configuration or privately modified third-party backend source is included.
