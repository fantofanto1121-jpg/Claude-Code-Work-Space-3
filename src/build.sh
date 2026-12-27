set -e
cd /home/claude/trio; E=/home/claude/dl/npm/node_modules/.bin/esbuild; export NODE_PATH=/home/claude/dl/npm/node_modules
cat src/shell_head.js src/play.js src/shell_tail.js > src/shell.js
for g in ${1:-reversi chess go}; do o=site/$g; mkdir -p $o; rm -f $o/app.js $o/chunk-*.js $o/net-*.js; cp style.css $o/
$E src/main_$g.js --bundle --splitting --format=esm --minify --target=es2021 --outdir=$o --entry-names=app --chunk-names='[name]-[hash]' --legal-comments=none --log-level=warning
$E src/worker_$g.js --bundle --format=esm --minify --target=es2021 --outfile=$o/worker.js --log-level=warning; done
