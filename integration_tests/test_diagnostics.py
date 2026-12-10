"""Downloaded evidence redacts identities without mutating local HA attributes."""
import json

from homeassistant.core import Context
from homeassistant.exceptions import HomeAssistantError
import pytest

from custom_components.hello_fairy.diagnostics import async_get_config_entry_diagnostics


async def test_download_redacts_context_and_ble_address(hass, installed, hass_admin_user):
    entry, writer, entity_id = installed
    writer.write.side_effect = OSError(f"Cannot reach {entry.unique_id.lower()}")
    with pytest.raises(HomeAssistantError):
        await hass.services.async_call("light", "turn_on", {"entity_id": entity_id},
                                       blocking=True, context=Context(user_id=hass_admin_user.id))
    state = hass.states.get(entity_id)
    record = state.attributes["last_command"]
    exported = await async_get_config_entry_diagnostics(hass, entry)
    serialized = json.dumps(exported)
    for value in [entry.unique_id.lower(), hass_admin_user.id, record["context"]["id"]]:
        assert value not in serialized
    assert record["context"]["user_id"] == hass_admin_user.id
    assert exported["entities"][0]["attributes"]["last_command"]["result"] == "failed"
