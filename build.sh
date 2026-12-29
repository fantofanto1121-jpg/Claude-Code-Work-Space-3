#!/bin/bash
set -e
cd "$(dirname "$0")"
npx esbuild src/app.js --bundle --minify --format=esm --outfile=out/app.js --log-level=warning
cp src/index.html src/style.css out/
cp node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-800-italic.woff2 out/font/barlow.woff2
python3 tools/font.py
