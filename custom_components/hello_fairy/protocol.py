"""Pure command encoding for the captured BMSL20 protocol; no HA dependency."""
from dataclasses import dataclass

WHITE = 255
RED = 0
ERASED = 254


def bounded(value: int, minimum: int, maximum: int) -> int:
    """Reject invalid input rather than silently changing a pattern."""
    if isinstance(value, bool) or not isinstance(value, int) or not minimum <= value <= maximum:
        raise ValueError(f"Expected integer in [{minimum}, {maximum}]")
    return value


def power(on: bool) -> bytes:
    return bytes((0xAA, 2, 1, int(on), 0xBB))


def brightness(percent: int) -> bytes:
    return bytes((0xAA, 0x12, 1, bounded(percent, 0, 100), 0xBB))


def scene_speed(percent: int) -> bytes:
    prefix = bytes((0xAA, 0x0C, 1, bounded(percent, 1, 100)))
    return prefix + bytes((sum(prefix) & 255,))


def playback(paused: bool) -> bytes:
    if not isinstance(paused, bool):
        raise ValueError("Expected a pause boolean")
    return bytes((0xAA, 0x11, 1, int(paused), 0xBB))


def static_color(hue: int, saturation: int, level: int) -> bytes:
    values = (bounded(hue, 0, 360), bounded(saturation, 0, 1000), bounded(level, 0, 1000))
    return b"\xAA\x03\x07\x01" + b"".join(v.to_bytes(2, "big") for v in values) + b"\xBB"


def scene(effect: int, level: int = 1000, speed: int = 100) -> bytes:
    prefix = (b"\xAA\x03\x07\x02" + bytes((bounded(effect, 1, 58),))
              + bounded(level, 0, 1000).to_bytes(2, "big")
              + bounded(speed, 0, 100).to_bytes(2, "big") + b"\x00\xFF")
    return prefix + bytes((sum(prefix) & 255,))


def pixel(index: int, color: int) -> bytes:
    return (b"\xAA\xDA\x04\x00" + bounded(index, 0, 49).to_bytes(2, "big")
            + bytes((bounded(color, 0, 255), 0xBB)))


def diy_context(editing: bool, percent: int = 100, speed: int = 100, mode: int = 0) -> bytes:
    return bytes((0xAA, 0xD0, 4, bounded(mode, 0, 6), bounded(percent, 0, 100),
                  bounded(speed, 0, 100), 0 if editing else 1, 0xBB))


@dataclass(frozen=True)
class Pattern:
    """Version 1 static pattern: one explicit palette code per physical bulb."""
    name: str
    pixels: tuple[int, ...]
    version: int = 1

    def __post_init__(self) -> None:
        if self.version != 1 or len(self.pixels) != 50 or not self.name.strip():
            raise ValueError("Expected a named version 1 pattern with exactly 50 bulbs")
        for color in self.pixels:
            bounded(color, 0, 255)

    def commands(self, percent: int = 100) -> tuple[bytes, ...]:
        return (power(True), diy_context(True, percent),
                *(pixel(i, c) for i, c in enumerate(self.pixels)),
                diy_context(False, percent), brightness(percent), b"\xAA\x11\x01\x00\xBB")


CHRISTMAS = Pattern("Christmas Red & White", tuple(RED if i % 2 == 0 else WHITE for i in range(50)))
