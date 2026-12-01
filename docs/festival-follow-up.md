# Festival website follow-up — rounds 2–11

Source: iOS main `8c86ebd7bbb0ff3d7dfd4ab5c5bdd720fb18a7ab`. Reviewed native HowToPlayView, GlowfallDifficulty, GlowfallMechanics, GlowfallLevelDefinition, GlowfallSpiritType, GlowfallCosmetics, ShrineStoreView, GameCenterManager, accessibility docs and English release notes. The [public App Store listing](https://apps.apple.com/xk/app/glowfall-match-3-puzzle/id6771706543) was reviewed on 2026-12-01; it showed Glowfall 1.6 and the festival update. Other storefronts may be cached or delayed. No unreleased iOS rename or accessibility certification is claimed.

| Round | Deliverable |
| --- | --- |
| 2 | Shared responsive festival field-guide design system |
| 3 | Native-source gameplay guide and chain strategies |
| 4 | Four difficulty descriptions, power lanterns and limited-move explanation |
| 5 | Five regions, six companions, daily rituals and shrine comparison |
| 6 | Accessibility page separating released settings from development work |
| 7 | Published version history and separately labeled development preview |
| 8 | Player support FAQ, purchases and bug-report help |
| 9 | Press page with native icon and labeled beta media downloads |
| 10 | Homepage resource hub, key art, canonicals, app metadata, sitemap, robots |
| 11 | Local screenshot import, read-only deployment check, static regression suite |

## Native screenshot blocker
The connector still cannot return the full 2.4–3.3 MB iOS PNGs. No Android screenshot is labeled as an iOS capture. Import from a local native checkout instead:
```sh
python3 -m pip install Pillow
python3 scripts/import-ios-media.py --ios-repo ../Glowfall-iOS --output /tmp/glowfall-native-media
```
Review every capture and the manifest against the intended published iOS build before copying any file into the site. This script does not deploy or edit homepage media references. Shrine color swatches are CSS illustrations rather than gameplay images.

## Local validation
```sh
node --test tests/homepage-sync.test.mjs tests/field-guide.test.mjs tests/beta-portal.test.mjs tests/beta-interaction.test.mjs
node scripts/generate-beta.mjs --check
python3 -m http.server 8765
# In another terminal:
python3 scripts/check-live-site.py --base-url http://localhost:8765/
python3 scripts/check-live-site.py
```
The read-only checker verifies expected route markers, not pixel rendering. Run browser keyboard, mobile viewport and screenshot inspection locally. No new GitHub Actions workflow or automated publishing is introduced.
