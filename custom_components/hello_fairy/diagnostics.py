"""Download command evidence without controller addresses or user/context IDs."""
from copy import deepcopy

from homeassistant.helpers import entity_registry as er


async def async_get_config_entry_diagnostics(hass, entry):
    states = []
    for entity in er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id):
        if (state := hass.states.get(entity.entity_id)) is None:
            continue
        attributes = deepcopy(dict(state.attributes))
        for preset in attributes.get("saved_presets", []):
            preset["name"] = "**REDACTED**"
        for record in [attributes.get("last_command"), *attributes.get("recent_commands", [])]:
            if isinstance(record, dict):
                record["context"] = "**REDACTED**"
                if record.get("error"):
                    record["error"] = _redact_error(record["error"], entry)
        if attributes.get("last_command_error"):
            attributes["last_command_error"] = _redact_error(attributes["last_command_error"], entry)
        states.append({"state": state.state, "attributes": attributes})
    return {"physical_state_readback": False, "entities": states}


def _redact_error(error, entry):
    value = str(error)
    address = entry.data.get("address", "")
    if address:
        # BLE errors may spell an address in either case.
        import re
        value = re.sub(re.escape(address), "**REDACTED**", value, flags=re.IGNORECASE)
    return value
