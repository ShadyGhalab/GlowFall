# Festival website follow-up — rounds 52–61

Base: website `7e00095225bb0408d968dafcc9fd7754e9f51d44` (includes OpenSEO PR #30). Native source at `8c86ebd7bbb0ff3d7dfd4ab5c5bdd720fb18a7ab`: GlowfallSpiritType.swift, GlowfallMechanics.swift, GlowfallLevelDefinition.swift.

| Round | Deliverable |
| --- | --- |
| 52 | Six original spirit portraits transferred from the Android development asset directory; exact source Git hashes |
| 53 | Responsive visual companion collection with descriptive image alternatives |
| 54 | Native-source companion roles, discovery clues and bond-level comparisons |
| 55 | Three illustrated companion features on the homepage and press resource links |
| 56 | Four source-defined native night modifiers and strategy guidance |
| 57 | Puzzle mode controls before the board |
| 58 | Optional text board reader describing rows, target and current path |
| 59 | Visual chosen and longest-path diagrams with text equivalents |
| 60 | Visible website release ID and updated diagnostic asset coverage |
| 61 | Local provenance, link, structure and gameplay regression checks |

The six portraits are **Android development assets**, not iOS screenshots. See `docs/spirit-art-provenance.json` for the exact source paths, SHA values and dimensions. Native companion effect values are source-defined and may vary in released builds. No new iOS screenshot parity claim is made. Full-size iPhone/iPad marketing images remain unavailable through the repository connector. Existing native media preparation tools remain local-only.

The final branch checks covered six HTML pages, 312 local references, 75 fragment references, 48 ARIA references and 8 additional invariants, plus all 14 simulated gameplay scenarios. JavaScript syntax checked. Actual browser, device and complete Node-suite tests remain outstanding. Run locally:

```sh
node --test tests/*.test.mjs
node scripts/generate-beta.mjs --check
python3 scripts/check-live-site.py --cache-bust --strict-content --json-report /tmp/glowfall-release-report.json
```

Release ID: `festival-2026-12-01-r61`. A successful GitHub Pages deployment is not proof of custom-domain freshness. The public homepage retrieved during this work did not include the previous practice-library changes, and the play and manifest paths were unavailable through the public retrieval tool. No changes were made to DNS or hosting settings. No new workflows, tracking or native code changes.
