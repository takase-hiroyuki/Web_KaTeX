document.addEventListener("DOMContentLoaded", function () {
  const select = document.getElementById("doc-select");
  const content = document.getElementById("content");
  const printBtn = document.getElementById("print-btn");

  if (printBtn) {
    printBtn.addEventListener("click", function () {
      window.print();
    });
  }


  // 数式文字列を安全なJS関数に変換（x の多項式・分数・累乗に対応）
  function compileMathExpr(expr) {
    let s = String(expr).trim()
      .replace(/（/g, "(").replace(/）/g, ")")
      .replace(/－/g, "-").replace(/＋/g, "+")
      .replace(/×/g, "*").replace(/÷/g, "/")
            .replace(/\s+/g, "");
    // 数字と x の間、)( の間などの暗黙の乗算を補う
    s = s.replace(/(\d)(x)/gi, "$1*$2")
         .replace(/(\d)(\()/g, "$1*$2")
         .replace(/(\))(x)/gi, "$1*$2")
         .replace(/(\))(\()/g, "$1*$2")
         .replace(/(x)(\()/gi, "$1*$2");
    // x^n や (expr)^n を Math.pow(..., n) に変換（-x**3 の SyntaxError 回避）
    s = s.replace(/([a-zA-Z0-9_.]+|\([^()]+\))\^([+-]?[0-9.]+)/g, "Math.pow($1,$2)");
    s = s.replace(/\^/g, "**");
    return new Function("x", "return (" + s + ");");
  }

  // ```graph ブロックを滑らかなインライン SVG に変換
  function escapeXml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function renderGraphBlock(lines) {
    const fns = [];
    let xMin = -5, xMax = 5, yMin = -5, yMax = 5;
    let width = 320, height = 220;
    const dots = [];
    const guides = [];
    const labels = [];
    let grid = true;
    let labelSize = 12;

    for (const raw of lines) {
      const line = raw.trim();
      if (!line) continue;
      const m = line.match(/^([a-zA-Z]+)\s*:\s*(.+)$/);
      if (!m) continue;
      const key = m[1].toLowerCase();
      const val = m[2].trim();
      if (key === "fn" || key === "f" || key === "y1" || key === "y2") {
        fns.push(val);
      } else if (key === "x") {
        const parts = val.split(",").map(Number);
        if (parts.length === 2 && parts.every(Number.isFinite)) [xMin, xMax] = parts;
      } else if (key === "y") {
        const parts = val.split(",").map(Number);
        if (parts.length === 2 && parts.every(Number.isFinite)) [yMin, yMax] = parts;
      } else if (key === "size") {
        const parts = val.split(",").map(Number);
        if (parts.length === 2 && parts.every(Number.isFinite)) [width, height] = parts;
      } else if (key === "labelsize") {
        const ls = Number(val);
        if (Number.isFinite(ls) && ls > 0) labelSize = ls;
      } else if (key === "grid") {
        grid = val.toLowerCase() !== "false" && val !== "0";
      } else if (key === "dots" || key === "dot") {
        const dm = val.matchAll(/\(\s*([^,]+)\s*,\s*([^)]+)\s*\)/g);
        for (const d of dm) {
          const dx = Number(d[1]), dy = Number(d[2]);
          if (Number.isFinite(dx) && Number.isFinite(dy)) dots.push([dx, dy]);
        }
      } else if (key === "guides" || key === "guide") {
        const gm = val.matchAll(/\(\s*([^,]+)\s*,\s*([^)]+)\s*\)/g);
        for (const g of gm) {
          const gx = Number(g[1]), gy = Number(g[2]);
          if (Number.isFinite(gx) && Number.isFinite(gy)) guides.push([gx, gy]);
        }
      } else if (key === "labels" || key === "label") {
        const items = val.split(";");
        for (const item of items) {
          const lm = item.trim().match(/^\(\s*([^,]+)\s*,\s*([^,]+)\s*,\s*(.+)\s*\)$/);
          if (lm) {
            const lx = Number(lm[1]), ly = Number(lm[2]);
            let rest = lm[3].trim();
            let dx = 6, dy = -18, align = "left";
            const parts = rest.split(",");
            if (parts.length >= 3) {
              const last = parts[parts.length - 1].trim().toLowerCase();
              const hasAlign = (last === "left" || last === "right" || last === "center");
              if (hasAlign && parts.length >= 4) {
                const pDy = Number(parts[parts.length - 2].trim());
                const pDx = Number(parts[parts.length - 3].trim());
                if (Number.isFinite(pDx) && Number.isFinite(pDy)) {
                  dx = pDx; dy = pDy; align = last;
                  rest = parts.slice(0, -3).join(",").trim();
                }
              } else {
                const pDy = Number(parts[parts.length - 1].trim());
                const pDx = Number(parts[parts.length - 2].trim());
                if (Number.isFinite(pDx) && Number.isFinite(pDy)) {
                  dx = pDx; dy = pDy;
                  rest = parts.slice(0, -2).join(",").trim();
                }
              }
            }
            if (Number.isFinite(lx) && Number.isFinite(ly) && rest) {
              labels.push([lx, ly, rest, dx, dy, align]);
            }
          }
        }
      }
    }

    const pad = 28;
    const mapX = (x) => pad + ((x - xMin) / (xMax - xMin)) * (width - 2 * pad);
    const mapY = (y) => height - pad - ((y - yMin) / (yMax - yMin)) * (height - 2 * pad);

    const svg = [];
    svg.push(`<div style="text-align: center; margin: 6px 0;">`);
    svg.push(`<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" style="overflow:visible;" xmlns="http://www.w3.org/2000/svg" style="max-width: 100%; height: auto;">`);

    if (grid) {
      for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x++) {
        const px = mapX(x).toFixed(1);
        svg.push(`<line x1="${px}" y1="${pad}" x2="${px}" y2="${height - pad}" stroke="#eee" stroke-width="1"/>`);
      }
      for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y++) {
        const py = mapY(y).toFixed(1);
        svg.push(`<line x1="${pad}" y1="${py}" x2="${width - pad}" y2="${py}" stroke="#eee" stroke-width="1"/>`);
      }
    }

    const xAxisY = (yMin <= 0 && 0 <= yMax) ? mapY(0) : (yMin > 0 ? height - pad : pad);
    const yAxisX = (xMin <= 0 && 0 <= xMax) ? mapX(0) : (xMin > 0 ? pad : width - pad);

    svg.push(`<line x1="${pad}" y1="${xAxisY.toFixed(1)}" x2="${width - pad}" y2="${xAxisY.toFixed(1)}" stroke="#333" stroke-width="1.2"/>`);
    svg.push(`<line x1="${yAxisX.toFixed(1)}" y1="${height - pad}" x2="${yAxisX.toFixed(1)}" y2="${pad}" stroke="#333" stroke-width="1.2"/>`);
    svg.push(`<polygon points="${width - pad},${xAxisY.toFixed(1)} ${width - pad - 6},${(xAxisY - 3.5).toFixed(1)} ${width - pad - 6},${(xAxisY + 3.5).toFixed(1)}" fill="#333"/>`);
    svg.push(`<polygon points="${yAxisX.toFixed(1)},${pad} ${(yAxisX - 3.5).toFixed(1)},${pad + 6} ${(yAxisX + 3.5).toFixed(1)},${pad + 6}" fill="#333"/>`);
    const axisLabelSize = Math.max(11, Math.min(64, Math.round(Math.min(width, height) * 0.09)));
    const originLabelSize = Math.max(10, axisLabelSize - 1);
    const axisObjW = Math.round(axisLabelSize * 2);
    const axisObjH = Math.round(axisLabelSize * 1.6);
    svg.push(`<foreignObject x="${(width - pad - 2).toFixed(1)}" y="${(xAxisY - axisLabelSize * 0.75).toFixed(1)}" width="${axisObjW}" height="${axisObjH}" style="overflow:visible;"><div xmlns="http://www.w3.org/1999/xhtml" style="font-size:${axisLabelSize}px;line-height:1.2;color:#333;white-space:nowrap;">$x$</div></foreignObject>`);
    svg.push(`<foreignObject x="${(yAxisX - axisObjW / 2).toFixed(1)}" y="${(pad - axisLabelSize * 1.5).toFixed(1)}" width="${axisObjW}" height="${axisObjH}" style="overflow:visible;"><div xmlns="http://www.w3.org/1999/xhtml" style="font-size:${axisLabelSize}px;line-height:1.2;color:#333;text-align:center;white-space:nowrap;">$y$</div></foreignObject>`);
    if (xMin <= 0 && 0 <= xMax && yMin <= 0 && 0 <= yMax) {
      svg.push(`<foreignObject x="${(yAxisX - originLabelSize * 1.7).toFixed(1)}" y="${(xAxisY + 4).toFixed(1)}" width="${axisObjW}" height="${axisObjH}" style="overflow:visible;"><div xmlns="http://www.w3.org/1999/xhtml" style="font-size:${originLabelSize}px;line-height:1.2;color:#333;white-space:nowrap;">$\\mathrm{O}$</div></foreignObject>`);
    }

    const clipId = "clip-" + Math.random().toString(36).slice(2, 9);
    svg.push(`<defs><clipPath id="${clipId}"><rect x="${pad}" y="${pad}" width="${width - 2 * pad}" height="${height - 2 * pad}"/></clipPath></defs>`);
    const colors = ["#1f4e79", "#c00000", "#2e7d32"];
    const steps = 400;
    const dx = (xMax - xMin) / steps;
    const ySpan = yMax - yMin;

    svg.push(`<g clip-path="url(#${clipId})">`);
    fns.forEach((expr, idx) => {
      let fn;
      try {
        fn = compileMathExpr(expr);
      } catch (e) {
        return;
      }
      const dParts = [];
      let penDown = false;
      let prevY = null;
      for (let i = 0; i <= steps; i++) {
        const x = xMin + i * dx;
        let y;
        try {
          y = fn(x);
        } catch (e) {
          penDown = false;
          prevY = null;
          continue;
        }
        if (!Number.isFinite(y) || Math.abs(y) > Math.max(Math.abs(yMin), Math.abs(yMax)) + ySpan * 2) {
          penDown = false;
          prevY = null;
          continue;
        }
        if (prevY !== null && Math.abs(y - prevY) > ySpan * 0.8) {
          penDown = false;
        }
        const px = mapX(x).toFixed(2);
        const py = mapY(y).toFixed(2);
        dParts.push((penDown ? "L" : "M") + px + "," + py);
        penDown = true;
        prevY = y;
      }
      if (dParts.length > 0) {
        svg.push(`<path d="${dParts.join(" ")}" fill="none" stroke="${colors[idx % colors.length]}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`);
      }
    });
    svg.push(`</g>`);

    for (const [gx, gy] of guides) {
      if (gx >= xMin && gx <= xMax && gy >= yMin && gy <= yMax) {
        const px = mapX(gx).toFixed(1);
        const py = mapY(gy).toFixed(1);
        svg.push(`<line x1="${px}" y1="${xAxisY.toFixed(1)}" x2="${px}" y2="${py}" stroke="#d32f2f" stroke-width="1.4" stroke-dasharray="3,2"/>`);
        svg.push(`<line x1="${yAxisX.toFixed(1)}" y1="${py}" x2="${px}" y2="${py}" stroke="#1976d2" stroke-width="1.4" stroke-dasharray="3,2"/>`);
      }
    }

    for (const [dx, dy] of dots) {
      if (dx >= xMin && dx <= xMax && dy >= yMin && dy <= yMax) {
        svg.push(`<circle cx="${mapX(dx).toFixed(1)}" cy="${mapY(dy).toFixed(1)}" r="3.2" fill="#c00000"/>`);
      }
    }

    for (const [lx, ly, text, dx = 6, dy = -18, align = "left"] of labels) {
      if (lx >= xMin && lx <= xMax && ly >= yMin && ly <= yMax) {
        const baseX = mapX(lx) + dx;
        const baseY = mapY(ly) + dy;
        const foW = 120;
        const foX = align === "right" ? baseX - foW : (align === "center" ? baseX - foW / 2 : baseX);
        svg.push(`<foreignObject x="${foX.toFixed(1)}" y="${baseY.toFixed(1)}" width="${foW}" height="24" style="overflow:visible;"><div xmlns="http://www.w3.org/1999/xhtml" style="font-size:${labelSize}px;line-height:1.2;color:#222;font-weight:bold;text-align:${align};white-space:nowrap;">${escapeXml(text)}</div></foreignObject>`);
      }
    }

    svg.push(`</svg>`);
    svg.push(`</div>`);
    return svg.join("\n");
  }

  // シンプルなMarkdown→HTML変換（数式はそのまま残す）
  function renderSimpleMarkdown(md) {
    const lines = md.replace(/\r\n/g, "\n").split("\n");
    const html = [];
    let inMathBlock = false;
    let inSvgBlock = false;
    let inGraphBlock = false;
    let graphLines = [];
    let paragraph = [];

    function flushParagraph() {
      if (paragraph.length > 0) {
        html.push("<p>" + paragraph.join("<br>") + "</p>");
        paragraph = [];
      }
    }

    for (const rawLine of lines) {
      const line = rawLine.trim();

      if (line === "$$") {
        flushParagraph();
        inMathBlock = !inMathBlock;
        html.push(rawLine);
        continue;
      }

      if (inMathBlock) {
        html.push(rawLine);
        continue;
      }

      if (line === "```graph") {
        flushParagraph();
        inGraphBlock = true;
        graphLines = [];
        continue;
      }

      if (inGraphBlock) {
        if (line === "```") {
          inGraphBlock = false;
          html.push(renderGraphBlock(graphLines));
          graphLines = [];
        } else {
          graphLines.push(rawLine);
        }
        continue;
      }

      if (line.startsWith("<svg")) {
        flushParagraph();
        inSvgBlock = true;
        html.push(rawLine);
        if (line.includes("</svg>")) {
          inSvgBlock = false;
        }
        continue;
      }

      if (inSvgBlock) {
        html.push(rawLine);
        if (line.includes("</svg>")) {
          inSvgBlock = false;
        }
        continue;
      }

      if (line === "</div>") {
        flushParagraph();
        html.push(line);
        continue;
      }

      if (line === "") {
        flushParagraph();
      } else if (line.startsWith("# ")) {
        flushParagraph();
        html.push('<h2 class="section-title">' + line.slice(2) + "</h2>");
      } else if (line.startsWith("## ")) {
        flushParagraph();
        html.push('<h3 class="section-title">' + line.slice(3) + "</h3>");
      } else if (line.startsWith("<div")) {
        flushParagraph();
        html.push(line);
      } else {
        paragraph.push(line);
      }
    }
    flushParagraph();
    return html.join("\n");
  }

  async function loadDoc(file) {
    content.textContent = "読み込み中...";
    try {
      const res = await fetch(file);
      if (!res.ok) {
        throw new Error(res.status + " " + res.statusText);
      }
      const md = await res.text();
      content.innerHTML = renderSimpleMarkdown(md);

      if (typeof renderMathInElement === "function") {
        renderMathInElement(content, {
          delimiters: [
            { left: "$$", right: "$$", display: true },
            { left: "$", right: "$", display: false }
          ],
          throwOnError: false,
          errorColor: "#cc0000",
          errorCallback: function (msg, err) {
            console.error("KaTeX エラー:", msg, err);
          }
        });
      }
    } catch (err) {
      content.textContent = "文書の読み込みに失敗しました: " + file + " (" + err.message + ")";
    }
  }

  fetch("docs.json")
    .then(function (res) {
      if (!res.ok) {
        throw new Error(res.status + " " + res.statusText);
      }
      return res.json();
    })
    .then(function (docs) {
      select.innerHTML = "";

      const rootDocs = [];
      const grouped = new Map();

      docs.forEach(function (doc) {
        const cat = (doc.category || "").trim();
        if (!cat) {
          rootDocs.push(doc);
        } else {
          if (!grouped.has(cat)) {
            grouped.set(cat, []);
          }
          grouped.get(cat).push(doc);
        }
      });

      rootDocs.forEach(function (doc) {
        const opt = document.createElement("option");
        opt.value = doc.file;
        opt.textContent = doc.title;
        select.appendChild(opt);
      });

      grouped.forEach(function (items, cat) {
        const group = document.createElement("optgroup");
        group.label = cat;
        items.forEach(function (doc) {
          const opt = document.createElement("option");
          opt.value = doc.file;
          opt.textContent = doc.title;
          group.appendChild(opt);
        });
        select.appendChild(group);
      });

      function getHashKey(doc) {
        const str = doc.file;
        let h1 = 0xdeadbeef ^ str.length;
        let h2 = 0x41c6ce57 ^ str.length;
        for (let i = 0; i < str.length; i++) {
          const ch = str.charCodeAt(i);
          h1 = Math.imul(h1 ^ ch, 2654435761);
          h2 = Math.imul(h2 ^ ch, 1597334677);
        }
        h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
        return (h1 >>> 0).toString(16).padStart(8, "0");
      }

      function findDocByHash() {
        const hash = decodeURIComponent(window.location.hash.replace(/^#/, ""));
        if (!hash) return null;
        return docs.find(function (d) {
          return getHashKey(d) === hash;
        }) || null;
      }

      function updateHash(file) {
        const matched = docs.find(function (d) {
          return d.file === file;
        });
        const key = matched ? getHashKey(matched) : file;
        if (decodeURIComponent(window.location.hash.replace(/^#/, "")) !== key) {
          history.replaceState(null, "", "#" + encodeURIComponent(key));
        }
      }

      select.addEventListener("change", function () {
        updateHash(select.value);
        loadDoc(select.value);
      });

      window.addEventListener("hashchange", function () {
        const matched = findDocByHash();
        if (matched && select.value !== matched.file) {
          select.value = matched.file;
          loadDoc(matched.file);
        }
      });

      if (docs.length > 0) {
        const initial = findDocByHash() || docs[0];
        select.value = initial.file;
        updateHash(initial.file);
        loadDoc(initial.file);
      }
    })
    .catch(function (err) {
      content.textContent = "docs.json の読み込みに失敗しました: " + err.message;
    });
});

// Zoom controls
(function () {
  const page = document.getElementById("content");
  const zoomInBtn = document.getElementById("zoom-in-btn");
  const zoomOutBtn = document.getElementById("zoom-out-btn");
  const fitWidthBtn = document.getElementById("fit-width-btn");
  const zoomResetBtn = document.getElementById("zoom-reset-btn");
  const zoomLabel = document.getElementById("zoom-label");

  if (!page || !zoomInBtn || !zoomOutBtn || !fitWidthBtn || !zoomResetBtn || !zoomLabel) {
    return;
  }

  let scale = 1.0;

  function applyScale(newScale) {
    scale = Math.min(3.0, Math.max(0.5, Math.round(newScale * 100) / 100));
    page.style.zoom = String(scale);
    zoomLabel.textContent = Math.round(scale * 100) + "%";
  }

  zoomInBtn.addEventListener("click", () => applyScale(scale + 0.1));
  zoomOutBtn.addEventListener("click", () => applyScale(scale - 0.1));
  zoomResetBtn.addEventListener("click", () => applyScale(1.0));
  fitWidthBtn.addEventListener("click", () => {
    const prevZoom = page.style.zoom;
    page.style.zoom = "1";
    const baseWidth = page.getBoundingClientRect().width;
    page.style.zoom = prevZoom;
    const availableWidth = Math.max(200, window.innerWidth - 40);
    if (baseWidth > 0) {
      applyScale(availableWidth / baseWidth);
    }
  });
})();
