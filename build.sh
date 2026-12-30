#!/bin/bash
# 使い方: NM=(esbuild, firebase, fontsource を入れた node_modules) bash build.sh  (絵は tools/shoot.py、書体に fontTools と brotli)
set -e
cd "$(dirname "$0")"; NM=${NM:-$PWD/node_modules}; export NODE_PATH=$NM
rm -f toride/*.js; cp src/index.html src/style.css toride/
$NM/.bin/esbuild src/app.js --bundle --splitting --format=esm --minify --target=es2022 --outdir=toride --entry-names=app --chunk-names='[name]-[hash]' --legal-comments=none --log-level=warning
python3 tools/font.py "$NM"
