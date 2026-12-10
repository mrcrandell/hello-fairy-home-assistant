"""Bounded command evidence. Completion means transmission, never bulb readback."""
from copy import deepcopy
from datetime import datetime, timezone
from uuid import uuid4


def timestamp():
    return datetime.now(timezone.utc).isoformat()


class CommandJournal:
    """Keep the latest request and ten outcomes, without retaining HA objects."""

    def __init__(self):
        self.latest = None
        self.history = []

    def begin(self, action, requested, context):
        record = {
            "id": uuid4().hex,
            "action": action,
            "requested": deepcopy(requested),
            "started_at": timestamp(),
            "finished_at": None,
            "result": "pending",
            "error": None,
            "context": {key: getattr(context, key, None)
                        for key in ("id", "parent_id", "user_id")},
            "physical_state_confirmed": False,
        }
        self.latest = record
        return record

    def finish(self, record, result, error=None):
        record.update(result=result, finished_at=timestamp(), error=error)
        self.history.append(deepcopy(record))
        self.history = self.history[-10:]

    def attributes(self):
        return {"last_command": deepcopy(self.latest),
                "recent_commands": deepcopy(self.history)}

    def restore(self, attributes):
        """Retain evidence across restart; an interrupted request is not success."""
        latest = attributes.get("last_command")
        history = attributes.get("recent_commands", [])
        if isinstance(history, list):
            self.history = [deepcopy(r) for r in history[-10:] if isinstance(r, dict)]
        if isinstance(latest, dict) and isinstance(latest.get("id"), str):
            self.latest = deepcopy(latest)
            if self.latest.get("result") == "pending":
                self.finish(self.latest, "interrupted", "Home Assistant stopped before completion")
