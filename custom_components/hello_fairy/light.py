"""One pattern-aware light; state reflects requested commands, not hardware readback."""
import asyncio
from copy import deepcopy

from homeassistant.components.light import (
    ATTR_BRIGHTNESS, ATTR_EFFECT, ATTR_HS_COLOR, ColorMode, LightEntity, LightEntityFeature,
)
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers.restore_state import RestoreEntity

from . import protocol
from . import patterns
from .patterns import EFFECT_DIY
from .commands import CommandJournal
from .const import DOMAIN, EFFECT_CHRISTMAS, SCENE_EFFECTS, DEFAULT_SCENE_SPEED, scene_number


async def async_setup_entry(hass, entry, async_add_entities):
    async_add_entities([HelloFairyLight(entry, hass.data[DOMAIN][entry.entry_id])])


class HelloFairyLight(LightEntity, RestoreEntity):
    _attr_has_entity_name = True
    _attr_name = None
    _attr_should_poll = False
    _attr_assumed_state = True
    _attr_supported_color_modes = {ColorMode.HS}
    _attr_supported_features = LightEntityFeature.EFFECT
    _attr_effect_list = ["Solid", EFFECT_CHRISTMAS, *SCENE_EFFECTS, EFFECT_DIY]
    _attr_is_on = False
    _attr_brightness = 255
    _attr_hs_color = (0, 0)
    _attr_effect = "Solid"
    _attr_color_mode = ColorMode.HS

    def __init__(self, entry, presets=None):
        self._entry = entry
        self._controller = entry.runtime_data
        self._presets = presets
        self._selected_preset_id = None
        self._last_command_error = None
        self._journal = CommandJournal()
        self._needs_full_upload = True
        self._scene_speed = DEFAULT_SCENE_SPEED
        self._scene_paused = False
        self._pattern = None
        self._remember()
        self._attr_unique_id = f"{entry.unique_id}_light"
        self._attr_device_info = {
            "identifiers": {(DOMAIN, entry.unique_id)}, "name": "Hello Fairy",
            "manufacturer": "Hello Fairy", "model": "BMSL20 (experimental)",
        }

    @property
    def extra_state_attributes(self):
        # HA omits normal effect/color/brightness attributes while off.
        return {"remembered_state": self._remembered,
                "diy_capabilities": {"version": 1, "bulb_count": 50, "motions": list(patterns.MOTIONS)},
                "diy_pattern": deepcopy(self._pattern) if self.effect == EFFECT_DIY else None,
                "scene_id": scene_number(self.effect),
                "scene_speed": self._scene_speed if scene_number(self.effect) else None,
                "scene_paused": self._scene_paused if scene_number(self.effect) or self.effect == EFFECT_DIY else False,
                "saved_presets": self._presets.items() if self._presets else [],
                "active_preset_id": self._active_preset_id(),
                "last_command_error": self._last_command_error,
                **self._journal.attributes()}

    def _publish(self, context):
        # Entity contexts expire after five seconds. Pattern uploads take longer.
        # Refresh only with this request's captured context, never a newer caller's.
        if context is not None:
            self.async_set_context(context)
        self.async_write_ha_state()

    def _active_preset_id(self):
        if not self._presets:
            return None
        items = self._presets.items()
        items.sort(key=lambda p: p["id"] != self._selected_preset_id)
        for preset in items:
            if preset["effect"] != self.effect:
                continue
            if "brightness" in preset and preset["brightness"] != self.brightness:
                continue
            if scene_number(preset["effect"]) and preset["scene_speed"] != self._scene_speed:
                continue
            if preset["effect"] == EFFECT_DIY and preset["pattern"] != self._pattern:
                continue
            if preset["effect"] == "Solid" and tuple(preset["hs_color"]) != tuple(self.hs_color):
                continue
            return preset["id"]
        return None

    def _preset_settings(self, include_brightness):
        if self.is_on is None or (self._journal.latest and self._journal.latest["result"] == "pending"):
            raise ServiceValidationError("Wait for a successful light command before saving settings")
        settings = {"effect": self.effect}
        if self.effect == "Solid":
            settings["hs_color"] = list(self.hs_color)
        elif scene_number(self.effect):
            settings["scene_speed"] = self._scene_speed
        elif self.effect == EFFECT_DIY:
            settings["pattern"] = deepcopy(self._pattern)
        if include_brightness:
            settings["brightness"] = self.brightness
        return settings

    async def _change_preset(self, operation, **kwargs):
        context = getattr(self, "_context", None)
        await self._presets.mutate(operation, **kwargs)
        self._publish(context)

    async def async_save_preset(self, name, include_brightness=True):
        await self._change_preset("save", name=name, settings=self._preset_settings(include_brightness))

    async def async_rename_preset(self, preset_id, name):
        await self._change_preset("rename", preset_id=preset_id, name=name)

    async def async_replace_preset(self, preset_id, include_brightness=True):
        await self._change_preset("replace", preset_id=preset_id,
                                  settings=self._preset_settings(include_brightness))

    async def async_delete_preset(self, preset_id):
        await self._change_preset("delete", preset_id=preset_id)

    async def async_save_pattern(self, name, pattern, preset_id=None, expected_pattern=None, brightness=None):
        settings = {"effect": EFFECT_DIY, "pattern": pattern}
        if brightness is not None:
            settings["brightness"] = brightness
        await self._change_preset("save" if preset_id is None else "edit_pattern",
                                  preset_id=preset_id, name=name, settings=settings,
                                  expected_pattern=expected_pattern)

    async def async_set_pattern_speed(self, speed):
        if self.effect != EFFECT_DIY or self._pattern is None:
            raise ServiceValidationError("Select a DIY pattern before changing its speed")
        pattern = {**self._pattern, "speed": speed}
        await self.async_turn_on(_pattern=pattern)

    async def async_apply_preset(self, preset_id):
        preset = self._presets.get(preset_id)
        settings = {k: v for k, v in preset.items() if k in ("effect", "hs_color", "brightness")}
        if "scene_speed" in preset:
            settings["_scene_speed"] = preset["scene_speed"]
        if "pattern" in preset:
            settings["_pattern"] = preset["pattern"]
        await self.async_turn_on(**settings, _preset_id=preset_id)

    async def async_set_scene_speed(self, speed):
        if not scene_number(self.effect):
            raise ServiceValidationError("Select an app scene before changing scene speed")
        protocol.bounded(speed, 1, 100)
        await self.async_turn_on(_scene_speed=speed)

    async def async_pause_scene(self, paused):
        if (not scene_number(self.effect) and self.effect != EFFECT_DIY) or not self.is_on:
            raise ServiceValidationError("A scene or DIY pattern must be on before pausing or resuming")
        if self._journal.latest and self._journal.latest["result"] == "pending":
            raise ServiceValidationError("Wait for the pending command before pausing or resuming")
        commands = (protocol.playback(paused),)
        completed, context = await self._execute(
            "pause_scene", {"paused": paused, "effect": self.effect},
            lambda: self._controller.send(commands),
        )
        if completed:
            self._last_command_error = None
            self._scene_paused = paused
            self._remember()
            self._publish(context)

    def _remember(self):
        self._remembered = {
            "on": bool(self._attr_is_on), "brightness": self._attr_brightness,
            "hs_color": list(self._attr_hs_color), "effect": self._attr_effect,
        }
        if scene_number(self.effect):
            self._remembered.update(scene_speed=self._scene_speed, scene_paused=self._scene_paused)
        elif self.effect == EFFECT_DIY:
            self._remembered.update(pattern=deepcopy(self._pattern), scene_paused=self._scene_paused)

    def _command_failed(self, err):
        self._last_command_error = str(err) or type(err).__name__
        self._needs_full_upload = True
        # Unknown is still controllable, allowing a subsequent request to recover.
        self._attr_is_on = None

    async def async_added_to_hass(self):
        await super().async_added_to_hass()
        unconfirmed = False
        if (last := await self.async_get_last_state()) is not None:
            self._selected_preset_id = last.attributes.get("active_preset_id")
            self._journal.restore(last.attributes)
            self._last_command_error = last.attributes.get("last_command_error")
            saved = last.attributes.get("remembered_state") or {
                "on": last.state == "on",
                "brightness": last.attributes.get("brightness") or 255,
                "hs_color": last.attributes.get("hs_color") or (0, 0),
                "effect": last.attributes.get("effect") or "Solid",
            }
            try:
                level = int(saved["brightness"])
                hs = tuple(float(v) for v in saved["hs_color"])
                if not 0 <= level <= 255 or len(hs) != 2 or not 0 <= hs[0] <= 360 or not 0 <= hs[1] <= 100:
                    raise ValueError("Invalid saved light state")
                self._attr_brightness = level
                self._attr_hs_color = hs
                self._attr_effect = saved["effect"] if saved["effect"] in self.effect_list else "Solid"
                if self.effect == EFFECT_DIY:
                    try:
                        self._pattern = patterns.validate_pattern(saved.get("pattern"))
                    except ValueError:
                        self._attr_effect = "Solid"
                        unconfirmed = True
                self._attr_is_on = bool(saved["on"])
                speed = saved.get("scene_speed", DEFAULT_SCENE_SPEED)
                self._scene_speed = speed if type(speed) is int and 1 <= speed <= 100 else DEFAULT_SCENE_SPEED
                self._scene_paused = saved.get("scene_paused") is True and bool(saved["on"]) and bool(scene_number(self.effect) or self.effect == EFFECT_DIY)
            except (KeyError, TypeError, ValueError):
                pass
            interrupted = self._journal.latest and self._journal.latest.get("result") == "interrupted"
            if interrupted:
                self._last_command_error = self._journal.latest["error"]
            if last.state == "unknown" or interrupted:
                unconfirmed = True
        # Restore assumed state only: startup never writes to or powers on hardware.
        self._attr_color_mode = ColorMode.BRIGHTNESS if self.effect != "Solid" else ColorMode.HS
        self._remember()
        if unconfirmed:
            self._attr_is_on = None

    async def async_turn_on(self, **kwargs):
        effect = kwargs.get(ATTR_EFFECT, self.effect)
        if ATTR_HS_COLOR in kwargs:
            effect = "Solid"
        if effect not in self.effect_list:
            raise HomeAssistantError("Unsupported Hello Fairy effect")
        level = kwargs.get(ATTR_BRIGHTNESS, self.brightness)
        hs = kwargs.get(ATTR_HS_COLOR, self.hs_color)
        percent = round(level * 100 / 255)
        speed = kwargs.get("_scene_speed", self._scene_speed)
        paused = False
        pattern = self._pattern
        scene_id = scene_number(effect)
        if effect == EFFECT_DIY:
            try:
                pattern = patterns.validate_pattern(kwargs.get("_pattern", self._pattern))
            except ValueError as err:
                raise ServiceValidationError(str(err)) from err
            adjusting = (self.is_on and self.effect == effect and not self._needs_full_upload
                         and ATTR_EFFECT not in kwargs and "_pattern" not in kwargs
                         and ATTR_BRIGHTNESS in kwargs)
            paused = bool(self._scene_paused and self.effect == effect and ATTR_EFFECT not in kwargs)
            commands = ((protocol.brightness(percent),) if adjusting
                        else (*patterns.commands(pattern, percent)[:-1], protocol.playback(paused)))
            if not adjusting:
                self._needs_full_upload = True
        elif scene_id:
            protocol.bounded(speed, 1, 100)
            adjusting = (self.is_on and self.effect == effect and not self._needs_full_upload
                         and ATTR_EFFECT not in kwargs and (ATTR_BRIGHTNESS in kwargs or "_scene_speed" in kwargs))
            if adjusting:
                commands = (() if ATTR_BRIGHTNESS not in kwargs else (protocol.brightness(percent),))
                if "_scene_speed" in kwargs:
                    commands += (protocol.scene_speed(speed),)
                paused = self._scene_paused
            else:
                paused = bool(self._scene_paused and self.effect == effect and ATTR_EFFECT not in kwargs
                              and (ATTR_BRIGHTNESS in kwargs or "_scene_speed" in kwargs))
                commands = (protocol.power(True), protocol.scene(scene_id, round(level * 1000 / 255), speed),
                            protocol.playback(paused))
                self._needs_full_upload = True
        elif effect == EFFECT_CHRISTMAS:
            commands = ((protocol.brightness(percent),) if self.is_on and self.effect == effect
                        and ATTR_EFFECT not in kwargs and not self._needs_full_upload
                        else protocol.CHRISTMAS.commands(percent))
            # A later brightness request must not shortcut a partial pattern upload.
            if len(commands) > 1:
                self._needs_full_upload = True
        else:
            commands = (protocol.power(True), protocol.static_color(
                round(hs[0]), round(hs[1] * 10), round(level * 1000 / 255)))
        completed, context = await self._execute(
            "turn_on", {"brightness": level, "hs_color": list(hs), "effect": effect,
                        **({"scene_id": scene_id, "scene_speed": speed} if scene_id else {}),
                        **({"pattern": pattern} if effect == EFFECT_DIY else {}),
                        **({"preset_id": kwargs["_preset_id"]} if "_preset_id" in kwargs else {})},
            lambda: self._controller.send(commands),
        )
        if completed:
            if "_preset_id" in kwargs:
                self._selected_preset_id = kwargs["_preset_id"]
            self._last_command_error = None
            self._needs_full_upload = False
            self._attr_is_on = True
            self._attr_brightness = level
            self._attr_hs_color = hs
            self._attr_effect = effect
            self._scene_speed = speed
            self._scene_paused = paused
            self._pattern = deepcopy(pattern)
            self._attr_color_mode = ColorMode.BRIGHTNESS if effect != "Solid" else ColorMode.HS
            self._remember()
            self._publish(context)

    async def async_turn_off(self, **kwargs):
        completed, context = await self._execute("turn_off", {}, self._controller.off)
        if completed:
            self._last_command_error = None
            self._needs_full_upload = True
            self._attr_is_on = False
            self._scene_paused = False
            self._remember()
            self._publish(context)

    async def _execute(self, action, requested, operation):
        context = getattr(self, "_context", None)
        record = self._journal.begin(action, requested, context)
        self._publish(context)
        try:
            completed = await operation()
        except asyncio.CancelledError:
            self._journal.finish(record, "cancelled")
            if self._journal.latest is record:
                self._command_failed(RuntimeError("Command cancelled before completion"))
                self._publish(context)
            raise
        except Exception as err:
            self._journal.finish(record, "failed", str(err) or type(err).__name__)
            if self._journal.latest is record:
                self._command_failed(err)
                self._publish(context)
            # Older errors still reach their caller, but cannot overwrite new state.
            raise HomeAssistantError(f"Hello Fairy {action} command failed: {str(err) or type(err).__name__}") from err
        current = self._journal.latest is record
        self._journal.finish(record, "completed" if completed and current else "superseded")
        if current and not completed:
            self._publish(context)
        return completed and current, context
