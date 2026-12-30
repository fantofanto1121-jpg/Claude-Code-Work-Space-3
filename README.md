# 五目並べ

公開するのは `gomoku/`、もとは `src/`。LapBitのサイト(`lapbit` ブランチ)が `src/pull.sh` でここから取り込む。
会員・フレンドは LapBitアカウント(リバーシと同じ作り)、レートと対局は `arena/gomoku/...`。

- `bash build.sh` 組み立て(esbuild と firebase が必要。`DEPS` で node_modules の場所を指定)
- `src/gomoku.js` ルール(禁じ手)とCPU / `src/puzzle.js` 詰め五目の画面 / `src/puzzles.js` 問題60問
- `node tools/test.mjs` ルールとCPU / `node tools/check_pz.mjs` 全問が解けるか / `node tools/puzzles.mjs` 問題を作り直す
- `tools/boards.py` 盤 / `tools/art.py` 3Dの一枚絵(bpy)→ `tools/export.py` 各サイズ / `tools/font.py` 書体
  (盤と石の元画像は `igo` ブランチの `igo/img/`)
- `src/firestore.rules` 共通データベースのルール全体版。Firebase コンソールで公開するとオンライン対戦とランキングが動く
