"""Experimental Hello Fairy integration."""
from functools import partial

from homeassistant.const import Platform

from .const import CONF_ADDRESS
from .controller import Controller
from .frontend import async_setup_frontend
from .transport import connect


async def async_setup_entry(hass, entry):
    await async_setup_frontend(hass)
    entry.runtime_data = Controller(partial(connect, hass, entry.data[CONF_ADDRESS]))
    await hass.config_entries.async_forward_entry_setups(entry, [Platform.LIGHT])
    return True


async def async_unload_entry(hass, entry):
    await entry.runtime_data.shutdown()
    return await hass.config_entries.async_unload_platforms(entry, [Platform.LIGHT])
