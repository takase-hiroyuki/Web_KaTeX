document.addEventListener("DOMContentLoaded", function () {
  const select = document.getElementById("doc-select");
  const content = document.getElementById("content");
  const printBtn = document.getElementById("print-btn");

  if (printBtn) {
    printBtn.addEventListener("click", function () {
      window.print();
    });
  }

  // シンプルなMarkdown→HTML変換（数式はそのまま残す）
  function renderSimpleMarkdown(md) {
    const lines = md.replace(/\r\n/g, "\n").split("\n");
    const html = [];
    let inMathBlock = false;
    let inSvgBlock = false;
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
