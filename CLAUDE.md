# Tilicho Cleaning: website (tilichocare.com)

Static, single-page marketing site. Plain HTML/CSS/JS, no build step, no framework.
Orders happen on WhatsApp (pre-filled messages), so there is no cart or checkout.

## Brand
- **Name:** Tilicho Cleaning / Tilicho Care (legal: **Tilicho Care Pvt. Ltd.**, owner confirmed Dec 2026; used in footer, JSON-LD, policy pages). Domain: tilichocare.com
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
| `--red` | `#e8050f` | ONLY offers, prices, badges ("20% off") |
| `--wa` | `#08823a` | **Every WhatsApp button is green** (owner request, Dec 2026), except these the owner chose: the reels "Send my video" pill is **white with blue text**; **blue with white text**: the offer pop-up's "Claim discount", "Order now" in the header and the phone bottom bar, "Join the Refill Club", both contact-form send buttons, the distributor "Apply on WhatsApp" fallback and the floating WhatsApp button (Jan 2027). Green stays on the main wand and refill order buttons and "Order on WhatsApp" in the menu. Darker WhatsApp green: 4.9:1 with white text. Hover `--wa-700` `#066b30` |
| `--red-700` | `#c0040c` | Hover for red buttons |
| `--ink` | `#0d1b3e` | Body text (dark navy). Never red paragraphs |
| `--ink-soft` | `#44506a` | Secondary text |

Refill fragrance colours (refill section and shop card dots only): Blue Ocean `#0779ad`, Scentless `#e7ecf2`, Forest `#1d7a4b`.

Font: **Inter** (variable, self-hosted `fonts/inter-latin-v1.woff2`, OFL licence in `fonts/Inter-OFL.txt`); one family for headings and body. No Google Fonts request. If the font file changes, give it a new name (`-v2`).

### Design direction (v4, current): one-product cleaning brand
Clean, premium storefront (cues from Clorox / Scotch-Brite / Suvaam: white space, pale-blue panels, rounded tiles, calm
motion) that focuses on ONE product: the Tilicho Toilet Wand, plus its Scrub Heads Refill. No other products.
Page order: announcement bar (20% off offer) → sticky header (logo · menu: The wand / How it works / Refills / Videos /
FAQ / Contact · offer price ≥1100px · green "Order now"; phone menu ends with offer price, green order button, phone)
→ hero (box + wand on white plate, struck price, no badge circle; "Wand, caddy and 16 scrub heads" + delivery times) → 4 perks →
starter kit (#toilet-wand: box photo, one buying card with two radio choices `name="kit"`, starter kit NPR 1,559 or kit + 24 heads
NPR 2,558, one order button per choice switched by CSS `:has()` with JS `data-kit` fallback) → "See how it works" (#how) →
refills (#refills, "Recommended" = 24 heads) → videos (#reels, "Watch the Tilicho wand in action") → our story (#about) → FAQ →
distributor → contact → footer. The "Shop Tilicho" section was removed (Jan 2027, it repeated the products).
Motion: soft fade-up reveals, gentle hero float, card lift + image zoom on hover, smooth accordion, pulse on offer badge.

## Products & prices
| Product | Pack | Price |
|---|---|---|
| Tilicho Toilet Wand starter kit (hero product) | handle + storage caddy + **16 heads** | **NPR 1,949 → NPR 1,559** (launch offer, 20% off; owner set NPR 1,949 on 21 Dec 2026) |
| Scrub Heads Refill "Try pack" | 8 heads | **NPR 399** (NPR 50/head, ~3 weeks, ~NPR 19/day), delivery charge applies |
| Scrub Heads Refill "Most popular" (default) | 24 heads | **NPR 1,099** (NPR 46/head, ~10 weeks, ~NPR 16/day), free delivery inside the valley |
| Scrub Heads Refill "Best value" | 32 heads | **NPR 1,399** (NPR 44/head, ~3 months, ~NPR 15/day), free delivery anywhere in Nepal |
| Refill Club (members, WhatsApp reorder reminder) | 24 heads | **NPR 999**, free delivery inside the valley |
| Checkout add-on (one-time, with the wand) | 24 heads | **NPR 999**, ships with the set |

All refill packs come in **Blue Ocean, Scentless or Forest**.

- **Launch offer:** 20% off the starter kit (NPR 1,559 instead of NPR 1,949) for the **first 500 customers**. Does NOT
  apply to refills. Shown as a struck price + red "20% off" tag.
- **Refill picker** (`#refills`): pack radios `name="refill-pack"` (8/24/32, 24 checked) + fragrance radios. There is one
  real WhatsApp link per pack × fragrance (`.refill-order[data-pick="24|Blue Ocean"]`, 9 links); CSS `:has()` shows the
  matching one, JS sets `data-pick` on `.prod-refill` as a fallback, and without both the default (24, Blue Ocean) shows.
  Refill Club panel (`data-order="club"`) sits under the refill section; the add-on (`data-order="addon"`) is in `#toilet-wand`.
- ⚠ Refill Club membership rules (who can join, how it ends) are not yet defined by the owner; the terms page says members
  can leave any time by messaging us.
- The fragrance choice is only for refills; the starter kit's 16 heads are standard.
- Drain sticks, bleach and glass cleaner were REMOVED from the site (Dec 2026). Do not re-add other products.
- A 16-head box usually lasts about 6–7 weeks.
- Wand usage: click a fresh head onto the handle → scrub → press button to drop used head in the bin.
  **Box says "DO NOT FLUSH"**: heads go in the bin, never the toilet.
- Refill image: the "REFILL PACK · 8 scrub heads per pack" panel from the box artwork (no real refill photo yet).

## Business details
- Delivery: **all over Nepal**: **1–2 days in Kathmandu Valley, about 3–4 days in the rest of Nepal** (owner, Jan 2027). Charges are confirmed per order.
- Returns: replacement if the product **arrives damaged** (site says: report within 48 hours with photos; ⚠ the 48-hour window still needs owner confirmation).
- Payment methods: **not yet confirmed** (owner mentioned Cash on delivery, eSewa, Khalti, still to confirm). The FAQ currently says options are confirmed on WhatsApp.
- "Pre-loaded with cleaner" for wand heads: **NOT confirmed**. The benefit is commented out in `index.html`; enable only when confirmed.
- **WhatsApp / phone / Viber:** +977 9763615816 (`phoneIntl: '9779763615816'`). Also written into static links in the HTML.
- **Email:** tilichocare@gmail.com
- **Instagram:** @tilicho_care (https://www.instagram.com/tilicho_care/): footer icon, contact card, footer link, JSON-LD `sameAs`.
- ⚠ Open questions from the box artwork / video (not yet resolved with the owner):
  box bottom panel still has draft text (material, country of origin).

### Still placeholders (fill in `main.js` → `TILICHO` config at the top)
`address`, `facebook`, `tiktok`. Social icons and the address lines stay hidden until these are set
(address: also replace the hidden fallback text `[Your address], Nepal` in index.html). If the phone number changes, update `main.js` AND the
static `wa.me/9779763615816`, `tel:` and `viber:` links in `index.html` and `tools/build_pages.py`.

## SEO (search terms)
- People search for **"disposable toilet brush"** as well as "toilet wand". Owner (23 Dec 2026): **"toilet wand" is the main
  name**, used much more often; "disposable toilet brush" appears only in a few key spots: title
  ("Tilicho Toilet Wand | Disposable Toilet Brush in Nepal"), meta description,
  one image alt, the first FAQ answer and JSON-LD (`alternateName`, `category: Toilet brushes`, FAQPage). Related terms used naturally:
  toilet brush with replaceable heads, disposable toilet scrubber, replacement / refill heads, toilet brush price in Nepal.
  Don't keyword-stuff; write for people first.
- Landing article for that search: `blog/disposable-toilet-brush-nepal.html` (first entry in `tools/blog_posts.py`),
  linked from the homepage FAQ and from other posts. `blog/how-to-use-a-toilet-wand.html` targets "how to use a toilet wand"
  and is linked from `#how` (`.guide-more`). Every post's `related` list should include one of these two.
- The homepage FAQ has exactly **5 questions** (owner request); keep it short. FAQPage JSON-LD must match them.

## Content rules
- Do NOT invent customer reviews, awards, certifications, or product claims (e.g. "kills 99% germs").
- The reviews section exists in `index.html` with the `hidden` attribute; only enable with real reviews.
- Red is never used for paragraphs.

## Files
- `index.html`: the whole one-page site (sections: hero, perks, #shop, #how (video player), #toilet-wand, #refills, #reels, #reviews (hidden), #about, #faq, #distributor, #contact).
- **Videos:** `TILICHO.videos.wand` in `main.js`: set `mp4` (+ optional `poster`) for a file in
  `videos/`, or `youtube` (video ID). When empty, the player shows a labelled **animated SVG demo** (CSS keyframes, 7.5 s) with the step list highlighting in sync. No real videos have been supplied yet.
- **Reels** (`#reels`, "Tilicho in real homes"): listed directly in `index.html`, one `<li class="reel-item">` per video
  (`data-type` review|product; `<a class="reel" href="videos/reels/x.mp4" data-reel data-title data-name data-poster>`;
  YouTube Short: add `data-youtube="ID"`; Instagram/TikTok link: plain link without `data-reel`). Without JS the link
  plays the file; with JS it opens the full-screen `<dialog>` player. Current reels: `tilicho-launch-film.mp4` (20 s launch film, first in the row; 720p re-encode of `images/src/reel-launch-20s-original.mp4`, cover = 2 s frame), `tilicho-wand-demo.mp4` (product
  video: unboxing & how it works, 0:36, re-encoded from `images/src/reel-wand-demo-original.mp4`). The two customer slots
  are "coming soon" placeholders + a "send us your video" card. Never add fake or unpermitted customer videos.
- **Videos slider** (`#reels`, owner Jan 2027): on phones (<600 px) the reel row is a swipe slider (CSS scroll-snap, works
  without JS; centred card full size via `animation-timeline: view()`); JS adds `.reel-nav` arrows + dots and auto-slides every
  4.5 s while on screen, stopping for good once the visitor touches it (off with reduced motion). From 600 px all cards fit in one row
  and the controls hide.
- **Product images:** `box-front-v2-*` = flat box front (`box-front-v2.jpg`), `wand-v2-*` = wand in caddy
  (`wand-product-v2.webp`, transparent), `refill-pack-v1-*` = refill panel cut from `images/src/box-dieline.pdf`.
- **Box photo (hero + toilet wand shop card + JSON-LD):** `hero-box-v3-360.webp` (from `images/src/hero-box-v3.png`).
  The older `box-3d-v2` render is no longer published.
- **CSS/JS are cache-busted** with `styles.css?v=N` / `main.js?v=N` in `index.html`, `tools/build_pages.py` and
  `tools/build_single.py` (currently `v=18`; `tools/site_chrome.py` holds the number for generated pages). Bump N in all three whenever styles.css or main.js change, otherwise
  returning visitors get the new page with an old cached stylesheet (this once hid the Pine pouch).
- **Image file names are versioned** (`box-3d-v2-*`, `box-front-v2-*`, `wand-v2-*`, `pouch-pine-v2-*`) because `_headers`
  tells browsers/Cloudflare to cache images for 30 days. When an image changes, give it a NEW name (e.g. `-v3`) in
  `tools/build_images.py`, `index.html` and `tools/build_single.py`, otherwise visitors keep seeing the old one.
- The owner asked to REMOVE the 3D box preview (Dec 2026). Do not re-add it.
- **Controls must work without scripts and without pop-ups** (in-app browsers such as the Claude viewer,
  Facebook/Instagram/TikTok may block both). So: order/notify/WhatsApp buttons are real `<a href="https://wa.me/...">`
  links (static fallback in HTML, `main.js` adds the phone number); the refill fragrance picker and the reel filters are radio inputs styled with CSS `:has()`
  (JS only sets `data-fragrance` as a fallback); refill order buttons are one real link per fragrance;
  FAQ and the distributor form use `<details>`. `.js-only` / `.nojs-only` classes switch fallbacks.
  Test with `javaScriptEnabled: false` as well as normally, on a touch-phone viewport.
- `tilicho-website.html`: single-file preview (images, CSS, JS, font inlined; reel videos and blog/game links point to tilichocare.com so the file stays under 1 MB, a 9 MB file was cut off halfway in the app viewer), generated by `python3 tools/build_single.py`. Not for hosting.
- `styles.css`: all styles; design tokens at the top. Animations respect `prefers-reduced-motion`.
- `main.js`: contact config, WhatsApp order links, forms → WhatsApp/email, header shrink, mobile menu, scroll reveal.
- `privacy.html`, `terms.html`, `returns.html`, `shipping.html`, `404.html`: **generated** by `python3 tools/build_pages.py`
  (re-uses the announcement bar, header, footer and icons from index.html via `tools/site_chrome.py`).
- **Blog** (`blog/`, nav label "Cleaning tips"): generated by `python3 tools/build_blog.py` from `tools/blog_posts.py`
  (one dict per post: slug, titles, meta description, body HTML, FAQ, sources). It also rewrites `sitemap.xml`. Each post has
  BlogPosting + Breadcrumb + FAQPage JSON-LD, a table of contents, a product box and a cited sources list. Facts must come
  from cited sources; no germ-kill or health claims about Tilicho products. After editing index.html header/footer, re-run
  build_pages.py AND build_blog.py.
- **20% offer pop-up** (`<dialog id="offer-pop">` at the end of index.html, logic at the end of `main.js`): opens **5 s after
  load** (owner, Jan 2027; no scroll needed); if a dialog/menu is open or a field is focused it retries every 2 s.
  Blue text, blue "Claim discount" (WhatsApp link with the claim message, `data-order="claim"`), "No thanks", ✕, tap outside
  closes. Remembered in `localStorage['tilicho-offer-shown']` for 3 days. No email capture (there is no backend).
- **Bottom order bar (phones):** blue "Order now". With JS it hides at the hero/contact; without JS a CSS scroll-driven animation shows it after ~500 px (always shown where unsupported).
- **Phone header (≤899 px) while scrolled:** logo slides to the centre and the "Order now" button fades out (the bottom
  buybar has the order button); back to normal at the top. Needs JS (`is-scrolled`).
- **Announcement bar** is a CSS ticker (two copies of the list, second `aria-hidden`); pauses on hover, static with reduced motion. Edit text in that script, then re-run it.
- **Old game address** (`game/index.html`): the first game was removed (owner request, 29 Dec 2026). The page only redirects to `/wand-game/`,
  because `/game/` was made for the Instagram bio.
- **Tilicho Wand Game** (`wand-game/`, live at `/wand-game/`): the realistic, voiced 3D game (English/Nepali, exactly 3 levels, owner request 30 Dec 2026: "Old brush vs ToiletWand", "Modern commode", "Pan toilet". Level 1 is old problem, then Tilicho solution, ending in a factual comparison table, `vs` in `config.js`). Owner (29 Dec 2026):
  linked from the home page with a single "Play Tilicho Wand Game" button in `#how` (`.game-link`); the owner asked for the button only, no picture card.
  Self-contained; own fonts in `wand-game/fonts/`. Prices, phone and WhatsApp text are in `wand-game/config.js`: update them when the offer
  changes. Bump `?v=N` on the scripts in `wand-game/index.html` when any of its JS changes. Keep the Nepali voice credit on its start screen (CC BY-SA 4.0).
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
