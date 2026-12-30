#!/bin/bash
# 使い方: NM=(esbuild, three, firebase, fontsource を入れた node_modules) bash build.sh
set -e
cd "$(dirname "$0")"; NM=${NM:-$PWD/node_modules}; export NODE_PATH=$NM
rm -f kasane/*.js; cp src/index.html src/style.css kasane/
$NM/.bin/esbuild src/app.js --bundle --splitting --format=esm --minify --target=es2022 --outdir=kasane --entry-names=app --chunk-names='[name]-[hash]' --legal-comments=none --log-level=warning
python3 tools/font.py "$NM"
