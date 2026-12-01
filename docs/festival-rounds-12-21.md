# Festival follow-up — rounds 12–21

## Scope and evidence

Based on website main `4c2cb73a73bd03e738aeb2ffc460eae7b7f18218`, following PR 25's SEO improvements. Native source reviewed at `8c86ebd7bbb0ff3d7dfd4ab5c5bdd720fb18a7ab`. The [public App Store listing](https://apps.apple.com/xk/app/glowfall-match-3-puzzle/id6771706543) reviewed on December 1, 2026 still describes Glowfall 1.6 and the festival update. Keep the public name; the iOS development rename to Lantern Pop is not announced as released.

| Round | Change |
| --- | --- |
| 12 | Hero incorporates existing festival illustration with framed gameplay previews |
| 13 | Illustrated three-lantern chain and contextual player-guide links |
| 14 | Play-style cards for planning, combos and discovery |
| 15 | Exact native Comet Vane art import and source attribution |
| 16 | Quick answers and clearer paths to game, beta and support |
| 17 | Optional native-inspired finger/mouse drawing in the browser puzzle |
| 18 | Tap and keyboard fallback, explicit chain clearing, pointer cancellation and backtracking |
| 19 | Static Pages hosting marker, custom 404 and cache-versioned changed assets |
| 20 | Release fingerprint and read-only route, asset and byte verification |
| 21 | Local regression coverage and documented release/interaction checks |

## Remaining native media gap

See [native artwork provenance](native-artwork.md). The latest native marketing screenshots still exceed the connector's binary transfer capability. Android beta screenshots remain identified as such; native artwork is not a native screenshot. Use the existing `scripts/import-ios-media.py` from a local native checkout, review images against the release, then update the gallery. No new marketing claims about development-only accessibility or Sky Bell are made.

## Local verification

```sh
node --test tests/*.test.mjs
node scripts/generate-beta.mjs --check
python3 -m http.server 8765
# Run in a second terminal:
python3 scripts/check-live-site.py --base-url http://localhost:8765/ --strict-content
python3 scripts/check-live-site.py --cache-bust --strict-content
```

The last command checks the production site against the current local checkout. The release marker is not a deployment receipt. GitHub Pages build success alone does not establish that the custom domain serves the current files. Check the release JSON and exact hashes, route markers, redirect host, Age and X-Cache. If it is stale, inspect Pages deployment settings, custom domain DNS and cache behavior before changing hosting.

### Browser acceptance

- Test mouse and touch drawing on phone and desktop: draw a chain, backtrack one tile, reject mismatched/diagonal/revisited tiles, release, choose Light chain explicitly.
- Cancel with pointercancel, lost capture, or window blur: restore pre-gesture path and hints. Reset should end an active gesture; no auto-clear or progress change on cancel.
- Toggle drawing off: regular taps, scrolling over the board, keyboard arrows and Enter/Space remain usable. Test browser without Pointer Events.
- Verify every screenshot dialog, mobile navigation, daily remix, optional records, sharing, and all guide/support links. Check narrow widths, zoom, focus visibility and reduced motion.
- Check the custom 404 on an invalid path. Test live website release using the checker.

No workflows, hosting credentials, custom-domain settings, tracking, dependencies or native code changes are added.
