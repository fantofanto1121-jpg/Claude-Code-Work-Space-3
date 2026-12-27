# NICE SHOT

ビリヤード・ミニゴルフ・エアホッケー・卓球の4種目。公開するのは `nice-shot/`、もとのコードは `src/`。

- `src/stage.js` 3Dの舞台(共通) / `g_*.js` 各種目の画面 / `pool.js` `links.js` ビリヤードとゴルフの物理・CPU
- `src/net.js` Firebase(会員・フレンドは将棋「次の一手」と共通、レートは種目別)と対戦の通信
- `src/firestore.rules` データベースのルール。ほかの作品の分も含む全体版
- `src/shell_a.js` `play.js` `tail.js` 画面まわり(`build.sh` でつなげて組み立てる)
- `art/scene.py` ホームの絵とアイコン(Blender)

## 旧・種目ごとのアプリ
`eight-ball/`・`nine-hole/`・`face-off/`・`takkyu-rally/` は NICE SHOT へ移動するだけのページ。種目別に戻すときは `src/split.py` で組み立て直せる。
