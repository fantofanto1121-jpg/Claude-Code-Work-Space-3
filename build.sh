#!/bin/bash
# bash build.sh  (esbuild と firebase が要る。NODE_PATH で場所を指定する)
set -e
cd "$(dirname "$0")"; E=${ESBUILD:-/home/claude/deps/node_modules/.bin/esbuild}; export NODE_PATH=${DEPS:-/home/claude/deps/node_modules}
o=gomoku; rm -f $o/app.js $o/chunk-*.js $o/net-*.js; cp src/style.css $o/
cat src/shell_head.js src/play.js src/puzzle.js src/shell_tail.js > src/shell.js
$E src/main_gomoku.js --bundle --splitting --format=esm --minify --target=es2021 --outdir=$o --entry-names=app --chunk-names='[name]-[hash]' --legal-comments=none --log-level=warning
$E src/worker_gomoku.js --bundle --format=esm --minify --target=es2021 --outfile=$o/worker.js --log-level=warning
rm src/shell.js
