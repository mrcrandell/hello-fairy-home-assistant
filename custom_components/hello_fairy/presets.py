"""Named settings persisted through HA's storage helper, independently per device."""
import asyncio
from copy import deepcopy
import math
from uuid import uuid4

from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.core import CoreState
from homeassistant.helpers.storage import Store
from homeassistant.util.file import WriteError
from homeassistant.util.json import SerializationError

from .const import DOMAIN, EFFECT_CHRISTMAS, DEFAULT_SCENE_SPEED, scene_number
from .patterns import EFFECT_DIY, validate_pattern

MAX_PRESETS = 100


class DurableStore(Store):
    """Surface write errors that Store normally only logs.

    Keep HA's locking, JSON envelope and atomic file replacement. This protected
    hook is exercised against real HA storage in the integration tests.
    """

    async def _async_write_data(self, data):
        try:
            await super()._async_write_data(data)
        except (WriteError, SerializationError) as err:
            raise HomeAssistantError("Could not save presets; the library was left unchanged") from err


def validate_name(value):
    if not isinstance(value, str) or not 1 <= len(value.strip()) <= 60:
        raise ServiceValidationError("Preset name must contain 1–60 characters")
    return value.strip()


def validate_settings(settings):
    """Only expose known protocol capabilities, never arbitrary packets."""
    if not isinstance(settings, dict):
        raise ServiceValidationError("Invalid preset settings")
    if settings.get("effect") not in ("Solid", EFFECT_CHRISTMAS, EFFECT_DIY) and not scene_number(settings.get("effect")):
        raise ServiceValidationError("Unsupported preset pattern")
    value = {"effect": settings["effect"]}
    if value["effect"] == EFFECT_DIY:
        try:
            value["pattern"] = validate_pattern(settings.get("pattern"))
        except ValueError as err:
            raise ServiceValidationError(str(err)) from err
    if scene_number(value["effect"]):
        speed = settings.get("scene_speed", DEFAULT_SCENE_SPEED)
        if type(speed) is not int or not 1 <= speed <= 100:
            raise ServiceValidationError("Scene speed must be between 1 and 100")
        value["scene_speed"] = speed
    if value["effect"] == "Solid":
        hs = settings.get("hs_color")
        if (not isinstance(hs, (list, tuple)) or len(hs) != 2
            or any(isinstance(v, bool) or not isinstance(v, (int, float)) or not math.isfinite(v) for v in hs)
            or not 0 <= hs[0] <= 360 or not 0 <= hs[1] <= 100):
            raise ServiceValidationError("Invalid preset color")
        value["hs_color"] = list(hs)
    brightness = settings.get("brightness")
    if brightness is not None:
        if type(brightness) is not int or not 1 <= brightness <= 255:
            raise ServiceValidationError("Preset brightness must be between 1 and 255")
        value["brightness"] = brightness
    return value


class PresetStore:
    def __init__(self, hass, entry_id):
        self._hass = hass
        self._storage = DurableStore(hass, 1, f"{DOMAIN}.presets.{entry_id}", atomic_writes=True)
        self._items = []
        self._lock = asyncio.Lock()

    async def async_load(self):
        data = await self._storage.async_load()
        if data is None:
            return
        # Reject damaged/unsupported data instead of silently overwriting it.
        try:
            items = data["presets"]
            if not isinstance(items, list) or len(items) > MAX_PRESETS:
                raise ValueError("Invalid preset list")
            validated = []
            for item in items:
                if not isinstance(item["id"], str) or not item["id"]:
                    raise ValueError("Invalid preset ID")
                name = validate_name(item["name"])
                if any(p["id"] == item["id"] or p["name"].casefold() == name.casefold() for p in validated):
                    raise ValueError("Duplicate preset")
                validated.append({"id": item["id"], "name": name, **validate_settings(item)})
            self._items = validated
        except (KeyError, TypeError, ValueError, ServiceValidationError) as err:
            raise HomeAssistantError("Cannot load saved presets; stored data was left unchanged") from err

    def items(self):
        return deepcopy(self._items)

    def get(self, preset_id):
        for item in self._items:
            if item["id"] == preset_id:
                return deepcopy(item)
        raise ServiceValidationError("Preset no longer exists on this light")

    async def mutate(self, operation, *, preset_id=None, name=None, settings=None, expected_pattern=None):
        """Serialize durable writes; failed saves never publish a false success."""
        async with self._lock:
            if self._hass.state is CoreState.stopping:
                raise HomeAssistantError("Cannot edit presets while Home Assistant is stopping")
            items = self.items()
            if operation == "save":
                if len(items) >= MAX_PRESETS:
                    raise ServiceValidationError(f"A light can store at most {MAX_PRESETS} presets")
                preset_id = uuid4().hex
                item = {"id": preset_id, "name": validate_name(name), **validate_settings(settings)}
                items.append(item)
            else:
                item = next((p for p in items if p["id"] == preset_id), None)
                if item is None:
                    raise ServiceValidationError("Preset no longer exists on this light")
                if operation == "rename":
                    item["name"] = validate_name(name)
                elif operation == "edit_pattern":
                    if item["effect"] != EFFECT_DIY or item["pattern"] != expected_pattern:
                        raise ServiceValidationError("Pattern changed in another client; reopen it before saving")
                    replacement = {"id": item["id"], "name": validate_name(name), **validate_settings(settings)}
                    items[items.index(item)] = replacement
                elif operation == "replace":
                    replacement = {"id": item["id"], "name": item["name"], **validate_settings(settings)}
                    items[items.index(item)] = replacement
                elif operation == "delete":
                    items.remove(item)
                else:
                    raise ServiceValidationError("Unsupported preset operation")
            names = [p["name"].casefold() for p in items]
            if len(names) != len(set(names)):
                raise ServiceValidationError("A preset with that name already exists on this light")
            try:
                await self._storage.async_save({"presets": items})
            except OSError as err:
                raise HomeAssistantError("Could not save presets; the library was left unchanged") from err
            self._items = items
            return preset_id
