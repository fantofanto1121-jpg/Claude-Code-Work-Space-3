# WORD ATLAS ことばの地図帳

ひらがなの単語探し。全9章72面と「今日の1枚」。公開するのは `word-atlas/`、もとは `src/`。
LapBitのサイト(`lapbit` ブランチ)が `src/pull.sh` でここから取り込む。

- `bash build.sh` で組み立てる(esbuild, firebase, @fontsource の line-seed-jp / klee-one / fraunces, fontTools, brotli が必要)
- `src/words.js` 章・言葉・写真の番号 / `src/logic.js` 盤の作り方 / `src/app.js` 画面と操作
- `node tools/test.mjs` 全面と2年分の今日の盤が作れるかを確かめる
- `python3 tools/assets.py <piece-by-pieceのフォルダ>` 写真の切り出し
- `src/net.js` LapBitアカウント。記録は `wordatlas` と `wordatlasday`
- `src/firestore.rules` 共通データベースのルール全体版(アーケード、かさね2048の分も入っている)。Firebase コンソールで公開するとランキングと記録の保存が動く
- `art/` LapBitの一覧で使う絵
