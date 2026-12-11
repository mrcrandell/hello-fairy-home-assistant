"""Captured scene commands through real HA, with Bluetooth mocked."""
import asyncio
import json
from pathlib import Path

import pytest
import voluptuous as vol
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError

from custom_components.hello_fairy import protocol
from custom_components.hello_fairy.const import DOMAIN


async def action(hass, entity, service, **data):
    await hass.services.async_call(DOMAIN, service, {"entity_id":entity, **data}, blocking=True)


async def light(hass, entity, service="turn_on", **data):
    await hass.services.async_call("light", service, {"entity_id":entity, **data}, blocking=True)


@pytest.mark.parametrize("scene", [1, 42, 58])
async def test_scene_selection_matches_capture_and_starts_from_off(hass, installed, scene):
    _, writer, entity = installed
    captures = json.loads((Path(__file__).parents[1] / "tests/fixtures/house.json").read_text())
    await light(hass, entity, effect=f"Scene {scene:02d}")
    packets = [c.args[0] for c in writer.write.await_args_list]
    assert packets == [protocol.power(True), bytes.fromhex(captures[scene-1]["hex"]), protocol.playback(False)]
    state = hass.states.get(entity)
    assert state.state == "on" and state.attributes["scene_id"] == scene
    assert state.attributes["scene_speed"] == 54
    assert len(state.attributes["effect_list"]) == 60


async def test_scene_adjustments_preserve_pause_and_do_not_reselect(hass, installed):
    _, writer, entity = installed
    await light(hass, entity, effect="Scene 23")
    await action(hass, entity, "pause_scene", paused=True)
    writer.reset_mock()
    await light(hass, entity, brightness=128)
    await action(hass, entity, "set_scene_speed", speed=53)
    assert [c.args[0] for c in writer.write.await_args_list] == [protocol.brightness(50), bytes.fromhex("AA 0C 01 35 EC")]
    state = hass.states.get(entity)
    assert state.attributes["scene_paused"] is True and state.attributes["scene_speed"] == 53
    await action(hass, entity, "pause_scene", paused=False)
    assert writer.write.await_args.args[0] == bytes.fromhex("AA 11 01 00 BB")
    assert hass.states.get(entity).attributes["scene_paused"] is False


async def test_reload_restores_paused_scene_without_io_and_adjustment_keeps_pause(hass, installed):
    entry, writer, entity = installed
    await light(hass, entity, effect="Scene 03", brightness=128)
    await action(hass, entity, "set_scene_speed", speed=20)
    await action(hass, entity, "pause_scene", paused=True)
    remembered = hass.states.get(entity).attributes["remembered_state"]
    writer.reset_mock()
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    writer.write.assert_not_called()
    assert hass.states.get(entity).attributes["remembered_state"] == remembered
    await light(hass, entity, brightness=64)
    assert writer.write.await_args.args[0] == protocol.playback(True)
    assert hass.states.get(entity).attributes["scene_paused"] is True
    await light(hass, entity, effect="Scene 04")
    assert hass.states.get(entity).attributes["scene_paused"] is False


@pytest.mark.parametrize("include_brightness", [True, False])
async def test_scene_preset_durable_with_speed_and_optional_brightness(hass, installed, include_brightness):
    entry, writer, entity = installed
    await light(hass, entity, effect="Scene 18", brightness=128)
    await action(hass, entity, "set_scene_speed", speed=35)
    writer.reset_mock()
    await action(hass, entity, "save_preset", name="Festive chase", include_brightness=include_brightness)
    preset = hass.states.get(entity).attributes["saved_presets"][0]
    assert preset["scene_speed"] == 35 and preset["effect"] == "Scene 18"
    writer.write.assert_not_called()
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert hass.states.get(entity).attributes["saved_presets"][0] == preset
    await light(hass, entity, effect="Solid", hs_color=[0, 0], brightness=64)
    await light(hass, entity, "turn_off")
    await action(hass, entity, "apply_preset", preset_id=preset["id"])
    state = hass.states.get(entity)
    assert state.state == "on"
    assert state.attributes["effect"] == "Scene 18" and state.attributes["scene_speed"] == 35
    assert state.attributes["brightness"] == (128 if include_brightness else 64)
    assert state.attributes["active_preset_id"] == preset["id"]
    await action(hass, entity, "set_scene_speed", speed=36)
    assert hass.states.get(entity).attributes["active_preset_id"] is None


async def test_speed_failure_preserves_last_success_and_explicit_retry_recovers(hass, installed):
    _, writer, entity = installed
    await light(hass, entity, effect="Scene 58")
    before = hass.states.get(entity).attributes["remembered_state"]
    writer.write.side_effect = TimeoutError()
    with pytest.raises(HomeAssistantError):
        await action(hass, entity, "set_scene_speed", speed=12)
    state = hass.states.get(entity)
    assert state.state == "unknown" and state.attributes["remembered_state"] == before
    writer.write.side_effect = None
    writer.reset_mock()
    await action(hass, entity, "set_scene_speed", speed=12)
    assert writer.write.await_count == 3
    assert hass.states.get(entity).attributes["scene_speed"] == 12


async def test_invalid_scene_controls_do_not_write(hass, installed):
    _, writer, entity = installed
    for service, data in [("pause_scene", {"paused":True}), ("set_scene_speed", {"speed":30})]:
        with pytest.raises(ServiceValidationError):
            await action(hass, entity, service, **data)
    await light(hass, entity, effect="Scene 01")
    writer.reset_mock()
    for speed in [0, 101, True, 1.5, "12"]:
        with pytest.raises((HomeAssistantError, vol.Invalid)):
            await action(hass, entity, "set_scene_speed", speed=speed)
    for effect in ["Scene 00", "Scene 59", "Scene 1"]:
        with pytest.raises(HomeAssistantError):
            await light(hass, entity, effect=effect)
    writer.write.assert_not_called()


async def test_off_supersedes_scene_selection(hass, installed):
    _, writer, entity = installed
    started, release = asyncio.Event(), asyncio.Event()
    async def write(payload):
        if not started.is_set():
            started.set(); await release.wait()
    writer.write.side_effect = write
    pending = asyncio.create_task(light(hass, entity, effect="Scene 23"))
    await started.wait()
    off = asyncio.create_task(light(hass, entity, "turn_off"))
    for _ in range(30):
        await asyncio.sleep(0)
        if hass.states.get(entity).attributes["last_command"]["action"] == "turn_off": break
    release.set(); await asyncio.gather(pending, off)
    assert hass.states.get(entity).state == "off"
    assert writer.write.await_args.args[0] == protocol.power(False)


async def test_scene_speed_schema_rejects_damaged_storage(hass):
    from custom_components.hello_fairy.presets import validate_settings
    for speed in [0, 101, True, 1.5, "12"]:
        with pytest.raises(ServiceValidationError):
            validate_settings({"effect":"Scene 01", "scene_speed":speed})
