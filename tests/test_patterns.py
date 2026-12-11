"""Golden DIY contexts came from correlated vendor-app actions."""
import importlib
import json
from pathlib import Path
import unittest
from test_protocol import pkg, protocol

patterns=importlib.import_module(f"{pkg.__name__}.patterns")

class PatternTests(unittest.TestCase):
    def test_all_motion_contexts_match_recorded_writes(self):
        captures={bytes.fromhex(c["hex"]) for c in json.loads((Path(__file__).parent/"fixtures/diy.json").read_text())}
        for mode in patterns.MOTIONS.values():
            self.assertIn(protocol.diy_context(False,99,100,mode),captures)

    def test_zero_is_an_explicit_static_context_and_input_is_copied(self):
        value={"version":1,"pixels":[0,255]*25,"motion":"cycle_right","speed":0,"palette":[0,255,60]}
        result=patterns.validate_pattern(value)
        value["pixels"][0]=120
        self.assertEqual(result["pixels"][0],0)
        self.assertEqual(patterns.commands(result)[52],bytes.fromhex("AA D0 04 00 64 64 01 BB"))
        self.assertEqual(len(patterns.commands(result)),55)
