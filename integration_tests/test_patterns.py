"""DIY library, permission-aware HA actions, transactions and restart recovery."""
import asyncio
from copy import deepcopy
from unittest.mock import AsyncMock, patch

import pytest
import voluptuous as vol
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.exceptions import Unauthorized
from homeassistant.core import Context
from homeassistant.util.file import WriteError

from custom_components.hello_fairy import patterns, protocol
from custom_components.hello_fairy.const import DOMAIN

async def action(hass, entity, service, **data):
    await hass.services.async_call(DOMAIN,service,{"entity_id":entity,**data},blocking=True)

async def light(hass,entity,service="turn_on",**data):
    await hass.services.async_call("light",service,{"entity_id":entity,**data},blocking=True)

def presets(hass,entity):
    return hass.states.get(entity).attributes["saved_presets"]


def pattern(**changes):
    return {"version": 1, "pixels": [0, 255, 60, 120, 30] * 10,
            "motion": "still", "speed": 40, **changes}


async def save(hass, entity, **data):
    await action(hass, entity, "save_pattern", name="Our pattern", pattern=pattern(), **data)
    return presets(hass, entity)[-1]


async def test_save_edit_conflict_delete_and_reload_never_write_bluetooth(hass, installed):
    entry, writer, entity = installed
    saved = await save(hass, entity)
    before = hass.states.get(entity).attributes["remembered_state"]
    updated = pattern(motion="cycle_right", speed=30)
    await action(hass, entity, "save_pattern", name="Our edited pattern", pattern=updated,
                 preset_id=saved["id"], expected_pattern=saved["pattern"])
    with pytest.raises(ServiceValidationError, match="changed"):
        await action(hass, entity, "save_pattern", name="Stale", pattern=pattern(),
                     preset_id=saved["id"], expected_pattern=saved["pattern"])
    assert presets(hass, entity)[0]["name"] == "Our edited pattern"
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert presets(hass, entity)[0]["pattern"] == updated
    assert hass.states.get(entity).attributes["remembered_state"] == before
    await action(hass, entity, "delete_preset", preset_id=saved["id"])
    assert presets(hass, entity) == []
    writer.write.assert_not_called()


@pytest.mark.parametrize("motion", list(patterns.MOTIONS))
async def test_apply_each_mode_from_off_uploads_exact_bulbs_and_context(hass, installed, motion):
    _, writer, entity = installed
    p = pattern(motion=motion)
    await action(hass, entity, "save_pattern", name="Custom", pattern=p)
    saved = presets(hass, entity)[0]
    writer.reset_mock()
    await action(hass, entity, "apply_preset", preset_id=saved["id"])
    packets = [c.args[0] for c in writer.write.await_args_list]
    assert len(packets) == 55
    assert packets[0:2] == [protocol.power(True), bytes.fromhex("AA D0 04 00 64 64 00 BB")]
    assert packets[2:52] == [protocol.pixel(i,c) for i,c in enumerate(p["pixels"])]
    assert packets[52] == bytes((0xAA,0xD0,4,patterns.MOTIONS[motion],100,100 if motion == "still" else 40,1,0xBB))
    s = hass.states.get(entity)
    assert s.state == "on" and s.attributes["active_preset_id"] == saved["id"]
    assert s.attributes["diy_pattern"] == p


async def test_off_reload_brightness_and_speed_zero_preserve_pattern(hass, installed):
    entry, writer, entity = installed
    p = pattern(motion="cycle_left")
    await action(hass, entity, "save_pattern", name="Custom", pattern=p)
    saved = presets(hass, entity)[0]
    await action(hass, entity, "apply_preset", preset_id=saved["id"])
    await action(hass, entity, "pause_scene", paused=True)
    before = deepcopy(hass.states.get(entity).attributes["remembered_state"])
    writer.reset_mock()
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    writer.write.assert_not_called()
    assert hass.states.get(entity).attributes["remembered_state"] == before
    await light(hass, entity, brightness=128)
    assert writer.write.await_args.args[0] == protocol.playback(True)
    assert hass.states.get(entity).attributes["scene_paused"] is True
    writer.reset_mock()
    await light(hass, entity, brightness=64)
    assert [c.args[0] for c in writer.write.await_args_list] == [protocol.brightness(25)]
    await action(hass, entity, "set_pattern_speed", speed=0)
    assert protocol.diy_context(False,25,100,0) in [c.args[0] for c in writer.write.await_args_list]
    s = hass.states.get(entity)
    assert s.attributes["diy_pattern"]["motion"] == "cycle_left"
    assert s.attributes["diy_pattern"]["speed"] == 0
    await light(hass, entity, "turn_off")
    await action(hass, entity, "delete_preset", preset_id=saved["id"])
    await light(hass, entity)
    assert hass.states.get(entity).attributes["diy_pattern"]["speed"] == 0
    assert hass.states.get(entity).attributes["scene_paused"] is False


@pytest.mark.parametrize("invalid", [pattern(pixels=[0]*49),pattern(pixels=[254]*50),
    pattern(pixels=[True]*50),pattern(speed=True),pattern(speed=101),
    pattern(motion="frames"),pattern(version=True),pattern(frames=[]),pattern(palette=[255,255])])
async def test_invalid_patterns_never_change_store_or_hardware(hass, installed, invalid):
    _, writer, entity = installed
    with pytest.raises((vol.Invalid,HomeAssistantError)):
        await action(hass, entity, "save_pattern", name="Invalid", pattern=invalid)
    assert presets(hass,entity) == []
    writer.write.assert_not_called()


async def test_disk_failure_does_not_publish_edit(hass,installed):
    _, writer, entity = installed
    saved=await save(hass,entity)
    with patch("homeassistant.helpers.storage.Store._async_write_data",new=AsyncMock(side_effect=WriteError("disk full"))):
        with pytest.raises(HomeAssistantError):
            await action(hass,entity,"save_pattern",name="Changed",pattern=pattern(speed=10),preset_id=saved["id"],expected_pattern=saved["pattern"])
    assert presets(hass,entity)==[saved]
    writer.write.assert_not_called()


async def test_partial_upload_failure_preserves_last_success_and_retry_reuploads(hass,installed):
    _, writer, entity=installed
    saved=await save(hass,entity)
    await light(hass,entity,effect="Christmas Red & White")
    before=deepcopy(hass.states.get(entity).attributes["remembered_state"])
    count=0
    async def fail(payload):
        nonlocal count
        count+=1
        if count==12: raise OSError("link lost")
    writer.write.side_effect=fail
    with pytest.raises(HomeAssistantError):
        await action(hass,entity,"apply_preset",preset_id=saved["id"])
    assert hass.states.get(entity).state=="unknown"
    assert hass.states.get(entity).attributes["remembered_state"]==before
    writer.write.side_effect=None;writer.reset_mock()
    await action(hass,entity,"apply_preset",preset_id=saved["id"])
    assert writer.write.await_count==55


async def test_off_supersedes_pattern_upload(hass,installed):
    _, writer, entity=installed
    saved=await save(hass,entity)
    entered=asyncio.Event(); release=asyncio.Event()
    async def stall(payload):
        if payload[:2]==bytes.fromhex("AA DA"):
            entered.set();await release.wait()
    writer.write.side_effect=stall
    uploading=asyncio.create_task(action(hass,entity,"apply_preset",preset_id=saved["id"]))
    await entered.wait()
    off=asyncio.create_task(light(hass,entity,"turn_off"));await asyncio.sleep(0)
    release.set();await asyncio.gather(uploading,off)
    assert hass.states.get(entity).state=="off"
    assert hass.states.get(entity).attributes["last_command"]["action"]=="turn_off"


async def test_concurrent_edits_cannot_silently_overwrite_each_other(hass,installed):
    _, writer, entity=installed
    saved=await save(hass,entity)
    results=await asyncio.gather(*[
        action(hass,entity,"save_pattern",name="Edited",pattern=pattern(speed=speed),
               preset_id=saved["id"],expected_pattern=saved["pattern"])
        for speed in (20,80)],return_exceptions=True)
    assert sum(isinstance(r,ServiceValidationError) for r in results)==1
    assert presets(hass,entity)[0]["pattern"]["speed"] in (20,80)
    writer.write.assert_not_called()


async def test_diy_actions_require_entity_control_permissions(hass,installed,hass_read_only_user):
    _, writer, entity=installed
    with pytest.raises(Unauthorized):
        await hass.services.async_call(DOMAIN,"save_pattern",{"entity_id":entity,"name":"Denied","pattern":pattern()},
                                       blocking=True,context=Context(user_id=hass_read_only_user.id))
    assert presets(hass,entity)==[]
    writer.write.assert_not_called()


async def test_invalid_speed_adjustments_never_write(hass,installed):
    _, writer, entity=installed
    saved=await save(hass,entity)
    await action(hass,entity,"apply_preset",preset_id=saved["id"])
    writer.reset_mock()
    for speed in (-1,101,True,1.5,"2"):
        with pytest.raises((vol.Invalid,HomeAssistantError)):
            await action(hass,entity,"set_pattern_speed",speed=speed)
    writer.write.assert_not_called()
