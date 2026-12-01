#!/usr/bin/env python3
"""Prepare a manually approved native screenshot gallery; does not modify or deploy the site."""
import argparse
import hashlib
import html
import json
from pathlib import Path
import re
import shutil
import tempfile
from PIL import Image

SCENES = ("01_lantern_ghost", "02_firework_blast", "03_long_chain_reward",
          "04_starburst", "05_spirit_companions", "06_sky_map", "07_still_night",
          "08_home_ritual", "09_fox_parade", "10_goldfish_scoop")
DEVICES = {"iphone": "iPhone 17 Pro Max", "ipad": "iPad Pro 13-inch (M5)"}
STORE = "https://apps.apple.com/us/app/id6771706543"

def require(condition, message):
    if not condition:
        raise ValueError(message)

def sha(data):
    return hashlib.sha256(data).hexdigest()

def validate(source):
    raw = (source / "manifest.json").read_bytes()
    manifest = json.loads(raw)
    require(manifest.get("schema_version") == 2 and manifest.get("platform") == "iOS",
            "expected the dual-device importer manifest")
    require(manifest.get("release_review_required") is True, "unexpected manifest review state")
    require(re.fullmatch(r"[a-f0-9]{40}", manifest.get("ios_commit", "")), "invalid native commit")
    require(re.fullmatch(r"[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*", manifest.get("locale", "")), "invalid locale")
    devices = manifest.get("devices")
    require(isinstance(devices, list) and 1 <= len(devices) <= 2 and
            len(set(devices)) == len(devices) and all(d in DEVICES for d in devices), "invalid devices")
    entries = manifest.get("screenshots")
    require(isinstance(entries, list) and len(entries) == len(devices) * len(SCENES), "incomplete capture set")
    expected = {(d, s) for d in devices for s in SCENES}
    seen, names = set(), set()
    for entry in entries:
        d, scene = entry.get("device"), entry.get("scene")
        require((d, scene) in expected and (d, scene) not in seen, "duplicate or unexpected scene")
        require(entry.get("device_model") == DEVICES[d], "device model mismatch")
        filename = (d + "-" if len(devices) > 1 else "") + scene + ".webp"
        require(entry.get("file") == filename and filename not in names, "unexpected filename")
        require(entry.get("source") == f'fastlane/screenshots/{manifest["locale"]}/{DEVICES[d]}-{scene}.png',
                "source path mismatch")
        require(re.fullmatch(r"[a-f0-9]{64}", entry.get("source_sha256", "")), "invalid source hash")
        path = source / filename
        require(path.is_file() and not path.is_symlink(), "missing or symlinked capture")
        data = path.read_bytes()
        require(sha(data) == entry.get("sha256"), f"hash mismatch: {filename}")
        with Image.open(path) as im:
            require(im.format == "WEBP" and im.size == (entry.get("width"), entry.get("height")),
                    f"format or dimension mismatch: {filename}")
            require(0 < im.width <= 1600 and 0 < im.height <= 4000, "capture size out of bounds")
            im.verify()
        seen.add((d, scene))
        names.add(filename)
    require(seen == expected, "missing expected scene")
    require({p.name for p in source.glob("*.webp")} == names, "unlisted screenshot files")
    return manifest, sha(raw)

def page(manifest, version):
    esc = html.escape
    sections = []
    for device in manifest["devices"]:
        cards = []
        for scene in SCENES:
            e = next(e for e in manifest["screenshots"] if e["device"] == device and e["scene"] == scene)
            title = scene.split("_", 1)[1].replace("_", " ").title()
            file = esc(e["file"], quote=True)
            cards.append(f'<figure><a href="{file}"><img src="{file}" alt="{esc(DEVICES[device] + " — " + title, quote=True)}" width="{e["width"]}" height="{e["height"]}" loading="lazy" decoding="async"></a><figcaption>{esc(title)}</figcaption></figure>')
        sections.append(f'<section><h2>{esc(DEVICES[device])}</h2><div class="grid">{"".join(cards)}</div></section>')
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Glowfall — reviewed native screenshots</title><meta name="description" content="Reviewed iPhone and iPad gameplay captures from Glowfall.">
<link rel="canonical" href="https://glowfall.app/media/ios/"><link rel="stylesheet" href="/assets/field-guide.css">
</head><body><main><p class="kicker">Native game gallery</p><h1>Glowfall on iOS</h1><p class="lede">Reviewed marketing captures for app version {esc(version)}. Capture language: {esc(manifest["locale"])}. Individual screens and features may vary with your installed build.</p><p><a class="cta" href="{STORE}">View the App Store listing</a> <a href="/#screens">Android beta preview</a></p>
{"".join(sections)}<p><a href="/">Back to Glowfall</a> · <a href="/press/">Press resources</a></p></main></body></html>
"""

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, required=True, help="reviewed importer output")
    parser.add_argument("--output", type=Path, required=True, help="new gallery candidate directory")
    parser.add_argument("--published-version", required=True, help="app version personally verified by reviewer")
    parser.add_argument("--confirm-reviewed", action="store_true",
                        help="confirm every capture matches the specified published version")
    args = parser.parse_args()
    require(args.confirm_reviewed, "manual published-version review is required")
    require(re.fullmatch(r"[0-9]+(?:\.[0-9]+){1,3}", args.published_version), "invalid app version")
    source, output = args.source.resolve(), args.output.resolve()
    require(source.is_dir(), "missing importer output")
    require(not output.exists() and source != output and source not in output.parents, "output must be a new separate directory")
    manifest, manifest_hash = validate(source)
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".reviewed-media-", dir=output.parent) as tmp:
        staged = Path(tmp) / "gallery"
        staged.mkdir()
        for e in manifest["screenshots"]:
            target = staged / e["file"]
            shutil.copyfile(source / e["file"], target)
            require(sha(target.read_bytes()) == e["sha256"], "source changed during copy")
        review = dict(manifest, reviewed_app_version=args.published_version,
                      manual_review_confirmed=True, importer_manifest_sha256=manifest_hash)
        (staged / "manifest.json").write_text(json.dumps(review, indent=2) + "\n", encoding="utf-8")
        (staged / "index.html").write_text(page(manifest, args.published_version), encoding="utf-8")
        require(not output.exists(), "output already exists")
        staged.rename(output)
    print(f"Prepared {len(manifest['screenshots'])} reviewed captures at {output}.")
    print("No files were published. Review the gallery, then add it under media/ios/ in a separate website PR.")

if __name__ == "__main__":
    main()
