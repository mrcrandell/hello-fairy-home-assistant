# Captured protocol evidence

For the investigation process and how these observations became tests, see [how I investigated the protocol](reverse-engineering.md). For a new household installation, start by checking [nzrutman/hello_fairy_ble](https://github.com/nzrutman/hello_fairy_ble), the more complete backend discovered later in this project.

Source: deliberately correlated actions in the macOS SSLight app, inspected locally using Apple PacketLogger. Only extracted light-control payloads are included. Model BMSL20, firmware 1.0.8, 50 bulbs; observed outgoing ATT Write Command handle 0x0009.

| Action | Captured payload |
| --- | --- |
| Power on | `AA 02 01 01 BB` |
| Power off | `AA 02 01 00 BB` |
| Neutral white, full brightness | `AA 03 07 01 00 00 00 00 03 E8 BB` |
| Red, full brightness | `AA 03 07 01 00 00 03 E8 03 E8 BB` |
| Brightness 100 | `AA 12 01 64 BB` |
| Bulb index 0, red | `AA DA 04 00 00 00 00 BB` |
| Bulb index 1, white | `AA DA 04 00 00 01 FF BB` |
| Bulb index 29, erased | `AA DA 04 00 00 1D FE BB` |
| Enter static DIY editing | `AA D0 04 00 63 64 00 BB` |
| Static DIY playback | `AA D0 04 00 63 64 01 BB` |
| Pause / resume | `AA 11 01 01 BB` / `AA 11 01 00 BB` |

All 58 House effect selections were individually captured at brightness 1000, speed 54. Their exact frames are stored in `tests/fixtures/house.json`, including the checksum wrap at effect 42. Effects have an additive low-byte checksum; other command families use fixed trailers. Do not apply one trailer rule to every command.

House, Tree, Fence, Palm and Window effect 3 matched byte-for-byte. A separate calendar-style family used `05` instead of `FF` before the checksum. Equivalence across every effect and family has not been established.

The app's displayed percentages can round differently from wire values. Use explicit wire units in the protocol and a documented conversion at the integration boundary.

Individual pixel colors use palette codes: saturated hue appears to be encoded as hue divided by two; `FF` is white and `FE` is erased. Arbitrary saturation support is unverified. The initial reference pattern used only red and white; the later [DIY editor](diy-patterns.md) exposes the supported hue palette.

The 95 extracted DIY writes are preserved in `tests/fixtures/diy.json` without addresses, timestamps or unrelated traffic.

Additional captured families include gradients/batched pixels, scene palette editing, reverse/restore, favorites bitmasks and animation frames. They are not implemented here until their semantics and replay behavior are validated. An opaque 182-byte initialization sequence exists; its purpose and necessity for a fresh connection are unresolved. The prototype does not emit it.

Known GATT writes are evidence of the app's commands, not guarantees of compatibility or physical-state reporting. Raw Bluetooth traces remain private and are not project fixtures.
