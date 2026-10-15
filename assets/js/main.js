/* IKOMA — static HTML pages + JSON only for detail records / structured catalog data. */
(() => {
  "use strict";

  const main = document.querySelector("#main");
  const page = document.body.dataset.page || "index";
  const params = new URLSearchParams(location.search);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const cache = new Map();

  const esc = (v) =>
    String(v ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );

  const img = (src, alt = "", cls = "", eager = false) =>
    `<img src="${esc(src)}" alt="${esc(alt)}" class="${esc(cls)}" loading="${eager ? "eager" : "lazy"}" decoding="async">`;
  const more = (url, label = "VIEW MORE") =>
    `<a class="text-link" href="${esc(url)}">${esc(label)} <span aria-hidden="true">→</span></a>`;
  const button = (url, label = "CONTACT") =>
    `<a class="button" href="${esc(url)}"><span>${esc(label)}</span><span aria-hidden="true">→</span></a>`;
  const productURL = (id) => `product-detail.html?id=${encodeURIComponent(id)}`;
  const articleURL = (kind, id) =>
    `${kind}-detail.html?id=${encodeURIComponent(id)}`;

  async function getJSON(file) {
    if (!/^[a-z0-9/-]+\.json$/i.test(file)) throw Error("Invalid data file");
    if (!cache.has(file)) {
      cache.set(
        file,
        (async () => {
          if (location.protocol === "file:") {
            const value = window.IKOMA_LOCAL_DATA?.[file];
            if (!value) throw Error("Missing preview data: " + file);
            return value;
          }
          const r = await fetch("data/" + file, { cache: "no-store" });
          if (!r.ok) throw Error(`Unable to load ${file} (${r.status})`);
          return r.json();
        })(),
      );
    }
    return cache.get(file);
  }

  function banner(
    value,
    image = "banner-engine",
    heading = true,
    revealTitle = false,
  ) {
    const tag = heading ? "h1" : "p";
    const reveal = revealTitle ? ' data-reveal="up"' : "";
    return `<section class="page-banner">${img(`assets/images/${image}.webp`, "", "banner-backdrop", true)}<div class="wrap"><${tag} class="banner-title"${reveal}>${esc(value)}</${tag}></div></section>`;
  }

  function crumb(value, parent) {
    return `<nav class="breadcrumb wrap" aria-label="Breadcrumb"><a href="index.html">HOME</a>${parent ? ` / <a href="${esc(parent.url)}">${esc(parent.label)}</a>` : ""} / <span aria-current="page" title="${esc(value)}">${esc(value)}</span></nav>`;
  }

  function cta(dealer = false, animateText = false) {
    const sectionReveal = animateText ? "" : " data-reveal";
    const textReveal = animateText ? ' data-reveal="up"' : "";
    const titleReveal = animateText
      ? ' data-reveal="up" data-reveal-delay="90"'
      : "";
    const buttonReveal = animateText
      ? ' data-reveal="up" data-reveal-delay="180"'
      : "";
    return `<section class="cta"${sectionReveal}><div class="ribbon" aria-hidden="true">IKOMA SHOCK ABSORBER / SINCE 1977 /</div><div class="wrap"><p class="eyebrow"${textReveal}>${dealer ? "DEALER SUPPORT" : "IKOMA"}</p><h2${titleReveal}>${dealer ? "READY FOR YOUR<br>NEXT FITMENT." : "PRECISION AS STANDARD.<br>RELIABILITY BY IKOMA"}</h2><div${buttonReveal}>${button("contact.html")}</div></div></section>`;
  }

  function setTitle(value, description = "") {
    document.title = `${value} | IKOMA`;
    const meta = document.querySelector('meta[name="description"]');
    if (description && meta) meta.content = description;
  }

  function missing(kind, back) {
    if (!main) return;
    main.innerHTML =
      banner("NOT FOUND") +
      crumb("NOT FOUND") +
      `<section class="wrap section"><h2>This ${esc(kind)} could not be found.</h2><p>Please choose an item from the current list.</p>${more(back, "BACK TO LIST")}</section>`;
    document.title = "Not found | IKOMA";
  }

  function productArt(p, cls = "") {
    return `<div class="product-art ${esc(cls)}">${img(p.image, p.imageAlt || p.title)}</div>`;
  }

  async function renderProductDetail() {
    const id = params.get("id") || document.body.dataset.defaultId || "pcl";
    if (!/^[a-z0-9-]+$/i.test(id)) return missing("product", "product.html");
    let p;
    try {
      p = await getJSON(`products/${id}.json`);
    } catch (_) {
      return missing("product", "product.html");
    }
    setTitle(p.title, p.summary);
    const bodyParts = [
      p.systemBody,
      p.systemBody1,
      p.systemBody2,
      p.systemBody3,
    ]
      .filter(Boolean)
      .map((text) => `<p>${esc(text)}</p>`)
      .join("");
    const related = [
      ["pcl", "PCL SERIES"],
      ["pci", "PCI SERIES"],
      ["pcl-x", "PCL X SERIES"],
    ];
    main.innerHTML =
      banner(p.title, "banner-shock-1", true, true) +
      crumb(p.title, { label: "PRODUCT", url: "product.html" }) +
      `<section class="product-detail-hero"><div class="wrap"><p class="eyebrow" data-reveal="up">${esc(p.system)}</p><h2 data-reveal="up" data-reveal-delay="90">${esc(p.headline)}</h2><p data-reveal="up" data-reveal-delay="180">${esc(p.category)}</p></div></section>` +
      `<section class="wrap section product-detail-overview"><div class="product-detail-media" data-reveal="soft" data-reveal-delay="80">${productArt(p, "detail-product-art")}</div><div class="product-detail-features"><h2 data-reveal="left">Product Features</h2><div class="feature-grid">${(p.features || []).map((f, index) => `<article data-reveal="left" data-reveal-delay="${Math.min(100 + index * 110, 430)}"><h3>${esc(f.title)}</h3><p>${esc(f.body)}</p></article>`).join("")}</div></div></section>` +
      `<section class="dark-section product-detail-system"><div class="wrap split"><div class="product-detail-system-copy" data-reveal="left"><h2 class="rule">${esc(p.system)}</h2>${bodyParts}${more("support.html", "FIND YOUR FIT")}<br>${p.download ? `<a class="text-link" href="${esc(p.download.url)}" target="_blank" rel="noopener">${esc(p.download.label)} </a>` : ""}</div>${p.systemImage ? `<div class="product-detail-system-media" data-reveal="right" data-reveal-delay="120">${img(p.systemImage, p.system)}</div>` : ""}</div></section>` +
      `<section class="wrap section related-products"><h2 class="rule" data-reveal="up">Explore the series</h2><div>${related.map(([rid, label], index) => `<a href="${productURL(rid)}" data-reveal="up" data-reveal-delay="${80 + index * 90}" ${rid === id ? 'aria-current="page"' : ""}>${esc(label)} <span aria-hidden="true">→</span></a>`).join("")}</div></section>` +
      cta(false, true);
  }

  function shares() {
    const linkIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.6 13.4a4.5 4.5 0 0 0 6.36 0l2.12-2.12a4.5 4.5 0 0 0-6.36-6.36l-1.21 1.21"/><path d="M13.4 10.6a4.5 4.5 0 0 0-6.36 0l-2.12 2.12a4.5 4.5 0 0 0 6.36 6.36l1.21-1.21"/></svg>`;
    const facebookIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8h3V4h-3c-3 0-5 2-5 5v2H6v4h3v5h4v-5h3l1-4h-4V9c0-.7.3-1 1-1Z"/></svg>`;
    const instagramIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" class="share-icon-fill"/></svg>`;
    return `<div class="share-block"><div class="share-controls" aria-label="Share this article"><span>SHARE</span><button type="button" class="share-icon-button" data-share="copy" aria-label="Copy article link" title="Copy link">${linkIcon}</button><a class="share-icon-button" data-share="facebook" href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" aria-label="Share on Facebook" title="Facebook">${facebookIcon}</a><button type="button" class="share-icon-button" data-share="instagram" aria-label="Share on Instagram" title="Instagram">${instagramIcon}</button></div><p class="share-status" role="status"></p><div class="manual-copy" hidden><label>Article link<input type="text" readonly aria-label="Article link to copy"></label></div></div>`;
  }

  async function renderArticle(kind) {
    const id = params.get("id") || document.body.dataset.defaultId;
    if (!id || !/^[a-z0-9-]+$/i.test(id))
      return missing("article", `${kind}.html`);
    let n;
    try {
      n = await getJSON(`${kind}/${id}.json`);
    } catch (_) {
      return missing("article", `${kind}.html`);
    }
    setTitle(n.title, n.excerpt);
    const sectionHTML = (n.sections || [])
      .map(
        (s) =>
          `${s.title ? `<h2>${esc(s.title)}</h2>` : ""}${s.body ? `<p>${esc(s.body)}</p>` : ""}`,
      )
      .join("");
    const nextLink = n.nextId
      ? more(articleURL(kind, n.nextId), "NEXT ARTICLE")
      : "";
    main.innerHTML =
      banner(
        kind.toUpperCase(),
        kind === "news" ? "S__110059551" : "S__110059555",
        false,
      ) +
      crumb(n.title, { label: kind.toUpperCase(), url: `${kind}.html` }) +
      `<div class="wrap"><article class="article" data-reveal><p class="eyebrow">${esc(n.category)}</p><time datetime="${esc(n.date)}">${esc(n.date)}</time><h1>${esc(n.title)}</h1><p>${esc(n.excerpt)}</p>${shares()}${img(n.image, n.title)}${sectionHTML}<div class="article-nav">${more(`${kind}.html`, `BACK TO ${kind.toUpperCase()}`)}${nextLink}</div></article></div>`;
    initShare();
  }

  function initShare() {
    const block = document.querySelector(".share-block");
    if (!block) return;
    const url = new URL(location.href);
    url.hash = "";
    const publicLink =
      ["http:", "https:"].includes(url.protocol) &&
      !["localhost", "127.0.0.1", "::1", "[::1]"].includes(url.hostname);
    const status = block.querySelector(".share-status");
    const fb = block.querySelector("[data-share=facebook]");
    fb.href =
      "https://www.facebook.com/sharer/sharer.php?u=" +
      encodeURIComponent(url.href);
    fb.addEventListener("click", (e) => {
      if (!publicLink) {
        e.preventDefault();
        status.textContent =
          "This is a local preview. Publish the website to share a link others can open.";
      }
    });
    async function copy() {
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(url.href);
          return true;
        }
      } catch (_) {}
      const panel = block.querySelector(".manual-copy");
      const input = panel.querySelector("input");
      panel.hidden = false;
      input.value = url.href;
      input.focus();
      input.select();
      try {
        if (document.execCommand("copy")) {
          panel.hidden = true;
          return true;
        }
      } catch (_) {}
      return false;
    }
    block
      .querySelector("[data-share=copy]")
      .addEventListener("click", async () => {
        const ok = await copy();
        status.textContent =
          (ok ? "Link copied." : "Select and copy the article link below.") +
          (!publicLink
            ? " This local preview link is only usable on this computer."
            : "");
      });
    block
      .querySelector("[data-share=instagram]")
      .addEventListener("click", async () => {
        const ok = await copy();
        status.replaceChildren(
          document.createTextNode(
            (ok ? "Link copied. " : "Copy the link below. ") +
              "Open Instagram and paste it into your message or story link. ",
          ),
        );
        const open = document.createElement("a");
        open.href = "https://www.instagram.com/";
        open.target = "_blank";
        open.rel = "noopener noreferrer";
        open.textContent = "Open Instagram ↗";
        status.append(open);
      });
  }

  async function initSupportCatalog() {
    const form = document.querySelector(".catalog-search");
    if (!form) return;
    const data = window.IKOMA_PRODUCT_SERIES;
    if (!data?.items) {
      const notice = document.querySelector("#catalog-notice");
      if (notice)
        notice.textContent = "Unable to load the vehicle application catalog.";
      return;
    }
    const notice = document.querySelector("#catalog-notice");
    if (notice) notice.textContent = data.notice || "";
    initCatalog(data);
  }

  function paginationHTML(total, current) {
    if (total <= 1) return "";

    // Keep the control compact: < + up to 3 moving page numbers + … + last + >.
    // Example: page 1 => < 1 2 3 … 58 >, page 4 => < 2 3 4 … 58 >.
    const visibleCount = Math.min(3, total);
    let end = Math.min(total, Math.max(visibleCount, current));
    let start = Math.max(1, end - visibleCount + 1);
    if (end - start + 1 < visibleCount)
      start = Math.max(1, end - visibleCount + 1);
    const windowPages = Array.from(
      { length: end - start + 1 },
      (_, i) => start + i,
    );

    let links = windowPages
      .map(
        (n) =>
          `<button type="button" data-page="${n}" ${current === n ? 'aria-current="page"' : ""} aria-label="Page ${n}">${n}</button>`,
      )
      .join("");

    const lastShown = windowPages.at(-1) || 0;
    if (!windowPages.includes(total)) {
      if (total - lastShown > 1)
        links +=
          '<span class="pagination-ellipsis" aria-hidden="true">…</span>';
      links += `<button type="button" data-page="${total}" ${current === total ? 'aria-current="page"' : ""} aria-label="Page ${total}">${total}</button>`;
    }

    return `<button type="button" data-page="${current - 1}" ${current === 1 ? "disabled" : ""} aria-label="Previous page">&lt;</button>${links}<button type="button" data-page="${current + 1}" ${current === total ? "disabled" : ""} aria-label="Next page">&gt;</button>`;
  }

  function dateParts(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ""));
    if (!match) return null;
    const months = [
      "JAN",
      "FEB",
      "MAR",
      "APR",
      "MAY",
      "JUN",
      "JUL",
      "AUG",
      "SEP",
      "OCT",
      "NOV",
      "DEC",
    ];
    return {
      year: match[1],
      month: months[Number(match[2]) - 1] || match[2],
      day: match[3],
      display: `${match[1]}-${match[2]}-${match[3]}`,
    };
  }

  function updateNewsRowDate(row, date) {
    if (!row || !date) return;
    const parts = dateParts(date);
    const time = row.querySelector(".news-date");
    row.dataset.newsDate = date;
    if (!time) return;
    time.setAttribute("datetime", date);
    if (!parts) return;
    const year = time.querySelector("small");
    const month = time.querySelector("span");
    const day = time.querySelector("strong");
    if (year) year.textContent = parts.year;
    if (month) month.textContent = parts.month;
    if (day) day.textContent = parts.day;
  }

  function initCatalog(data) {
    const form = document.querySelector(".catalog-search");
    // The order is intentional: each select only offers vehicles matching prior choices.
    const keys = ["brand", "year", "model", "series"];
    if (!form) return;
    const labels = { brand: "brands", year: "years", model: "models", series: "chassis series" };
    function options(key, items, requested = "") {
      const el = form.elements[key];
      const previous = requested || el.value;
      el.replaceChildren(new Option(`All ${labels[key]}`, ""));
      [...new Set(items.map((r) => String(r[key] ?? "")).filter(Boolean))]
        .sort((a, b) => key === "year" ? Number(b) - Number(a) : a.localeCompare(b))
        .forEach((value) => el.add(new Option(value, value)));
      // Clear incompatible values rather than leaving a hidden, invalid filter.
      el.value = [...el.options].some((o) => o.value === previous) ? previous : "";
      el.disabled = el.options.length < 2;
    }
    function refreshOptions(startIndex = 0, requested = {}) {
      keys.forEach((key, index) => {
        if (index < startIndex) return;
        const subset = data.items.filter((row) =>
          keys.slice(0, index).every((prior) =>
            !form.elements[prior].value || String(row[prior]) === form.elements[prior].value
          )
        );
        options(key, subset, requested[key] || "");
      });
    }
    refreshOptions(0, Object.fromEntries(keys.map((key) => [key, params.get(key) || ""])));
    form.elements.q.value = params.get("q") || "";
    let current = Math.max(1, Math.floor(Number(params.get("page"))) || 1);
    const pageSize = Math.max(1, Number(data.pageSize) || 10);

    function render(focus = false) {
      const q = form.elements.q.value.trim().toLowerCase();
      const filtered = data.items.filter(
        (r) =>
          keys.every(
            (k) =>
              !form.elements[k].value ||
              String(r[k]) === form.elements[k].value,
          ) &&
          (!q ||
            [r.brand, r.model, r.series, r.position, r.ikoma, r.kyb, r.year]
              .join(" ")
              .toLowerCase()
              .includes(q)),
      );
      const total = Math.ceil(filtered.length / pageSize);
      current = Math.max(1, Math.min(current, total || 1));
      const start = (current - 1) * pageSize;
      const rows = filtered.slice(start, start + pageSize);
      document.querySelector("#catalog-results").innerHTML = rows.length
        ? rows
            .map(
              (r) =>
                `<tr>${["year", "brand", "model", "dateRange", "series", "position", "ikoma", "kyb"].map((k) => `<td>${esc(r[k])}</td>`).join("")}</tr>`,
            )
            .join("")
        : '<tr><td colspan="8" class="empty">No matching records. Try another search or reset the filters.</td></tr>';
      document.querySelector(".catalog-count").textContent = filtered.length
        ? `Showing ${start + 1}–${start + rows.length} of ${filtered.length} results`
        : "0 results";
      const pagination = document.querySelector(".catalog-pagination");
      pagination.innerHTML = paginationHTML(total, current);
      const query = new URLSearchParams();
      keys.forEach((k) => {
        if (form.elements[k].value) query.set(k, form.elements[k].value);
      });
      if (q) query.set("q", form.elements.q.value.trim());
      if (current > 1) query.set("page", String(current));
      try {
        history.replaceState(
          null,
          "",
          location.pathname + (query.size ? "?" + query : "") + location.hash,
        );
      } catch (_) {}
      if (focus) {
        pagination
          .querySelector("[aria-current=page]")
          ?.focus({ preventScroll: true });
        document
          .querySelector(".catalog-count")
          ?.scrollIntoView({
            behavior: motion.matches ? "auto" : "smooth",
            block: "center",
          });
      }
    }
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      current = 1;
      render();
    });
    keys.forEach((key, index) =>
      form.elements[key].addEventListener("change", () => {
        refreshOptions(index + 1);
        current = 1;
        render();
      }),
    );
    form.addEventListener("reset", () =>
      requestAnimationFrame(() => {
        keys.forEach((key) => (form.elements[key].value = ""));
        form.elements.q.value = "";
        refreshOptions();
        current = 1;
        render();
      }),
    );
    document
      .querySelector(".catalog-pagination")
      ?.addEventListener("click", (e) => {
        const b = e.target.closest("button[data-page]");
        if (b && !b.disabled) {
          current = Number(b.dataset.page);
          render(true);
        }
      });
    render();
  }

  function normalizeNewsRecord(record) {
    if (!record || !record.id || !record.title) return null;
    return {
      id: String(record.id),
      date: String(record.date || ""),
      href: articleURL("news", record.id),
      image: String(record.image || ""),
      title: String(record.title || ""),
      excerpt: String(record.excerpt || ""),
    };
  }

  async function loadNewsRecords() {
    const manifest = await getJSON("news/index.json");
    const ids = Array.isArray(manifest) ? manifest : manifest?.items;
    if (!Array.isArray(ids)) throw Error("Invalid news index");
    const records = await Promise.all(
      ids.map(async (id) => {
        if (!/^[a-z0-9-]+$/i.test(String(id))) return null;
        try {
          return normalizeNewsRecord(await getJSON(`news/${id}.json`));
        } catch (_) {
          return null;
        }
      }),
    );
    return records
      .filter(Boolean)
      .sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
  }

  function renderHomeNews(items) {
    const target = document.querySelector("[data-latest-news]");
    if (!target || items.length < 1) return;
    const [lead, ...rest] = items.slice(0, 3);
    const card = (n, compact = false, index = 0) =>
      `<a${compact ? (index === 0 ? ' style="border-block-end: 1px solid #eee;"' : "") : ' class="feature-news"'} href="${esc(n.href)}"><span class="home-news-image">${img(n.image, n.title)}</span><div class="news-copy"><time datetime="${esc(n.date)}">${esc(n.date.replaceAll("-", "/"))}</time><h3>${esc(n.title)}</h3><p>${esc(n.excerpt)}</p><span class="text-link">VIEW MORE <span aria-hidden="true">→</span></span></div></a>`;
    target.innerHTML = `${card(lead)}<div class="compact-news">${rest.map((n, index) => card(n, true, index)).join("")}</div>`;
  }

  async function initHomeNews() {
    const target = document.querySelector("[data-latest-news]");
    if (!target) return;
    try {
      renderHomeNews(await loadNewsRecords());
    } catch (e) {
      console.warn("Unable to load the homepage news feed.", e);
    }
  }

  function createNewsRow(record) {
    const parts = dateParts(record.date);
    const article = document.createElement("a");
    article.className = "news-row";
    article.dataset.newsDate = record.date;
    article.dataset.newsId = record.id;
    article.dataset.newsItem = "";
    article.dataset.reveal = "";
    article.href = record.href;
    article.innerHTML = `<time class="news-date" datetime="${esc(record.date)}"><small>${esc(parts?.year || "")}</small><span>${esc(parts?.month || "")}</span><strong>${esc(parts?.day || "")}</strong></time><span class="news-row-image">${img(record.image, record.title)}</span><div class="news-body"><h2>${esc(record.title)}</h2><p>${esc(record.excerpt)}</p><span class="text-link">VIEW MORE <span aria-hidden="true">→</span></span></div>`;
    return article;
  }

  function animateDynamicRows(rows) {
    if (motion.matches) {
      rows.forEach((row) => row.classList.add("is-visible"));
      return;
    }
    rows.forEach((row) => {
      row.classList.add("reveal-ready");
      row.classList.remove("is-visible");
    });
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        rows.forEach((row) => row.classList.add("is-visible")),
      ),
    );
  }

  async function initNewsListing() {
    const list = document.querySelector(".news-list");
    if (!list) return;

    let records = [];
    try {
      records = await loadNewsRecords();
    } catch (e) {
      console.warn("Unable to load news listing.", e);
      return;
    }
    if (!records.length) return;

    const orderedRows = records.map(createNewsRow);
    const pageSize = 5;
    const total = Math.max(1, Math.ceil(orderedRows.length / pageSize));
    let current = Math.max(
      1,
      Math.min(Math.floor(Number(params.get("page"))) || 1, total),
    );
    let pagination = document.querySelector(".news-pagination");
    if (!pagination) {
      pagination = document.createElement("nav");
      pagination.className = "pagination news-pagination";
      pagination.setAttribute("aria-label", "News pages");
      list.after(pagination);
    }

    function render(focus = false) {
      current = Math.max(1, Math.min(current, total));
      const start = (current - 1) * pageSize;
      const visibleRows = orderedRows.slice(start, start + pageSize);
      list.replaceChildren(...visibleRows);
      pagination.innerHTML = paginationHTML(total, current);

      const query = new URLSearchParams(location.search);
      if (current > 1) query.set("page", String(current));
      else query.delete("page");
      try {
        history.replaceState(
          null,
          "",
          location.pathname + (query.size ? "?" + query : "") + location.hash,
        );
      } catch (_) {}

      if (focus) {
        animateDynamicRows(visibleRows);
        pagination
          .querySelector("[aria-current=page]")
          ?.focus({ preventScroll: true });
        list.scrollIntoView({
          behavior: motion.matches ? "auto" : "smooth",
          block: "start",
        });
      }
    }

    pagination.addEventListener("click", (e) => {
      const button = e.target.closest("button[data-page]");
      if (!button || button.disabled) return;
      current = Number(button.dataset.page);
      render(true);
    });
    render();
  }

  function blogItemFromElement(el) {
    const href = el.getAttribute("href") || "blog.html";
    const id =
      new URL(href, location.href).searchParams.get("id") ||
      el.dataset.blogId ||
      "";
    const feature = el.classList.contains("blog-feature");
    const title =
      el.querySelector(feature ? "h2" : "h3")?.textContent.trim() || "";
    const excerpt = feature
      ? el
          .querySelector(".blog-feature-copy > p:not(.eyebrow)")
          ?.textContent.trim() || ""
      : [...el.children]
          .find((child) => child.matches?.("p:not(.eyebrow)"))
          ?.textContent.trim() || "";
    const rawCategory = el.querySelector(".eyebrow")?.textContent.trim() || "";
    const category = rawCategory.replace(/^FEATURED\s*\/\s*/i, "");
    const imageEl = el.querySelector("img");
    const meta = el.querySelector(".blog-meta")?.textContent.trim() || "";
    const read = meta.includes("·")
      ? meta.split("·").slice(1).join("·").trim()
      : "";
    return {
      id,
      href,
      title,
      excerpt,
      category,
      image: imageEl?.getAttribute("src") || "",
      imageAlt: imageEl?.getAttribute("alt") || title,
      read,
    };
  }

  function renderBlogFeature(item) {
    return `<a class="blog-feature" data-blog-date="${esc(item.date)}" data-blog-id="${esc(item.id)}" data-blog-item href="${esc(item.href)}"><div class="blog-feature-image">${img(item.image, item.imageAlt)}</div><div class="blog-feature-copy"><p class="eyebrow">FEATURED / ${esc(item.category)}</p><h2>${esc(item.title)}</h2><p>${esc(item.excerpt)}</p><span class="blog-meta">${esc(item.date)}${item.read ? ` · ${esc(item.read)}` : ""}</span><span class="text-link">READ STORY <span aria-hidden="true">→</span></span></div></a>`;
  }

  function renderBlogCard(item, index) {
    return `<a class="blog-card" data-blog-date="${esc(item.date)}" data-blog-id="${esc(item.id)}" data-blog-item data-reveal href="${esc(item.href)}"><div class="blog-card-image">${img(item.image, item.imageAlt)}<span>${String(index + 2).padStart(2, "0")}</span></div><p class="eyebrow">${esc(item.category)}</p><h3>${esc(item.title)}</h3><p>${esc(item.excerpt)}</p><span class="blog-meta">${esc(item.date)}${item.read ? ` · ${esc(item.read)}` : ""}</span><span class="text-link">READ STORY <span aria-hidden="true">→</span></span></a>`;
  }

  async function initBlogListing() {
    const feature = document.querySelector(".blog-feature[data-blog-item]");
    const grid = document.querySelector(".blog-grid");
    if (!feature || !grid) return;
    const source = [
      feature,
      ...grid.querySelectorAll(".blog-card[data-blog-item]"),
    ].map(blogItemFromElement);
    if (!source.length) return;

    const items = await Promise.all(
      source.map(async (item, index) => {
        let date = "";
        if (item.id) {
          try {
            const record = await getJSON(`blog/${item.id}.json`);
            date = record.date || "";
          } catch (_) {}
        }
        if (!date) {
          const original =
            index === 0
              ? feature
              : [...grid.querySelectorAll(".blog-card[data-blog-item]")][
                  index - 1
                ];
          date =
            original?.dataset.blogDate ||
            original
              ?.querySelector(".blog-meta")
              ?.textContent.trim()
              .split("·")[0]
              .trim() ||
            "";
        }
        return { ...item, date, index };
      }),
    );

    items.sort((a, b) => b.date.localeCompare(a.date) || a.index - b.index);
    const featureSection = feature.closest("section");
    if (featureSection) featureSection.innerHTML = renderBlogFeature(items[0]);
    grid.innerHTML = items
      .slice(1)
      .map((item, index) => renderBlogCard(item, index))
      .join("");
  }

  function initMenu() {
    const toggle = document.querySelector(".menu-toggle");
    const nav = document.querySelector(".nav");
    if (!toggle || !nav) return;
    const mobile = matchMedia("(max-width: 800px)");
    function set(open, focus = false) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      nav.classList.toggle("is-open", open);
      document.body.classList.toggle("menu-open", open);
      if ("inert" in nav) nav.inert = mobile.matches && !open;
      [main, document.querySelector(".site-footer")].forEach((el) => {
        if (el && "inert" in el) el.inert = open;
      });
      if (focus) toggle.focus();
    }
    toggle.addEventListener("click", () =>
      set(toggle.getAttribute("aria-expanded") !== "true"),
    );
    nav.addEventListener("click", (e) => {
      if (e.target.closest("a")) set(false);
    });
    document.addEventListener("keydown", (e) => {
      if (toggle.getAttribute("aria-expanded") !== "true") return;
      if (e.key === "Escape") set(false, true);
      if (e.key === "Tab") {
        const links = [...nav.querySelectorAll("a")];
        if (e.shiftKey && document.activeElement === toggle) {
          e.preventDefault();
          links.at(-1)?.focus();
        } else if (!e.shiftKey && document.activeElement === links.at(-1)) {
          e.preventDefault();
          toggle.focus();
        }
      }
    });
    mobile.addEventListener("change", () => set(false));
    set(false);
  }

  function initBackTop() {
    const control = document.querySelector(".back-top");
    if (!control) return;
    const update = () =>
      control.classList.toggle("is-visible", window.scrollY > 360);
    control.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: motion.matches ? "auto" : "smooth" });
    });
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  function initReveals() {
    if (!("IntersectionObserver" in window) || motion.matches) {
      document
        .querySelectorAll("[data-reveal]")
        .forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            observer.unobserve(e.target);
          }
        }),
      { threshold: 0.08, rootMargin: "0px 0px -6%" },
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => {
      const delay = Math.max(
        0,
        Math.min(Number(el.dataset.revealDelay) || 0, 700),
      );
      if (delay) el.style.setProperty("--reveal-delay", `${delay}ms`);
      el.classList.add("reveal-ready");
      observer.observe(el);
    });

    const counts = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target,
            target = Number(el.dataset.count),
            start = performance.now();
          function tick(now) {
            const p = Math.min((now - start) / 1500, 1);
            el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
            if (p < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
          counts.unobserve(el);
        }),
      { threshold: 0.5 },
    );
    document
      .querySelectorAll("[data-count]")
      .forEach((el) => counts.observe(el));
  }

  function initMarquee() {
    document.querySelectorAll(".ticker,.ribbon").forEach((el) => {
      const original = (
        el.dataset.marqueeText ||
        el.textContent ||
        "IKOMA SHOCK ABSORBER / SINCE 1977"
      )
        .trim()
        .replace(/\s*\/$/, "");
      if (!original) return;
      el.dataset.marqueeText = original;
      const item = `<span>${esc(original)}&nbsp;/&nbsp;</span>`;
      const group = `<div class="marquee-group">${item.repeat(6)}</div>`;
      el.innerHTML = `<div class="marquee-track">${group}${group}</div>`;
      el.setAttribute("aria-hidden", "true");
    });
  }

  function initHero() {
    const hero = document.querySelector(".home-hero");
    if (!hero) return;
    const link = hero.querySelector(".hero-find");
    // Keep the existing arrow element and its styling intact.
    const linkText =
      link &&
      [...link.childNodes].find(
        (node) => node.nodeType === 3 && node.textContent.trim(),
      );
    const defaultHref = link?.getAttribute("href") || "";
    const defaultLinkText = linkText?.textContent.trim() || "";
    const dots = [...hero.querySelectorAll("[data-slide]")];
    const slides = dots
      .map((b) => ({
        title: (b.dataset.titleLines || "").split("|").filter(Boolean),
        label: b.dataset.label || "",
        copy: (b.dataset.copyLines || "").split("|").filter(Boolean),
        image: b.dataset.image || "",
        alt: b.dataset.alt || "",
        href: b.dataset.href || defaultHref,
        linkText: b.dataset.linkText || defaultLinkText,
      }))
      .filter((s) => s.title.length && s.image);
    if (!slides.length) return;
    const photo = hero.querySelector(".hero-photo");
    const heading = hero.querySelector("h1");
    const label = hero.querySelector(".hero-sub h2");
    const copy = hero.querySelector(".hero-sub p");
    const status = document.createElement("p");
    status.className = "sr-only";
    status.setAttribute("role", "status");
    hero.append(status);
    let current = 0,
      timer,
      transition,
      userPaused = motion.matches,
      hovered = false,
      focused = false,
      visible = true;
    const pause = document.createElement("button");
    pause.className = "hero-pause";
    pause.type = "button";
    hero.append(pause);
    slides.forEach((s) => {
      const i = new Image();
      i.src = s.image;
    });
    function pauseLabel() {
      pause.textContent = userPaused ? "▶ Play" : "Ⅱ Pause";
      pause.setAttribute(
        "aria-label",
        userPaused ? "Play automatic slideshow" : "Pause automatic slideshow",
      );
    }
    function schedule() {
      clearInterval(timer);
      if (!userPaused && !hovered && !focused && !document.hidden && visible)
        timer = setInterval(
          () => show((current + 1) % slides.length, false),
          4000,
        );
    }
    function updateLink(slide) {
      if (!link) return;
      link.setAttribute("href", slide.href);
      if (linkText) linkText.textContent = slide.linkText;
    }
    function show(index, manual) {
      current = index;
      clearTimeout(transition);
      hero.classList.add("slide-changing");
      transition = setTimeout(
        () => {
          const s = slides[index];
          photo.src = s.image;
          photo.alt = s.alt;
          updateLink(s);
          heading.innerHTML = s.title.map(esc).join("<br>");
          label.textContent = s.label;
          copy.innerHTML = s.copy.map(esc).join("<br>");
          dots.forEach((b, i) =>
            b.setAttribute("aria-pressed", String(i === index)),
          );
          hero.classList.remove("slide-changing");
          if (manual)
            status.textContent = `Slide ${index + 1}: ${s.title.join(" ")}`;
        },
        motion.matches ? 0 : 220,
      );
      if (manual) schedule();
    }
    dots.forEach((b, i) => b.addEventListener("click", () => show(i, true)));
    pause.addEventListener("click", () => {
      userPaused = !userPaused;
      pauseLabel();
      schedule();
    });
    hero.addEventListener("mouseenter", () => {
      hovered = true;
      schedule();
    });
    hero.addEventListener("mouseleave", () => {
      hovered = false;
      schedule();
    });
    hero.addEventListener("focusin", () => {
      focused = true;
      schedule();
    });
    hero.addEventListener("focusout", () =>
      requestAnimationFrame(() => {
        focused = hero.contains(document.activeElement);
        schedule();
      }),
    );
    document.addEventListener("visibilitychange", schedule);
    if ("IntersectionObserver" in window)
      new IntersectionObserver(
        (entries) => {
          visible = entries[0].isIntersecting;
          schedule();
        },
        { threshold: 0.1 },
      ).observe(hero);
    motion.addEventListener("change", () => {
      if (motion.matches) userPaused = true;
      pauseLabel();
      schedule();
    });
    updateLink(slides[current]);
    pauseLabel();
    schedule();
  }

  function initCaptcha(form) {
    const code = form.querySelector(".captcha-code");
    const refresh = form.querySelector(".captcha-refresh");
    const answer = form.elements.captcha;
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let challenge = "";
    function generate() {
      const random = new Uint32Array(6);
      if (window.crypto?.getRandomValues) crypto.getRandomValues(random);
      else random.forEach((_, i) => (random[i] = Math.floor(Math.random() * 100000)));
      challenge = [...random].map((n) => alphabet[n % alphabet.length]).join("");
      code.textContent = challenge;
      code.setAttribute("aria-label", `Verification code: ${challenge.split("").join(" ")}`);
      answer.value = "";
      answer.setCustomValidity("");
    }
    refresh.addEventListener("click", generate);
    answer.addEventListener("input", () => answer.setCustomValidity(""));
    generate();
    return {
      check() {
        const valid = answer.value.trim().toUpperCase() === challenge;
        answer.setCustomValidity(valid ? "" : "Please enter the verification code shown above.");
        return valid;
      },
      regenerate: generate,
    };
  }

  function initContact() {
    const form = document.querySelector(".contact-form");
    if (!form) return;
    const captcha = initCaptcha(form);
    const mail =
      document.querySelector('.site-footer a[href^="mailto:"]')
        ?.getAttribute("href")?.replace(/^mailto:/, "") || "ikoma@ikoma-tw.com";
    const vehicle = ["year", "brand", "model", "series"]
      .map((k) => params.get(k)).filter(Boolean);
    if (vehicle.length)
      form.elements.message.value =
        "Please help me confirm fitment for: " + vehicle.join(" / ") +
        ".\n\nVehicle / part details: ";
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      captcha.check();
      if (!form.reportValidity()) return;
      const d = new FormData(form);
      const body = [
        `Name: ${d.get("name")}`,
        `Email: ${d.get("email")}`,
        `Company: ${d.get("company") || "Not provided"}`,
        `Country: ${d.get("country")}`,
        `Position title: ${d.get("position")}`,
        `Phone: ${d.get("phoneCode")} ${d.get("phone")}`,
        "",
        String(d.get("message") || ""),
      ].join("\n");
      const url = `mailto:${mail}?subject=${encodeURIComponent("IKOMA product inquiry")}&body=${encodeURIComponent(body)}`;
      const status = document.querySelector(".contact-status");
      if (status) {
        status.replaceChildren(document.createTextNode(
          "Your email draft is ready. Complete sending in your email app. "
        ));
        const retry = document.createElement("a");
        retry.href = url;
        retry.textContent = "Open the draft again";
        status.append(retry);
      }
      captcha.regenerate();
      location.href = url;
    });
  }

  // Smoothly animate native FAQ details, including close (which native CSS alone cannot animate).
  function initFaq() {
    document.querySelectorAll(".faq-list details").forEach((detail) => {
      const summary = detail.querySelector("summary");
      const answer = detail.querySelector(":scope > p");
      if (!summary || !answer) return;
      let animating = false;
      summary.addEventListener("click", (event) => {
        if (motion.matches || !detail.animate) return;
        event.preventDefault();
        if (animating) return;
        animating = true;
        const startHeight = summary.offsetHeight + (detail.open ? answer.offsetHeight : 0);
        const opening = !detail.open;
        if (opening) detail.open = true;
        const endHeight = summary.offsetHeight + (opening ? answer.offsetHeight : 0);
        detail.style.overflow = "hidden";
        const animation = detail.animate(
          [{ height: `${startHeight}px` }, { height: `${endHeight}px` }],
          { duration: 390, easing: "cubic-bezier(.22,.61,.36,1)" }
        );
        const finish = () => {
          if (!opening) detail.open = false;
          detail.style.overflow = "";
          animating = false;
        };
        animation.onfinish = finish;
        animation.oncancel = finish;
      });
    });
  }

  function initCookieConsent() {
    const key = "ikoma-cookie-consent-v1";
    const footer = document.querySelector(".site-footer .copyright");
    const settings = document.createElement("button");
    settings.className = "cookie-settings";
    settings.type = "button";
    settings.textContent = "COOKIE SETTINGS";
    footer?.after(settings);
    function show() {
      if (document.querySelector(".cookie-notice")) return;
      const panel = document.createElement("section");
      panel.className = "cookie-notice";
      panel.setAttribute("role", "region");
      panel.setAttribute("aria-label", "Cookie preferences");
      panel.innerHTML = `<div class="cookie-copy"><span class="cookie-eyebrow">YOUR PRIVACY MATTERS</span><h2>Cookie Preferences</h2><p>We use essential browser storage to remember your choice. You can accept or continue with essential storage only. No optional analytics cookies are currently used on this website.</p></div><div class="cookie-actions"><button type="button" class="cookie-essential">ESSENTIAL ONLY</button><button type="button" class="cookie-accept">ACCEPT ALL <span aria-hidden="true">→</span></button></div>`;
      document.body.append(panel);
      panel.querySelectorAll("button").forEach((button) => {
        button.addEventListener("click", () => {
          try { localStorage.setItem(key, button.classList.contains("cookie-accept") ? "accepted" : "essential"); } catch (_) {}
          panel.classList.add("is-dismissed");
          panel.addEventListener("transitionend", () => panel.remove(), { once: true });
          setTimeout(() => panel.remove(), 550);
        });
      });
      requestAnimationFrame(() => panel.classList.add("is-shown"));
    }
    settings.addEventListener("click", show);
    let stored = null;
    try { stored = localStorage.getItem(key); } catch (_) {}
    if (stored !== "accepted" && stored !== "essential") show();
  }

  function initLoadProgress() {
    const finish = () => {
      // Mark completed navigation once document assets finish loading.
      document.documentElement.dataset.loadState = "complete";
    };
    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish, { once: true });
    window.addEventListener("pageshow", (event) => {
      if (event.persisted) finish();
    });
  }

  function initActiveNav() {
    const active = page.startsWith("product")
      ? "product"
      : page.startsWith("news")
        ? "news"
        : page.startsWith("blog")
          ? "blog"
          : page;
    document.querySelectorAll(".nav a").forEach((a) => {
      if (a.getAttribute("href") === active + ".html")
        a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  async function init() {
    initActiveNav();
    if (page === "product-detail") await renderProductDetail();
    else if (page === "news-detail") await renderArticle("news");
    else if (page === "blog-detail") await renderArticle("blog");
    else if (page === "news") await initNewsListing();
    else if (page === "blog") await initBlogListing();
    else if (page === "support") await initSupportCatalog();
    else if (page === "index") await initHomeNews();

    initMenu();
    initBackTop();
    initReveals();
    initMarquee();
    initHero();
    initContact();
    initFaq();
    initCookieConsent();
    initLoadProgress();
    document.body.dataset.ready = "true";

    if (location.hash)
      requestAnimationFrame(() =>
        document
          .getElementById(decodeURIComponent(location.hash.slice(1)))
          ?.scrollIntoView({ behavior: "auto" }),
      );
  }

  init().catch((error) => {
    console.error(error);
    document.body.dataset.ready = "error";
    document.documentElement.dataset.loadState = "complete";
  });
})();
