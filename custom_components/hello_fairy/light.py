"""One pattern-aware light; state reflects requested commands, not hardware readback."""
from homeassistant.components.light import (
    ATTR_BRIGHTNESS, ATTR_EFFECT, ATTR_HS_COLOR, ColorMode, LightEntity, LightEntityFeature,
)
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.restore_state import RestoreEntity

from . import protocol
from .const import DOMAIN, EFFECT_CHRISTMAS


async def async_setup_entry(hass, entry, async_add_entities):
    async_add_entities([HelloFairyLight(entry)])


class HelloFairyLight(LightEntity, RestoreEntity):
    _attr_has_entity_name = True
    _attr_name = None
    _attr_should_poll = False
    _attr_assumed_state = True
    _attr_supported_color_modes = {ColorMode.HS}
    _attr_supported_features = LightEntityFeature.EFFECT
    _attr_effect_list = ["Solid", EFFECT_CHRISTMAS]
    _attr_is_on = False
    _attr_brightness = 255
    _attr_hs_color = (0, 0)
    _attr_effect = "Solid"
    _attr_color_mode = ColorMode.HS

    def __init__(self, entry):
        self._entry = entry
        self._controller = entry.runtime_data
        self._attr_unique_id = f"{entry.unique_id}_light"
        self._attr_device_info = {
            "identifiers": {(DOMAIN, entry.unique_id)}, "name": "Hello Fairy",
            "manufacturer": "Hello Fairy", "model": "BMSL20 (experimental)",
        }

    async def async_added_to_hass(self):
        await super().async_added_to_hass()
        if (last := await self.async_get_last_state()) is not None:
            self._attr_brightness = last.attributes.get("brightness") or 255
            self._attr_hs_color = tuple(last.attributes.get("hs_color") or (0, 0))
            effect = last.attributes.get("effect", "Solid")
            self._attr_effect = effect if effect in self.effect_list else "Solid"
        # Do not power the device on as a side effect of HA startup.
        self._attr_is_on = False
        self._attr_color_mode = ColorMode.BRIGHTNESS if self.effect != "Solid" else ColorMode.HS

    async def async_turn_on(self, **kwargs):
        effect = kwargs.get(ATTR_EFFECT, self.effect)
        if ATTR_HS_COLOR in kwargs:
            effect = "Solid"
        if effect not in self.effect_list:
            raise HomeAssistantError("Unsupported Hello Fairy effect")
        level = kwargs.get(ATTR_BRIGHTNESS, self.brightness)
        hs = kwargs.get(ATTR_HS_COLOR, self.hs_color)
        percent = round(level * 100 / 255)
        if effect == EFFECT_CHRISTMAS:
            commands = ((protocol.brightness(percent),) if self.is_on and self.effect == effect
                        and ATTR_EFFECT not in kwargs else protocol.CHRISTMAS.commands(percent))
        else:
            commands = (protocol.power(True), protocol.static_color(
                round(hs[0]), round(hs[1] * 10), round(level * 1000 / 255)))
        try:
            completed = await self._controller.send(commands)
        except Exception as err:
            raise HomeAssistantError(f"Hello Fairy command failed: {err}") from err
        if completed:
            self._attr_is_on = True
            self._attr_brightness = level
            self._attr_hs_color = hs
            self._attr_effect = effect
            self._attr_color_mode = ColorMode.BRIGHTNESS if effect != "Solid" else ColorMode.HS
            self.async_write_ha_state()

    async def async_turn_off(self, **kwargs):
        try:
            completed = await self._controller.off()
        except Exception as err:
            raise HomeAssistantError(f"Hello Fairy off command failed: {err}") from err
        if completed:
            self._attr_is_on = False
            self.async_write_ha_state()
