"""Serve the bundled dashboard card without copying assets to household config."""
import asyncio
from pathlib import Path

from homeassistant.components.http import StaticPathConfig


async def async_setup_frontend(hass):
    """Register the asset directory once per HA process, including entry reloads."""
    key = "hello_fairy_frontend_registered"
    lock = hass.data.setdefault("hello_fairy_frontend_lock", asyncio.Lock())
    async with lock:
        if hass.data.get(key):
            return
        await hass.http.async_register_static_paths([
            StaticPathConfig(
                "/hello_fairy_static",
                str(Path(__file__).parent / "frontend"),
                False,
            )
        ])
        hass.data[key] = True
