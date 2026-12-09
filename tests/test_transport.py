"""Check the HA Bluetooth adapter boundary without a real radio."""
import importlib
import sys
import types
import unittest
from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock
from test_light import pkg, HAError

bluetooth = types.ModuleType('homeassistant.components.bluetooth')
sys.modules[bluetooth.__name__] = bluetooth
sys.modules['homeassistant.components'].bluetooth = bluetooth
bleak = types.ModuleType('bleak')
bleak.BleakClient = type('BleakClient', (), {})
sys.modules['bleak'] = bleak
connector = types.ModuleType('bleak_retry_connector')
connector.BleakClientWithServiceCache = type('CachedClient', (), {})
sys.modules[connector.__name__] = connector
connector.establish_connection = AsyncMock()
transport = importlib.import_module(f'{pkg.__name__}.transport')

class TransportTests(unittest.IsolatedAsyncioTestCase):
    async def test_missing_advertisement_fails_before_connecting(self):
        bluetooth.async_ble_device_from_address = Mock(return_value=None)
        transport.establish_connection = AsyncMock()
        with self.assertRaises(HAError):
            async with transport.connect(None, 'test'): self.fail('No writer expected')
        transport.establish_connection.assert_not_called()

    async def test_connection_helper_and_cleanup_on_write_error(self):
        device = SimpleNamespace(name='test')
        bluetooth.async_ble_device_from_address = Mock(return_value=device)
        client = SimpleNamespace(disconnect=AsyncMock(), write_gatt_char=AsyncMock(side_effect=OSError('lost')))
        transport.establish_connection = AsyncMock(return_value=client)
        with self.assertRaises(OSError):
            async with transport.connect(None, 'test') as writer: await writer.write(b'packet')
        transport.establish_connection.assert_awaited_once_with(connector.BleakClientWithServiceCache, device, 'test', max_attempts=2)
        client.disconnect.assert_awaited_once()
