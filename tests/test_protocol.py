"""Golden packet and transaction tests; require no HA install or Bluetooth device."""
import asyncio
import importlib
import json
import sys
import types
import unittest
from contextlib import asynccontextmanager
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
pkg = types.ModuleType("hello_fairy_test_package")
pkg.__path__ = [str(ROOT / "custom_components/hello_fairy")]
sys.modules[pkg.__name__] = pkg
protocol = importlib.import_module(f"{pkg.__name__}.protocol")
Controller = importlib.import_module(f"{pkg.__name__}.controller").Controller


class PacketTests(unittest.TestCase):
    def test_captured_scene_speed_and_playback(self):
        for speed, frame in [(1, "AA 0C 01 01 B8"), (53, "AA 0C 01 35 EC"), (99, "AA 0C 01 63 1A")]:
            self.assertEqual(protocol.scene_speed(speed), bytes.fromhex(frame))
        self.assertEqual(protocol.playback(True), bytes.fromhex("AA 11 01 01 BB"))
        self.assertEqual(protocol.playback(False), bytes.fromhex("AA 11 01 00 BB"))

    def test_all_captured_house_presets(self):
        fixtures = json.loads((ROOT / "tests/fixtures/house.json").read_text())
        self.assertEqual(len(fixtures), 58)
        for item in fixtures:
            with self.subTest(effect=item["effect"]):
                self.assertEqual(protocol.scene(item["effect"], 1000, 54), bytes.fromhex(item["hex"]))

    def test_captured_static_and_pixel_frames(self):
        self.assertEqual(protocol.static_color(0, 0, 1000).hex(), "aa0307010000000003e8bb")
        self.assertEqual(protocol.pixel(0, protocol.RED).hex(), "aada0400000000bb")
        self.assertEqual(protocol.pixel(49, protocol.WHITE).hex(), "aada04000031ffbb")
        self.assertEqual(protocol.brightness(100).hex(), "aa120164bb")

    def test_christmas_pattern_assigns_every_bulb_once(self):
        commands = protocol.CHRISTMAS.commands(40)
        pixels = [frame for frame in commands if frame[1] == 0xDA]
        self.assertEqual(len(pixels), 50)
        for i, frame in enumerate(pixels):
            self.assertEqual(int.from_bytes(frame[4:6], "big"), i)
            self.assertEqual(frame[6], 0 if i % 2 == 0 else 255)
        self.assertEqual(commands[-2], protocol.brightness(40))

    def test_rejects_out_of_range_and_wrong_model_patterns(self):
        for function, arguments in [(protocol.pixel, (50, 0)), (protocol.scene, (59,)),
                                     (protocol.brightness, (101,)), (protocol.static_color, (-1, 0, 0))]:
            with self.assertRaises(ValueError):
                function(*arguments)
        with self.assertRaises(ValueError):
            protocol.Pattern("invalid", (0, 255))


class TransactionTests(unittest.IsolatedAsyncioTestCase):
    async def test_off_interrupts_upload_and_disconnects_before_next_transaction(self):
        writes, events = [], []
        first_write = asyncio.Event()
        release_write = asyncio.Event()

        class Writer:
            async def write(self, payload):
                writes.append(payload)
                if len(writes) == 1:
                    first_write.set()
                    await release_write.wait()

        @asynccontextmanager
        async def connect():
            events.append("connect")
            try:
                yield Writer()
            finally:
                events.append("disconnect")

        controller = Controller(connect, pacing=0)
        upload = asyncio.create_task(controller.send(protocol.CHRISTMAS.commands()))
        await first_write.wait()
        off = asyncio.create_task(controller.off())
        await asyncio.sleep(0)
        release_write.set()
        self.assertFalse(await upload)
        self.assertTrue(await off)
        self.assertEqual(writes[-2:], [protocol.power(False)] * 2)
        self.assertEqual(len(writes), 3)
        self.assertEqual(events, ["connect", "disconnect", "connect", "disconnect"])

    async def test_write_failure_propagates_and_releases_connection(self):
        disconnected = []
        class Writer:
            async def write(self, payload):
                raise OSError("simulated failure")
        @asynccontextmanager
        async def connect():
            try:
                yield Writer()
            finally:
                disconnected.append(True)
        with self.assertRaises(OSError):
            await Controller(connect).off()
        self.assertEqual(disconnected, [True])

    async def test_unload_cancels_inflight_upload_and_releases_connection(self):
        connected, disconnected = asyncio.Event(), asyncio.Event()
        class Writer:
            async def write(self, payload):
                connected.set()
                await asyncio.Event().wait()
        @asynccontextmanager
        async def connect():
            try:
                yield Writer()
            finally:
                disconnected.set()
        controller = Controller(connect, pacing=0)
        upload = asyncio.create_task(controller.off())
        await connected.wait()
        await controller.shutdown()
        self.assertTrue(upload.cancelled())
        self.assertTrue(disconnected.is_set())
        with self.assertRaises(RuntimeError): await controller.off()

    async def test_timeout_releases_connection(self):
        from unittest.mock import patch
        real_timeout = asyncio.timeout
        disconnected = []
        class Writer:
            async def write(self, payload): await asyncio.Event().wait()
        @asynccontextmanager
        async def connect():
            try: yield Writer()
            finally: disconnected.append(True)
        with patch.object(asyncio, "timeout", side_effect=lambda _: real_timeout(0.01)):
            with self.assertRaises(TimeoutError): await Controller(connect).off()
        self.assertEqual(disconnected, [True])
