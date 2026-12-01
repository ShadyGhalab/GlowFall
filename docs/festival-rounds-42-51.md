# Festival website follow-up — rounds 42–51

Base: website `09950d04fcbc7c47a1ac6c1fb082c9343c3ac5c4`. Native source reviewed at `8c86ebd7bbb0ff3d7dfd4ab5c5bdd720fb18a7ab`: BonusGuideView.swift, GlowfallMechanics.swift, GlowfallLevelDefinition.swift. App Store search still identified the festival-era Glowfall title; the newer development rename is not announced as released.

| Round | Deliverable |
| --- | --- |
| 42 | Individual single-board practice for all six trail boards |
| 43 | Validated practice deep links and clear mode switching |
| 44 | Post-run chosen and longest route review |
| 45 | Practice-specific sharing and isolation from run records |
| 46 | Visual practice library and first-time player guidance |
| 47 | Six native bonus helpers and nine power/obstacle/encounter explanations |
| 48 | Original labeled shrine artwork previews and supporting navigation |
| 49 | MIME checking and machine-readable live release diagnostics |
| 50 | Reviewed screenshot-gallery preparation with exact output hashes and device provenance |
| 51 | Twelve simulated-DOM regression scenarios and release checks |

## Native media

The connector cannot transfer the large native marketing PNGs. Existing official App Store links and labeled Android beta media remain; no iOS screenshot parity is claimed. Native guide descriptions summarize source behavior, with installed-version caveats.

From a local website checkout:

```sh
python3 scripts/import-ios-media.py --ios-repo ../Glowfall-iOS --device both --max-width 1200 --output /tmp/glowfall-native-review
# Open review.html and inspect every image against the actually published build.
python3 scripts/prepare-ios-gallery.py --source /tmp/glowfall-native-review --output /tmp/glowfall-reviewed-gallery --published-version VERSION --confirm-reviewed
```

Replace VERSION with the numeric app version personally verified during review. The preparation tool verifies all expected scenes, image dimensions, file hashes, names and provenance. It does not independently confirm the App Store version or publish files. After inspection, add the candidate directory under media/ios/ and update the homepage, press links, sitemap and release checks in a separate PR. The importer and gallery utility have not been run on the native image collection in this session.

## Deployment verification

```sh
node --test tests/*.test.mjs
node scripts/generate-beta.mjs --check
python3 scripts/check-live-site.py --cache-bust --strict-content --json-report /tmp/glowfall-release-report.json
```

The report records expected and observed content hashes, HTTP content types, cache headers, release ID and route results. Previous Pages deployment success did not establish the public custom domain's freshness: the available public homepage response showed older content and the release manifest/play page could not be retrieved. No changes to DNS, deployment credentials, native code, tracking or CI workflows.

The gameplay script passed all twelve simulated DOM scenarios, including six individual practice boards, opt-in record isolation, validation of URL inputs, explicit classic switching, and chosen/optimal path review. Real-browser and device testing and the complete Node suite remain outstanding. Release: `festival-2026-12-01-r51`.
