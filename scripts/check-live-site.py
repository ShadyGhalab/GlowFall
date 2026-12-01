#!/usr/bin/env python3
"""Read-only comparison of local website release and deployed files."""
import argparse
import hashlib
import json
from pathlib import Path
from urllib.parse import urljoin, urlsplit, urlencode
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
MARKERS = {
    "/": ["Your festival field guide.", "A different night for every mood."],
    "/play/": ["Play a little festival magic.", "Choose one practice board."],
    "/lantern-chain-strategy/": ["Lantern chain puzzle strategy", "Find a connected path"],
    "/de/lantern-chain-strategy/": ["Strategie für Laternen-Kettenrätsel", "Einen verbundenen Pfad finden"],
    "/guide/": ["Your first chain", "Meet the bonus helpers", "Powers, obstacles and encounters"],
    "/world/": ["Night Shrine", "Founder Shrine", "Inside the native artwork", "Shrine artwork collection"],
    "/accessibility/": ["Accessibility work in development"],
    "/updates/": ["Published release highlights"],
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
    args = parser.parse_args()
    expected = json.loads((ROOT / "site-release.json").read_text(encoding="utf-8"))
    release = expected["release"]
    failures = []
    routes = ["/site-release.json", *expected["routes"], *expected["assets"]]
    for route in routes:
        try:
            body, headers = fetch(args.base_url, route, release, args.cache_bust)
            local = local_path(route).read_bytes()
            exact = sha(body) == sha(local)
            if route == "/site-release.json":
                if json.loads(body)["release"] != release:
                    raise ValueError("different release identifier")
            elif route in MARKERS:
                html = body.decode("utf-8")
                missing = [marker for marker in MARKERS[route] if marker not in html]
                if route in ("/", "/play/") and f'name="glowfall-site-release" content="{release}"' not in html:
                    missing.append("homepage release identifier")
                if missing:
                    raise ValueError("missing expected page markers: " + ", ".join(missing))
            elif not exact:
                raise ValueError("asset bytes differ from the checkout")
            if args.strict_content and not exact:
                raise ValueError("response bytes differ from the checkout")
            if not exact:
                print("WARN", route, "page markers match, but bytes differ")
            else:
                print("PASS", route, "exact bytes")
            print("  sha256:", sha(body)[:16], "age:", headers.get("Age", "unknown"), "cache:", headers.get("X-Cache", "unknown"))
        except Exception as error:
            failures.append(route)
            print("FAIL", route, str(error))
    print("Expected website release:", release)
    if failures:
        raise SystemExit(1)

if __name__ == "__main__":
    main()
