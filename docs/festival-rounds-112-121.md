# Festival website follow-up — rounds 112–121

| Round | Deliverable |
| --- | --- |
| 112 | Optional compact play layout, preserving active run and controls |
| 113 | Independent high-contrast board palette |
| 114 | Optional visual row/column coordinates with unchanged spoken labels |
| 115 | In-place selector covering all twelve practice boards |
| 116 | Search and combined collection/target filters with live result counts |
| 117 | Practice-only reachable-path analysis without revealing the route |
| 118 | Keyboard board and ready Light chain focus navigation |
| 119 | Live run statistics, per-board hints and stale-hint cleanup |
| 120 | Responsive controls, accessibility instructions, and cross-links |
| 121 | Expanded simulated DOM regression and independent exhaustive path checks |

These changes are website-only. The existing twelve handcrafted trail boards and all saved-record rules remain unchanged. The new display choices are local to the page and are not persisted. Path analysis is available only in individual practice, not recorded runs. The keyboard L shortcut moves focus only while a board tile is focused and the target has been met. Existing explicit activation is required. No new native changes, telemetry or CI workflows.

Validation before merge: all 28 simulated DOM scenarios passed, including the original 21; 1378 independently enumerated legal path prefixes matched the practice analyzer; 432 combined library filter cases passed; checked 9 changed pages, 581 local references, 178 fragments, 74 ARIA references and 55 manifest entries. The actual browser, assistive technology on real devices, and full Node suite remain unverified.

```sh
node --test tests/*.test.mjs
node scripts/generate-beta.mjs --check
python3 scripts/check-live-site.py --cache-bust --strict-content
```

Release ID: `festival-2026-12-01-r121`. GitHub Pages deployment and custom-domain freshness are separate checks.
