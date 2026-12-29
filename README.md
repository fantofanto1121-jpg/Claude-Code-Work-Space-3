# PARK OUT 駐車場脱出

ほかの車をずらして赤い車を出すパズル。全60ステージ。公開するのは `park-out/`、もとのコードは `src/`。
LapBitのサイト(`lapbit` ブランチ)が `src/pull.sh` でここから取り込む。

- `tools/gen.mjs` ステージ作成(幅優先探索で最少手数を確定) / `tools/verify.mjs` 全面が解けるかの確認
- `build.sh` は `out/` に組み立てる。`out/` の中身を `park-out/` に置く
- `art/` LapBitの一覧で使う絵
