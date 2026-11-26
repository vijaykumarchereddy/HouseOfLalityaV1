import { sellingPrice } from "../api.js";
import {
  state, on, activeProducts, activeCategories, activeCollections, categoryBySlug, collectionBySlug, categoryById, productById,
} from "../store.js";
import { esc, inr, icon, openLayer, closeLayer, initReveal, $ } from "../ui.js";
import { productCard, bindCards, crumbs, emptyState, offPct, quickView } from "../components.js";
import { currentUrl, setUrl } from "../router.js";

const PRICE_BUCKETS = [
  { id: "u2", label: "Under ₹2,000", test: (v) => v < 2000 },
  { id: "2-5", label: "₹2,000 – ₹5,000", test: (v) => v >= 2000 && v < 5000 },
  { id: "5-10", label: "₹5,000 – ₹10,000", test: (v) => v >= 5000 && v < 10000 },
  { id: "10p", label: "₹10,000 & above", test: (v) => v >= 10000 },
];
const SORTS = [["featured", "Featured"], ["new", "New arrivals"], ["popular", "Most popular"], ["price-asc", "Price: low to high"], ["price-desc", "Price: high to low"], ["discount", "Biggest discount"]];
const FLAGS = { sale: "On sale", bestseller: "Bestsellers", new: "New arrivals", trending: "Trending" };
const PAGE = 12;
const list = (v) => (v ? String(v).split(",").filter(Boolean) : []);

export async function shop({ params, query, path }) {
  const isCat = path.startsWith("/category/");
  const isColl = path.startsWith("/collection/");
  const baseCat = isCat ? categoryBySlug(params.slug) : null;
  const baseColl = isColl ? collectionBySlug(params.slug) : null;
  if ((isCat && (!baseCat || !baseCat.isActive)) || (isColl && (!baseColl || !baseColl.isActive))) {
    return { title: "Not found", html: `<section class="section container">${emptyState({ iconName: "search", title: "We couldn't find that page", text: "This category or collection may have moved.", cta: { label: "Browse all", href: "/shop" } })}</section>` };
  }

  const f = {
    q: query.q || "",
    cats: list(query.cat),
    occ: list(query.occasion),
    colours: list(query.colour),
    sizes: list(query.size),
    price: list(query.price),
    flag: query.flag || "",
    sort: query.sort || "featured",
  };
  let shown = PAGE;
  let cols = Number(localStorage.getItem("hl_cols")) || 4;

  const pool = () => activeProducts().filter((p) => (!baseCat || p.categoryId === baseCat.id) && (!baseColl || p.collectionId === baseColl.id));

  const colourIndex = () => {
    const m = new Map();
    pool().forEach((p) => p.colours.forEach((c) => { const k = c.name; if (!m.has(k)) m.set(k, { ...c, n: 0 }); m.get(k).n++; }));
    return [...m.values()].sort((a, b) => b.n - a.n).slice(0, 18);
  };
  const sizeIndex = () => {
    const order = ["XS", "S", "M", "L", "XL", "XXL", "Free Size"];
    const s = new Set(); pool().forEach((p) => p.sizes.forEach((x) => s.add(x)));
    return [...s].sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99));
  };
  const occIndex = () => { const s = new Set(); pool().forEach((p) => p.occasions.forEach((x) => s.add(x))); return [...s]; };

  function apply() {
    const terms = f.q.toLowerCase().split(/\s+/).filter(Boolean);
    let out = pool().filter((p) => {
      if (f.cats.length && !f.cats.includes((categoryById(p.categoryId) || {}).slug)) return false;
      if (f.occ.length && !p.occasions.some((o) => f.occ.includes(o))) return false;
      if (f.colours.length && !p.colours.some((c) => f.colours.includes(c.name))) return false;
      if (f.sizes.length && !p.sizes.some((s) => f.sizes.includes(s))) return false;
      if (f.price.length && !PRICE_BUCKETS.filter((b) => f.price.includes(b.id)).some((b) => b.test(sellingPrice(p)))) return false;
      if (f.flag === "sale" && offPct(p) < 15) return false;
      if (f.flag === "bestseller" && !p.isBestSeller) return false;
      if (f.flag === "new" && !p.isNewArrival) return false;
      if (f.flag === "trending" && !p.isTrending) return false;
      if (terms.length) {
        const cat = categoryById(p.categoryId);
        const hay = [p.name, p.description, p.fabricDetails, cat && cat.name, p.colours.map((c) => c.name).join(" "), p.occasions.join(" ")].join(" ").toLowerCase();
        if (!terms.every((t) => hay.includes(t))) return false;
      }
      return true;
    });
    const by = {
      featured: (a, b) => (b.isFeatured - a.isFeatured) || (b.isBestSeller - a.isBestSeller) || (b.rating - a.rating),
      new: (a, b) => (b.isNewArrival - a.isNewArrival) || (b.createdAt || "").localeCompare(a.createdAt || ""),
      popular: (a, b) => (b.reviewCount * b.rating) - (a.reviewCount * a.rating),
      "price-asc": (a, b) => sellingPrice(a) - sellingPrice(b),
      "price-desc": (a, b) => sellingPrice(b) - sellingPrice(a),
      discount: (a, b) => offPct(b) - offPct(a),
    }[f.sort] || (() => 0);
    return out.sort(by);
  }

  function syncUrl() {
    const q = new URLSearchParams();
    if (f.q) q.set("q", f.q);
    if (f.cats.length) q.set("cat", f.cats.join(","));
    if (f.occ.length) q.set("occasion", f.occ.join(","));
    if (f.colours.length) q.set("colour", f.colours.join(","));
    if (f.sizes.length) q.set("size", f.sizes.join(","));
    if (f.price.length) q.set("price", f.price.join(","));
    if (f.flag) q.set("flag", f.flag);
    if (f.sort !== "featured") q.set("sort", f.sort);
    const s = q.toString();
    setUrl(currentUrl().pathname + (s ? "?" + s : ""), true);
  }

  const title = baseCat ? baseCat.name : baseColl ? baseColl.name : f.q ? `Results for “${f.q}”` : f.flag ? FLAGS[f.flag] : f.sort === "new" ? "New arrivals" : f.occ.length === 1 ? `${f.occ[0]} edit` : "Ladies' fashion collection";
  const banner = baseCat ? { img: baseCat.imageUrl, sub: baseCat.description, eyebrow: "Category" }
    : baseColl ? { img: baseColl.bannerUrl, sub: baseColl.description || baseColl.tagline, eyebrow: baseColl.tagline || "Collection" } : null;

  const filtersHtml = () => {
    const cats = activeCategories();
    const counts = (pred) => pool().filter(pred).length;
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
        <b style="font-family:var(--serif);font-size:26px;font-weight:500">Filter</b>
        <div style="display:flex;gap:8px;align-items:center"><button class="link-underline" data-clear style="font-size:11px">Clear all</button>
        <button class="icon-btn filter-toggle" data-close-filters aria-label="Close filters">${icon("x")}</button></div>
      </div>
      ${!baseCat ? `<div class="fgroup"><button type="button" data-fg>Category ${icon("chevronDown")}</button><div class="fbody">
        ${cats.map((c) => `<label class="check"><input type="checkbox" data-f="cats" value="${esc(c.slug)}" ${f.cats.includes(c.slug) ? "checked" : ""}>${esc(c.name)}<span class="cnt">${counts((p) => p.categoryId === c.id)}</span></label>`).join("")}
      </div></div>` : ""}
      <div class="fgroup"><button type="button" data-fg>Price ${icon("chevronDown")}</button><div class="fbody">
        ${PRICE_BUCKETS.map((b) => `<label class="check"><input type="checkbox" data-f="price" value="${b.id}" ${f.price.includes(b.id) ? "checked" : ""}>${b.label}<span class="cnt">${counts((p) => b.test(sellingPrice(p)))}</span></label>`).join("")}
      </div></div>
      <div class="fgroup"><button type="button" data-fg>Occasion ${icon("chevronDown")}</button><div class="fbody">
        ${occIndex().map((o) => `<label class="check"><input type="checkbox" data-f="occ" value="${esc(o)}" ${f.occ.includes(o) ? "checked" : ""}>${esc(o)}<span class="cnt">${counts((p) => p.occasions.includes(o))}</span></label>`).join("")}
      </div></div>
      <div class="fgroup"><button type="button" data-fg>Colour ${icon("chevronDown")}</button><div class="fbody"><div class="swatch-pick">
        ${colourIndex().map((c) => `<button type="button" class="${f.colours.includes(c.name) ? "on" : ""}" data-swatch="${esc(c.name)}" title="${esc(c.name)}" aria-label="${esc(c.name)}" style="background:${esc(c.hex)}"></button>`).join("")}
      </div></div></div>
      <div class="fgroup"><button type="button" data-fg>Size ${icon("chevronDown")}</button><div class="fbody"><div class="size-pick">
        ${sizeIndex().map((s) => `<button type="button" class="${f.sizes.includes(s) ? "on" : ""}" data-sz="${esc(s)}">${esc(s)}</button>`).join("")}
      </div></div></div>
      <div class="fgroup"><button type="button" data-fg>Highlights ${icon("chevronDown")}</button><div class="fbody">
        ${Object.entries(FLAGS).map(([k, l]) => `<label class="check"><input type="radio" name="flag" data-flag value="${k}" ${f.flag === k ? "checked" : ""}>${l}</label>`).join("")}
      </div></div>
      <button class="btn btn-block filter-toggle" data-close-filters style="margin-top:16px">Show results</button>`;
  };

  const chipsHtml = () => {
    const chips = [];
    if (f.q) chips.push(["q", f.q, `“${f.q}”`]);
    f.cats.forEach((c) => chips.push(["cats", c, (categoryBySlug(c) || {}).name || c]));
    f.occ.forEach((o) => chips.push(["occ", o, o]));
    f.colours.forEach((c) => chips.push(["colours", c, c]));
    f.sizes.forEach((s) => chips.push(["sizes", s, "Size " + s]));
    f.price.forEach((p) => chips.push(["price", p, (PRICE_BUCKETS.find((b) => b.id === p) || {}).label]));
    if (f.flag) chips.push(["flag", f.flag, FLAGS[f.flag]]);
    return chips.map(([k, v, l]) => `<button class="chip chip-sm active" data-rmchip="${k}" data-v="${esc(v)}">${esc(l)} <span class="x">✕</span></button>`).join("");
  };

  const html = `
  <section class="page-hero">
    <div class="container">
      ${crumbs([{ label: "Home", href: "/" }, { label: "Shop", href: baseCat || baseColl ? "/shop" : null }, ...(baseCat || baseColl ? [{ label: title }] : [])])}
      ${banner ? `
        <div class="shop-banner reveal-img">
          <img src="${esc(banner.img)}" alt="" style="object-position:50% 30%">
          <div><span class="eyebrow" style="color:#F4DDE2">${esc(banner.eyebrow)}</span><h1 class="h1 split" style="margin-top:10px">${esc(title)}</h1><p>${esc(banner.sub)}</p></div>
        </div>` : `
        <div class="section-head" style="margin-bottom:24px"><div><span class="eyebrow">House of Lalitya</span><h1 class="title-caps split" style="font-size:clamp(34px,5vw,64px);margin:8px 0 0;line-height:1">${esc(title)}</h1></div></div>`}
      <div class="hscroll" style="grid-auto-columns:max-content;gap:8px;padding-bottom:6px;margin-bottom:6px">
        <a class="chip ${!baseCat && !baseColl && !f.cats.length ? "active" : ""}" href="/shop">All</a>
        ${activeCategories().map((c) => `<a class="chip ${baseCat && baseCat.id === c.id ? "active" : ""}" href="/category/${esc(c.slug)}">${esc(c.name)}</a>`).join("")}
      </div>
    </div>
  </section>
  <section class="container" style="padding-bottom:40px">
    <div class="shop-layout">
      <aside class="filters" data-filters aria-label="Filters">${filtersHtml()}</aside>
      <div>
        <div class="toolbar">
          <div class="left">
            <button class="chip filter-toggle" data-open-filters>${icon("filter")} Filters</button>
            <span class="count" data-count></span>
          </div>
          <div class="left">
            <select class="select" data-sort aria-label="Sort products">${SORTS.map(([k, l]) => `<option value="${k}" ${f.sort === k ? "selected" : ""}>${l}</option>`).join("")}</select>
            <div class="density hide-m" data-density>${[2, 3, 4].map((n) => `<button class="${cols === n ? "on" : ""}" data-cols="${n}" aria-label="${n} per row">${icon("grid" + n)}</button>`).join("")}</div>
          </div>
        </div>
        <div class="active-filters" data-chips></div>
        <div class="grid-products" data-grid style="--cols:${cols}"></div>
        <div class="center" style="margin-top:36px" data-more></div>
      </div>
    </div>
  </section>`;

  return {
    title,
    description: banner ? banner.sub : "Shop sarees, kurtis, dresses, western wear, ethnic and party wear at House of Lalitya.",
    html,
    keepScroll: false,
    mount(root) {
      const grid = root.querySelector("[data-grid]");
      const filters = root.querySelector("[data-filters]");
      const unbind = bindCards(grid);

      function draw(resetPage = true) {
        if (resetPage) shown = PAGE;
        const items = apply();
        root.querySelector("[data-count]").textContent = `${items.length} ${items.length === 1 ? "piece" : "pieces"}`;
        root.querySelector("[data-chips]").innerHTML = chipsHtml();
        grid.innerHTML = items.length ? items.slice(0, shown).map((p, i) => `<div class="reveal" style="--d:${(i % PAGE) * 0.04}s">${productCard(p, { eager: i < 4 })}</div>`).join("")
          : `<div style="grid-column:1/-1">${emptyState({ iconName: "search", title: "No matching pieces", text: "Try removing a filter or searching for something else.", cta: null })}<div class="center"><button class="btn btn-outline" data-clear>Clear all filters</button></div></div>`;
        const more = root.querySelector("[data-more]");
        more.innerHTML = items.length > shown ? `<p class="muted" style="font-size:13px;margin:0 0 12px">Showing ${shown} of ${items.length}</p><button class="btn btn-outline" data-loadmore>Load more <span class="arrow"></span></button>` : "";
        initReveal(grid);
      }
      function refreshFilters() { filters.innerHTML = filtersHtml(); }
      const changed = () => { syncUrl(); draw(); };

      root.addEventListener("change", (e) => {
        const t = e.target;
        if (t.dataset.f) {
          const key = t.dataset.f;
          f[key] = t.checked ? [...new Set([...f[key], t.value])] : f[key].filter((x) => x !== t.value);
          changed();
        } else if (t.hasAttribute("data-flag")) { f.flag = t.value; changed(); }
        else if (t.hasAttribute("data-sort")) { f.sort = t.value; changed(); }
      });
      root.addEventListener("click", (e) => {
        const t = e.target;
        const fg = t.closest("[data-fg]");
        if (fg) fg.parentElement.classList.toggle("closed");
        const sw = t.closest("[data-swatch]");
        if (sw) { const v = sw.dataset.swatch; f.colours = f.colours.includes(v) ? f.colours.filter((x) => x !== v) : [...f.colours, v]; sw.classList.toggle("on"); changed(); }
        const sz = t.closest("[data-sz]");
        if (sz) { const v = sz.dataset.sz; f.sizes = f.sizes.includes(v) ? f.sizes.filter((x) => x !== v) : [...f.sizes, v]; sz.classList.toggle("on"); changed(); }
        const rc = t.closest("[data-rmchip]");
        if (rc) {
          const k = rc.dataset.rmchip; const v = rc.dataset.v;
          if (k === "q") f.q = ""; else if (k === "flag") f.flag = ""; else f[k] = f[k].filter((x) => x !== v);
          refreshFilters(); changed();
        }
        if (t.closest("[data-clear]")) { Object.assign(f, { q: "", cats: [], occ: [], colours: [], sizes: [], price: [], flag: "" }); refreshFilters(); changed(); }
        if (t.closest("[data-loadmore]")) { shown += PAGE; draw(false); }
        const dc = t.closest("[data-cols]");
        if (dc) { cols = Number(dc.dataset.cols); localStorage.setItem("hl_cols", cols); grid.style.setProperty("--cols", cols); root.querySelectorAll("[data-cols]").forEach((b) => b.classList.toggle("on", b === dc)); }
        if (t.closest("[data-open-filters]")) openLayer(filters);
        if (t.closest("[data-close-filters]")) closeLayer(filters);
      });
      draw();
      const off = on("wishlist", () => grid.querySelectorAll(".pcard").forEach((c) => {
        const h = c.querySelector(".heart"); if (h) h.classList.toggle("on", state.wishlist.has(c.dataset.pid));
      }));
      return () => { unbind(); off(); closeLayer(filters); };
    },
  };
}

export async function collections() {
  const colls = activeCollections();
  const cats = activeCategories();
  return {
    title: "Collections",
    html: `
    <section class="page-hero"><div class="container">
      ${crumbs([{ label: "Home", href: "/" }, { label: "Collections" }])}
      <div class="section-head"><div><span class="eyebrow">Stories in fabric</span><h1 class="title-caps split" style="font-size:clamp(36px,5.5vw,72px);margin:8px 0 0;line-height:1">Collections</h1></div>
      <p class="lead" style="margin:0">Seasonal edits curated by our atelier — each one a story told in thread, weave and colour.</p></div>
    </div></section>
    <section class="container">
      ${colls.length ? `<div class="coll-grid">${colls.map((c, i) => `
        <a class="coll-card reveal" style="--d:${(i % 3) * 0.1}s" href="/collection/${esc(c.slug)}">
          <img src="${esc(c.bannerUrl || "/assets/img/hero_lalitya_editorial.webp")}" alt="" loading="lazy">
          <div class="c-body"><small>${esc(c.tagline)}</small><h3>${esc(c.name)}</h3><p>${esc(c.description)}</p><span class="c-cta">Discover <i>${icon("arrowUpRight")}</i></span></div>
        </a>`).join("")}</div>` : emptyState({ iconName: "layers", title: "New collections coming soon", text: "Our atelier is curating the next edit.", cta: { label: "Shop all", href: "/shop" } })}
    </section>
    <section class="section"><div class="container">
      <div class="section-head"><div><span class="eyebrow">Browse</span><h2 class="title-caps split">All categories</h2></div></div>
      <div class="grid-products" style="--cols:4">${cats.map((c, i) => `
        <a class="tile reveal" style="--d:${(i % 4) * 0.08}s;aspect-ratio:3/4" href="/category/${esc(c.slug)}">
          <img src="${esc(c.imageUrl)}" alt="" loading="lazy">
          <div class="tile-label"><div class="t">${esc(c.name)}</div></div>
        </a>`).join("")}</div>
    </div></section>`,
  };
}

export async function wishlist() {
  const draw = () => {
    const items = [...state.wishlist].map(productById).filter((p) => p && p.isActive);
    return items.length
      ? `<div class="grid-products" data-grid>${items.map((p) => `<div>${productCard(p)}<button class="btn btn-outline btn-sm btn-block" style="margin-top:10px" data-move="${p.id}">Move to bag</button></div>`).join("")}</div>`
      : emptyState({ iconName: "heart", title: "Your wishlist is empty", text: "Tap the heart on any piece to save it for later.", cta: { label: "Discover pieces", href: "/shop" } });
  };
  return {
    title: "Wishlist",
    html: `
    <section class="page-hero"><div class="container">
      ${crumbs([{ label: "Home", href: "/" }, { label: "Wishlist" }])}
      <div class="section-head"><div><span class="eyebrow">Curated favourites</span><h1 class="title-caps" style="font-size:clamp(36px,5vw,64px);margin:8px 0 0;line-height:1">Wishlist <span class="muted" data-n style="font-size:.5em">(${state.wishlist.size})</span></h1></div>
      ${!state.user ? `<p class="muted" style="margin:0;font-size:14px"><a class="accent" href="/login?next=/wishlist">Sign in</a> to sync your wishlist across devices.</p>` : ""}</div>
    </div></section>
    <section class="container" data-wl>${draw()}</section>`,
    mount(root) {
      const box = root.querySelector("[data-wl]");
      const unbind = bindCards(box);
      box.addEventListener("click", (e) => {
        const b = e.target.closest("[data-move]");
        if (b) { const p = productById(b.dataset.move); if (p) quickView(p); }
      });
      const off = on("wishlist", () => {
        box.innerHTML = draw(); initReveal(box);
        const n = root.querySelector("[data-n]"); if (n) n.textContent = `(${state.wishlist.size})`;
      });
      return () => { unbind(); off(); };
    },
  };
}
