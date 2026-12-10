"""Exercise real HA services, automation timers, restore and competing requests."""
import asyncio
from datetime import datetime, timedelta, timezone
from unittest.mock import patch

import pytest
from homeassistant.core import Context, State
from homeassistant.exceptions import HomeAssistantError
from homeassistant.setup import async_setup_component
from pytest_homeassistant_custom_component.common import async_fire_time_changed, mock_restore_cache


async def call(hass, entity_id, service, **data):
    await hass.services.async_call("light", service, {"entity_id": entity_id, **data}, blocking=True)


async def test_explicit_off_reaches_device_even_if_already_off(hass, installed):
    _, writer, entity_id = installed
    assert hass.states.get(entity_id).state == "off"
    await call(hass, entity_id, "turn_off")
    assert writer.write.await_count == 2
    state = hass.states.get(entity_id)
    assert state.attributes["last_command"]["result"] == "completed"
    assert state.attributes["last_command"]["physical_state_confirmed"] is False


@pytest.mark.parametrize("initial_on", [False, True])
async def test_nightly_automation_off_preserves_context(hass, installed, freezer, initial_on):
    _, writer, entity_id = installed
    if initial_on:
        await call(hass, entity_id, "turn_on", hs_color=[0, 0])
        writer.reset_mock()
    freezer.move_to("2026-12-10T22:59:50+00:00")
    assert await async_setup_component(hass, "automation", {"automation": [{
        "id": "nightly_test", "alias": "Nightly Test",
        "triggers": [{"trigger": "time", "at": "23:00:00"}],
        "actions": [{"action": "light.turn_off", "target": {"entity_id": entity_id}}],
    }]})
    await hass.async_block_till_done()
    freezer.tick(timedelta(seconds=11))
    async_fire_time_changed(hass, datetime.now(timezone.utc))
    await hass.async_block_till_done()
    assert writer.write.await_count == 2
    state = hass.states.get(entity_id)
    automation = hass.states.get("automation.nightly_test")
    assert state.state == "off"
    assert state.context.id == automation.context.id
    assert state.attributes["last_command"]["context"]["id"] == automation.context.id
    await hass.services.async_call("automation", "turn_off", {
        "entity_id": "automation.nightly_test"}, blocking=True)


async def test_long_upload_keeps_original_user_context(hass, installed, freezer, hass_admin_user):
    _, writer, entity_id = installed
    context = Context(user_id=hass_admin_user.id)

    async def write(payload):
        if writer.write.await_count == 1:
            freezer.tick(timedelta(seconds=6))

    writer.write.side_effect = write
    await hass.services.async_call("light", "turn_on", {
        "entity_id": entity_id, "effect": "Christmas Red & White", "brightness": 128,
    }, blocking=True, context=context)
    state = hass.states.get(entity_id)
    assert state.context.id == context.id
    command = state.attributes["last_command"]
    assert command["context"]["user_id"] == hass_admin_user.id
    assert command["result"] == "completed"
    assert command["finished_at"] > command["started_at"]


async def test_failure_unknown_and_next_command_recovers(hass, installed):
    _, writer, entity_id = installed
    writer.write.side_effect = TimeoutError()
    with pytest.raises(HomeAssistantError):
        await call(hass, entity_id, "turn_on", hs_color=[120, 100])
    state = hass.states.get(entity_id)
    assert state.state == "unknown"
    assert state.attributes["last_command"]["result"] == "failed"
    assert state.attributes["last_command_error"] == "TimeoutError"
    writer.write.side_effect = None
    await call(hass, entity_id, "turn_on", hs_color=[240, 100])
    state = hass.states.get(entity_id)
    assert state.state == "on"
    assert state.attributes["last_command_error"] is None


async def test_off_supersedes_upload_with_correct_context(hass, installed):
    _, writer, entity_id = installed
    started, release = asyncio.Event(), asyncio.Event()

    async def write(payload):
        if not started.is_set():
            started.set()
            await release.wait()

    writer.write.side_effect = write
    upload = asyncio.create_task(call(hass, entity_id, "turn_on", effect="Christmas Red & White"))
    await asyncio.wait_for(started.wait(), 5)
    context = Context()
    off = asyncio.create_task(hass.services.async_call("light", "turn_off", {
        "entity_id": entity_id}, blocking=True, context=context))
    # Let HA dispatch the new request while the first write is still in flight.
    for _ in range(30):
        await asyncio.sleep(0)
        if hass.states.get(entity_id).attributes["last_command"]["action"] == "turn_off":
            break
    assert hass.states.get(entity_id).attributes["last_command"]["action"] == "turn_off"
    release.set()
    await asyncio.gather(upload, off)
    state = hass.states.get(entity_id)
    assert state.state == "off"
    assert state.context.id == context.id
    assert [r["result"] for r in state.attributes["recent_commands"]] == ["superseded", "completed"]


async def test_unload_cancels_active_command(hass, installed):
    entry, writer, entity_id = installed
    controller = entry.runtime_data
    started = asyncio.Event()

    async def write(payload):
        started.set()
        await asyncio.Event().wait()

    writer.write.side_effect = write
    upload = asyncio.create_task(call(hass, entity_id, "turn_on", effect="Christmas Red & White"))
    await asyncio.wait_for(started.wait(), 5)
    assert await hass.config_entries.async_unload(entry.entry_id)
    await asyncio.gather(upload, return_exceptions=True)
    assert controller._closed
    assert not controller._tasks


async def test_reload_restores_pattern_level_and_diagnostics_without_writes(hass, installed):
    entry, writer, entity_id = installed
    await call(hass, entity_id, "turn_on", effect="Christmas Red & White", brightness=64)
    saved = hass.states.get(entity_id)
    assert await hass.config_entries.async_unload(entry.entry_id)
    mock_restore_cache(hass, [saved])
    writer.reset_mock()
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    restored = hass.states.get(entity_id)
    assert restored.state == "on"
    assert restored.attributes["brightness"] == 64
    assert restored.attributes["effect"] == "Christmas Red & White"
    assert restored.attributes["last_command"] == saved.attributes["last_command"]
    writer.write.assert_not_called()


async def test_pending_restore_is_unknown_and_interrupted_without_writes(hass, installed):
    entry, writer, entity_id = installed
    await call(hass, entity_id, "turn_on", hs_color=[0, 100])
    attrs = dict(hass.states.get(entity_id).attributes)
    attrs["last_command"] = {**attrs["last_command"], "result": "pending", "finished_at": None}
    assert await hass.config_entries.async_unload(entry.entry_id)
    mock_restore_cache(hass, [State(entity_id, "on", attrs)])
    writer.reset_mock()
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    restored = hass.states.get(entity_id)
    assert restored.state == "unknown"
    assert restored.attributes["last_command"]["result"] == "interrupted"
    assert restored.attributes["remembered_state"]["on"] is True
    writer.write.assert_not_called()


async def wait_for_request(hass, entity_id, predicate):
    async def wait():
        while not predicate(hass.states.get(entity_id).attributes["last_command"]):
            await asyncio.sleep(0)
    await asyncio.wait_for(wait(), 5)


async def test_brightness_interrupting_reupload_resends_every_pixel(hass, installed):
    from custom_components.hello_fairy import protocol
    _, writer, entity_id = installed
    await call(hass, entity_id, "turn_on", effect="Christmas Red & White")
    writer.reset_mock()
    started, release = asyncio.Event(), asyncio.Event()

    async def write(payload):
        if not started.is_set():
            started.set()
            await release.wait()

    writer.write.side_effect = write
    upload = asyncio.create_task(call(hass, entity_id, "turn_on", effect="Christmas Red & White"))
    await asyncio.wait_for(started.wait(), 5)
    brightness = asyncio.create_task(call(hass, entity_id, "turn_on", brightness=128))
    await wait_for_request(hass, entity_id, lambda r: r["requested"].get("brightness") == 128)
    release.set()
    await asyncio.gather(upload, brightness)
    frames = [c.args[0] for c in writer.write.await_args_list]
    assert frames[1:] == list(protocol.CHRISTMAS.commands(50))
    assert hass.states.get(entity_id).attributes["brightness"] == 128


async def test_older_failure_cannot_erase_newer_color_or_error_state(hass, installed):
    _, writer, entity_id = installed
    started, release = asyncio.Event(), asyncio.Event()

    async def write(payload):
        if not started.is_set():
            started.set()
            await release.wait()
            raise OSError("old request lost connection")

    writer.write.side_effect = write
    older = asyncio.create_task(call(hass, entity_id, "turn_on", hs_color=[0, 100]))
    await asyncio.wait_for(started.wait(), 5)
    newer = asyncio.create_task(call(hass, entity_id, "turn_on", hs_color=[240, 100]))
    await wait_for_request(hass, entity_id, lambda r: r["requested"].get("hs_color") == [240, 100])
    release.set()
    results = await asyncio.gather(older, newer, return_exceptions=True)
    assert isinstance(results[0], HomeAssistantError)
    assert results[1] is None
    state = hass.states.get(entity_id)
    assert state.state == "on"
    assert state.attributes["hs_color"] == (240, 100)
    assert state.attributes["last_command_error"] is None
    assert [r["result"] for r in state.attributes["recent_commands"]] == ["failed", "completed"]
