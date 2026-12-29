# LapBit フリーゲームまとめサイト

公開するのは `lapbit/`、もとは `src/`。

- `src/games.py` ゲームの一覧。1行足すとサイトに載る
- `src/build.py` ページと書体の組み立て / `src/art.py` 各ゲームの絵づくり
- 公開: Cloudflare Workers(`wrangler.jsonc`)。`lapbit` ブランチに送ると自動で更新される
- `src/pull.sh` Cloudflareに置いたゲームを、元のブランチから集める。ゲームを移すときはここに1行足し、`games.py` のリンクも変える
- 元のブランチを直しただけでは、すぐには反映されない。毎日午前4時に自動で取り込む。急ぐときは `lapbit` ブランチに何か送る

## ページの作り
- トップ `/` と、ゲームごとの `/play/<id>/`。どちらも `src/build.py` が作る。タイルの並びは `src/pack.py`。
- `src/games.py` の「遊び方」が `in` のゲームは、PCでは枠の中で動く。スマホではゲームを直接開く。
- LapBitアカウントの7本は `/board/` `/nice-shot/` `/girigiri/` にも置いてある。ログインの確認が済んだら `games.py` のリンクを切りかえて `in` にする。
