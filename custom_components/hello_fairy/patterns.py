"""Versioned, bounded DIY data. No HA dependencies or arbitrary packet input."""
from . import protocol

EFFECT_DIY = "DIY pattern"
MOTIONS = {"still": 0, "cycle_left": 1, "cycle_right": 2, "move_left": 3,
           "move_right": 4, "flicker": 5, "breathe": 6}


def validate_pattern(value):
    if not isinstance(value, dict) or type(value.get("version")) is not int or value["version"] != 1:
        raise ValueError("Expected a version 1 DIY pattern")
    if set(value) - {"version", "pixels", "palette", "motion", "speed"}:
        raise ValueError("Unsupported pattern fields")
    pixels = value.get("pixels")
    if not isinstance(pixels, (list, tuple)) or len(pixels) != 50:
        raise ValueError("A pattern must contain exactly 50 bulbs")
    if any(type(c) is not int or c not in (*range(180), 255) for c in pixels):
        raise ValueError("Use saturated hue codes 0–179 or white (255)")
    motion = value.get("motion", "still")
    if not isinstance(motion, str) or motion not in MOTIONS:
        raise ValueError("Unsupported pattern motion; frame sequences are not supported yet")
    speed = value.get("speed", 40)
    protocol.bounded(speed, 0, 100)
    result = {"version": 1, "pixels": list(pixels), "motion": motion, "speed": speed}
    if "palette" in value:
        palette = value["palette"]
        if (not isinstance(palette, list) or not 1 <= len(palette) <= 181
            or any(type(c) is not int or c not in (*range(180), 255) for c in palette)
            or len(set(palette)) != len(palette)):
            raise ValueError("Invalid DIY palette")
        result["palette"] = list(palette)
    return result


def commands(value, percent=100):
    pattern = validate_pattern(value)
    mode = MOTIONS[pattern["motion"]] if pattern["speed"] else 0
    speed = pattern["speed"] if mode else 100
    # Enter the captured static editing context, assign all bulbs, then select
    # autonomous controller playback. Speed zero is translated to explicit static.
    return (protocol.power(True), protocol.diy_context(True, percent),
            *(protocol.pixel(i, c) for i, c in enumerate(pattern["pixels"])),
            protocol.diy_context(False, percent, speed, mode),
            protocol.brightness(percent), protocol.playback(False))
