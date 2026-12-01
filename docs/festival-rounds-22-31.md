# Festival website follow-up — rounds 22–31

Based on website main `976229d1b6d3e22d686b1996c0a5aebe576f3b5f` and native main `8c86ebd7bbb0ff3d7dfd4ab5c5bdd720fb18a7ab`. The public iOS listing reviewed on 1 December 2026 still shows Glowfall 1.6. Browser features are explicitly separate from native gameplay.

| Round | Deliverable |
| --- | --- |
| 22 | Six handcrafted festival-trail boards |
| 23 | Progressive chain targets (3, 4, 4, 5, 5, 6), verified solutions |
| 24 | Target-aware prefix-preserving hints and named selection order |
| 25 | Non-interactive SVG chain path, resizing and reduced-motion behavior |
| 26 | Per-puzzle recap, separate opt-in trail record and shareable mode link |
| 27 | Dedicated play route using the same homepage puzzle engine |
| 28 | Explicit iOS screenshot destination and labeled Android artwork |
| 29 | Focused responsive play layout, navigation and guide links |
| 30 | Release fingerprint, sitemap and live checker update |
| 31 | Pure rule tests, simulated DOM gameplay tests and documented acceptance |

## Validation

All six boards have legal solutions. The actual shared script ran in a simulated DOM for classic and trail completion, target-aware hints, mode switching, valid/invalid daily URL inputs, explicit local record opt-in/clear, and pointer drawing/backtrack/cancel. This is not a real browser rendering, accessibility or device test. Run the entire Node test suite locally and test Safari/Chrome on touch and desktop before making any device support claims.

```sh
node --test tests/*.test.mjs
node scripts/generate-beta.mjs --check
python3 -m http.server 8765
# In another terminal:
python3 scripts/check-live-site.py --base-url http://localhost:8765/ --strict-content
python3 scripts/check-live-site.py --cache-bust --strict-content
```

## Native media and deployment

The full-size native marketing screenshots and the 1.06 MB Moon Garland artwork still returned empty binary content through the connector. Existing Android beta imagery remains labeled; the official App Store page is linked as the source for published iPhone/iPad captures. No third-party image hotlinking, fabricated screenshots, new tracking, new CI workflows or changes to native code. Public homepage and world page checks returned different release freshness; the exact public release cannot be established from a cached HTML response alone. The website marker is `festival-2026-12-01-r31`.
