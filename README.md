# lal5cx HOME

個人ホームページの初期実装です。HTML / CSS / JavaScriptのみで動作します。

## ローカルで確認する
1. ZIPを展開します。
2. `index.html` をブラウザで開きます。
3. 編集は `index.html`、`css/style.css`、`js/main.js` を変更してください。

## 公開前に変更する箇所
- `index.html` の SOCIAL リンク (`href="#"`)
- `mailto:hello@example.com` のメールアドレス
- 現在の活動内容や紹介文
- 必要に応じてフッターの年

## 実装内容
- Glacier Blue / Silverを基調にしたデザイン
- Single Page構成
- スクロール表示アニメーション
- スクロール進捗バー
- PCでのカーソル追従ライト
- スマートフォン用ナビゲーション
- prefers-reduced-motion対応

外部Google Fontsを読み込んでいます。オフライン環境ではシステムフォントにフォールバックします。
