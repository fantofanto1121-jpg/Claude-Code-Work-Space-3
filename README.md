# LapBit フリーゲームまとめサイト

公開するのは `lapbit/`、もとは `src/`。

- `src/games.py` ゲームの一覧。1行足すとサイトに載る
- `src/build.py` ページと書体の組み立て / `src/art.py` 各ゲームの絵づくり
- 公開: Cloudflare Workers(`wrangler.jsonc`)。`lapbit` ブランチに送ると自動で更新される
