# 使い方: bash src/build.sh (esbuild と three・firebase が必要)
set -e
cd "$(dirname "$0")/.."; NM=${NM:-/home/claude/dl/npm/node_modules}; export NODE_PATH=$NM; ES=$NM/.bin/esbuild; OUT=${OUT:-site}
sed "s/import {FB} from '.\/config.js';//" src/_a.js > src/main.js; cat src/_b.js src/_c.js src/_d.js >> src/main.js
rm -f "${OUT:?}"/*.js; cp src/style.css src/index.html "$OUT"/
$ES src/main.js --bundle --splitting --format=esm --minify --target=es2021 --outdir="$OUT" --entry-names=app --chunk-names='[name]-[hash]' --legal-comments=none --log-level=warning
ls -la "$OUT"/*.js | awk '{print $5,$9}'
