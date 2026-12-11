"""Entity-targeted actions share HA's normal entity permission checks."""
import voluptuous as vol

from homeassistant.helpers import config_validation as cv, service

from .const import DOMAIN
from .patterns import validate_pattern


def scene_speed(value):
    if type(value) is not int or not 1 <= value <= 100:
        raise vol.Invalid("Scene speed must be an integer between 1 and 100")
    return value


def pattern_data(value):
    try:
        return validate_pattern(value)
    except ValueError as err:
        raise vol.Invalid(str(err)) from err


def pattern_speed(value):
    if type(value) is not int or not 0 <= value <= 100:
        raise vol.Invalid("Pattern speed must be an integer between 0 and 100")
    return value


def async_register_services(hass):
    common = {vol.Required("preset_id"): cv.string}
    schemas = {
        "save_preset": {vol.Required("name"): cv.string,
                        vol.Optional("include_brightness", default=True): cv.boolean},
        "rename_preset": {**common, vol.Required("name"): cv.string},
        "replace_preset": {**common, vol.Optional("include_brightness", default=True): cv.boolean},
        "apply_preset": common,
        "delete_preset": common,
        "set_scene_speed": {vol.Required("speed"): scene_speed},
        "pause_scene": {vol.Required("paused"): cv.boolean},
        "save_pattern": {vol.Required("name"): cv.string, vol.Required("pattern"): pattern_data,
                         vol.Optional("preset_id"): cv.string,
                         vol.Optional("expected_pattern"): pattern_data,
                         vol.Optional("brightness"): vol.All(cv.positive_int, vol.Range(min=1, max=255))},
        "set_pattern_speed": {vol.Required("speed"): pattern_speed},
    }
    for name, schema in schemas.items():
        service.async_register_platform_entity_service(
            hass, DOMAIN, name, entity_domain="light", schema=schema, func=f"async_{name}",
        )
