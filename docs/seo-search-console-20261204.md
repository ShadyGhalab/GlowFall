# Search Console indexing follow-up — December 4, 2026

Search Console (December 3) reported new non-indexed reasons for glowfall.app: *Duplicate without user-selected canonical*, *Page with redirect* and *Alternative page with proper canonical tag*.

- `privacy.html` linked to `index.html`, a crawlable duplicate of `/`. It now links to `/` and `/#…`, and has Open Graph and X card tags.
- Every page used the 945 KB, 1024 px app icon as a 40 px header logo and favicon. They now use `assets/ios/app-icon-192.png` (58 KB). The original stays for `og:image`, structured data and the press download.
- Hand-written pages show WebP copies of the heavy beta screenshots (3.3 MB to 0.8 MB). Generated `beta/` pages are unchanged because the generator uses one path for the hero and `og:image`. Shrine catalog art stays on its provenance-tracked paths.
- English meta descriptions on accessibility, press, updates and world were expanded from page facts. Translations were not padded.

Benign by design (no change needed): `http://` → `https://` and `www.` → apex redirects, directory URLs without a trailing slash, the extensionless alias GitHub Pages serves for `*.html` files, and query-string variants that carry a canonical.

Manual follow-up for the owner: confirm **Enforce HTTPS** is on in the repository's Pages settings, publish through the existing manual workflow, then use **Validate fix** on each reason in the Search Console page-indexing report. No traffic or ranking change is guaranteed.
