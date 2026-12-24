# KaTeX + SVG + graph 全機能網羅サンプル

このファイルは `Web_KaTeX/common.js`（`renderSimpleMarkdown` / `compileMathExpr` / `renderGraphBlock`）と KaTeX が対応している全構文・全キーを少なくとも 1 つずつ実際に使用するサンプルです。

## 1. Markdown 基本構文（見出し・段落・改行）

これは段落の 1 行目です。
同じ段落内で改行すると `<br>` に変換されます。

空行を挟むと別の `<p>` 段落になります。

## 2. KaTeX 数式コマンド網羅

### 2-1. 分数・累乗・添字・根号
インライン数式: $\frac{a}{b}$, $\dfrac{a}{b}$, $\tfrac{a}{b}$, $x^{2n+1}$, $a_{n+1}$, $\sqrt{2}$, $\sqrt[3]{x^2+1}$

### 2-2. ギリシャ文字（小文字・大文字）
$\alpha, \beta, \gamma, \delta, \epsilon, \varepsilon, \zeta, \eta, \theta, \vartheta, \iota, \kappa, \lambda, \mu, \nu, \xi, \pi, \varpi, \rho, \sigma, \tau, \upsilon, \phi, \varphi, \chi, \psi, \omega$

$\Gamma, \Delta, \Theta, \Lambda, \Xi, \Pi, \Sigma, \Upsilon, \Phi, \Psi, \Omega$

### 2-3. 演算子・関係記号・矢印
$+ , - , \pm , \mp , \times , \div , \cdot , \circ , \ast , \star$

$= , \neq , \approx , \equiv , \sim , \simeq , \cong , \propto , < , > , \le , \ge , \ll , \gg$

$\to , \leftarrow , \leftrightarrow , \Rightarrow , \Leftarrow , \Leftrightarrow , \mapsto , \uparrow , \downarrow , \longrightarrow$

### 2-4. 集合・論理・数の集合
$\in , \notin , \ni , \subset , \subseteq , \supset , \supseteq , \cup , \cap , \setminus , \emptyset , \varnothing , \overline{A}$

$\forall , \exists , \neg , \land , \lor , \therefore , \because$

$\mathbb{N} , \mathbb{Z} , \mathbb{Q} , \mathbb{R} , \mathbb{C}$

### 2-5. 幾何記号・修飾・アクセント・フォント
$\angle ABC , \triangle ABC , \perp , \parallel , \degree , 90^\circ , \wideparen{AB} , \overrightarrow{AB} , \vec{a} , \hat{a} , \bar{x} , \tilde{x} , \dot{x} , \ddot{x}$

$\mathrm{O} , \mathbf{v} , \mathit{f} , \mathcal{L} , \text{かつ}$

### 2-6. 三角・対数・極限・総和・総乗・積分
$$\sin^2\theta + \cos^2\theta = 1, \quad \tan\theta = \frac{\sin\theta}{\cos\theta}, \quad \log_2 8 = 3, \quad \ln e = 1$$

$$\lim_{x \to \infty} \left(1 + \frac{1}{x}\right)^x = e, \quad \sum_{k=1}^{n} k = \frac{1}{2}n(n+1), \quad \prod_{k=1}^{n} k = n!$$

$$\int_{a}^{b} f(x)\,dx = \Bigl[ F(x) \Bigr]_{a}^{b} = F(b) - F(a), \quad \frac{dy}{dx} = f'(x)$$

### 2-7. 場合分け・連立・行列・括弧自動伸縮・位置揃え
$$\vert{}x\vert{} = \begin{cases} x & (x \ge 0) \\ -x & (x < 0) \end{cases}, \qquad A = \begin{pmatrix} a & b \\ c & d \end{pmatrix}, \qquad \det A = \begin{vmatrix} a & b \\ c & d \end{vmatrix} = ad - bc$$

$$\begin{aligned} x^2 - 5x + 6 &= 0 \\ (x - 2)(x - 3) &= 0 \\ x &= 2, 3 \end{aligned}$$

## 3. インライン SVG ブロック

1行完結型 SVG と複数行 SVG の両方をテストしています。

<svg width="80" height="24" viewBox="0 0 80 24" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="76" height="20" rx="4" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5"/><text x="40" y="16" font-size="11" text-anchor="middle" fill="#0369a1">1-line SVG</text></svg>

<svg width="260" height="170" viewBox="0 0 260 170" xmlns="http://www.w3.org/2000/svg" style="display:block;margin:12px auto;">
  <polygon points="40,140 200,140 200,40" fill="#eef6ff" stroke="#1e3a8a" stroke-width="2"/>
  <polyline points="186,140 186,126 200,126" fill="none" stroke="#1e3a8a" stroke-width="1.5"/>
  <text x="26" y="148" font-size="14" font-weight="bold" fill="#111">A</text>
  <text x="208" y="42" font-size="14" font-weight="bold" fill="#111">B</text>
  <text x="208" y="148" font-size="14" font-weight="bold" fill="#111">C</text>
  <text x="112" y="158" font-size="12" fill="#334155">b = 4</text>
  <text x="208" y="96" font-size="12" fill="#334155">a = 3</text>
  <text x="98" y="80" font-size="12" fill="#1d4ed8">c = 5</text>
</svg>

## 4. graph ブロック全キー・全書式網羅

### 4-1. fn / f / y1 / y2・全角記号・暗黙の乗算・累乗・dot / guide / label（全引数形式）

```graph
size: 360, 260
x: -3, 5
y: -3, 5
grid: true
labelsize: 13
fn: 0.5x + 1
f: (x - 1)^2 - 2
dot: (2, 2)
guide: (2, 2)
label: (2, 2, $P(2, 2)$); (2, 0, $2$, -4, 4); (0, 2, $2$, -26, -10, right)
```

### 4-2. y1 / y2・dots / guides / labels（複数指定・center / left 配置）・全角演算子

```graph
size: 360, 260
x: -4, 4
y: -4, 4
grid: true
labelsize: 12
y1: （１／２）×ｘ^2 － 1
y2: 2÷x
dots: (-2, 1) (2, 1)
guides: (-2, 1) (2, 1)
labels: (-2, 1, $A(-2, 1)$, -6, -22, right); (2, 1, $B(2, 1)$, 6, -22, left); (0, -1, $y=\frac{1}{2}x^2-1$, 0, 10, center)
```

### 4-3. grid: false（グリッド非表示）

```graph
size: 300, 200
x: -3, 3
y: -2, 4
grid: false
fn: x^2
dots: (0, 0) (1, 1)
labels: (1, 1, $(1, 1)$, 6, -18, left)
```

<div class="page-break"></div>

## 5. HTML ブロック（`<div class="problem">`）

<div class="problem">
問：上の 4-2 のグラフにおいて、$y_1 = \dfrac{1}{2}x^2 - 1$ と $y_2 = \dfrac{2}{x}$ の交点 $B(2, 1)$ での値を代入して確かめよ。
</div>

## 6. 【エラー確認用】一般的な LaTeX では使えるが、KaTeX では非対応のもの

ここから下が非対応コマンド（`align` 環境）のテスト箇所です。一般的な LaTeX では正常にコンパイルできますが、KaTeX では `aligned` を使う必要があり、そのまま書くと赤字のエラー表示になります。

$$
\begin{align}
y &= x^2 + 2x + 1 \\
  &= (x + 1)^2
\end{align}
$$
