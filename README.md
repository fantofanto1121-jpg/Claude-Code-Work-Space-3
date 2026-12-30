# TITAN STACK

同じ兵を重ねて強くし、軍団を組んでがいこつの軍勢と戦う合体バトル。30の戦場と「今日の戦い」。公開するのは `toride/`、もとは `src/`。
LapBitのサイト(`lapbit` ブランチ)が `src/pull.sh` でここから取り込む。

- `NM=<node_modules> bash build.sh` 組み立て(esbuild, firebase, @fontsource の line-seed-jp / dela-gothic-one, fontTools, brotli)
- `python3 tools/shoot.py <KayKitを置いたフォルダ> <node_modules>` キャラ・背景・アイコンの撮影(three も必要)
- `src/logic.js` 戦いのきまりと敵の強さ(`HARD`) / `src/app.js` 画面と操作
- `node tools/sim.mjs` 自動プレイで難しさを確認 / `python3 tools/check.py` スマホの大きさで画面を確認
- `python3 tools/music.py` 曲と戦闘の効果音を作る(fluidsynth, FluidR3 GM, ffmpeg, numpy, scipy, mido)
- `src/net.js` LapBitアカウント。記録は `toride` と `torideday`
- `src/firestore.rules` 共通データベースのルール全体版。Firebase コンソールで公開するとランキングが動く
- `art/` LapBitの一覧で使う絵
