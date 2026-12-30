# かさね2048

焼き物を重ねる2048。公開するのは `kasane/`、もとは `src/`。
LapBitのサイト(`lapbit` ブランチ)が `src/pull.sh` でここから取り込む。

- `bash build.sh` で組み立てる(esbuild, three, firebase, @fontsource, fontTools, brotli が必要)
- `src/logic.js` 盤の決まりごと / `src/scene.js` 3Dの描画 / `src/app.js` 画面と操作
- `src/net.js` LapBitアカウント。記録は `kasane` と `kasaneday`
- `src/firestore.rules` 共通データベースのルール全体版。`kasane` の部分を Firebase コンソールで公開するとランキングが動く
- `src/art.js` アイコンと一覧の絵
