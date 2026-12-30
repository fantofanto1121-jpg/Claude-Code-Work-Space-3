# LapBit フリーゲームまとめサイト

公開するのは `lapbit/`、もとは `src/`。

- `src/games.py` ゲームの一覧。1行足すとサイトに載る
- `src/build.py` ページと書体の組み立て / `src/art.py` 各ゲームの絵づくり
- 公開: Cloudflare Workers(`wrangler.jsonc`)。`lapbit` ブランチに送ると自動で更新される
- `src/pull.sh` Cloudflareに置いたゲームを、元のブランチから集める。ゲームを移すときはここに1行足し、`games.py` のリンクも変える
- 元のブランチを直しただけでは、すぐには反映されない。毎日午前4時に自動で取り込む。急ぐときは `lapbit` ブランチに何か送る

## ページの作り
- 入口 `/` は `src/portal/`(`index.html`、`portal.css`、`portal.js`、組み立ては `portal.py`)。`games.py` に足したゲームは自動で一覧の最後に載る。順番と検索の言葉は `portal.py` の `LIST`、「友達と遊ぶ」の順は `FRIENDS`。
- 遊ぶページ `/play/<id>/` は `src/build.py`、`src/style.css`、`src/app.js`。入口とは別なので、片方を直してももう片方は変わらない。
- `lapbit/` の中のページは作られたもの。直すときは `src/` のほうを直して `python3 src/build.py` を動かす。
- 絵は `src/art.py`(正方形)と `src/art2.py`(横長 `-c.webp`、大きな絵 `top-*.webp`)。
- どのゲームもサイトの枠の中で遊べる。`src/games.py` の遊び方が `live` の3本は、`src/worker.js` が Render から `/live/<id>/` に中継する。
- 保存データは住所(ドメイン)ごとなので、Render の住所で遊んだ記録は、アカウントでログインしたときだけ引き継がれる。
