"""Load the real HA Bluetooth boundary with mocked radios and connection helper."""
import asyncio
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

import pytest

from custom_components.hello_fairy import protocol, transport
from custom_components.hello_fairy.controller import Controller


async def test_failed_connection_then_reconnect_does_not_replay_stale_color(hass):
    client = SimpleNamespace(disconnect=AsyncMock(), write_gatt_char=AsyncMock())
    with (
        patch.object(transport.bluetooth, "async_ble_device_from_address", return_value=SimpleNamespace(name="Test")),
        patch.object(transport, "establish_connection", side_effect=[TimeoutError(), client]) as establish,
    ):
        controller = Controller(lambda: transport.connect(hass, "AA:BB:CC:DD:EE:FF"), pacing=0)
        with pytest.raises(TimeoutError):
            await controller.send((protocol.power(True), protocol.static_color(120, 1000, 1000)))
        assert await controller.off()
        assert establish.await_count == 2
        assert [c.args[1] for c in client.write_gatt_char.await_args_list] == [protocol.power(False)] * 2
        client.disconnect.assert_awaited_once()


async def test_write_disconnect_and_timeout_release_next_request(hass):
    failed = SimpleNamespace(disconnect=AsyncMock(), write_gatt_char=AsyncMock(side_effect=OSError("lost")))
    recovered = SimpleNamespace(disconnect=AsyncMock(), write_gatt_char=AsyncMock())
    with (
        patch.object(transport.bluetooth, "async_ble_device_from_address", return_value=SimpleNamespace(name="Test")),
        patch.object(transport, "establish_connection", side_effect=[failed, recovered]),
    ):
        controller = Controller(lambda: transport.connect(hass, "AA:BB:CC:DD:EE:FF"), pacing=0)
        with pytest.raises(OSError):
            await controller.off()
        failed.disconnect.assert_awaited_once()
        assert await controller.off()
        recovered.disconnect.assert_awaited_once()


async def test_stalled_write_times_out_and_disconnects(hass):
    async def stalled(*args, **kwargs):
        await asyncio.Event().wait()

    client = SimpleNamespace(disconnect=AsyncMock(), write_gatt_char=AsyncMock(side_effect=stalled))
    timeout = asyncio.timeout
    with (
        patch.object(transport.bluetooth, "async_ble_device_from_address", return_value=SimpleNamespace(name="Test")),
        patch.object(transport, "establish_connection", return_value=client),
        patch.object(transport.asyncio, "timeout", side_effect=lambda seconds: timeout(0.01)),
    ):
        async with transport.connect(hass, "AA:BB:CC:DD:EE:FF") as writer:
            with pytest.raises(TimeoutError):
                await writer.write(protocol.power(False))
    client.disconnect.assert_awaited_once()
