/* =========================================================
   静的ページの書き出し  ―  node scripts/build.mjs
   - assets/js/works-data.js・operations-data.js を読み、次を書き出します
       works/<id>.html        制作物の詳細ページ
       operations/<id>.html   運用実績の詳細ページ
       index.html ほか         一覧カード・共通ヘッダー/フッターを marker の間に差し込み
       sitemap.xml / robots.txt / 404.html / work.html / operation.html
   - 実績を追加・編集したら、このコマンドをもう一度実行してください。
   - 依存パッケージはありません（Node.js 18 以上）。
   ========================================================= */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE_URL = "https://tsurushun617.github.io/Myportfolio/";
const SITE_NAME = "Shun Tsuruoka Portfolio";
const OGP_DEFAULT = "assets/images/ogp.png";
const T = createRequire(import.meta.url)(path.join(ROOT, "assets/js/templates.js"));
const { esc } = T;

/* ---------- データの読み込み ---------- */
function loadData(file, name) {
  const code = fs.readFileSync(path.join(ROOT, file), "utf8");
  return vm.runInNewContext(`${code}\n;(typeof ${name} === "undefined" ? [] : ${name})`, {});
}
const WORKS = loadData("assets/js/works-data.js", "WORKS");
const OPERATIONS = loadData("assets/js/operations-data.js", "OPERATIONS");

for (const [label, list] of [["WORKS", WORKS], ["OPERATIONS", OPERATIONS]]) {
  const ids = new Set();
  for (const item of list) {
    if (!/^[a-z0-9-]+$/.test(item.id)) throw new Error(`${label}: id は半角英数とハイフンだけにしてください: ${item.id}`);
    if (ids.has(item.id)) throw new Error(`${label}: id が重複しています: ${item.id}`);
    ids.add(item.id);
  }
}

/* ---------- 共通パーツ ---------- */
const SPROUT = '<svg class="brand__mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22V11"/><path d="M12 11C12 7 9 5 4 5c0 4 3 6 8 6Z"/><path d="M12 13c0-3 2.5-5 7-5 0 3.5-2.5 5-7 5Z"/></svg>';

const NAV = [
  ["works.html", "Works", "制作物"],
  ["operations.html", "Operations", "運用実績"],
  ["automation.html", "Automation", "自動化"],
  ["about.html", "About", "私について"],
  ["index.html#contact", "Contact", "お問い合わせ"]
];

const navItems = (base) => NAV.map(([href, en, ja]) =>
  `          <li><a class="nav__link" href="${base}${href}">${en}<span class="nav__ja">${ja}</span></a></li>`).join("\n");

const headerHTML = (base) => `<a class="skip" href="#main">本文へ移動</a>
  <header class="site-header">
    <div class="wrap site-header__inner">
      <a class="brand" href="${base}index.html" aria-label="トップページへ">
        ${SPROUT}
        <span class="brand__name">Shun Tsuruoka<small>つるおか しゅん</small></span>
      </a>
      <button class="nav-toggle" aria-expanded="false" aria-controls="site-nav" aria-label="メニューを開閉する"><span></span></button>
      <nav class="nav" id="site-nav" aria-label="メインメニュー">
        <ul class="nav__list">
${navItems(base)}
        </ul>
      </nav>
    </div>
  </header>`;

const footerHTML = (base) => `<footer class="site-footer">
    <div class="wrap site-footer__inner">
      <a class="brand" href="${base}index.html" aria-label="トップページへ">
        ${SPROUT}
        <span class="brand__name">Shun Tsuruoka</span>
      </a>
      <nav aria-label="フッターメニュー">
        <ul class="nav__list">
${navItems(base).split("\n").slice(0, 4).join("\n")}
          <li><a class="nav__link" href="https://github.com/Tsurushun617" target="_blank" rel="noopener noreferrer">GitHub</a></li>
        </ul>
      </nav>
      <p class="site-footer__copy">© 2026 Shun Tsuruoka</p>
    </div>
  </footer>`;

/* ---------- ページ共通の <head> ---------- */
const FONTS = "https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700&family=Zen+Kaku+Gothic+New:wght@500;700;900&display=swap";

function headHTML({ base, title, description, url, image, type = "website", noindex = false }) {
  const imageAbs = /^https?:/.test(image) ? image : SITE_URL + image;
  return `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="icon" href="${base}assets/images/favicon.svg" type="image/svg+xml">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">${noindex ? '\n  <meta name="robots" content="noindex">' : ""}
  <link rel="canonical" href="${esc(url)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:type" content="${type}">
  <meta property="og:locale" content="ja_JP">
  <meta property="og:site_name" content="${SITE_NAME}">
  <meta property="og:url" content="${esc(url)}">
  <meta property="og:image" content="${esc(imageAbs)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="${FONTS}" rel="stylesheet">
  <script>document.documentElement.classList.add("js");</script>
  <link rel="stylesheet" href="${base}assets/css/style.css">
</head>`;
}

function pageHTML({ base, head, body }) {
  return `${headHTML({ base, ...head })}
<body>

  ${headerHTML(base)}

  <main id="main">
${body}
  </main>

  ${footerHTML(base)}

  <script src="${base}assets/js/main.js"></script>
</body>
</html>
`;
}

/* ---------- 書き出し ---------- */
const written = [];
function write(rel, text) {
  const full = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  const prev = fs.existsSync(full) ? fs.readFileSync(full, "utf8") : null;
  if (prev !== text) fs.writeFileSync(full, text);
  written.push([rel, prev === null ? "new" : prev === text ? "same" : "updated"]);
}

/* marker の間だけ差し替える（手書きページ用） */
function replaceBetween(html, name, inner, file) {
  const re = new RegExp(`(<!-- build:${name} -->)[\\s\\S]*?(<!-- /build:${name} -->)`);
  if (!re.test(html)) throw new Error(`${file}: <!-- build:${name} --> の marker が見つかりません`);
  return html.replace(re, (_, a, b) => `${a}\n${inner}\n${b}`);
}

const cards =(list, hrefOf, level, limit) =>
  (limit ? list.slice(0, limit) : list).map((x) => T.cardHTML(x, { href: hrefOf(x), level }).trim()).join("\n");

const HAND_PAGES = [
  { file: "index.html", works: { level: 3, limit: 6 }, operations: { level: 3 } },
  { file: "works.html", works: { level: 2 } },
  { file: "operations.html", operations: { level: 2 } },
  { file: "about.html" },
  { file: "automation.html" }
];

for (const p of HAND_PAGES) {
  const full = path.join(ROOT, p.file);
  let html = fs.readFileSync(full, "utf8");
  html = replaceBetween(html, "header", "  " + headerHTML(""), p.file);
  html = replaceBetween(html, "footer", "  " + footerHTML(""), p.file);
  if (p.works) html = replaceBetween(html, "works", cards(WORKS, (w) => `works/${w.id}.html`, p.works.level, p.works.limit), p.file);
  if (p.operations) html = replaceBetween(html, "operations", cards(OPERATIONS, (o) => `operations/${o.id}.html`, p.operations.level), p.file);
  write(p.file, html);
}

/* 制作物の詳細 */
for (const w of WORKS) {
  write(`works/${w.id}.html`, pageHTML({
    base: "../",
    head: {
      base: "../",
      title: `${w.title} | ${SITE_NAME}`,
      description: w.summary,
      url: `${SITE_URL}works/${w.id}.html`,
      image: w.thumb ? w.thumb : OGP_DEFAULT,
      type: "article"
    },
    body: `    <section class="section">
      <div class="wrap" data-work-detail>${T.workDetailHTML(w, { base: "../" })}
      </div>
    </section>`
  }));
}

/* 運用実績の詳細 */
for (const o of OPERATIONS) {
  write(`operations/${o.id}.html`, pageHTML({
    base: "../",
    head: {
      base: "../",
      title: `${o.title}の運用 | ${SITE_NAME}`,
      description: o.summary,
      url: `${SITE_URL}operations/${o.id}.html`,
      image: o.thumb ? o.thumb : OGP_DEFAULT,
      type: "article"
    },
    body: `    <section class="section">
      <div class="wrap" data-operation-detail>${T.operationDetailHTML(o, { base: "../" })}
      </div>
    </section>`
  }));
}

/* 旧URL（work.html?id=… / operation.html?id=…）を新URLへ送る */
function redirectPage(kind, dir, listFile, label) {
  const ids = JSON.stringify((kind === "work" ? WORKS : OPERATIONS).map((x) => x.id));
  return `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>${label} | ${SITE_NAME}</title>
  <meta name="description" content="${label}のページは移動しました。">
  <link rel="canonical" href="${SITE_URL}${listFile}">
  <link rel="stylesheet" href="assets/css/style.css">
  <script>
    (function () {
      var id = new URLSearchParams(location.search).get("id");
      var ids = ${ids};
      location.replace(id && ids.indexOf(id) !== -1 ? "${dir}/" + encodeURIComponent(id) + ".html" : "${listFile}");
    })();
  </script>
</head>
<body>
  <main id="main" class="wrap section">
    <h1 class="visually-hidden">${label}のページは移動しました</h1>
    <p><a class="text-link" href="${listFile}">${label}の一覧へ</a></p>
  </main>
</body>
</html>
`;
}
write("work.html", redirectPage("work", "works", "works.html", "制作物"));
write("operation.html", redirectPage("operation", "operations", "operations.html", "運用実績"));

/* 404 */
write("404.html", pageHTML({
  base: "/Myportfolio/",
  head: {
    base: "/Myportfolio/",
    title: `ページが見つかりません | ${SITE_NAME}`,
    description: "お探しのページは見つかりませんでした。",
    url: `${SITE_URL}404.html`,
    image: OGP_DEFAULT,
    noindex: true
  },
  body: `    <section class="section">
      <div class="wrap not-found">
        <h1 class="not-found__title">ページが見つかりません</h1>
        <p>お探しのページは移動したか、削除された可能性があります。</p>
        <p class="not-found__actions">
          <a class="btn btn--primary" href="/Myportfolio/index.html">トップへ戻る</a>
          <a class="btn btn--quiet" href="/Myportfolio/works.html">制作物を見る</a>
        </p>
      </div>
    </section>`
}));

/* sitemap.xml / robots.txt */
const urls = [
  "", "works.html", "operations.html", "automation.html", "about.html",
  ...WORKS.map((w) => `works/${w.id}.html`),
  ...OPERATIONS.map((o) => `operations/${o.id}.html`)
];
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE_URL}${u}</loc></url>`).join("\n")}
</urlset>
`);
write("robots.txt", `User-agent: *
Allow: /

Sitemap: ${SITE_URL}sitemap.xml
`);

/* ---------- 結果 ---------- */
const counts = written.reduce((a, [, s]) => ((a[s] = (a[s] || 0) + 1), a), {});
console.log(`build: ${written.length} files (${Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(", ")})`);
console.log(`  works ${WORKS.length} / operations ${OPERATIONS.length}`);
