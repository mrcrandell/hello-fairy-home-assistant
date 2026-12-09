# Initial live test — 2026-12-09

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
