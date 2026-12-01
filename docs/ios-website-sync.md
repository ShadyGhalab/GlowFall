# iOS website sync — 2026-12-01

## Source of truth
- Native app: `ShadyGhalab/Glowfall-iOS` main commit `8c86ebd7bbb0ff3d7dfd4ab5c5bdd720fb18a7ab`.
- Reviewed `fastlane/metadata/en-US/description.txt`, `release_notes.txt`, `promotional_text.txt`, `fastlane/media-review/README.md`, `Glowfall/HowToPlayView.swift`, `Glowfall/GlowfallHomeTabBar.swift` and `docs/ACCESSIBILITY_RELEASE_AUDIT.md`.
- Public App Store listing (ID 6771706543) still showed Glowfall: Match 3 Puzzle on reviewed US and German pages. The festival mechanics are described in the published listing. Regional cached version histories differed, so no current version number is asserted.
- Native main metadata prepares the name Lantern Pop and the Sky Bell update. Keep the public iOS name Glowfall until the published listing confirms the rename. Android beta already uses Lantern Pop; previews are not evidence of iOS release availability.
- `assets/ios/app-icon.png` is copied byte-for-byte from `Glowfall/Assets.xcassets/AppIcon.appiconset/glowfall-app-icon.png` (source blob `587692d91a57efc733863fe74eaa7f78dc0f12ea`).
- Current site visual previews use existing compressed Android beta store images under `beta/store/screens/`, explicitly labeled as Android previews. Old iOS captures are retained in the repository but no longer presented as current gameplay.
- Native marketing screenshot files are 2.4–3.3 MB each; the connector returned empty content for inspected PNGs. The older contact sheet was visually confirmed to show pre-festival UI and was not reused. The native icon was transferred successfully.
- Do not imply that source-level VoiceOver work is independently validated; accessibility availability and support depend on the released build. Keep the existing policy and beta generator unchanged.

## Finish native media sync locally
Once the correct iOS release is confirmed, export the current screenshots from `fastlane/screenshots/en-US/` in the native repo. Review every image against the actual installed build. The current marketing sequence is Lantern Ghost, Firework blast, long chain, Starburst, spirit companions, Sky Map, Still Night, home ritual, fox parade and goldfish. Resize the existing originals to web-friendly dimensions and encode JPEG/WebP without cropping the game screen. Add to `assets/ios/screenshots/` and update hero, events, journey and gallery captions to identify iOS captures accurately. Preserve Android preview as its own gallery or beta portal. Recheck all ten images and the published store name before deploying.

## Local validation
No GitHub Actions workflow is added. From the website repo:
```sh
node --test tests/homepage-sync.test.mjs tests/beta-portal.test.mjs tests/beta-interaction.test.mjs
node scripts/generate-beta.mjs --check
python3 -m http.server 8765
```
Review 320px, 390px, tablet and desktop layouts; keyboard navigation, mini-game, gallery dialog and mobile menu; check store and beta links. Deploy using the existing hosting mechanism only after review.
