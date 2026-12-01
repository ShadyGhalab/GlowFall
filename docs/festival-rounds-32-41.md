# Festival website follow-up — rounds 32–41

Base website revision: `fef5d3db34bdfcba0ddc861f61b644ffb142bac4`. Native source reviewed at `8c86ebd7bbb0ff3d7dfd4ab5c5bdd720fb18a7ab`. The current public App Store listing and site could not be independently retrieved in this session; the existing public branding and release qualification are preserved.

| Round | Deliverable |
| --- | --- |
| 32 | Dedicated, clearly labeled mode controls |
| 33 | Optional playable-choice guidance without automatic selection |
| 34 | Explicit chain clearing and Backspace/Escape keyboard recovery |
| 35 | Consistent tap and pointer backtracking |
| 36 | Exact board-maximum comparison in results |
| 37 | Four original shrine development artworks, explicitly platform-labeled |
| 38 | Consistent Play online navigation, current-page state and section index |
| 39 | Responsive guide navigation, accurate image dimensions and compact practice controls |
| 40 | iPhone/iPad screenshot staging, per-device provenance and offline review page |
| 41 | Practice regression scenarios and release fingerprint verification |

The six trail boards have exact longest paths of 5, 4, 4, 6, 5 and 7 lanterns respectively (31 total). Guidance and completion comparison apply only to the simplified browser game. No changes to native game mechanics or purchases. Optional guidance adds no persistent storage or network calls.

The shrine collection uses the four byte-identical Android development illustrations documented in [shrine-art-provenance.md](shrine-art-provenance.md). The native Comet Vane remains a separate, labeled iOS asset. The iPhone and iPad screenshot files in the native repo exceed the connector's binary transfer capability. The iOS screenshot destination remains the official App Store listing; no fabricated screenshots or claims of platform parity.

## Local native media review

```sh
python3 scripts/import-ios-media.py --ios-repo ../Glowfall-iOS --device both --max-width 1200 --output /tmp/glowfall-native-review
```

Open `review.html` in the output directory. Review each device capture against the published app version, check the manifest's source/output hashes, and only then copy reviewed files into a separate website PR. Default single-device iPhone output names are retained; dual-device exports use distinct prefixes. This is a local staging utility, not an automatic publisher.

## Verification

```sh
node --test tests/*.test.mjs
node scripts/generate-beta.mjs --check
python3 -m http.server 8765
# In another terminal:
python3 scripts/check-live-site.py --base-url http://localhost:8765/ --strict-content
python3 scripts/check-live-site.py --cache-bust --strict-content
```

The simulated DOM exercises eight scenarios including the original five regression flows, optional assistance, keyboard recovery and maximum-chain completion. Test Safari and Chrome with real keyboard, pointer, touch, zoom and screen reader behavior separately. Release ID: `festival-2026-12-01-r41`. No new CI workflows, tracking or native changes.
