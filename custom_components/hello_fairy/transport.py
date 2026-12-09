"""Home Assistant's Bluetooth adapters, including ESPHome proxies."""
import asyncio
from contextlib import asynccontextmanager

from bleak import BleakClient
from homeassistant.components import bluetooth
from homeassistant.exceptions import HomeAssistantError


class GattWriter:
    def __init__(self, client: BleakClient) -> None:
        self.client = client

    async def write(self, payload: bytes) -> None:
        # Handle observed on BMSL20 firmware 1.0.8; validate against additional models.
        async with asyncio.timeout(10):
            await self.client.write_gatt_char(0x0009, payload, response=False)


@asynccontextmanager
async def connect(hass, address):
    device = bluetooth.async_ble_device_from_address(hass, address, connectable=True)
    if device is None:
        raise HomeAssistantError("No connectable Bluetooth adapter can currently see this controller")
    async with BleakClient(device, timeout=15) as client:
        yield GattWriter(client)
