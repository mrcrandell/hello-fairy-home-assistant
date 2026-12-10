"""Experimental Hello Fairy integration."""
from functools import partial

from homeassistant.const import Platform

from .const import CONF_ADDRESS, DOMAIN
from .controller import Controller
from .frontend import async_setup_frontend
from .presets import PresetStore
from .services import async_register_services
from .transport import connect


async def async_setup(hass, config):
    async_register_services(hass)
    return True


async def async_setup_entry(hass, entry):
    await async_setup_frontend(hass)
    presets = PresetStore(hass, entry.entry_id)
    await presets.async_load()
    hass.data.setdefault(DOMAIN, {})[entry.entry_id] = presets
    entry.runtime_data = Controller(partial(connect, hass, entry.data[CONF_ADDRESS]))
    await hass.config_entries.async_forward_entry_setups(entry, [Platform.LIGHT])
    return True


async def async_unload_entry(hass, entry):
    await entry.runtime_data.shutdown()
    unloaded = await hass.config_entries.async_unload_platforms(entry, [Platform.LIGHT])
    if unloaded:
        hass.data[DOMAIN].pop(entry.entry_id, None)
    return unloaded
