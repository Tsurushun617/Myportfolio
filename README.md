# Shun Tsuruoka Portfolio

鶴岡駿さんのポートフォリオサイト（静的サイト / HTML・CSS・Vanilla JS）。
GitHub Pages で公開しています。https://tsurushun617.github.io/Myportfolio/

## 構成

```
├─ index.html / works.html / operations.html / about.html / automation.html   … 手書きのページ
├─ works/<id>.html        … 制作物の詳細（★ビルドで自動生成）
├─ operations/<id>.html   … 運用実績の詳細（★ビルドで自動生成）
├─ work.html / operation.html … 旧URL（?id=）から新しい詳細ページへ移動させる殻（ビルドで生成）
├─ 404.html / robots.txt / sitemap.xml   … ビルドで生成
├─ scripts/build.mjs      … ビルドスクリプト
└─ assets/
   ├─ css/style.css            … デザイン（:root にトークンを集約）
   ├─ js/works-data.js         … ★制作物データ
   ├─ js/operations-data.js    … ★運用実績データ
   ├─ js/templates.js          … カード・詳細のHTMLテンプレート（ブラウザとビルド共用）
   ├─ js/main.js               … ナビ・絞り込み・表示アニメーション
   └─ images/                  … 画像（works/ にサムネイル、ogp.png は共有用）
```

## 更新の流れ（重要）

一覧・詳細ページはデータからビルドで書き出す方式です（JS が動かなくても内容が見えるようにするため）。

1. `assets/js/works-data.js` または `operations-data.js` を編集する
2. **`node scripts/build.mjs` を実行する**（Node.js が必要）
3. 変更されたファイルをコミット・push する

ヘッダー・フッター・一覧は各ページの `<!-- build:... -->` の間に書き出されます。このマーカーの間は手で編集しないでください（次のビルドで上書きされます）。

## 制作物の追加

`works-data.js` の配列に1件追加し、ビルドします。

```js
{
  id: "new-site",          // ファイル名とURLに使う（半角英小文字・数字・ハイフン）
  title: "サイト名",
  category: "website",      // "website" か "lp"
  catLabel: "Webサイト",
  role: "単独制作",
  url: "https://example.com/",
  summary: "一覧カード用の短い説明",
  description: "詳細ページ用の説明",
  tech: ["HTML", "CSS / SCSS", "JavaScript"],
  thumb: "assets/images/works/new-site.jpg"   // 1280×800 を推奨
}
```

## ローカル確認

```bash
node scripts/build.mjs
python3 -m http.server 8000   # または任意の静的サーバー
# → http://localhost:8000
```

## デザイン仕様

- 色・フォント・余白・動きは `style.css` の `:root` のトークンで管理（直書きしない）。
- フォント：Zen Kaku Gothic New（見出し）/ Noto Sans JP（本文）。
- `prefers-reduced-motion` 対応、キーボードフォーカス可視、JS なしでも本文が見える。
