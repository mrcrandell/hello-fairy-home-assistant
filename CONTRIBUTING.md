# Contributing

Start with the protocol evidence and architecture documents. This is a prototype, not a supported production integration yet.

For a new model, report its model/firmware and LED count. Share only deliberately extracted light payloads, with the action that generated each packet. Do not attach raw Bluetooth logs, tokens, device addresses, household configuration, or vendor assets.

Add regression fixtures for changed encoders. Exercise command cancellation, partial failures and off behavior for transport changes. Run `python -m unittest discover -s tests -v` and `python -m compileall -q custom_components`.

Python syntax and protocol tests do not replace HA integration tests or hardware verification. Describe which level you tested in each change. Do not copy another project's code without checking its license and retaining required notices.

## Home Assistant integration tests

Create a separate Python 3.14 environment and install `requirements-test.txt`, then
run `python -m pytest -q --timeout=30`. This pinned fixture release bundles Core
2026.10.4. CI runs this suite independently of the fast unit suite and frontend
tests. Production currently uses a newer Core release; live verification remains
a separate step, and the pinned baseline must be updated deliberately.

`integration_tests/` loads real HA entities, services, automations and restore-state
helpers. Only the radio connection and frontend static registration are mocked;
network sockets are disabled. The dependency setup override applies only to this
integration, leaving HA's automation, trace and light dependencies intact.
Keep these tests separate from `tests/`, whose lightweight module doubles must
not leak into the real HA runtime. Use event barriers for competing commands and
mocked time for schedules. Never use a household controller address or connect to
a physical radio in this suite.

## Dashboard card

Use Node 24 LTS and `npm ci`. Run `npm run dev` for a local playground with simulated
device state, and `npm run check` before submitting changes. Keep HA-specific code in
`frontend/src/ha/`, presentation in Lit components, and pure behavior in `domain/`.
Rebuild and commit the bundled assets with source changes. Preserve keyboard
navigation, touch targets, theme support, command failure feedback, and standard
light actions. See [the frontend guide](docs/frontend.md) for a Lit walkthrough,
installation, project layout, and behavior details.
