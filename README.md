# GlowFall

Official website for Glowfall, a magical lantern-chaining game for iPhone and iPad.

App Store: https://apps.apple.com/us/app/id6771706543

## Contact

- support@glowfall.app
- feedback@glowfall.app
- info@glowfall.app


## Local-only website validation

To conserve GitHub Actions minutes, this website has no repository-defined CI workflows. Run the existing checks locally when needed:

```sh
node scripts/generate-beta.mjs --check
node --test tests/*.test.mjs
python3 -m http.server 8765
```

Preview at http://localhost:8765. The existing hosting configuration is unchanged; GitHub-managed Pages publishing, if configured separately, is not controlled by this removed validation workflow.

## Current website release

See [rounds 12–21](docs/festival-rounds-12-21.md) for native artwork provenance, browser drawing acceptance checks and deployment verification. From a checked-out revision, run `python3 scripts/check-live-site.py --cache-bust --strict-content` to compare published assets and pages against the local files. The check is read-only.
