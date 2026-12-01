#!/usr/bin/env python3
"""Read-only local/live route verification. No CI or deployment side effects."""
import argparse
from urllib.parse import urljoin
from urllib.request import Request, urlopen

EXPECTED = {
    "/": ["Your festival field guide.", "Glowfall: Match 3 Puzzle"],
    "/guide/": ["Your first chain", "Power lanterns and helpers"],
    "/world/": ["Night Shrine", "Founder Shrine"],
    "/accessibility/": ["Accessibility work in development"],
    "/updates/": ["Published release highlights"],
    "/help/": ["Frequently asked questions"],
    "/press/": ["Downloadable media"],
    "/beta/": ["Lantern Pop"],
}
def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base-url", default="https://glowfall.app/")
    args = parser.parse_args()
    failed = []
    for route, markers in EXPECTED.items():
        url = urljoin(args.base_url.rstrip("/") + "/", route.lstrip("/"))
        try:
            request = Request(url, headers={"User-Agent": "Glowfall-local-check/1.0", "Cache-Control": "no-cache"})
            with urlopen(request, timeout=15) as result:
                if result.status != 200:
                    raise ValueError(f"HTTP {result.status}")
                html = result.read(2_000_000).decode("utf-8")
            missing = [marker for marker in markers if marker not in html]
            if missing:
                raise ValueError("missing expected page markers: " + ", ".join(missing))
            print("PASS", route)
        except Exception as error:
            failed.append(route)
            print("FAIL", route, str(error))
    if failed:
        raise SystemExit(1)
if __name__ == "__main__":
    main()
