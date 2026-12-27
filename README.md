# ぎりぎり

押して進み、離して止める。限界にどこまで近づけるかを競うスコアアタック。公開するのは `girigiri/`、もとのコードは `src/`。

- `src/game.js` 8つのお題(3D) / `odai.js` お題の名前 / `stage.js` 描画の土台
- `src/_a.js`〜`_d.js` 画面まわり(`build.sh` でつなげて組み立てる)
- `src/net.js` Firebase。会員・フレンドは将棋「次の一手」と共通、記録は `giri`、今日の10本は `giriday/{日付}/s`
- `src/firestore.rules` データベースのルール。ほかの作品の分も含む全体版
- `art/` ホームの絵とアイコン(Blender)
