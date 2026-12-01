#!/usr/bin/env python3
"""Import reviewed iOS marketing PNGs into a local staging directory; never deploy."""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
from PIL import Image, ImageOps

SCENES = ("01_lantern_ghost", "02_firework_blast", "03_long_chain_reward",
          "04_starburst", "05_spirit_companions", "06_sky_map", "07_still_night",
          "08_home_ritual", "09_fox_parade", "10_goldfish_scoop")

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--ios-repo", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--locale", default="en-US")
    parser.add_argument("--max-width", type=int, default=900)
    args = parser.parse_args()
    if not 360 <= args.max_width <= 1600:
        parser.error("--max-width must be between 360 and 1600")
    if not args.locale or "/" in args.locale or "\\" in args.locale or args.locale in {".", ".."}:
        parser.error("locale must be a single directory name")
    native = args.ios_repo.resolve()
    source = native / "fastlane" / "screenshots" / args.locale
    output = args.output.resolve()
    if output.exists():
        parser.error("output already exists; choose a fresh staging directory")
    files = [(scene, source / ("iPhone 17 Pro Max-" + scene + ".png")) for scene in SCENES]
    for _, path in files:
        if not path.is_file():
            parser.error(f"missing native screenshot: {path}")
    commit = subprocess.run(["git", "-C", str(native), "rev-parse", "HEAD"], check=True, text=True, capture_output=True).stdout.strip()
    dirty = subprocess.run(["git", "-C", str(native), "status", "--porcelain", "--", str(source.relative_to(native))], check=True, text=True, capture_output=True).stdout
    if dirty.strip():
        parser.error("native screenshot folder has local changes")
    for _, path in files:
        subprocess.run(["git", "-C", str(native), "ls-files", "--error-unmatch", str(path.relative_to(native))], check=True, capture_output=True)
    output.parent.mkdir(parents=True, exist_ok=True)
    entries = []
    with tempfile.TemporaryDirectory(prefix=".ios-media-", dir=output.parent) as tmp:
        staged = Path(tmp) / "media"
        staged.mkdir()
        for scene, path in files:
            raw = path.read_bytes()
            with Image.open(path) as original:
                image = ImageOps.exif_transpose(original).convert("RGB")
                width, height = image.size
                if width < 600 or height <= width:
                    raise ValueError(f"{path}: expected a full portrait native screenshot")
                image.thumbnail((args.max_width, 4000), Image.Resampling.LANCZOS)
                target = staged / (scene + ".webp")
                image.save(target, "WEBP", quality=86, method=6)
                entries.append({"scene": scene, "source": str(path.relative_to(native)),
                    "source_sha256": hashlib.sha256(raw).hexdigest(), "file": target.name,
                    "width": image.width, "height": image.height,
                    "sha256": hashlib.sha256(target.read_bytes()).hexdigest()})
        manifest = {"platform": "iOS", "locale": args.locale, "ios_commit": commit,
                    "release_review_required": True, "screenshots": entries}
        (staged / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
        if output.exists():
            raise FileExistsError(output)
        staged.rename(output)
    print(f"Imported {len(entries)} native captures to {output}. Review before publishing.")

if __name__ == "__main__":
    main()
