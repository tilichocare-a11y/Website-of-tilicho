#!/bin/sh
# Copies ONLY the public website files into dist/ (what Cloudflare publishes).
# Run automatically by `npx wrangler deploy` (see wrangler.jsonc). Safe to run by hand: sh tools/build_dist.sh
set -e
cd "$(dirname "$0")/.."
rm -rf dist
mkdir -p dist/images
cp index.html 404.html privacy.html terms.html returns.html shipping.html styles.css main.js \
   favicon.ico favicon-*.png apple-touch-icon.png og-image.jpg \
   robots.txt sitemap.xml site.webmanifest _headers dist/
cp images/*.webp dist/images/
mkdir -p dist/fonts && cp fonts/*.woff2 fonts/*.txt dist/fonts/
[ -d blog ] && cp -r blog dist/blog
# old game address: only a redirect to /wand-game/ (it was shared in the Instagram bio)
[ -d game ] && cp -r game dist/game
# the Tilicho Wand Game (/wand-game/, linked from "See how it works" on the home page)
[ -d wand-game ] && cp -r wand-game dist/wand-game
# product videos and reels (if any were added), without the README notes
if [ -d videos ]; then
  find videos -type f ! -name 'README.txt' | while read -r f; do
    mkdir -p "dist/$(dirname "$f")"
    cp "$f" "dist/$f"
  done
fi
echo "dist/ ready: $(find dist -type f | wc -l) files"
