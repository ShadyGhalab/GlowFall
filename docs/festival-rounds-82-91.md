# Festival website follow-up — rounds 82–91

| Round | Deliverable |
| --- | --- |
| 82 | Seven additional original Android development WebP illustrations, verified source Git hashes |
| 83 | Full 15-piece catalog parsed from the native Swift definitions |
| 84 | Accessible category filters and responsive artwork gallery |
| 85 | Level and inventory requirements planner |
| 86 | Multi-item cumulative material totals, deficits and slot overlap warnings |
| 87 | Five-slot cosmetic collection preview |
| 88 | All six companion bond milestone tools |
| 89 | Source-based daily ritual, star and material reward guide |
| 90 | Homepage and guide cross-links, canonical URL, sitemap and deployment verification |
| 91 | Source provenance and regression tests |

Source: `docs/restoration-provenance.json`. All 15 catalog items are represented, but current installed-build availability is not asserted. The seven new images are byte-identical Android development artwork; previous original artwork is reused with platform labels. The planner assumes selected pieces have not been restored. Region associations are not additional gates in the reviewed unlock check. The slot preview is not a native courtyard simulation. No native game saves, purchases, network access, new tracking or CI workflows.

Validation performed before merge: 8 changed HTML pages, 499 local references, 135 fragment references, 62 ARIA references and 49 manifest entries. 451 budget, bond and category rule checks passed using the actual JavaScript pure functions. Seven new asset blob identities verified and eight existing asset identities checked. Full local Node suite and real-device visual testing remain outstanding.

```sh
node --test tests/*.test.mjs
node scripts/generate-beta.mjs --check
python3 scripts/check-live-site.py --cache-bust --strict-content
```

Release ID: `festival-2026-12-01-r91`. GitHub Pages deployment and custom-domain freshness are separate checks.
