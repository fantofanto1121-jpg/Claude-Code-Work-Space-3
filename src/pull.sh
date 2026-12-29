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
$G/desktoy-battle claude/project-thread-qjt50j soranori soranori
L
U=https://games.lapbit.workers.dev
# 同じサイトに並ぶので、ほかのゲームの保存データを消さないようにし、共有用のURLも合わせる
sed -i "s/k.filter(n=>n!=C)/k.filter(n=>n.startsWith('hue-')\&\&n!=C)/" lapbit/half-painted/sw.js
grep -q "startsWith('hue-')" lapbit/half-painted/sw.js || ! grep -q 'caches.delete' lapbit/half-painted/sw.js
sed -i "s#https://think-twice-5vub.onrender.com#$U/think-twice#g" lapbit/think-twice/index.html
sed -i "s#https://soranori.onrender.com#$U/soranori/#g" lapbit/soranori/index.html
