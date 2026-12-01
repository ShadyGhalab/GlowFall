# Festival website follow-up — rounds 72–81

| Round | Deliverable |
| --- | --- |
| 72 | Three original, hash-matched Android development shrine illustrations |
| 73 | Five illustrated region cards, source-defined effects and repeated region cycle |
| 74 | First-50-level explorer with night modifiers and features |
| 75 | Mechanic unlock roadmap and encounter eligibility |
| 76 | Star goals and optional mastery guidance |
| 77 | Four-difficulty baseline comparison |
| 78 | Chain base-score and combo multiplier workshop |
| 79 | Cross-links from homepage, world, player guide and browser play |
| 80 | Canonical journey route, sitemap, website release notes and manifest/checker coverage |
| 81 | Source provenance and local regression tests |

Native source blob identities are recorded in `docs/journey-art-provenance.json`. These rules describe reviewed development source and do not guarantee installed-release behavior. Optional encounters are chance-based. Artwork is not presented as native gameplay captures. The score workshop does not estimate full gameplay scoring or the browser puzzle score. No native changes, additional CI or new telemetry.

Run locally:
```sh
node --test tests/*.test.mjs
node scripts/generate-beta.mjs --check
python3 scripts/check-live-site.py --cache-bust --strict-content
```

Release ID: `festival-2026-12-01-r81`. Real-browser layout and device testing remain outstanding; custom-domain deployment freshness must be checked separately.

Validation performed before merge: all 150 source-rule/score combinations (50 levels and 100 chain/combo combinations); six changed HTML pages; 367 local references, 113 fragment references, 53 ARIA references and 39 release manifest entries. The three newly transferred WebP files match their source Git blob identities. The complete local Node test suite and browser-device rendering were not run in this connector environment.
