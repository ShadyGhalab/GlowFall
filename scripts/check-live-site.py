#!/usr/bin/env python3
"""Read-only comparison of local website release and deployed files."""
import argparse
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
from urllib.parse import urljoin, urlsplit, urlencode
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
MARKERS = {
    "/festival/": ["A little magic for every night.", "Daily ritual preview", "Six daily fortune slips", "Power-lantern workshop", "Sky Bell practice lab"],
    "/shrine/": ["Restore the shrine, one piece at a time.", "Fifteen decorations to discover", "Material planner", "Track companion bonds", "Five cosmetic slots"],
    "/journey/": ["Follow the lantern trail.", "Level explorer", "Chain score workshop", "When mechanics enter the journey"],
    "/": ["Your festival field guide.", "A little magic by your side.", "Enter the shrine atelier"],
    "/play/": ["Play a little festival magic.", "Choose one practice board.", "Start a browser puzzle", "Six expert practice boards.", "Expert trail", "Find a practice board."],
    "/lantern-chain-strategy/": ["Lantern chain puzzle strategy", "Find a connected path"],
    "/de/lantern-chain-strategy/": ["Strategie für Laternen-Kettenrätsel", "Einen verbundenen Pfad finden"],
    "/guide/": ["Your first chain", "Meet the bonus helpers", "Powers, obstacles and encounters", "Four kinds of night"],
    "/world/": ["Night Shrine", "Founder Shrine", "Shrine artwork collection", "Compare bond levels", "Golden Touch", "The shrine atelier", "Compare companion bonds"],
    "/accessibility/": ["Accessibility work in development"],
    "/updates/": ["Published release highlights", "Festival website update"],
    "/help/": ["Frequently asked questions"],
    "/press/": ["Downloadable media"],
    "/privacy.html": ["Privacy"],
    "/beta/": ["Lantern Pop"],
}
def local_path(route):
    return ROOT / (route.lstrip("/") + ("index.html" if route.endswith("/") else ""))

def fetch(base, route, release, bust):
    url = urljoin(base.rstrip("/") + "/", route.lstrip("/"))
    if bust:
        url += "?" + urlencode({"glowfall-release": release})
    request = Request(url, headers={"User-Agent": "Glowfall-release-check/2.0", "Cache-Control": "no-cache", "Accept-Encoding": "identity"})
    with urlopen(request, timeout=15) as result:
        if result.status != 200:
            raise ValueError(f"HTTP {result.status}")
        final_url = result.geturl()
        if urlsplit(final_url).netloc != urlsplit(base).netloc:
            raise ValueError(f"unexpected redirect host: {final_url}")
        payload = result.read(8_000_001)
        if len(payload) > 8_000_000:
            raise ValueError("unexpected response size")
        return payload, result.headers

def sha(data):
    return hashlib.sha256(data).hexdigest()

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base-url", default="https://glowfall.app/")
    parser.add_argument("--cache-bust", action="store_true", help="append the expected release as a query parameter")
    parser.add_argument("--strict-content", action="store_true", help="fail if any published bytes differ from this checkout")
    parser.add_argument("--json-report", type=Path, help="write a local diagnostic report")
    args = parser.parse_args()
    expected = json.loads((ROOT / "site-release.json").read_text(encoding="utf-8"))
    release = expected["release"]
    failures = []
    results = []
    routes = ["/site-release.json", *expected["routes"], *expected["assets"]]
    for route in routes:
        entry = {"route": route, "status": "fail"}
        try:
            body, headers = fetch(args.base_url, route, release, args.cache_bust)
            local = local_path(route).read_bytes()
            actual_hash, expected_hash = sha(body), sha(local)
            exact = actual_hash == expected_hash
            entry.update({"actual_sha256": actual_hash, "expected_sha256": expected_hash,
                          "exact": exact, "bytes": len(body), "content_type": headers.get("Content-Type"),
                          "age": headers.get("Age"), "cache": headers.get("X-Cache"),
                          "etag": headers.get("ETag"), "last_modified": headers.get("Last-Modified")})
            mime = (headers.get("Content-Type") or "").split(";")[0].strip().lower()
            if route.endswith("/") or route.endswith(".html"):
                expected_mimes = ("text/html", "application/xhtml+xml")
            elif route.endswith(".json"):
                expected_mimes = ("application/json", "text/json")
            elif route.endswith(".css"):
                expected_mimes = ("text/css",)
            elif route.endswith(".js"):
                expected_mimes = ("text/javascript", "application/javascript", "application/x-javascript")
            elif route.endswith(".png"):
                expected_mimes = ("image/png",)
            elif route.endswith(".webp"):
                expected_mimes = ("image/webp",)
            else:
                expected_mimes = ()
            if expected_mimes and mime not in expected_mimes:
                raise ValueError(f"unexpected content type: {mime or 'missing'}")
            if route == "/site-release.json":
                entry["observed_release"] = json.loads(body).get("release")
                if entry["observed_release"] != release:
                    raise ValueError("different release identifier")
            elif route in MARKERS:
                html = body.decode("utf-8")
                missing = [marker for marker in MARKERS[route] if marker not in html]
                if route in ("/", "/play/", "/world/", "/journey/", "/shrine/", "/festival/") and f'name="glowfall-site-release" content="{release}"' not in html:
                    missing.append("page release identifier")
                if route in ("/", "/play/", "/world/", "/journey/", "/shrine/", "/festival/") and f"Website release: {release}" not in html:
                    missing.append("visible website release identifier")
                if missing:
                    raise ValueError("missing expected page markers: " + ", ".join(missing))
            elif not exact:
                raise ValueError("asset bytes differ from the checkout")
            if args.strict_content and not exact:
                raise ValueError("response bytes differ from the checkout")
            entry["status"] = "pass" if exact else "warn"
            if not exact:
                print("WARN", route, "page markers match, but bytes differ")
            else:
                print("PASS", route, "exact bytes")
            print("  sha256:", sha(body)[:16], "age:", headers.get("Age", "unknown"), "cache:", headers.get("X-Cache", "unknown"))
        except Exception as error:
            failures.append(route)
            entry["error"] = str(error)
            print("FAIL", route, str(error))
        results.append(entry)
    if args.json_report:
        report = {"expected_release": release, "base_url": args.base_url,
                  "checked_at": datetime.now(timezone.utc).isoformat(),
                  "strict_content": args.strict_content, "cache_bust": args.cache_bust,
                  "passed": sum(r["status"] == "pass" for r in results),
                  "warnings": sum(r["status"] == "warn" for r in results),
                  "failures": len(failures), "results": results}
        args.json_report.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
        print("Diagnostic report:", args.json_report)
    print("Expected website release:", release)
    if failures:
        raise SystemExit(1)

if __name__ == "__main__":
    main()
