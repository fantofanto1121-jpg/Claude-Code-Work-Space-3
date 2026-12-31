# スライディング土下座

公開するのは `sliding-dogeza/index.html`(1ファイル完結)。もとは `src/`。

- `src/art.js` 人物の作画 / `src/scene.js` 舞台と床 / `src/game.js` コース、物理、音、画面 / `src/index.html` 画面の骨組みと見た目
- 直したら `python3 build.py` で `sliding-dogeza/index.html` を作り直す(fonttools と brotli が必要)
- `icon.py` アイコン、`card.py` LapBitの一覧用の絵(どちらも Playwright が必要。中のパスは環境に合わせる)
- 書体は Dela Gothic One、Zen Kaku Gothic New、Yuji Boku(いずれも SIL Open Font License 1.1)。絵、音、曲はこのゲームのために作ったもの
- コースを変えたら `game.js` の `solve()` で突破できるか検算する
