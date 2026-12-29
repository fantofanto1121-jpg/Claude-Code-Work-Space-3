# LapBit フリーゲームまとめサイト

公開するのは `lapbit/`、もとは `src/`。

- `src/games.py` ゲームの一覧。1行足すとサイトに載る
- `src/build.py` ページと書体の組み立て / `src/art.py` 各ゲームの絵づくり
- 公開: Cloudflare Workers(`wrangler.jsonc`)。`lapbit` ブランチに送ると自動で更新される
- `src/pull.sh` Cloudflareに置いたゲームを、元のブランチから集める。ゲームを移すときはここに1行足し、`games.py` のリンクも変える
- 元のブランチを直しただけでは、すぐには反映されない。毎日午前4時に自動で取り込む。急ぐときは `lapbit` ブランチに何か送る

## ページの作り
- トップ `/` と、ゲームごとの `/play/<id>/`。どちらも `src/build.py` が作る。段の分け方と大きな絵の順は `build.py` の `SEC` と `TOP`。
- 絵は `src/art.py`(正方形)と `src/art2.py`(横長 `-c.webp`、大きな絵 `top-*.webp`)。
- どのゲームもサイトの枠の中で遊べる。`src/games.py` の遊び方が `live` の3本は、`src/worker.js` が Render から `/live/<id>/` に中継する。
- 保存データは住所(ドメイン)ごとなので、Render の住所で遊んだ記録は、アカウントでログインしたときだけ引き継がれる。
