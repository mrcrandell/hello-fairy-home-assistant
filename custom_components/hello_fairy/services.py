"""Entity-targeted actions share HA's normal entity permission checks."""
import voluptuous as vol

from homeassistant.helpers import config_validation as cv, service

from .const import DOMAIN


def async_register_services(hass):
    common = {vol.Required("preset_id"): cv.string}
    schemas = {
        "save_preset": {vol.Required("name"): cv.string,
                        vol.Optional("include_brightness", default=True): cv.boolean},
        "rename_preset": {**common, vol.Required("name"): cv.string},
        "replace_preset": {**common, vol.Optional("include_brightness", default=True): cv.boolean},
        "apply_preset": common,
        "delete_preset": common,
    }
    for name, schema in schemas.items():
        service.async_register_platform_entity_service(
            hass, DOMAIN, name, entity_domain="light", schema=schema, func=f"async_{name}",
        )
