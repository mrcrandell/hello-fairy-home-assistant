"""Real HA service/lifecycle tests; no Bluetooth, network, or household config."""
from contextlib import asynccontextmanager
from unittest.mock import AsyncMock, patch
from pathlib import Path

import custom_components
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

pytest_plugins = ["pytest_homeassistant_custom_component"]
# The fixture package also ships sample custom components. Include this checkout.
custom_components.__path__.insert(0, str(Path(__file__).resolve().parents[1] / "custom_components"))


@pytest.fixture
async def installed(hass, enable_custom_integrations):
    from custom_components.hello_fairy.controller import Controller

    writer = AsyncMock()
    await hass.config.async_update(time_zone="UTC")

    @asynccontextmanager
    async def connect():
        yield writer

    entry = MockConfigEntry(domain="hello_fairy", unique_id="AA:BB:CC:DD:EE:FF",
                            data={"address": "AA:BB:CC:DD:EE:FF"}, title="Test String")
    entry.add_to_hass(hass)
    from homeassistant.setup import async_process_deps_reqs

    async def dependencies(hass, config, integration):
        if integration.domain == "hello_fairy":
            return
        return await async_process_deps_reqs(hass, config, integration)
    with (
        patch("custom_components.hello_fairy.async_setup_frontend", new=AsyncMock()),
        patch("custom_components.hello_fairy.Controller", side_effect=lambda *_: Controller(connect, pacing=0)),
        patch("homeassistant.setup.async_process_deps_reqs", side_effect=dependencies),
    ):
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
        await hass.async_start()
        from homeassistant.helpers import entity_registry as er
        entity_id = er.async_get(hass).async_get_entity_id("light", "hello_fairy", f"{entry.unique_id}_light")
        assert entity_id
        yield entry, writer, entity_id
