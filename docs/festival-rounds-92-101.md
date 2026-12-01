# Festival website follow-up — rounds 92–101

| Round | Deliverable |
| --- | --- |
| 92 | Illustrated encounter handbook with boss, fox-fire and goldfish actions and eligibility |
| 93 | Date-based daily ritual preview, including leap-year handling |
| 94 | Six Omikuji slips, exact source draw weights and reward effects |
| 95 | Hypothetical streak Dew totals and rotating booster milestones |
| 96 | Three pre-level booster reference cards |
| 97 | Interactive power-lantern threshold workshop with the source floor |
| 98 | Explicitly labeled development-only Sky Bell charge and ring lab |
| 99 | Eight untimed knowledge questions |
| 100 | Homepage, guide, shrine, journey and play cross-links; canonical route, sitemap and manifest |
| 101 | Source provenance and local regression tests |

Source: `docs/festival-handbook-provenance.json`. Existing original development artwork and Android beta captures retain their platform labels. No new assets, app-release claims, native changes, purchases, reward draws, tracking or CI workflows. The website tools are read-only educational models; no installed-game availability is asserted. The Sky Bell lab deliberately omits native physics and motion input.

Validation before merge: 9 changed pages, 573 local references, 162 fragment references, 71 ARIA references and 52 manifest entries. 6103 date, reward, power and bell cases passed against the actual JavaScript pure functions; six fortune weights sum to 100. Full local Node suite and real-device visual testing remain outstanding.

```sh
node --test tests/*.test.mjs
node scripts/generate-beta.mjs --check
python3 scripts/check-live-site.py --cache-bust --strict-content
```

Release ID: `festival-2026-12-01-r101`. GitHub Pages deployment and custom-domain freshness are separate checks.
