# Contributing

Start with the device-free playground and the [architecture](docs/architecture.md). Changes to rendering should not require a controller or a live HA connection.

Run the unit tests, `npm run check` and `python scripts/check_public_content.py` before proposing a change. Run `integration_tests` in its isolated HA environment when a service or lifecycle contract changes. Regenerate bundled frontend assets after changing their source; CI checks that the generated files are consistent.

For protocol changes, include the smallest sanitized input/output vector that demonstrates the behavior and identify its evidence: capture, source, simulation or physical observation. Keep claims limited to the model and firmware actually checked. Tests should cover a failure or externally visible contract, not duplicate a helper's implementation.

Do not include device addresses, home configuration, tokens, raw packet/system captures or private third-party modifications. Backend adapters need capability gating and must not issue commands while rendering. Keep transport changes and visual edits independently reviewable.

Python tests and simulations do not replace physical verification. Describe the level checked in each change. Review licenses before copying code and retain required notices.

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
