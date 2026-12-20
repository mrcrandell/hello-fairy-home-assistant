"""Check the reviewable Git tree without printing potentially sensitive values."""
from pathlib import Path
import re
import subprocess
import sys

root = Path(__file__).resolve().parents[1]
patterns = {
    "absolute home path": re.compile(r"/(?:Users|home)/[^/\s]+/"),
    "private workspace link": re.compile(r"hello-fairy-(?:migration-review|ble-candidate)"),
    "private network address": re.compile(r"(?<![\w.])(?:192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})(?![\w.])"),
    "private key": re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----"),
    "credential-like value": re.compile(r"(?:gh[pousr]_[A-Za-z0-9]{30,}|AKIA[A-Z0-9]{16}|eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,})"),
}
files = subprocess.check_output(
    ["git", "ls-files", "--cached", "--others", "--exclude-standard", "-z"], cwd=root
).decode().split("\0")
problems = []
for name in sorted(set(filter(None, files))):
    path = root / name
    if name.startswith("docs/audit/"):
        problems.append((name, "private audit path tracked"))
        continue
    if not path.is_file() or path.suffix.lower() in {".png", ".jpg", ".jpeg", ".gif", ".woff", ".woff2"}:
        continue
    content = path.read_text(errors="replace")
    # This script necessarily contains the pattern definitions, not household values.
    if name == "scripts/check_public_content.py":
        continue
    for rule, pattern in patterns.items():
        if pattern.search(content):
            problems.append((name, rule))
    for address in re.findall(r"\b(?:[0-9A-Fa-f]{2}:){5}[0-9A-Fa-f]{2}\b", content):
        if not address.upper().startswith(("AA:BB:CC:", "00:11:22:")):
            problems.append((name, "non-example Bluetooth address"))
            break
if problems:
    for name, rule in problems:
        print(f"{name}: {rule}", file=sys.stderr)
    raise SystemExit(1)
print(f"Public-content checks passed for {len(set(filter(None, files)))} reviewable files.")
