# ももんがスイング

ツタにつかまり、離して飛ぶ、モモンガのアクション。公開するのは `momonga-swing/`、もとのコードは `src/`。

- `src/game.js` 動きの計算(Sim)と描画の進行 / `animal.js` モモンガとフクロウ / `fur.js` 毛並み / `world.js` 森と時間帯
- `src/_a.js`〜`_d.js` 画面まわり(`build.sh` でつなげて組み立てる)
- `src/net.js` Firebase。会員・フレンドは将棋「次の一手」と共通、記録は `momo`
- `src/firestore.rules` データベースのルール。ほかの作品の分も含む全体版
- `art/` 形の生成(sdf.py)、草木の画像(cards.py・atlas.py)、アイコン(icon.py)
