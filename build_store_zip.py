import json
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DIST = ROOT / "dist"
ZIP_PATH = DIST / "ai-mode-ask-in-popup-1.0.0.zip"

FILES = [
    "manifest.json",
    "background.js",
    "content.js",
    "LICENSE",
    "icons/icon16.png",
    "icons/icon32.png",
    "icons/icon48.png",
    "icons/icon128.png",
]


def main():
    manifest = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
    if manifest.get("manifest_version") != 3:
        raise SystemExit("manifest_version must be 3")
    if len(manifest.get("description", "")) > 132:
        raise SystemExit("description exceeds 132 characters")

    for relative in FILES:
        path = ROOT / relative
        if not path.is_file():
            raise SystemExit(f"missing {relative}")

    DIST.mkdir(exist_ok=True)
    if ZIP_PATH.exists():
        ZIP_PATH.unlink()

    with zipfile.ZipFile(ZIP_PATH, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        for relative in FILES:
            archive.write(ROOT / relative, relative.replace("\\", "/"))

    with zipfile.ZipFile(ZIP_PATH) as archive:
        names = archive.namelist()
        if "manifest.json" not in names:
            raise SystemExit("zip is missing manifest.json at the root")
        print(ZIP_PATH)
        print("\n".join(names))


if __name__ == "__main__":
    main()
