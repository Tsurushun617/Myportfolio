/* =========================================================
   共通スクリプト
   - モバイルナビ開閉
   - 実績一覧の絞り込み（カードは scripts/build.mjs がHTMLに書き出し済み）
   - 書き出し前のページでは、データから一覧カードを描画する（保険）
   - スクロール時のふわっと表示
   ※ 詳細ページ（works/*.html・operations/*.html）も scripts/build.mjs が生成します。
   ========================================================= */
(function () {
  "use strict";

  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const T = window.PortfolioTemplates;

  /* デジタル庁デザインシステムの外部リンクアイコン（assets/images/icon-external-link.svg と同一） */
  const EXTERNAL_LINK_ICON =
    '<svg class="external-link-icon" width="16" height="16" viewBox="0 0 48 48" role="img" aria-label="新規タブで開きます">' +
    '<path d="M22 6V9H9V39H39V26H42V42H6V6H22ZM42 6V20H39V11.2L21 29L19 27L36.8 9H28V6H42Z" fill="currentColor"/>' +
    "</svg>";

  function initExternalLinkIcons(ctx) {
    $$('a[target="_blank"]', ctx).forEach((a) => {
      if (a.querySelector(".external-link-icon")) return;
      a.insertAdjacentHTML("beforeend", EXTERNAL_LINK_ICON);
    });
  }

  /* ---------- 書き出し前の保険：データから一覧を描画 ---------- */
  function renderFallback(selector, data, hrefOf, level) {
    const grid = $(selector);
    if (!grid || !T || typeof data === "undefined" || grid.querySelector(".card")) return;
    const limit = parseInt(grid.getAttribute("data-limit") || "0", 10);
    const items = limit > 0 ? data.slice(0, limit) : data;
    grid.innerHTML = items.map((item) => T.cardHTML(item, { href: hrefOf(item), level: level })).join("");
  }

  function renderFallbacks() {
    const level = $("main h1") && !$("#works .section-head, #operations .section-head") ? 2 : 3;
    renderFallback("[data-works-grid]",
      typeof WORKS === "undefined" ? undefined : WORKS,
      (w) => `works/${encodeURIComponent(w.id)}.html`, level);
    renderFallback("[data-operations-grid]",
      typeof OPERATIONS === "undefined" ? undefined : OPERATIONS,
      (o) => `operations/${encodeURIComponent(o.id)}.html`, level);
  }

  /* ---------- カテゴリ絞り込み ---------- */
  function initFilters() {
    const buttons = $$("[data-filter]");
    if (!buttons.length) return;
    const cards = $$("[data-works-grid] .card");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter");
        buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        let shown = 0;
        cards.forEach((card) => {
          const hit = filter === "all" || card.getAttribute("data-category") === filter;
          card.hidden = !hit;
          if (hit) shown += 1;
        });
        const empty = $("[data-works-empty]");
        if (empty) empty.hidden = shown > 0;
      });
    });
  }

  /* ---------- モバイルナビ ---------- */
  function initNav() {
    const toggle = $(".nav-toggle");
    const nav = $("#site-nav");
    if (!toggle || !nav) return;
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      nav.setAttribute("data-open", String(!open));
    });
    $$(".nav__link", nav).forEach((a) =>
      a.addEventListener("click", () => {
        toggle.setAttribute("aria-expanded", "false");
        nav.setAttribute("data-open", "false");
      })
    );
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        toggle.setAttribute("aria-expanded", "false");
        nav.setAttribute("data-open", "false");
        toggle.focus();
      }
    });
  }

  /* ---------- スクロール表示（JSが動いたときだけ隠す。CSSは .js 配下） ---------- */
  let io;
  function observeReveal() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      $$(".reveal").forEach((el) => el.classList.add("is-in"));
      return;
    }
    if (!io) {
      io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    }
    $$(".reveal:not(.is-in)").forEach((el) => io.observe(el));
  }

  /* ---------- 現在地ハイライト ---------- */
  function markCurrent() {
    const parts = location.pathname.split("/").filter(Boolean);
    const file = parts[parts.length - 1] || "index.html";
    const dir = parts[parts.length - 2] || "";
    const section = dir === "works" ? "works.html" : dir === "operations" ? "operations.html" : file;
    $$(".site-header .nav__link").forEach((a) => {
      const href = (a.getAttribute("href") || "").split("/").pop();
      if (href === section) a.setAttribute("aria-current", "page");
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initNav();
    markCurrent();
    renderFallbacks();
    initFilters();
    initExternalLinkIcons();
    observeReveal();
  });
})();
