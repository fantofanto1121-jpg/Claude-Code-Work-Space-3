set -e
cd /home/claude/nice; E=/home/claude/dl/npm/node_modules/.bin/esbuild; export NODE_PATH=/home/claude/dl/npm/node_modules
cat src/shell_a.js src/play.js src/tail.js > src/main.js
rm -f site/*.js; cp src/style.css src/index.html site/
$E src/main.js --bundle --splitting --format=esm --minify --target=es2021 --outdir=site --entry-names=app --chunk-names='[name]-[hash]' --legal-comments=none --log-level=warning
ls -la site/*.js | awk '{print $5,$9}'
