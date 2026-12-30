#!/bin/bash
# 使い方: NM=(esbuild, firebase, fontsource を入れた node_modules) bash build.sh
set -e
cd "$(dirname "$0")"; NM=${NM:-$PWD/node_modules}; export NODE_PATH=$NM
rm -f word-atlas/*.js; cp src/index.html src/style.css word-atlas/
$NM/.bin/esbuild src/app.js --bundle --splitting --format=esm --minify --target=es2022 --outdir=word-atlas --entry-names=app --chunk-names='[name]-[hash]' --legal-comments=none --log-level=warning
python3 tools/font.py "$NM"
