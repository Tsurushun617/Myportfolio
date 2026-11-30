/* =========================================================
   HTMLテンプレート（ブラウザと scripts/build.mjs の両方で使う）
   - 一覧カード / 制作物の詳細 / 運用実績の詳細
   - データ（works-data.js / operations-data.js）は、ここでHTMLの文字列に変わります。
   - base は、ページから見たサイトのルートへの相対パス（例: "" / "../"）
   ========================================================= */
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory();
  else root.PortfolioTemplates = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const esc = (s) => String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

  const ICON = {
    arrow: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    back: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>'
  };

  /* ---------- 一覧カード ---------- */
  // level: カードの見出しレベル（一覧ページは h2 の下なので 3）
  function cardHTML(item, opts) {
    const o = opts || {};
    const base = o.base || "";
    const level = o.level || 3;
    const thumb = item.thumb
      ? `<img src="${esc(base + item.thumb)}" alt="${esc(item.title)}のサムネイル" width="640" height="400" loading="lazy" decoding="async">`
      : `<span class="card__thumb-fallback">${esc(item.title)}</span>`;
    return `
      <a class="card reveal" href="${esc(o.href)}" data-category="${esc(item.category || "")}" aria-label="${esc(item.title)}の詳細を見る">
        <div class="card__thumb">${thumb}</div>
        <div class="card__body">
          <h${level} class="card__title">${esc(item.title)}</h${level}>
          <p class="card__desc">${esc(item.summary)}</p>
          <div class="card__meta">
            <span class="badge badge--cat">${esc(item.catLabel)}</span>
            <span class="badge badge--role">${esc(item.role)}</span>
            ${item.code && item.code.length ? `<span class="badge badge--code">ソースコードあり</span>` : ""}
          </div>
          <span class="card__more">詳細を見る ${ICON.arrow}</span>
        </div>
      </a>`;
  }

  /* ---------- 工数比較の横棒グラフ ---------- */
  function effortHTML(e) {
    if (!e || !e.items || e.items.length < 2) return "";
    const max = Math.max(...e.items.map((i) => i.hours));
    const [baseItem, ai] = e.items;
    const saved = baseItem.hours - ai.hours;
    const rate = Math.round((saved / baseItem.hours) * 100);
    const rows = e.items.map((i, n) => `
      <li class="effort__row${n === 0 ? " effort__row--base" : ""}">
        <div class="effort__head">
          <span class="effort__label">${esc(i.label)}</span>
          <span class="effort__hours">約${esc(i.hours)}h</span>
        </div>
        <div class="effort__bar" aria-hidden="true"><span class="effort__fill" style="width:${(i.hours / max) * 100}%"></span></div>
      </li>`).join("");
    return `
      <section class="effort" aria-labelledby="effort-title">
        <h3 class="effort__title" id="effort-title">工数比較シミュレーション</h3>
        <ul class="effort__bars">${rows}</ul>
        <p class="effort__rate">約${rate}%削減<small>（約${saved}h短縮）</small></p>
        ${(e.notes || []).length ? `<ul class="effort__notes">${e.notes.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
      </section>`;
  }

  /* ---------- コードと設計の工夫 ---------- */
  function codeHTML(list) {
    if (!list || !list.length) return "";
    const items = list.map((c) => `
      <article class="code-case">
        <h3 class="code-case__title">${esc(c.title)}</h3>
        <dl class="code-case__points">
          <dt>悩み</dt><dd>${esc(c.problem)}</dd>
          <dt>工夫</dt><dd>${esc(c.approach)}</dd>
        </dl>
        <div class="code-case__code">
          <p class="code-case__lang">${esc(c.lang)}</p>
          <pre tabindex="0"><code>${esc(c.body)}</code></pre>
        </div>
      </article>`).join("");
    return `
      <div class="code-cases">
        <h2 class="code-cases__title" id="code-cases-title">コードと設計の工夫</h2>
        <p class="code-cases__note">実際に書いたコードの抜粋です。掲載にあたり、関数名やページ名、一部のコメントを匿名化しています。</p>
        ${items}
      </div>`;
  }

  /* ---------- 詳細：タイトル部（戻るリンク・見出し・バッジ） ---------- */
  function detailHeadHTML(item, opts) {
    const o = opts || {};
    return `
    <section class="page-hero">
      <div class="wrap">
        <a class="back-link" href="${esc(o.backHref)}">${ICON.back} ${esc(o.backLabel)}</a>
        <h1 class="detail__title">${esc(item.title)}</h1>
        <div class="detail__meta">
          <span class="badge badge--cat">${esc(item.catLabel)}</span>
          <span class="badge badge--role">${esc(item.role)}</span>
        </div>
      </div>
    </section>`;
  }

  /* ---------- 詳細：画像 ---------- */
  function visualHTML(item, base) {
    return item.thumb
      ? `<div class="detail__visual"><img src="${esc(base + item.thumb)}" alt="${esc(item.title)}のスクリーンショット" width="1280" height="800" decoding="async"></div>`
      : `<div class="detail__visual"><span>${esc(item.title)}</span></div>`;
  }

  const actionsHTML = (item) => `
          <div class="detail__actions">
            <a class="btn btn--primary" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">サイトを見る</a>
            ${item.code && item.code.length ? `<a class="btn btn--quiet" href="#code-cases-title">ソースコードを見る（${item.code.length}件）</a>` : ""}
          </div>`;

  /* ---------- 制作物の詳細（本文） ---------- */
  function workDetailHTML(w, opts) {
    const base = (opts && opts.base) || "";
    return `${detailHeadHTML(w, { backHref: base + "works.html", backLabel: "制作物一覧へ" })}
    <section class="section">
      <div class="wrap" data-work-detail>
      <div class="detail">
        ${visualHTML(w, base)}
        <div>
          <p class="detail__desc">${esc(w.description)}</p>
          ${actionsHTML(w)}
          <dl>
            <dt>担当範囲</dt><dd>${esc(w.role)}</dd>
            <dt>使用技術</dt><dd>${w.tech.map(esc).join(" / ")}</dd>
            ${(w.tracking || []).map((t) => `<dt>${esc(t.name)}</dt><dd>${esc(t.work)}</dd>`).join("")}
          </dl>
          ${effortHTML(w.effort)}
        </div>
      </div>${codeHTML(w.code)}
      </div>
    </section>`;
  }

  /* ---------- 運用実績の詳細（本文） ---------- */
  function operationDetailHTML(item, opts) {
    const base = (opts && opts.base) || "";
    const updates = (item.updates || []).map((t) => `<li>${esc(t)}</li>`).join("");
    const workLink = item.workId
      ? `<p class="detail__note"><a href="${esc(base)}works/${encodeURIComponent(item.workId)}.html">新規制作時の実績</a>は制作物一覧に掲載しています。</p>`
      : "";
    return `${detailHeadHTML(item, { backHref: base + "operations.html", backLabel: "運用実績一覧へ" })}
    <section class="section">
      <div class="wrap" data-operation-detail>
      <div class="detail">
        ${visualHTML(item, base)}
        <div>
          <p class="detail__desc">${esc(item.description)}</p>
          ${actionsHTML(item)}
          ${updates ? `<h3 class="detail__subhead">公開後に対応したこと</h3><ul class="detail__updates">${updates}</ul>` : ""}
          <dl>
            <dt>担当</dt><dd>${esc(item.role)}</dd>
            <dt>時期</dt><dd>${esc(item.period)}</dd>
            <dt>使用技術</dt><dd>${item.tech.map(esc).join(" / ")}</dd>
          </dl>
          ${workLink}
        </div>
      </div>${codeHTML(item.code)}
      </div>
    </section>`;
  }

  return { esc, ICON, cardHTML, effortHTML, codeHTML, detailHeadHTML, workDetailHTML, operationDetailHTML };
});
