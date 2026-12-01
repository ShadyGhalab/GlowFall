#!/usr/bin/env python3
"""Stage committed iPhone/iPad marketing captures for manual review; never deploy."""
import argparse
import hashlib
import html
import json
from pathlib import Path
import re
import subprocess
import tempfile
from PIL import Image, ImageOps

SCENES = ("01_lantern_ghost", "02_firework_blast", "03_long_chain_reward",
          "04_starburst", "05_spirit_companions", "06_sky_map", "07_still_night",
          "08_home_ritual", "09_fox_parade", "10_goldfish_scoop")
DEVICES = {"iphone": "iPhone 17 Pro Max", "ipad": "iPad Pro 13-inch (M5)"}


def digest(data):
    return hashlib.sha256(data).hexdigest()


def review_html(manifest):
    escape = html.escape
    cards = []
    for item in manifest["screenshots"]:
        title = item["scene"].split("_", 1)[1].replace("_", " ").title()
        filename = escape(item["file"], quote=True)
        cards.append(
            f'<figure><a href="{filename}"><img src="{filename}" '
            f'width="{item["width"]}" height="{item["height"]}" '
            f'alt="{escape(item["device_model"] + " — " + title, quote=True)}" loading="lazy"></a>'
            f'<figcaption><strong>{escape(title)}</strong><span>{escape(item["device_model"])}'
            f' · {item["width"]} × {item["height"]}</span>'
            f'<small>{escape(item["source"])}</small></figcaption></figure>'
        )
    return """<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Glowfall native media review</title>
<style>body{margin:0;background:#171226;color:#fff4db;font:16px/1.6 system-ui}
main{max-width:1180px;padding:24px;margin:auto}a{color:inherit}a:focus-visible{outline:3px solid #ffcf80;outline-offset:3px}
.notice{padding:16px;border:1px solid #ffcf80;border-radius:12px;background:#30243c}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:16px}
figure{margin:0;background:#241b35;border:1px solid #6d576e;border-radius:14px;padding:12px;min-width:0}
img{display:block;width:100%;height:auto;max-height:520px;object-fit:contain}figcaption{display:grid;gap:4px;padding-top:12px}
small{overflow-wrap:anywhere;color:#ddcddd}span{font-size:.85rem;color:#ffcf80}</style></head>
<body><main><h1>Native media review</h1><p class="notice">Development captures: verify each image against the published app version before adding it to the website. Nothing in this folder is approved or deployed automatically.</p>
""" + f'<p>Native commit: <code>{escape(manifest["ios_commit"])}</code><br>Locale: {escape(manifest["locale"])} · {len(cards)} captures</p><p><a href="manifest.json">Source and output hashes</a></p><div class="grid">' + "\n".join(cards) + "</div></main></body></html>\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--ios-repo", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--locale", default="en-US")
    parser.add_argument("--device", choices=("iphone", "ipad", "both"), default="iphone")
    parser.add_argument("--max-width", type=int, default=900)
    args = parser.parse_args()
    if not 360 <= args.max_width <= 1600:
        parser.error("--max-width must be between 360 and 1600")
    if not re.fullmatch(r"[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*", args.locale):
        parser.error("locale must be a language directory name")
    native = args.ios_repo.resolve()
    source = native / "fastlane" / "screenshots" / args.locale
    output = args.output.resolve()
    if output.exists():
        parser.error("output already exists; choose a fresh staging directory")
    if output == native or native in output.parents:
        parser.error("output must be outside the native repository")
    devices = tuple(DEVICES) if args.device == "both" else (args.device,)
    files = [(device, scene, source / (DEVICES[device] + "-" + scene + ".png"))
             for device in devices for scene in SCENES]
    for _, _, path in files:
        if not path.is_file():
            parser.error(f"missing native screenshot: {path}")
    commit = subprocess.run(["git", "-C", str(native), "rev-parse", "HEAD"], check=True,
                            text=True, capture_output=True).stdout.strip()
    dirty = subprocess.run(["git", "-C", str(native), "status", "--porcelain", "--",
                            str(source.relative_to(native))], check=True,
                           text=True, capture_output=True).stdout
    if dirty.strip():
        parser.error("native screenshot folder has local changes")
    for _, _, path in files:
        subprocess.run(["git", "-C", str(native), "ls-files", "--error-unmatch",
                        str(path.relative_to(native))], check=True, capture_output=True)
    output.parent.mkdir(parents=True, exist_ok=True)
    entries = []
    with tempfile.TemporaryDirectory(prefix=".ios-media-", dir=output.parent) as tmp:
        staged = Path(tmp) / "media"
        staged.mkdir()
        for device, scene, path in files:
            raw = path.read_bytes()
            with Image.open(path) as original:
                image = ImageOps.exif_transpose(original).convert("RGB")
                width, height = image.size
                if min(width, height) < 600:
                    raise ValueError(f"{path}: expected a full native screenshot")
                image.thumbnail((args.max_width, 4000), Image.Resampling.LANCZOS)
                filename = (device + "-" if args.device == "both" else "") + scene + ".webp"
                target = staged / filename
                image.save(target, "WEBP", quality=86, method=6)
                entries.append({"device": device, "device_model": DEVICES[device],
                                "scene": scene, "source": str(path.relative_to(native)),
                                "source_sha256": digest(raw), "source_width": width,
                                "source_height": height, "file": filename,
                                "width": image.width, "height": image.height,
                                "sha256": digest(target.read_bytes())})
        manifest = {"schema_version": 2, "platform": "iOS", "locale": args.locale,
                    "ios_commit": commit, "devices": list(devices),
                    "release_review_required": True, "screenshots": entries}
        (staged / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
        (staged / "review.html").write_text(review_html(manifest), encoding="utf-8")
        if output.exists():
            raise FileExistsError(output)
        staged.rename(output)
    print(f"Imported {len(entries)} native captures to {output}. Open review.html before publishing.")


if __name__ == "__main__":
    main()
