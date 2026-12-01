# Festival website follow-up — rounds 62–71

| Round | Deliverable |
| --- | --- |
| 62 | Shrine atelier composition using existing, source-labeled game objects |
| 63 | Accessible Night-inspired and Founder-inspired website palette choices |
| 64 | Companion role picker for all six spirits |
| 65 | Filterable painted-decoration gallery |
| 66 | Responsive gallery refinements and accessible bond comparison |
| 67 | Homepage shortcuts to the atelier, companion portraits and art gallery |
| 68 | Direct classic, trail and single-board browser-play entry points |
| 69 | Website-only release notes and clearer creator resources |
| 70 | Release manifest, new asset coverage and world-page verification |
| 71 | Local interaction regression tests and link/ARIA/manifest checks |

The atelier is an illustrative website composition, not a native screenshot or a simulated purchase. Existing iOS and Android asset provenance remains explicit; no native app release claim, native code changes, new tracking, or CI workflows.

Validation in the connector environment: five changed HTML pages, 299 local references, 83 fragment references, 40 ARIA references and 33 release manifest entries passed structural checks. Actual committed JavaScript was exercised against mocked DOM controls, including palette toggles, all six companion mappings, unknown-value fallback, filter state and no-controls fallback. Full Node-suite and visual browser/device validation are still outstanding. Run locally:

```sh
node --test tests/*.test.mjs
node scripts/generate-beta.mjs --check
python3 scripts/check-live-site.py --cache-bust --strict-content
```

Release ID: `festival-2026-12-01-r71`. The hosting setup is unchanged. Check the custom domain separately from GitHub Pages deployment status.
