# Festival website follow-up — rounds 102–111

| Round | Deliverable |
| --- | --- |
| 102 | Six new handcrafted and solver-verified expert boards |
| 103 | Separate six-puzzle Expert Trail with targets 6, 7, 8, 8, 9 and 10 |
| 104 | Six new individual practice routes; old practice links preserved |
| 105 | Illustrated expert practice library matching the actual tile data |
| 106 | Independent Expert Trail records under the existing opt-in storage and explicit share links |
| 107 | Next-board practice navigation without a page reload |
| 108 | UTC daily remix archive with explicit start and date validation |
| 109 | Keyboard-friendly focus-hinted-lantern control without selecting a tile |
| 110 | Responsive controls, homepage/guide links and cache-busted scripts |
| 111 | Expanded simulated DOM integration tests and deployment checks |

The expert boards are new website-only fixed-grid puzzles, not native app levels. The original Festival Trail boards, targets, URL precedence and classic gameplay remain unchanged. The UTC archive reuses the established remix algorithm and can repeat arrangements. No automatic storage is added; Expert Trail records follow the existing explicit opt-in, while individual practice records remain excluded. No new native changes, telemetry or CI workflows.

Validation before merge: six new boards solved; verified maxima 6, 8, 8, 9, 10, 11; 74 legal continuation checks; all 21 simulated DOM gameplay scenarios passed, including the original 14. Checked 8 changed pages, 546 local references, 170 fragments, 69 ARIA references and 53 manifest entries. The actual browser and full local Node suite remain unverified.

```sh
node --test tests/*.test.mjs
node scripts/generate-beta.mjs --check
python3 scripts/check-live-site.py --cache-bust --strict-content
```

Release ID: `festival-2026-12-01-r111`. GitHub Pages deployment and custom-domain freshness are separate checks.
