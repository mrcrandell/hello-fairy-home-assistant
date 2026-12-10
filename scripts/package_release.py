"""Build an installable integration archive from public runtime files only."""
import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
source = root / "custom_components" / "hello_fairy"
version = json.loads((source / "manifest.json").read_text())["version"]
destination = root / "dist" / f"hello-fairy-{version}.zip"
destination.parent.mkdir(exist_ok=True)
with ZipFile(destination, "w", ZIP_DEFLATED) as archive:
    files = sorted(source.glob("*.py")) + sorted(source.glob("*.json"))
    files += sorted(source.glob("*.yaml"))
    files += sorted((source / "frontend").glob("*.js"))
    files += sorted((source / "frontend").glob("*.txt"))
    if not all((source / "frontend" / name).exists() for name in
               ("hello-fairy-card.js", "THIRD_PARTY_NOTICES.txt")):
        raise RuntimeError("Run npm run build first")
    for path in files:
        archive.write(path, Path("custom_components/hello_fairy") / path.relative_to(source))
    archive.write(root / "LICENSE", "custom_components/hello_fairy/LICENSE")
print(destination)
