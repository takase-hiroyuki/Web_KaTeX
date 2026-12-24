# Web_KaTeX

ローカルに大規模なTeX環境（TeX Live等）を置かず、GitHub（GitHub Pages）上の **KaTeX + JSON** で数式・図形を表示し、そのままブラウザから **A4プリントとして印刷・PDF出力** できるようにするためのプロジェクトです。

## 公開URL（GitHub Pages）

- [https://takase-hiroyuki.github.io/Web_KaTeX/](https://takase-hiroyuki.github.io/Web_KaTeX/)

## 目的・方針

- **数式表示**: KaTeX を使用してブラウザ上で高速にレンダリング
- **図形・グラフ表示**: KaTeX単体は図形描画に非対応のため、インラインSVG（または外部SVGファイル参照）をJSONに持たせてHTML側で差し込む構成を採用
- **印刷・PDF出力**: ブラウザ標準の印刷機能（PDFに保存）＋ CSS の `@media print` および `@page` で制御
  - 用紙サイズ: A4 縦（`A4 portrait`）
  - 余白: 例として `15mm` などCSS側で指定
  - 印刷オプション: ブラウザの「ヘッダーとフッター」のチェックを外して出力
  - 改ページ抑止: 問題ブロックに `break-inside: avoid; page-break-inside: avoid;` を適用
- **ローカルTeX環境の不要化**: Web表示と紙のプリントを同じJSONデータで一元管理

## ディレクトリ構成

```text
Web_KaTeX/
├── common.css
├── common.js
├── favicon.svg
├── index.html
├── portal.html
├── README.md
└── vendor/
    ├── fuse/
    │   └── fuse.min.js
    ├── jsxgraph/
    │   ├── jsxgraph.css
    │   └── jsxgraphcore.js
    ├── katex/
    │   ├── auto-render.min.js
    │   ├── katex.min.css
    │   ├── katex.min.js
    │   └── fonts/
    │       └── KaTeX_*.woff2
    └── three/
        └── three.min.js
```
