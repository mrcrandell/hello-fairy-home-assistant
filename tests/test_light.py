"""Exercise HA adapter lifecycle using a small interface double, without radio I/O."""
import importlib
import sys
import types
import unittest
from types import SimpleNamespace
from unittest.mock import AsyncMock
from test_protocol import pkg, protocol, Controller

# Isolated aliases avoid importing the integration's HA-dependent __init__.
for name in ['homeassistant', 'homeassistant.components', 'homeassistant.components.light',
             'homeassistant.exceptions', 'homeassistant.helpers', 'homeassistant.helpers.restore_state']:
    sys.modules.setdefault(name, types.ModuleType(name))
light_api = sys.modules['homeassistant.components.light']
for name in ['BRIGHTNESS', 'EFFECT', 'HS_COLOR']:
    setattr(light_api, 'ATTR_' + name, name.lower())
class Entity:
    async def async_added_to_hass(self): pass
    def async_write_ha_state(self): pass
    def async_set_context(self, context): self._context = context
    @property
    def effect_list(self): return self._attr_effect_list
    @property
    def effect(self): return self._attr_effect
    @property
    def brightness(self): return self._attr_brightness
    @property
    def hs_color(self): return self._attr_hs_color
    @property
    def is_on(self): return self._attr_is_on
class Restore:
    async def async_get_last_state(self): return self.last
light_api.LightEntity = Entity
light_api.LightEntityFeature = SimpleNamespace(EFFECT=1)
light_api.ColorMode = SimpleNamespace(HS='hs', BRIGHTNESS='brightness')
sys.modules['homeassistant.helpers.restore_state'].RestoreEntity = Restore
class HAError(Exception): pass
sys.modules['homeassistant.exceptions'].HomeAssistantError = HAError
sys.modules['homeassistant.exceptions'].ServiceValidationError = HAError
Light = importlib.import_module(f'{pkg.__name__}.light').HelloFairyLight
EFFECT = importlib.import_module(f'{pkg.__name__}.const').EFFECT_CHRISTMAS

class RestorationTests(unittest.IsolatedAsyncioTestCase):
    def make_light(self, on):
        controller = SimpleNamespace(send=AsyncMock(return_value=True), off=AsyncMock(return_value=True))
        light = Light(SimpleNamespace(runtime_data=controller, unique_id='test'))
        light.last = SimpleNamespace(state='on' if on else 'off', attributes={
            'remembered_state': {'on': on, 'brightness': 64, 'hs_color': [0, 100], 'effect': EFFECT}})
        return light, controller

    async def test_on_restart_restores_pattern_and_level_without_power_command(self):
        light, controller = self.make_light(True)
        await light.async_added_to_hass()
        self.assertTrue(light.is_on)
        self.assertEqual((light.effect, light.brightness), (EFFECT, 64))
        controller.send.assert_not_called()
        await light.async_turn_on(brightness=128)
        self.assertEqual(controller.send.call_args.args[0], protocol.CHRISTMAS.commands(50))
        await light.async_turn_on(brightness=64)
        self.assertEqual(controller.send.call_args.args[0], (protocol.brightness(25),))

    async def test_off_restart_retains_pattern_for_next_turn_on(self):
        light, controller = self.make_light(False)
        await light.async_added_to_hass()
        self.assertFalse(light.is_on)
        await light.async_turn_on()
        self.assertEqual(controller.send.call_args.args[0], protocol.CHRISTMAS.commands(25))
        await light.async_turn_off()
        self.assertEqual(light.extra_state_attributes['remembered_state'], {
            'on': False, 'brightness': 64, 'hs_color': [0.0, 100.0], 'effect': EFFECT})

    async def test_failure_marks_unknown_keeps_last_success_and_retry_reuploads(self):
        light, controller = self.make_light(True)
        await light.async_added_to_hass()
        controller.send.side_effect = OSError('connection lost')
        with self.assertRaises(HAError):
            await light.async_turn_on(brightness=128)
        self.assertIsNone(light.is_on)
        self.assertEqual(light.extra_state_attributes['remembered_state']['brightness'], 64)
        self.assertEqual(light.extra_state_attributes['last_command_error'], 'connection lost')
        controller.send.side_effect = None
        await light.async_turn_on()
        self.assertEqual(controller.send.call_args.args[0], protocol.CHRISTMAS.commands(25))
        self.assertIsNone(light.extra_state_attributes['last_command_error'])
        controller.off.side_effect = TimeoutError()
        with self.assertRaisesRegex(HAError, 'command failed: TimeoutError'): await light.async_turn_off()
        self.assertIsNone(light.is_on)
        self.assertTrue(light.extra_state_attributes['remembered_state']['on'])

    async def test_invalid_saved_state_uses_defaults(self):
        light, _ = self.make_light(False)
        light.last.attributes['remembered_state']['brightness'] = 999
        await light.async_added_to_hass()
        self.assertFalse(light.is_on)
        self.assertEqual(light.brightness, 255)
