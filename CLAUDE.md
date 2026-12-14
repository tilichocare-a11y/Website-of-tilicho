# Tilicho Cleaning: website (tilichocare.com)

Static, single-page marketing site. Plain HTML/CSS/JS, no build step, no framework.
Orders happen on WhatsApp (pre-filled messages), so there is no cart or checkout.

## Brand
- **Name:** Tilicho Cleaning (legal: Tilicho Cleaning Pvt. Ltd.). Domain: tilichocare.com
- **Tagline:** "Smarter cleaning. Easier living."
- **Story:** New Nepali cleaning-products brand; goal is to become Nepal's own trusted cleaning brand for every home.
  Name inspired by Tilicho Lake (Manang, Annapurna region, ~4,900 m). Logo = snow mountain over a lake in a
  red-bordered blue badge with white lettering.
- **Vision:** build Nepal's complete cleaning-products range.

## Colours (sampled from logo `images/src/3.jpg`; use ONLY these brand colours)
| Token | Hex | Use |
|---|---|---|
| `--blue` | `#003888` | Dominant: header text/links, buttons, footer, headings, large areas |
| `--blue-700` | `#002a6a` | Hover/pressed blue |
| `--blue-50` | `#eef4fc` | Pale tint for alternating section backgrounds |
| `--blue-100` | `#dce8f8` | Light tint (illustrations, soft chips) |
| `--red` | `#e8050f` | ONLY offers, prices, badges, Buy/Order buttons |
| `--red-700` | `#c0040c` | Hover for red buttons |
| `--ink` | `#0d1b3e` | Body text (dark navy). Never red paragraphs |
| `--ink-soft` | `#44506a` | Secondary text |

Pine green `#1d7a4b` (`--pine`) is used only on the drain-stick section (the Pine fragrance dot and the soft circle behind the pouch).

Font: **Plus Jakarta Sans** 400–800 (one family for headings and body), via Google Fonts.

### Design direction (v3, current): clean, premium storefront
The owner rejected v1 (generic) and v2 (too busy/editorial). v3 takes cues from big cleaning brands' sites
(Clorox, Scotch-Brite, Suvaam): lots of white, soft pale-blue panels, rounded product tiles, calm motion.
Keep it calm: no marquees, contour lines, rotating stamps, giant watermark text or extra sections.
Page order: announcement bar (offer) → sticky white header → hero panel (product on white plate, red "Free" badge)
→ 4-item perks strip → "Shop our range" product cards (swipe row on phones) → "See how it works" video player
→ toilet wand spotlight → drain sticks spotlight (fragrance switcher) → about → FAQ accordion
→ distributor banner (form opens on "Apply now") → contact cards + form → footer.
Motion: soft fade-up reveals, gentle hero float, card lift + image zoom on hover, smooth accordion, pulse on offer badge.

## Products & prices
| Product | Pack | Price |
|---|---|---|
| Disposable Toilet Wand (hero product) | 1 box = handle + storage caddy + **16 heads** | **NPR 1,800** |
| Drain Cleaning Sticks | **12 sticks** per pack (each 9.8 × 0.5 cm) | **NPR 350** |
| Bleach | coming soon | – |
| Glass cleaner | coming soon | – |

- Only ONE toilet wand size (16 heads). There are no 24/32-head packs.
- A 16-head box usually lasts about 6–7 weeks.
- Wand usage: click a fresh head onto the handle → scrub → press button to drop used head in the bin.
  **Box says "DO NOT FLUSH"**: heads go in the bin, never the toilet.
- Drain sticks: **Pine fragrance only** (Himalayan pine). The owner removed Lemon, Lavender and Ocean (Dec 2026); no fragrance picker.
  Use areas: kitchen sink, bathroom pipes, vanity basin, utility area. Drop one stick in the drain, run water / leave
  to work, replace every **20 days** (owner instruction, Dec 2026; the printed Pine pouch still says 3 days). Pack claims: "Cleans • Deodorises • Keeps drains flowing".
  Warning: keep away from children, avoid contact with eyes, do not mix with other cleaners.
- **Launch offer:** free drain stick with every toilet wand, for the **first 500 customers**.

## Business details
- Delivery: **all over Nepal**. Times and charges are confirmed per order (no fixed numbers published yet).
- Returns: replacement if the product **arrives damaged** (site says: report within 48 hours with photos; ⚠ the 48-hour window still needs owner confirmation).
- Payment methods: **not yet confirmed** (owner mentioned Cash on delivery, eSewa, Khalti, still to confirm). The FAQ currently says options are confirmed on WhatsApp.
- "Pre-loaded with cleaner" for wand heads: **NOT confirmed**. The benefit is commented out in `index.html`; enable only when confirmed.
- **WhatsApp / phone / Viber:** +977 9763615816 (`phoneIntl: '9779763615816'`). Also written into static links in the HTML.
- **Email:** tilichocare@gmail.com
- **Instagram:** @tilicho_care (https://www.instagram.com/tilicho_care/): footer icon, contact card, footer link, JSON-LD `sameAs`.
- ⚠ Open questions from the box artwork / video (not yet resolved with the owner):
  the demo video says "Sale upto 20% off" (site shows no discount); the new Pine pouch back says MRP NPR 370 and
  "replace every 3 days" (site: NPR 350, every 20 days); box mentions a **Refill pack (8 scrub heads)** that is not sold on the site; box says "Marketed by **Tilicho Care Pvt. Ltd.**"
  while the site footer says Tilicho Cleaning Pvt. Ltd.; box bottom panel still has draft text (material, country of origin).

### Still placeholders (fill in `main.js` → `TILICHO` config at the top)
`address`, `facebook`, `tiktok`. Social icons and the address lines stay hidden until these are set
(address: also replace the hidden fallback text `[Your address], Nepal` in index.html). If the phone number changes, update `main.js` AND the
static `wa.me/9779763615816`, `tel:` and `viber:` links in `index.html` and `tools/build_pages.py`.

## Content rules
- Do NOT invent customer reviews, awards, certifications, or product claims (e.g. "kills 99% germs").
- The reviews section exists in `index.html` with the `hidden` attribute; only enable with real reviews.
- Red is never used for paragraphs.

## Files
- `index.html`: the whole one-page site (sections: hero, perks, #shop, #how (video player), #toilet-wand, #drain-sticks, #reels, #reviews (hidden), #about, #faq, #distributor, #contact).
- **Videos:** `TILICHO.videos` in `main.js`: per product (`wand`, `drain`) set `mp4` (+ optional `poster`) for a file in
  `videos/`, or `youtube` (video ID). When empty, the player shows a labelled **animated SVG demo** (CSS keyframes:
  wand 7.5 s, drain 8 s) with the step list highlighting in sync. No real videos have been supplied yet.
- **Reels** (`#reels`, "Tilicho in real homes"): listed directly in `index.html`, one `<li class="reel-item">` per video
  (`data-type` review|product; `<a class="reel" href="videos/reels/x.mp4" data-reel data-title data-name data-poster>`;
  YouTube Short: add `data-youtube="ID"`; Instagram/TikTok link: plain link without `data-reel`). Without JS the link
  plays the file; with JS it opens the full-screen `<dialog>` player. Current reels: `tilicho-wand-demo.mp4` (product
  video: unboxing & how it works, 0:36, re-encoded from `images/src/reel-wand-demo-original.mp4`). The two customer slots
  are "coming soon" placeholders + a "send us your video" card. Never add fake or unpermitted customer videos.
- **Product images:** `box-front-*` = flat box front
  (`box-front-v2.jpg`), `wand-v2-*` = wand in caddy (`wand-product-v2.webp`, transparent). `pouch-pine-v2-*` = FRONT
  side of the new Pine pouch, cut from `images/src/pouch-pine-new.pdf`.
- **Box photo (hero + toilet wand shop card + JSON-LD):** `hero-box-v3-360.webp` (from `images/src/hero-box-v3.png`).
  The older `box-3d-v2` render is no longer published.
- **CSS/JS are cache-busted** with `styles.css?v=N` / `main.js?v=N` in `index.html`, `tools/build_pages.py` and
  `tools/build_single.py` (currently `v=7`). Bump N in all three whenever styles.css or main.js change, otherwise
  returning visitors get the new page with an old cached stylesheet (this once hid the Pine pouch).
- **Image file names are versioned** (`box-3d-v2-*`, `box-front-v2-*`, `wand-v2-*`, `pouch-pine-v2-*`) because `_headers`
  tells browsers/Cloudflare to cache images for 30 days. When an image changes, give it a NEW name (e.g. `-v3`) in
  `tools/build_images.py`, `index.html` and `tools/build_single.py`, otherwise visitors keep seeing the old one.
- The owner asked to REMOVE the 3D box preview (Dec 2026). Do not re-add it.
- **Controls must work without scripts and without pop-ups** (in-app browsers such as the Claude viewer,
  Facebook/Instagram/TikTok may block both). So: order/notify/WhatsApp buttons are real `<a href="https://wa.me/...">`
  links (static fallback in HTML, `main.js` adds the phone number); the "How it works" tabs and reel filters are radio
  inputs styled with CSS `:has()` (JS only sets `data-current` as a fallback);
  FAQ and the distributor form use `<details>`. `.js-only` / `.nojs-only` classes switch fallbacks.
  Test with `javaScriptEnabled: false` as well as normally, on a touch-phone viewport.
- `tilicho-website.html`: single-file preview (everything inlined), generated by `python3 tools/build_single.py`. Not for hosting.
- `styles.css`: all styles; design tokens at the top. Animations respect `prefers-reduced-motion`.
- `main.js`: contact config, WhatsApp order links, forms → WhatsApp/email, header shrink, mobile menu, scroll reveal.
- `privacy.html`, `terms.html`, `returns.html`, `shipping.html`, `404.html`: **generated** by `python3 tools/build_pages.py`
  (re-uses header/footer/icons from index.html). Edit text in that script, then re-run it.
- `images/src/`: original images. `tools/build_images.py`: rebuilds the WebP sizes, favicons and `og-image.jpg`
  (pass the folder with rendered PDF pages `hi-1.png … hi-8.png` to rebuild the pouch/sink images).
- `sitemap.xml`, `robots.txt`, `site.webmanifest`, `_headers` (cache rules for Netlify/Cloudflare Pages).
- **Hosting:** Cloudflare (Workers static assets) from GitHub `tilichocare-a11y/Website-of-tilicho`, branch `main`
  (`claude/tilicho-website` is kept identical). `wrangler.jsonc` runs `tools/build_dist.sh`, which copies only the public
  files into `dist/`. Deploy command `npx wrangler deploy`. Add any new public file type/folder to `build_dist.sh`.
- Analytics: paste Meta Pixel / Google Analytics into the marked `ANALYTICS SLOT` comments in the `<head>` of every page
  (for policy pages, add to index.html and re-run `tools/build_pages.py`, which copies the slot content).

## Testing
Serve locally with `python3 -m http.server 8000` and check widths 360, 768 and 1366 px.
