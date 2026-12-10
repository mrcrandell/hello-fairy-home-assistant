"""Verify asset registration across concurrent setup, reload, and failure."""
import asyncio
import importlib.util
import sys
import types
import unittest
from pathlib import Path
from unittest.mock import AsyncMock, patch

http = types.ModuleType("homeassistant.components.http")
http.StaticPathConfig = lambda url, path, cache: types.SimpleNamespace(
    url_path=url, path=path, cache_headers=cache)
spec = importlib.util.spec_from_file_location(
    "hf_frontend_test", Path(__file__).resolve().parents[1] /
    "custom_components/hello_fairy/frontend.py")
frontend = importlib.util.module_from_spec(spec)
with patch.dict(sys.modules, {
    "homeassistant": types.ModuleType("homeassistant"),
    "homeassistant.components": types.ModuleType("homeassistant.components"),
    "homeassistant.components.http": http,
}):
    spec.loader.exec_module(frontend)


class FrontendRegistrationTests(unittest.IsolatedAsyncioTestCase):
    async def test_concurrent_entries_and_reload_register_once(self):
        async def register(paths):
            await asyncio.sleep(0)
        registration = AsyncMock(side_effect=register)
        hass = types.SimpleNamespace(data={}, http=types.SimpleNamespace(
            async_register_static_paths=registration))
        await asyncio.gather(frontend.async_setup_frontend(hass),
                             frontend.async_setup_frontend(hass))
        await frontend.async_setup_frontend(hass)
        registration.assert_awaited_once()
        config = registration.call_args.args[0][0]
        self.assertEqual(config.url_path, "/hello_fairy_static")
        self.assertFalse(config.cache_headers)
        self.assertEqual(Path(config.path).name, "frontend")

    async def test_failed_registration_can_be_retried(self):
        registration = AsyncMock(side_effect=[OSError("test"), None])
        hass = types.SimpleNamespace(data={}, http=types.SimpleNamespace(
            async_register_static_paths=registration))
        with self.assertRaises(OSError):
            await frontend.async_setup_frontend(hass)
        await frontend.async_setup_frontend(hass)
        self.assertEqual(registration.await_count, 2)
