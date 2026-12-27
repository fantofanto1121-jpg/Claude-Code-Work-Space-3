# NEXT MOVE 次の一手

本将棋ゲーム。公開するのは `next-move/`、もとのコードは `src/`。

- `src/shogi.js` ルールと棋譜 / `src/engine.js` CPU / `src/net.js` Firebase / `src/main.js` 画面
- `firestore.rules` データベースのセキュリティルール
- `src/config.js` Firebaseのウェブ設定(公開してよい値)
- 組み立て: `esbuild` で `src/main.js` と `src/worker.js` を `next-move/` に出力
