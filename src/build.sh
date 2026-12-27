# 使い方: bash src/build.sh (esbuild と three・firebase が必要)
set -e
cd "$(dirname "$0")/.."; NM=${NM:-/home/claude/dl/npm/node_modules}; export NODE_PATH=$NM; ES=$NM/.bin/esbuild; OUT=${OUT:-site}
cp src/_a.js src/main.js; cat src/_b.js src/_c.js src/_d.js >> src/main.js
rm -f "${OUT:?}"/*.js; cp src/style.css src/index.html "$OUT"/
TV=$(cat "$OUT"/tex/shape.bin "$OUT"/tex/momo*.webp | sha256sum | cut -c1-8)
$ES src/main.js --define:__TV__="\"$TV\"" --bundle --splitting --loader:.json=json --format=esm --minify --target=es2021 --outdir="$OUT" --entry-names=app --chunk-names='[name]-[hash]' --legal-comments=none --log-level=warning
ls -la "$OUT"/*.js | awk '{print $5,$9}'
NET=$(basename $(ls "$OUT"/net-*.js)); GM=$(basename $(ls "$OUT"/game-*.js))
sed -i "s|<link rel=\"stylesheet\" href=\"style.css\">|&\n<link rel=\"modulepreload\" href=\"$NET\">\n<link rel=\"preload\" as=\"image\" href=\"img/poster.webp\">\n<link rel=\"preload\" as=\"image\" crossorigin href=\"tex/momo.webp?$TV\">|" "$OUT"/index.html
V=$(cat "$OUT"/*.js "$OUT"/style.css "$OUT"/tex/* "$OUT"/img/*.* | sha256sum | cut -c1-10)
sed "s/__V__/$V/" src/sw.js > "$OUT"/sw.js
sed -i "s|<link rel=\"modulepreload\"|<link rel=\"modulepreload\" href=\"$GM\">\n&|" "$OUT"/index.html
