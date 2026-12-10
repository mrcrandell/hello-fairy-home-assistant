"""Command journal retains bounded evidence, without claiming physical readback."""
import importlib
import unittest
from types import SimpleNamespace

from test_protocol import pkg

Journal = importlib.import_module(f"{pkg.__name__}.commands").CommandJournal


class JournalTests(unittest.TestCase):
    def test_snapshots_cannot_mutate_journal_and_history_is_bounded(self):
        journal = Journal()
        for _ in range(12):
            record = journal.begin("turn_off", {}, SimpleNamespace(id="context"))
            journal.finish(record, "completed")
        attrs = journal.attributes()
        self.assertEqual(len(attrs["recent_commands"]), 10)
        attrs["last_command"]["result"] = "bad"
        self.assertEqual(journal.latest["result"], "completed")
        self.assertFalse(journal.latest["physical_state_confirmed"])

    def test_restart_never_calls_pending_request_completed(self):
        journal = Journal()
        journal.begin("turn_on", {"effect": "Christmas Red & White"}, None)
        restored = Journal()
        restored.restore(journal.attributes())
        self.assertEqual(restored.latest["result"], "interrupted")
        self.assertIsNotNone(restored.latest["finished_at"])
