#!/bin/bash
# 各ゲームの最新版をGitHubから集めて lapbit/ の中に置く(公開のたびにCloudflareが動かす)
# ゲームのもとのブランチは変えない。1本でも失敗したら止まり、公開中のサイトは前のまま残る
set -euo pipefail
cd "$(dirname "$0")/.."
G=https://github.com/fantofanto1121-jpg; W=$G/Claude-Code-Work-Space-3; T=$(mktemp -d)
# リポジトリ ブランチ 元のフォルダ 公開する名前
while read -r repo branch dir name; do
  git clone -q --depth 1 --single-branch --branch "$branch" "$repo" "$T/$name"
  test -s "$T/$name/$dir/index.html"
  rm -rf "lapbit/$name"; cp -r "$T/$name/$dir" "lapbit/$name"; rm -rf "${T:?}/$name"
  echo "$name: $(find "lapbit/$name" -type f | wc -l) files"
done <<L
$W sudoku sudoku sudoku
$W color-sort color-sort color-sort
$W think-twice think-twice think-twice
$W hue-by-hue hue-by-hue half-painted
$W piece-by-piece piece-by-piece piece-by-piece
$W hitofude hitofude hitofude
$W hitofude2 hitofude2 hitofude2
$W hitofude3 hitofude3 hitofude3
$W chess chess board
$W nice-shot nice-shot nice-shot
$W girigiri girigiri girigiri
$W kuzushite-gattai kuzushite-gattai kuzushite-gattai
$W irowake-cafe irowake-cafe irowake-cafe
$W park-out park-out park-out
$W arcade arcade arcade
$W kasane kasane kasane
$W word-atlas word-atlas word-atlas
$W gomoku gomoku gomoku
$W toride toride toride
$W sliding-dogeza sliding-dogeza sliding-dogeza
$G/desktoy-battle claude/project-thread-qjt50j soranori soranori
L
U=https://games.lapbit.workers.dev
# 同じサイトに並ぶので、ほかのゲームの保存データを消さないようにし、共有用のURLも合わせる
sed -i "s/k.filter(n=>n!=C)/k.filter(n=>n.startsWith('hue-')\&\&n!=C)/" lapbit/half-painted/sw.js
grep -q "startsWith('hue-')" lapbit/half-painted/sw.js || ! grep -q 'caches.delete' lapbit/half-painted/sw.js
sed -i "s#https://think-twice-5vub.onrender.com#$U/think-twice#g" lapbit/think-twice/index.html
sed -i "s#https://soranori.onrender.com#$U/soranori/#g" lapbit/soranori/index.html
sed -i "s/k.filter(x=>x!==N)/k.filter(x=>x!==N\&\&x.startsWith('giri-'))/" lapbit/girigiri/sw.js
grep -q "startsWith('giri-')" lapbit/girigiri/sw.js || ! grep -q 'caches.delete' lapbit/girigiri/sw.js
sed -i "s#https://girigiri-game.onrender.com#$U/girigiri#g" lapbit/girigiri/index.html lapbit/girigiri/momonga-swing/index.html
sed -i "s#https://nice-shot-sports.onrender.com#$U/nice-shot#g" lapbit/nice-shot/index.html
sed -i "s#https://chess-taisen.onrender.com#$U/board#g" lapbit/board/index.html lapbit/board/*/index.html
# 共有や「ホーム画面に追加」のURLが、サイトの先頭ではなくそのゲームを指すようにする
sed -i 's#url:location\.origin}#url:location.origin+location.pathname}#g;s#" "+location\.origin)#" "+location.origin+location.pathname)#g' lapbit/girigiri/app.js
sed -i 's#${location\.origin}/?openExternalBrowser#${location.origin+location.pathname}?openExternalBrowser#g' lapbit/board/app.js lapbit/board/*/app.js
