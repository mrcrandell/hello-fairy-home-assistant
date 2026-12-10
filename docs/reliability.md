# Command reliability and diagnostics

Version 0.2.1 records accepted light commands, retaining the ten most recent
outcomes. Device power and output remain **assumed**: a successful Bluetooth write
is evidence of transmission, not a bulb acknowledgement.

## Evidence available in HA

The light's attributes include `last_command` and `recent_commands`:

- `id`: an opaque request identifier.
- `action` and `requested`: turn on/adjust or turn off, and the resolved settings.
- `started_at` / `finished_at`: UTC ISO timestamps; finish is null while pending.
- `result`: `pending`, `completed`, `failed`, `cancelled`, `superseded`, or
  `interrupted` (HA restarted before a recorded pending request finished).
- `error`: the failure message, or null.
- `context`: HA's request ID, parent ID and user ID, where supplied.
- `physical_state_confirmed`: always false until hardware readback is established.

The latest request is independent of completion order. An older failure cannot
erase a newer request's state or error. Recent outcomes are ordered by completion,
not request start. Cancelled or failed latest requests mark power unknown while
retaining the last successful settings for an explicit retry.

`last_command_error` remains available for existing clients. Metadata is published
at request start and finish, not for every bulb packet. Persisted pending requests
become interrupted/unknown after restart; startup never retransmits them.

The card has expandable **Last command** details showing transmission result and
local time. It also shows pending commands issued by other HA clients. Full
context and recent outcomes can be inspected in HA entity attributes.

## Attribution and privacy

The request context is captured before waiting for Bluetooth and refreshed when
publishing the result. This prevents a long pattern upload from losing its
attribution when HA's entity-context window expires. HomeKit requests still do not
identify the Siri speaker, scene, or shortcut; consult HA's Activity entries for
the originating HomeKit event and Apple Home for the user-side cause.

Context/user IDs stay in local HA state and may be retained by Recorder. HA's
integration diagnostics download removes these IDs and the configured Bluetooth
address from command errors. It includes no raw Bluetooth traffic or credentials.
Review any diagnostic file before sharing it publicly.

## Ordering and recovery

Transactions are serialized and bounded. A newer request supersedes older work
between writes. Off sends the captured power-off command twice, even when HA
already reports off. It can interrupt a pattern upload after the current write
and connection cleanup. Connection establishment has two bounded attempts; failed
or partial pattern uploads are not automatically replayed.

A brightness request interrupting a full pattern upload must resend that full
pattern at the new brightness. Sending only brightness at that point would leave
partially uploaded bulb data. A later successful command clears the active error.

## Verification and deployment

Fast unit tests cover packet encoding, bounded transactions and the command journal.
The separate real-HA suite covers a 23:00 timer both while on and already off,
context after an upload longer than five seconds, failures and recovery,
competing commands, reload restoration, interrupted state, unload cancellation,
Bluetooth helper reconnects, stalled writes, and diagnostics redaction.
Frontend tests cover command evidence and interruption of external pending work.

These tests use fake devices and do not prove physical bulb output or every
adapter/model combination. Version 0.2.1 also passed the approved household
command/diagnostics checks on Core 2026.12.1; see [live results](live-testing.md).
Physical bulb output still has no independent readback.

For deployment, back up the installed component, copy the rebuilt runtime, check
HA configuration, and restart Core to load the changed Python modules (an entry
reload alone does not reload imported source). Refresh the card resource URL to
`/hello_fairy_static/hello-fairy-card.js?v=0.2.1` and reload open clients. Existing
entity IDs and schedules do not need to change.

During the agreed hardware check: verify off, white/color, pattern/brightness,
off interrupting an upload, and source attribution after a long command. Inspect
errors and restore the previous light settings. Do not induce a radio outage or
restart the household HA instance without agreeing on that disruption first.
