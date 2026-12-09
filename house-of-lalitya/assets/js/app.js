// Boot: connect backend, load catalogue, render site chrome, start router.
import { CONFIG } from "./config.js";
import { initApi, api, MODE } from "./api.js";
import {
  state, on, loadCatalogue, refreshUser, loadWishlist, activeCategories, activeCollections, activeProducts,
  cartTotals, cartCount, setQty, removeLine, revalidateCoupon, categoryById,
} from "./store.js";
import { route, startRouter, navigate, currentUrl } from "./router.js";
import {
  $, $$, esc, inr, icon, WA_ICON, toast, openLayer, closeLayer, initLayers, debounce, waLink, thumb, initReveal,
} from "./ui.js";
import { sizeGuide } from "./components.js";
import { sellingPrice } from "./api.js";

const S = CONFIG.store;

// ---------- routes ----------
const v = (path, name = "default") => () => import(path).then((m) => m[name]);
route("/", v("./views/home.js"));
route("/shop", v("./views/shop.js", "shop"));
route("/category/:slug", v("./views/shop.js", "shop"));
route("/collection/:slug", v("./views/shop.js", "shop"));
route("/collections", v("./views/shop.js", "collections"));
route("/wishlist", v("./views/shop.js", "wishlist"));
route("/product/:slug", v("./views/product.js"));
route("/cart", v("./views/checkout.js", "cartPage"));
route("/checkout", v("./views/checkout.js", "checkout"));
route("/order-success/:id", v("./views/checkout.js", "success"));
route("/login", v("./views/auth.js", "login"));
route("/register", v("./views/auth.js", "register"));
route("/forgot-password", v("./views/auth.js", "forgot"));
route("/reset-password", v("./views/auth.js", "reset"));
route("/account", v("./views/account.js", "account"));
route("/account/:tab", v("./views/account.js", "account"));
route("/account/orders/:id", v("./views/account.js", "orderDetail"));
route("/invoice/:id", v("./views/account.js", "invoice"));
route("/about", v("./views/pages.js", "about"));
route("/contact", v("./views/pages.js", "contact"));
route("/shipping-returns", v("./views/pages.js", "shipping"));
route("/privacy", v("./views/pages.js", "privacy"));
route("/terms", v("./views/pages.js", "terms"));
route("/faq", v("./views/pages.js", "faq"));
route("/admin/login", v("./views/admin.js", "adminLogin"));
route("/admin/setup", v("./views/admin.js", "adminSetup"));
route("/admin", v("./views/admin.js", "admin"));
route("/admin/:section", v("./views/admin.js", "admin"));
route("/admin/orders/:id", v("./views/admin.js", "adminOrder"));
route("/__404", v("./views/pages.js", "notFound"));

// ---------- chrome ----------
function renderAnnounce() {
  const msgs = [
    `Complimentary shipping above ${inr(S.freeShippingThreshold)}`,
    "Use code LALITYA10 for 10% off",
    `${S.returnDays}-day easy size exchange`,
    "Handcrafted by Indian artisans",
    `Order on WhatsApp ${S.phone}`,
  ];
  const row = msgs.map((m) => `<span>${esc(m)}</span>`).join("");
  $("#announceTrack").innerHTML = row + row;
}

function renderMega() {
  const cats = activeCategories();
  const colls = activeCollections();
  $("#megaMenu").innerHTML = `
    <div class="container mega-inner">
      <div><h4>Shop by category</h4><ul>${cats.map((c) => `<li><a href="/category/${esc(c.slug)}">${esc(c.name)}</a></li>`).join("")}<li><a href="/shop" class="accent">View all ${icon("arrowRight")}</a></li></ul></div>
      <div><h4>Collections</h4><ul>${colls.map((c) => `<li><a href="/collection/${esc(c.slug)}">${esc(c.name)}</a></li>`).join("")}
        <li><a href="/shop?sort=new">New arrivals</a></li><li><a href="/shop?flag=bestseller">Bestsellers</a></li><li><a href="/shop?flag=sale">On sale</a></li></ul></div>
      <div class="mega-feature">${colls.slice(0, 2).map((c) => `<a href="/collection/${esc(c.slug)}"><img src="${esc(thumb(c.bannerUrl))}" alt="" loading="lazy"><span>${esc(c.name)}</span></a>`).join("")}</div>
    </div>`;
}

function renderFooter() {
  const cats = activeCategories();
  $("#siteFooter").innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div>
          <a href="/" class="brand"><img src="/assets/img/logo-192.png" alt="" width="46" height="46"><span class="name">House of Lalitya<small>${esc(S.tagline)}</small></span></a>
          <p style="margin:20px 0 0;max-width:38ch;font-size:14px">At House of Lalitya, we believe fashion is more than just clothing. It’s a way to express your personality, confidence, and unique style. Proudly designed in Kavali and beautifully crafted across India.</p>
          <div class="socials">
            <a href="${esc(S.instagram)}" target="_blank" rel="noopener" aria-label="Instagram">${icon("instagram")}</a>
            <a href="${waLink("Hello House of Lalitya!")}" target="_blank" rel="noopener" aria-label="WhatsApp">${WA_ICON}</a>
            <a href="mailto:${esc(S.email)}" aria-label="Email">${icon("mail")}</a>
          </div>
        </div>
        <div><h4>Shop</h4><ul>${cats.slice(0, 8).map((c) => `<li><a href="/category/${esc(c.slug)}">${esc(c.name)}</a></li>`).join("")}</ul></div>
        <div><h4>Client care</h4><ul>
          <li><a href="/account/orders">Track my order</a></li>
          <li><a href="/shipping-returns">Shipping &amp; returns</a></li>
          <li><button type="button" data-sizeguide>Size guide</button></li>
          <li><a href="/faq">FAQs</a></li>
          <li><a href="/contact">Contact us</a></li>
          <li><a href="/about">Our story</a></li>
        </ul></div>
        <div><h4>Visit the atelier</h4><ul>
          <li style="display:flex;gap:10px">${icon("pin")}<span>${esc(S.address)}</span></li>
          <li><a href="tel:${esc(S.phone.replace(/\s/g, ""))}">${esc(S.phone)}</a></li>
          <li><a href="mailto:${esc(S.email)}">${esc(S.email)}</a></li>
          <li class="muted">${esc(S.hours)}</li>
        </ul></div>
      </div>
      <div class="footer-big" aria-hidden="true">Lalitya</div>
      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} ${esc(S.name)}. All rights reserved.</span>
        <span style="display:flex;gap:18px;flex-wrap:wrap"><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/shipping-returns">Returns</a><a href="/admin">Admin</a></span>
        <span>Payment arranged by phone or WhatsApp before dispatch</span>
      </div>
    </div>`;
  $("#siteFooter [data-sizeguide]").addEventListener("click", sizeGuide);
}

function renderMobileNav() {
  const cats = activeCategories();
  $("#mobileNav").innerHTML = `
    <div class="top"><a href="/" class="brand"><img src="/assets/img/logo-192.png" alt="" width="40" height="40"><span class="name">House of Lalitya</span></a>
      <button class="icon-btn" data-close-nav aria-label="Close menu">${icon("x")}</button></div>
    <nav>
      ${[["Home", "/"], ["Shop all", "/shop"], ["Collections", "/collections"], ["New in", "/shop?sort=new"], ["Wishlist", "/wishlist"], ["My account", "/account"], ["Our story", "/about"], ["Contact", "/contact"]]
        .map(([l, h], i) => `<a href="${h}" style="transition-delay:${0.05 + i * 0.04}s">${l} ${icon("arrowUpRight")}</a>`).join("")}
    </nav>
    <div class="cats">${cats.map((c) => `<a class="chip" href="/category/${esc(c.slug)}">${esc(c.name)}</a>`).join("")}</div>
    <a class="btn btn-block" href="${waLink("Hi! I'd like help choosing an outfit.")}" target="_blank" rel="noopener" style="background:#25D366">Chat with a stylist</a>`;
}

function renderTabbar() {
  $("#tabbar").innerHTML = `
    <a href="/" data-tab="/">${icon("home")}Home</a>
    <a href="/shop" data-tab="/shop">${icon("grid")}Shop</a>
    <a href="/wishlist" data-tab="/wishlist">${icon("heart")}Saved<span class="badge" data-wc hidden></span></a>
    <a href="#bag" data-tab="bag">${icon("bag")}Bag<span class="badge" data-cc hidden></span></a>
    <a href="/account" data-tab="/account">${icon("user")}Account</a>`;
}

function syncCounts() {
  const c = cartCount(); const w = state.wishlist.size;
  const cc = $("#cartCount"); const wc = $("#wishCount");
  if (cc.textContent !== String(c) && c > 0) { cc.classList.remove("bump"); void cc.offsetWidth; cc.classList.add("bump"); }
  cc.textContent = c; cc.classList.toggle("show", c > 0);
  wc.textContent = w; wc.classList.toggle("show", w > 0);
  const tc = $("#tabbar [data-cc]"); const tw = $("#tabbar [data-wc]");
  if (tc) { tc.textContent = c; tc.hidden = !c; }
  if (tw) { tw.textContent = w; tw.hidden = !w; }
}

function syncActiveNav() {
  const { pathname: p, search: q } = currentUrl();
  $$(".nav-left .nav-link").forEach((a) => {
    const n = a.dataset.nav;
    const on = n === "new" ? q.includes("sort=new") : n === "/" ? p === "/" : (p.startsWith(n) && !q.includes("sort=new")) || (n === "/shop" && /^\/(category|product)/.test(p));
    a.classList.toggle("active", on);
  });
  $$("#tabbar a").forEach((a) => {
    const t = a.dataset.tab;
    a.classList.toggle("active", t === "/" ? p === "/" : t !== "bag" && p.startsWith(t));
  });
}

// ---------- cart drawer ----------
function renderCartDrawer() {
  const t = cartTotals();
  const left = Math.max(0, S.freeShippingThreshold - (t.subtotal - t.discount));
  const pct = Math.min(100, ((t.subtotal - t.discount) / S.freeShippingThreshold) * 100);
  const d = $("#cartDrawer");
  d.innerHTML = `
    <div class="drawer-head"><h3>Your bag <sup>${cartCount()} ${cartCount() === 1 ? "piece" : "pieces"}</sup></h3><button class="icon-btn" data-close-cart aria-label="Close bag">${icon("x")}</button></div>
    <div class="drawer-body">
      ${t.lines.length ? `
        <div class="ship-progress">${left > 0 ? `You're <b>${inr(left)}</b> away from complimentary shipping` : `<b>Yay!</b> Your order ships free ✨`}<div class="bar"><i style="width:${pct}%"></i></div></div>
        ${t.lines.map((l) => `
          <div class="line-item">
            <a href="/product/${esc(l.product.slug)}"><img src="${esc(thumb(l.product.images[0]))}" alt=""></a>
            <div>
              <a href="/product/${esc(l.product.slug)}" class="n">${esc(l.product.name)}</a>
              <div class="v">${[l.size, l.colour].filter(Boolean).map(esc).join(" · ")}</div>
              <div class="qty"><button data-dec="${esc(l.key)}" aria-label="Decrease">−</button><input value="${l.quantity}" readonly aria-label="Quantity"><button data-inc="${esc(l.key)}" aria-label="Increase">+</button></div>
            </div>
            <div class="right"><b>${inr(sellingPrice(l.product) * l.quantity)}</b><button class="rm" data-rm="${esc(l.key)}">Remove</button></div>
          </div>`).join("")}`
      : `<div class="empty" style="padding:50px 10px"><div class="ic">${icon("bag")}</div><h3>Your bag is empty</h3><p>Explore handcrafted sarees, kurtis and evening couture to begin curating your look.</p><a class="btn" href="/shop">Start shopping <span class="arrow"></span></a></div>`}
    </div>
    ${t.lines.length ? `
    <div class="drawer-foot">
      <div class="sum-row"><span>Subtotal</span><span>${inr(t.subtotal)}</span></div>
      ${t.savings > 0 ? `<div class="sum-row disc"><span>You save</span><span>−${inr(t.savings)}</span></div>` : ""}
      ${t.discount ? `<div class="sum-row disc"><span>Coupon ${esc(state.coupon.code)}</span><span>−${inr(t.discount)}</span></div>` : ""}
      <div class="sum-row"><span>Shipping</span><span>${t.shipping ? inr(t.shipping) : "Free"}</span></div>
      <div class="sum-row total"><span>Total</span><span>${inr(t.total)}</span></div>
      <div style="display:grid;grid-template-columns:1fr 1.4fr;gap:10px;margin-top:14px">
        <a class="btn btn-outline btn-sm" href="/cart">View bag</a>
        <a class="btn btn-sm" href="/checkout">Checkout <span class="arrow"></span></a>
      </div>
    </div>` : ""}`;
}
function openCart() { renderCartDrawer(); openLayer($("#cartDrawer")); }

// ---------- search ----------
function renderSearchShell() {
  const cats = activeCategories();
  $("#searchOverlay").innerHTML = `
    <div class="inner">
      <div style="display:flex;justify-content:flex-end;margin-bottom:10px"><button class="icon-btn" data-close-search aria-label="Close search">${icon("x")}</button></div>
      <form class="search-field" role="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input type="search" placeholder="What are you looking for?" aria-label="Search products" autocomplete="off"></form>
      <div class="search-suggest">${["Banarasi", "Chikankari", "Organza", "Sequin", "Linen", "Silk satin"].map((t) => `<button class="chip" data-term="${t}">${t}</button>`).join("")}
        ${cats.map((c) => `<a class="chip" href="/category/${esc(c.slug)}">${esc(c.name)}</a>`).join("")}</div>
      <div class="search-results" data-results></div>
    </div>`;
  const ov = $("#searchOverlay");
  const input = ov.querySelector("input");
  const results = ov.querySelector("[data-results]");
  const run = () => {
    const q = input.value.trim().toLowerCase();
    if (!q) { results.innerHTML = ""; return; }
    const terms = q.split(/\s+/);
    const hits = activeProducts().filter((p) => {
      const cat = categoryById(p.categoryId);
      const hay = [p.name, p.description, p.fabricDetails, cat && cat.name, p.colours.map((c) => c.name).join(" "), p.occasions.join(" "), p.sku].join(" ").toLowerCase();
      return terms.every((t) => hay.includes(t));
    }).slice(0, 12);
    results.innerHTML = hits.length ? hits.map((p, i) => `
      <a class="search-hit" href="/product/${esc(p.slug)}" style="animation-delay:${i * 30}ms"><img src="${esc(thumb(p.images[0]))}" alt="" loading="lazy"><b>${esc(p.name)}</b><span class="muted" style="font-size:13px">${inr(sellingPrice(p))}</span></a>`).join("")
      : `<p class="muted" style="grid-column:1/-1">No pieces match “${esc(input.value)}”. Try “saree”, “silk” or “blush”.</p>`;
  };
  input.addEventListener("input", debounce(run, 120));
  ov.querySelector("form").addEventListener("submit", (e) => { e.preventDefault(); const q = input.value.trim(); if (q) { closeLayer(ov); navigate(`/shop?q=${encodeURIComponent(q)}`); } });
  ov.addEventListener("click", (e) => {
    const t = e.target.closest("[data-term]");
    if (t) { input.value = t.dataset.term; run(); input.focus(); }
    if (e.target.closest("[data-close-search]") || e.target.closest("a")) closeLayer(ov);
  });
}
function openSearch() {
  const ov = $("#searchOverlay");
  openLayer(ov);
  setTimeout(() => ov.querySelector("input").focus(), 80);
}

// ---------- wiring ----------
function wireChrome() {
  initLayers();
  $("#cartOpen").addEventListener("click", openCart);
  $("#searchOpen").addEventListener("click", openSearch);
  $("#menuToggle").addEventListener("click", () => openLayer($("#mobileNav")));
  $("#mobileNav").addEventListener("click", (e) => { if (e.target.closest("[data-close-nav]") || e.target.closest("a")) closeLayer($("#mobileNav")); });
  $("#cartDrawer").addEventListener("click", (e) => {
    const t = e.target;
    const dec = t.closest("[data-dec]"), inc = t.closest("[data-inc]"), rm = t.closest("[data-rm]");
    if (dec) { const l = cartTotals().lines.find((x) => x.key === dec.dataset.dec); if (l) { if (l.quantity <= 1) removeLine(l.key); else setQty(l.key, l.quantity - 1); } }
    if (inc) { const l = cartTotals().lines.find((x) => x.key === inc.dataset.inc); if (l) setQty(l.key, l.quantity + 1); }
    if (rm) removeLine(rm.dataset.rm);
    if (t.closest("[data-close-cart]")) closeLayer($("#cartDrawer"));
  });
  // "#bag" links anywhere open the drawer
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href="#bag"]');
    if (a) { e.preventDefault(); openCart(); }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName) && !document.body.classList.contains("admin-mode")) { e.preventDefault(); openSearch(); }
  });

  // mega menu (desktop hover)
  const mega = $("#megaMenu"); const shopNav = $("#shopNav");
  let hideT;
  const show = () => { clearTimeout(hideT); mega.classList.add("open"); };
  const hide = () => { hideT = setTimeout(() => mega.classList.remove("open"), 160); };
  [shopNav, mega].forEach((el) => { el.addEventListener("mouseenter", show); el.addEventListener("mouseleave", hide); });
  mega.addEventListener("click", (e) => { if (e.target.closest("a")) mega.classList.remove("open"); });

  // header scroll states
  let lastY = 0;
  const header = $("#siteHeader");
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    header.classList.toggle("scrolled", y > 10);
    header.classList.toggle("hide", y > 420 && y > lastY + 4 && !mega.classList.contains("open"));
    if (y < lastY - 4) header.classList.remove("hide");
    lastY = y;
  }, { passive: true });

  const wa = $("#waFloat");
  wa.innerHTML = WA_ICON;
  wa.href = waLink("Hello House of Lalitya! I have a question about ");

  on("cart", async () => { syncCounts(); await revalidateCoupon(); if ($("#cartDrawer").classList.contains("open")) renderCartDrawer(); });
  on("wishlist", syncCounts);
  on("catalogue", () => { renderMega(); renderFooter(); renderMobileNav(); renderSearchShell(); syncCounts(); });
  document.addEventListener("routechange", syncActiveNav);
}

async function boot() {
  try {
    await initApi();
  } catch (e) {
    console.error(e);
    $("#app").innerHTML = `<section class="section container center"><h1 class="h2">We couldn't connect to the store</h1><p class="muted">Please check your internet connection and refresh. (${esc(e.message)})</p><button class="btn" onclick="location.reload()">Retry</button></section>`;
    $("#preloader").classList.add("done");
    return;
  }
  wireChrome();
  renderAnnounce();
  renderTabbar();
  try {
    await refreshUser();
    await loadCatalogue();
    await loadWishlist();
    await revalidateCoupon();
  } catch (e) {
    console.error(e);
    toast("Some content could not be loaded: " + e.message, { type: "error", timeout: 6000 });
  }
  if (MODE === "demo") {
    document.body.insertAdjacentHTML("beforeend", `<div class="demo-ribbon no-print" title="Connect Supabase to go live">Demo mode</div>`);
  }

  api.onAuthChange(async (event) => {
    if (event === "PASSWORD_RECOVERY") { navigate("/reset-password"); return; }
    if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
      const before = state.user && state.user.id;
      await refreshUser();
      if ((state.user && state.user.id) !== before) { await loadCatalogue(); await loadWishlist(); }
    }
  });

  startRouter();
  requestAnimationFrame(() => {
    $("#preloader").classList.add("done");
    document.documentElement.classList.add("is-ready");
    document.body.classList.add("is-ready");
  });
  initReveal();
}

boot();
