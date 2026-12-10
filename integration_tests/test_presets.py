"""Real HA entity actions and durable storage, with Bluetooth mocked."""
import asyncio
from copy import deepcopy
from unittest.mock import AsyncMock, patch

import pytest
from homeassistant.core import Context
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError, Unauthorized
from homeassistant.util.file import WriteError

from custom_components.hello_fairy.const import DOMAIN


async def action(hass, entity, service, **data):
    await hass.services.async_call(DOMAIN, service, {"entity_id": entity, **data}, blocking=True)


async def light(hass, entity, service="turn_on", **data):
    await hass.services.async_call("light", service, {"entity_id": entity, **data}, blocking=True)


def presets(hass, entity):
    return hass.states.get(entity).attributes["saved_presets"]


async def test_save_rename_delete_are_durable_and_do_not_write_bluetooth(hass, installed):
    entry, writer, entity = installed
    await light(hass, entity, hs_color=[12, 80], brightness=128)
    await light(hass, entity, "turn_off")
    before = deepcopy(dict(hass.states.get(entity).attributes))
    writer.reset_mock()
    await action(hass, entity, "save_preset", name="  Evening glow  ")
    saved = presets(hass, entity)[0]
    assert saved == {"id": saved["id"], "name": "Evening glow", "effect": "Solid", "hs_color": [12, 80], "brightness": 128}
    await action(hass, entity, "rename_preset", preset_id=saved["id"], name="Our orange")
    assert presets(hass, entity)[0]["id"] == saved["id"]
    assert presets(hass, entity)[0]["name"] == "Our orange"
    assert hass.states.get(entity).state == "off"
    assert hass.states.get(entity).attributes["remembered_state"] == before["remembered_state"]
    assert hass.states.get(entity).attributes["last_command"] == before["last_command"]
    writer.write.assert_not_called()
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert presets(hass, entity)[0]["name"] == "Our orange"
    await action(hass, entity, "delete_preset", preset_id=saved["id"])
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert presets(hass, entity) == []
    writer.write.assert_not_called()


@pytest.mark.parametrize("include_brightness", [False, True])
async def test_apply_color_from_off_respects_brightness_option(hass, installed, include_brightness):
    _, writer, entity = installed
    await light(hass, entity, hs_color=[240, 70], brightness=128)
    await action(hass, entity, "save_preset", name="Blue", include_brightness=include_brightness)
    saved = presets(hass, entity)[0]
    await light(hass, entity, hs_color=[0, 0], brightness=64)
    await light(hass, entity, "turn_off")
    await action(hass, entity, "apply_preset", preset_id=saved["id"])
    state = hass.states.get(entity)
    assert state.state == "on"
    assert state.attributes["hs_color"] == (240, 70)
    assert state.attributes["brightness"] == (128 if include_brightness else 64)
    assert state.attributes["active_preset_id"] == saved["id"]


async def test_replace_keeps_id_and_name_then_applies_pattern(hass, installed):
    _, writer, entity = installed
    await action(hass, entity, "save_preset", name="Holiday")
    saved = presets(hass, entity)[0]
    await light(hass, entity, effect="Christmas Red & White", brightness=64)
    writer.reset_mock()
    await action(hass, entity, "replace_preset", preset_id=saved["id"], include_brightness=False)
    assert presets(hass, entity) == [{"id": saved["id"], "name": "Holiday", "effect": "Christmas Red & White"}]
    writer.write.assert_not_called()
    await light(hass, entity, "turn_off")
    await action(hass, entity, "apply_preset", preset_id=saved["id"])
    state = hass.states.get(entity)
    assert state.state == "on"
    assert state.attributes["effect"] == "Christmas Red & White"
    assert state.attributes["brightness"] == 64
    await action(hass, entity, "delete_preset", preset_id=saved["id"])
    assert hass.states.get(entity).attributes["effect"] == "Christmas Red & White"
    with pytest.raises(ServiceValidationError, match="no longer exists"):
        await action(hass, entity, "apply_preset", preset_id=saved["id"])


async def test_validation_duplicate_and_missing_ids_do_not_change_library(hass, installed):
    _, writer, entity = installed
    await action(hass, entity, "save_preset", name="Favorite")
    saved = deepcopy(presets(hass, entity))
    for name in ["  ", "x" * 61, " favorite "]:
        with pytest.raises(ServiceValidationError):
            await action(hass, entity, "save_preset", name=name)
    for service in ["apply_preset", "delete_preset", "replace_preset", "rename_preset"]:
        with pytest.raises(ServiceValidationError):
            await action(hass, entity, service, preset_id="missing", **({"name": "New"} if service == "rename_preset" else {}))
    assert presets(hass, entity) == saved
    writer.write.assert_not_called()


async def test_failed_disk_write_does_not_publish_or_mutate(hass, installed):
    entry, writer, entity = installed
    store = hass.data[DOMAIN][entry.entry_id]
    # Exercise HA Store's real error handling, which normally swallows WriteError.
    with patch("homeassistant.helpers.storage.Store._async_write_data", new=AsyncMock(side_effect=WriteError("disk full"))):
        with pytest.raises(HomeAssistantError):
            await action(hass, entity, "save_preset", name="Not saved")
    assert store.items() == []
    assert presets(hass, entity) == []
    assert hass.states.get(entity).state == "off"
    writer.write.assert_not_called()


async def test_concurrent_saves_do_not_lose_updates(hass, installed):
    _, writer, entity = installed
    await asyncio.gather(action(hass, entity, "save_preset", name="One"), action(hass, entity, "save_preset", name="Two"))
    assert {p["name"] for p in presets(hass, entity)} == {"One", "Two"}
    writer.write.assert_not_called()


async def test_pending_or_unknown_state_cannot_be_saved(hass, installed):
    _, writer, entity = installed
    writer.write.side_effect = OSError("lost")
    with pytest.raises(HomeAssistantError):
        await light(hass, entity, hs_color=[0, 100])
    with pytest.raises(ServiceValidationError, match="successful"):
        await action(hass, entity, "save_preset", name="Unknown")
    assert presets(hass, entity) == []


async def test_entity_permissions_apply_to_preset_actions(hass, installed, hass_read_only_user):
    _, writer, entity = installed
    with pytest.raises(Unauthorized):
        await hass.services.async_call(DOMAIN, "save_preset", {"entity_id": entity, "name": "Denied"},
            blocking=True, context=Context(user_id=hass_read_only_user.id))
    assert presets(hass, entity) == []


async def test_pending_upload_cannot_be_saved(hass, installed):
    _, writer, entity = installed
    started, release = asyncio.Event(), asyncio.Event()
    async def write(packet):
        started.set()
        await release.wait()
    writer.write.side_effect = write
    upload = asyncio.create_task(light(hass, entity, effect="Christmas Red & White"))
    await asyncio.wait_for(started.wait(), 5)
    try:
        with pytest.raises(ServiceValidationError, match="successful"):
            await action(hass, entity, "save_preset", name="Partial")
    finally:
        release.set()
        await upload
    assert presets(hass, entity) == []


async def test_concurrent_duplicate_names_create_only_one_preset(hass, installed):
    _, writer, entity = installed
    results = await asyncio.gather(action(hass, entity, "save_preset", name="Same"),
        action(hass, entity, "save_preset", name=" same "), return_exceptions=True)
    assert sum(isinstance(r, ServiceValidationError) for r in results) == 1
    assert len(presets(hass, entity)) == 1
    writer.write.assert_not_called()


async def test_per_entry_storage_isolation_and_corrupt_schema_protection(hass):
    from custom_components.hello_fairy.presets import PresetStore
    first, second = PresetStore(hass, "one"), PresetStore(hass, "two")
    await first.async_load()
    await first.mutate("save", name="One", settings={"effect":"Solid", "hs_color":[0,0]})
    await second.async_load()
    assert second.items() == []
    reloaded = PresetStore(hass, "one")
    await reloaded.async_load()
    assert reloaded.items() == first.items()
    with patch.object(second._storage, "async_load", new=AsyncMock(return_value={"presets":[{"id":"bad", "name":"Bad", "effect":"Raw packets"}]})), patch.object(second._storage, "async_save", new=AsyncMock()) as save:
        with pytest.raises(HomeAssistantError, match="stored data was left unchanged"):
            await second.async_load()
        save.assert_not_called()


async def test_download_redacts_preset_names(hass, installed):
    from custom_components.hello_fairy.diagnostics import async_get_config_entry_diagnostics
    entry, _, entity = installed
    await action(hass, entity, "save_preset", name="Private family name")
    report = await async_get_config_entry_diagnostics(hass, entry)
    assert report["entities"][0]["attributes"]["saved_presets"][0]["name"] == "**REDACTED**"
    assert presets(hass, entity)[0]["name"] == "Private family name"
