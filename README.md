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

## Festival trail (rounds 22–31)

The dedicated `/play/` route uses the same puzzle script as the landing page. Classic and daily remix remain available; the festival trail adds six fixed boards with increasing targets. Use `node --test tests/*.test.mjs` and the read-only release checker before shipping. See [rounds 22–31](docs/festival-rounds-22-31.md).

## Festival follow-up (rounds 32–41)

The practice controls and shrine artwork collection are documented in [rounds 32–41](docs/festival-rounds-32-41.md). The local iOS media importer supports `--device iphone`, `--device ipad` and `--device both`; the resulting `review.html` and manifest are for manual review, not automatic publication.

## Festival follow-up (rounds 42–51)

See [rounds 42–51](docs/festival-rounds-42-51.md) for individual practice, native gameplay reference, reviewed-media preparation and the read-only JSON deployment audit. No automatic publishing or CI was added.

## Festival follow-up (rounds 52–61)

See [rounds 52–61](docs/festival-rounds-52-61.md) for verified original spirit portraits, source-based companion roles, native night modifiers and board/path inspection. The website release ID is also visible in the homepage and play-page footers.

## Festival follow-up (rounds 62–71)

See [rounds 62–71](docs/festival-rounds-62-71.md) for the shrine atelier, accessible companion comparisons, gallery filters, direct browser-play shortcuts and updated release checks.

## Festival follow-up (rounds 72–81)

See [rounds 72–81](docs/festival-rounds-72-81.md) for the journey atlas, source-defined level explorer, illustrated regional guide, scoring workshop and difficulty reference. No new workflows.

## Festival follow-up (rounds 82–91)

See [rounds 82–91](docs/festival-rounds-82-91.md) for the complete shrine catalog, original artwork, restoration budget planner, cosmetic slot preview and companion bond tool. No new workflows.

## Festival follow-up (rounds 92–101)

See [rounds 92–101](docs/festival-rounds-92-101.md) for the festival handbook, daily and streak previews, booster reference, power-lantern thresholds, Sky Bell development lab and untimed practice. No new workflows.

## Festival follow-up (rounds 102–111)

See [rounds 102–111](docs/festival-rounds-102-111.md) for Expert Trail, six additional practice puzzles, independent opt-in records, UTC remix replay, hint focus and browser regression coverage. No new workflows.

## Festival follow-up (rounds 112–121)

See [rounds 112–121](docs/festival-rounds-112-121.md) for compact play, visual board controls, quick practice, library filtering, practice-only path analysis, keyboard navigation and per-board statistics. No new workflows.
