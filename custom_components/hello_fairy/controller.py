"""Serialized transactions shared by the HA adapter and transport tests."""
import asyncio
from collections.abc import Callable
from contextlib import AbstractAsyncContextManager
from typing import Protocol

from . import protocol


class Writer(Protocol):
    async def write(self, payload: bytes) -> None:
        """Submit a GATT command; success does not confirm physical output."""


class Controller:
    """One transaction at a time. New intent supersedes queued or partial work."""
    def __init__(self, connect: Callable[[], AbstractAsyncContextManager[Writer]],
                 pacing: float = 0.1) -> None:
        self._connect = connect
        self._pacing = pacing
        self._lock = asyncio.Lock()
        self._generation = 0

    async def send(self, commands: tuple[bytes, ...]) -> bool:
        self._generation += 1
        generation = self._generation
        async with self._lock:
            if generation != self._generation:
                return False
            async with self._connect() as writer:
                for command in commands:
                    if generation != self._generation:
                        return False
                    await writer.write(command)
                    await asyncio.sleep(self._pacing)
        return generation == self._generation

    async def off(self) -> bool:
        """Supersede an upload; wait for its current write and connection cleanup."""
        return await self.send((protocol.power(False), protocol.power(False)))
