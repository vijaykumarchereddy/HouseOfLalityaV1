import { CONFIG } from "../config.js";
import { api, sellingPrice } from "../api.js";
import { activeProducts, activeCategories, activeCollections, productsInCategory } from "../store.js";
import { esc, inr, icon, toast, thumb, reduceMotion } from "../ui.js";
import { productCard, bindCards } from "../components.js";
import { navigate } from "../router.js";

const IMG = (n) => `/assets/img/${n}.webp`;

export default async function home() {
  const products = activeProducts();
  const cats = activeCategories();
  const colls = activeCollections();
  const featured = products.filter((p) => p.isFeatured).slice(0, 9);
  const cover = featured.length >= 5 ? featured : products.slice(0, 9);
  const trending = products.filter((p) => p.isTrending).slice(0, 3);
  const newIn = [...products].sort((a, b) => (b.isNewArrival - a.isNewArrival) || (b.createdAt || "").localeCompare(a.createdAt || "")).slice(0, 10);
  const hero1 = products.find((p) => p.slug === "gulabi-banarasi-katan-silk-saree") || products[0];
  const hero2 = products.find((p) => p.slug === "aurelia-rose-gold-sequin-cocktail-gown") || products[1];
  const hero3 = products.find((p) => p.slug === "noorani-blush-organza-saree-gown") || products[2];
  const S = CONFIG.store;

  const occasions = [
    ["Wedding", "cat_ethnic_lehenga"], ["Festive", "cat_silk_sarees"], ["Office", "cat_western_wear"],
    ["Brunch", "cat_floral_dresses"], ["Evening", "cat_party_wear"], ["Lounge", "cat_night_wear"],
  ];

  const html = `
  <section class="hero" data-hero>
    <div class="container">
      <div class="hero-top">
        <h1 class="display hero-title" aria-label="Draped in heritage, tailored for you">
          <span class="line"><span>Draped in heritage,</span></span>
          <span class="line"><span>tailored <span class="pill-img"><img src="${IMG("cat_silk_sarees-sm")}" alt=""></span> for <span class="pill-img badge-ic">${icon("sparkle")}</span> <span class="accent">you</span></span></span>
        </h1>
        <div class="hero-side reveal" style="--d:.3s">
          <p>Handwoven Banarasi, Lucknowi chikankari and modern silhouettes — curated in Mumbai for every chapter of your story.</p>
          <div class="stars-row">
            <div class="avatars"><span><img src="${IMG("cat_designer_kurtis-sm")}" alt=""></span><span><img src="${IMG("cat_floral_dresses-sm")}" alt=""></span><span><img src="${IMG("cat_chic_tops-sm")}" alt=""></span></div>
            <span><b>4.8 ★</b> loved by 1,200+ women</span>
          </div>
        </div>
      </div>

      <div class="bento">
        <a href="/category/sarees" class="tile tile-tall reveal-img">
          <img src="${IMG("cat_silk_sarees")}" alt="Woman in a blush Banarasi silk saree" fetchpriority="high">
          ${hero1 ? `<span class="tag-float" style="left:16px;top:16px"><img src="${esc(thumb(hero1.images[0]))}" alt=""><span><b>${inr(sellingPrice(hero1))}</b><s>${inr(hero1.originalPrice)}</s></span></span>` : ""}
          <span class="tag-float" style="right:16px;top:42%;animation-delay:-3s"><span style="padding-left:6px"><b>Handwoven</b>14 days on the loom</span></span>
          <div class="tile-label"><div class="t"><small>Signature</small>Silk Sarees</div><span class="circle-btn" style="background:#fff;color:var(--ink)">${icon("arrowUpRight")}</span></div>
        </a>

        <div class="bento-mid">
          <div class="bento-cta reveal" style="--d:.15s">
            <a href="/shop" class="btn" data-magnetic>Shop now <span class="arrow"></span></a>
            <a href="/collections" class="btn btn-outline">Explore collections</a>
          </div>
          <a href="${hero3 ? `/product/${esc(hero3.slug)}` : "/shop"}" class="tile reveal-img" style="aspect-ratio:1/1.02">
            <img src="${IMG("hero_lalitya_editorial")}" alt="Blush organza saree gown in a sunlit atelier" style="object-position:48% 30%">
            <span class="pbadge" style="position:absolute;left:16px;top:16px;z-index:2">New season</span>
            <div class="tile-label"><div class="t"><small>Signature edit</small>Noorani Blush<br>Organza</div><span class="circle-btn" style="background:#fff;color:var(--ink)">${icon("arrowUpRight")}</span></div>
          </a>
        </div>

        <div class="bento-right">
          <a href="/category/party-wear" class="tile reveal-img" style="min-height:300px">
            <img src="${IMG("cat_party_wear")}" alt="Rose-gold sequin evening gown">
            <div class="tile-label"><div class="t"><small>After dark</small>Evening Couture</div></div>
          </a>
          <div class="price-stack reveal" style="--d:.25s">
            <a class="price-chip" href="/shop?flag=sale"><small>Up to</small><b>40% off</b></a>
            <a class="price-chip" href="/shop?sort=new"><small>New in</small><b>${products.filter((p) => p.isNewArrival).length || 12}+ styles</b></a>
            ${hero2 ? `<a class="price-chip dark" href="/product/${esc(hero2.slug)}" style="grid-column:1/-1"><span><small style="color:#CDBFC4">Trending</small><b>${esc(hero2.name.split(" ").slice(0, 3).join(" "))}</b></span>${icon("arrowRight")}</a>` : ""}
          </div>
        </div>
      </div>
    </div>
  </section>

  <div class="band-wrap"><div class="band" aria-hidden="true"><div class="track">${Array(2).fill(["Banarasi Katan", "Lucknowi Chikankari", "Zardozi Couture", "Kanjeevaram Silk", "Mulberry Satin", "Chanderi Weaves"].map((t) => `<span>${t}</span>`).join("")).join("")}</div></div></div>

  <section class="section">
    <div class="container">
      <div class="section-head">
        <div><span class="eyebrow">Curated silhouettes</span><h2 class="title-caps split">Shop by category</h2></div>
        <a href="/shop" class="link-underline">View all pieces</a>
      </div>
      <div class="cat-accordion reveal" data-acc>
        ${cats.map((c, i) => `
          <div class="cat-panel ${i === 0 ? "active" : ""}" data-slug="${esc(c.slug)}" tabindex="0" role="button" aria-label="${esc(c.name)}">
            <img src="${esc(c.imageUrl)}" alt="" loading="lazy">
            <span class="vlabel">${esc(c.name)}</span>
            <div class="info">
              <div><span class="count">${productsInCategory(c.id).length} pieces</span><h3>${esc(c.name)}</h3><p>${esc(c.description)}</p></div>
              <a class="circle-btn" href="/category/${esc(c.slug)}" aria-label="Shop ${esc(c.name)}">${icon("arrowUpRight")}</a>
            </div>
          </div>`).join("")}
      </div>
    </div>
  </section>

  <section class="section" style="padding-top:0;overflow:hidden">
    <div class="container">
      <div class="section-head center"><span class="eyebrow">The season edit</span><h2 class="title-caps split">Featured collection</h2></div>
      <div class="coverflow" data-cf>
        <div class="cf-track">
          ${cover.map((p) => `
            <figure class="cf-card" data-slug="${esc(p.slug)}">
              <img src="${esc(p.images[0])}" alt="${esc(p.name)}" loading="lazy" draggable="false">
              ${p.isNewArrival ? `<span class="new-tag">New</span>` : ""}
              <span class="vt">${esc(p.name.split(" ").slice(0, 3).join(" "))}</span>
              <figcaption class="cf-meta"><div><b>${esc(p.name)}</b><span>${esc(p.fabricDetails.split(" with ")[0])}</span></div><span class="price">${inr(sellingPrice(p))}</span></figcaption>
            </figure>`).join("")}
        </div>
      </div>
      <div class="cf-dots" data-dots>${cover.map((_, i) => `<i class="${i === 0 ? "on" : ""}"></i>`).join("")}</div>
      <div class="cf-nav"><button data-cf-prev aria-label="Previous">${icon("arrowLeft")}</button><button data-cf-next aria-label="Next">${icon("arrowRight")}</button></div>
    </div>
  </section>

  ${colls.length ? `
  <section class="section" style="padding-top:0">
    <div class="container">
      <div class="section-head">
        <div><span class="eyebrow">Stories in fabric</span><h2 class="title-caps split">Our collections</h2></div>
        <a href="/collections" class="link-underline">All collections</a>
      </div>
      <div class="coll-grid">
        ${colls.slice(0, 3).map((c, i) => `
          <a class="coll-card reveal" style="--d:${i * 0.1}s" href="/collection/${esc(c.slug)}">
            <img src="${esc(c.bannerUrl)}" alt="" loading="lazy" ${i === 0 ? 'style="object-position:50% 25%"' : ""}>
            <div class="c-body"><small>${esc(c.tagline)}</small><h3>${esc(c.name)}</h3>${i === 0 ? `<p>${esc(c.description)}</p>` : ""}<span class="c-cta">Discover <i>${icon("arrowUpRight")}</i></span></div>
          </a>`).join("")}
      </div>
    </div>
  </section>` : ""}

  <section class="section" style="padding-top:0">
    <div class="container">
      <div class="panel-sage reveal">
        <div class="row">
          <h2 class="title-caps split" style="font-size:clamp(30px,4.2vw,58px);line-height:1;margin:0">Elevate your wardrobe with heirloom finds</h2>
          <p class="muted" style="margin:0">Every Lalitya piece is finished by hand — zari woven in Varanasi, chikankari threaded in Lucknow, and fittings perfected in our Mumbai atelier.</p>
        </div>
        <div style="position:relative">
          <a href="/about" class="spin-badge" aria-label="Read our story">
            <svg class="ring" viewBox="0 0 120 120"><defs><path id="circ" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0"/></defs><text><textPath href="#circ">Handcrafted • Since 2026 • With love •</textPath></text></svg>
            <span class="core">${icon("arrowUpRight")}</span>
          </a>
          <div class="panel-media reveal-img">
            <img src="${IMG("craftsmanship_atelier")}" alt="Artisan hand-finishing zari embroidery" data-parallax="50" loading="lazy">
            <span class="play-pill"><i>▶</i> Inside our atelier</span>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="section" style="padding-top:0">
    <div class="container">
      <div class="section-head center"><span class="eyebrow">Loved right now</span><h2 class="title-caps split">Fashion at your fingertips</h2></div>
      <div class="finger-grid" data-cards>
        <div class="stat-card reveal">
          <div><div class="big" data-countup="1200" data-suffix="+">0</div><p>women dressed for weddings, festivals &amp; everyday moments</p></div>
          <div class="mini"><div><b data-countup="${products.length}">0</b><span>Curated styles</span></div><div><b>4.8★</b><span>Average rating</span></div></div>
          <a class="btn btn-sm" href="/shop" style="margin-top:16px">Shop bestsellers <span class="arrow"></span></a>
        </div>
        ${trending.map((p, i) => `<div class="reveal" style="--d:${0.1 + i * 0.1}s">${productCard(p)}</div>`).join("")}
      </div>
    </div>
  </section>

  <div class="band-wrap"><div class="band light" aria-hidden="true"><div class="track">${Array(2).fill(["Free shipping over " + inr(S.freeShippingThreshold), "7-day size exchange", "Pay on delivery", "WhatsApp styling help"].map((t) => `<span>${t}</span>`).join("")).join("")}</div></div></div>

  <section class="section">
    <div class="container">
      <div class="section-head center"><span class="eyebrow">Dress for the moment</span><h2 class="title-caps split">Shop by occasion</h2></div>
      <div class="occasions reveal">${occasions.map(([o, img]) => `<a class="occ" href="/shop?occasion=${o}"><img src="${IMG(img + "-sm")}" alt="" loading="lazy">${o}</a>`).join("")}</div>
    </div>
  </section>

  <section class="section" style="padding-top:0">
    <div class="container">
      <div class="section-head">
        <div><span class="eyebrow">Just landed</span><h2 class="title-caps split">New arrivals</h2></div>
        <a href="/shop?sort=new" class="link-underline">Shop new in</a>
      </div>
      <div class="hscroll" data-cards>${newIn.map((p) => productCard(p)).join("")}</div>
    </div>
  </section>

  <section class="section" style="padding-top:0">
    <div class="container story">
      <div class="story-media reveal-img"><img src="${IMG("cat_ethnic_lehenga")}" alt="Bride in an ivory and blush lehenga under a carved arch" data-parallax="60" loading="lazy" style="object-position:50% 30%"></div>
      <div>
        <span class="eyebrow">The atelier story</span>
        <h2 class="h1 split" style="margin:14px 0 18px">Tailored for every chapter of femininity</h2>
        <p class="lead reveal">House of Lalitya began with a simple belief — that heritage craft deserves a modern wardrobe. We partner with weaver families across Varanasi, Lucknow and Kanchipuram, and finish every piece in our Mumbai studio.</p>
        <div class="story-points reveal">
          <div><b>Authentic handloom</b><span>Pure silk, real zari, honest fabric notes.</span></div>
          <div><b>Thoughtful fits</b><span>Detailed size guide &amp; free alterations advice.</span></div>
          <div><b>Artisan first</b><span>Fair wages and long-term weaver partnerships.</span></div>
          <div><b>Personal styling</b><span>Chat with a stylist on WhatsApp, anytime.</span></div>
        </div>
        <a href="/about" class="btn btn-outline" style="margin-top:28px">Read our story <span class="arrow"></span></a>
      </div>
    </div>
  </section>

  <section class="section" style="padding-top:0">
    <div class="container">
      <div class="section-head center"><span class="eyebrow">Kind words</span><h2 class="title-caps split">From our inner circle</h2></div>
      <div class="quotes">
        ${[
          ["The Gulabi Katan saree looked even richer in person. The zari has the softest rose-gold glow — I got compliments all evening.", "Ananya Deshmukh", "Mumbai · Verified buyer"],
          ["Ordered a chikankari set for my mother. Beautiful packaging, quick delivery and the fit was exactly as the size guide said.", "Riya Sharma", "Bengaluru · Verified buyer"],
          ["Their WhatsApp stylist helped me pick my sangeet look in ten minutes. The sequin gown is a total showstopper!", "Ishita Mehra", "Delhi · Verified buyer"],
        ].map(([q, n, w], i) => `<figure class="quote reveal" style="--d:${i * 0.1}s"><div class="stars">${"★★★★★"}</div><blockquote>“${q}”</blockquote><figcaption class="who"><i>${n[0]}</i><span><b>${n}</b><span>${w}</span></span></figcaption></figure>`).join("")}
      </div>
    </div>
  </section>

  <section class="section-sm" style="padding-top:0">
    <div class="container perks reveal">
      <div class="perk"><i>${icon("sparkle")}</i><div><b>Artisanal craft</b><span>Authentic handloom &amp; zardozi</span></div></div>
      <div class="perk"><i>${icon("truck")}</i><div><b>Pan-India delivery</b><span>Free above ${inr(S.freeShippingThreshold)}</span></div></div>
      <div class="perk"><i>${icon("refresh")}</i><div><b>${S.returnDays}-day exchange</b><span>Effortless size swaps</span></div></div>
      <div class="perk"><i>${icon("wallet")}</i><div><b>Pay on delivery</b><span>Cash or UPI at your door</span></div></div>
    </div>
  </section>

  <section class="section" style="padding-top:clamp(30px,4vw,50px)">
    <div class="container">
      <div class="newsletter reveal">
        <div><span class="eyebrow" style="color:var(--gold-soft)">Private atelier previews</span><h2 class="h1" style="margin-top:12px">Join the Lalitya inner circle</h2><p>Early access to new drops, festive edits and members-only offers. No spam, ever.</p></div>
        <form class="nl-form" data-nl><input type="email" required placeholder="Your email address" aria-label="Email address"><button class="btn btn-light btn-sm">Subscribe</button></form>
      </div>
    </div>
  </section>`;

  return {
    title: "",
    html,
    mount(root) {
      const cleanups = [];
      requestAnimationFrame(() => requestAnimationFrame(() => root.querySelector("[data-hero]").classList.add("play")));
      root.querySelectorAll("[data-cards]").forEach((el) => cleanups.push(bindCards(el)));

      // category accordion
      const acc = root.querySelector("[data-acc]");
      if (acc) {
        const panels = [...acc.querySelectorAll(".cat-panel")];
        const activate = (p) => panels.forEach((x) => x.classList.toggle("active", x === p));
        const hover = window.matchMedia("(hover: hover)").matches;
        panels.forEach((p) => {
          if (hover) p.addEventListener("mouseenter", () => activate(p));
          p.addEventListener("click", (e) => {
            if (e.target.closest("a")) return;
            if (p.classList.contains("active")) navigate(`/category/${p.dataset.slug}`); else activate(p);
          });
          p.addEventListener("keydown", (e) => { if (e.key === "Enter") navigate(`/category/${p.dataset.slug}`); if (e.key === " ") { e.preventDefault(); activate(p); } });
        });
      }

      // coverflow
      const cf = root.querySelector("[data-cf]");
      if (cf) cleanups.push(coverflow(cf, root.querySelector("[data-dots]"), root));

      // newsletter
      const nl = root.querySelector("[data-nl]");
      nl.addEventListener("submit", async (e) => {
        e.preventDefault();
        const input = nl.querySelector("input"); const btn = nl.querySelector("button");
        btn.classList.add("loading");
        try { await api.subscribe(input.value); input.value = ""; toast("Welcome to the inner circle ✨", { type: "success" }); }
        catch (err) { toast(err.message, { type: "error" }); }
        btn.classList.remove("loading");
      });
      return () => cleanups.forEach((fn) => fn && fn());
    },
  };
}

function coverflow(el, dotsEl, root) {
  const cards = [...el.querySelectorAll(".cf-card")];
  const n = cards.length;
  if (!n) return null;
  let center = 0; let timer = null; let dragX = null; let moved = 0;
  const dots = dotsEl ? [...dotsEl.children] : [];
  const layout = () => {
    const w = cards[0].offsetWidth;
    const mobile = window.innerWidth < 760;
    cards.forEach((c, i) => {
      let d = i - center;
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      const ad = Math.abs(d);
      const x = d * w * (mobile ? 0.52 : 0.6);
      const s = 1 - Math.min(ad, 4) * (mobile ? 0.14 : 0.1);
      c.style.transform = `translate(-50%, -50%) translateX(${x}px) translateZ(${-ad * 110}px) rotateY(${d * -12}deg) scale(${s})`;
      c.style.zIndex = String(20 - ad);
      c.style.opacity = ad > (mobile ? 2 : 3) ? "0" : String(1 - ad * 0.08);
      c.style.filter = ad ? `saturate(${1 - ad * 0.15}) brightness(${1 - ad * 0.04})` : "none";
      c.classList.toggle("is-center", ad === 0);
    });
    dots.forEach((d, i) => d.classList.toggle("on", i === center));
  };
  const go = (i) => { center = (i + n) % n; layout(); };
  const auto = () => { stop(); if (!reduceMotion()) timer = setInterval(() => go(center + 1), 4200); };
  const stop = () => { clearInterval(timer); timer = null; };
  layout();
  auto();
  el.addEventListener("mouseenter", stop);
  el.addEventListener("mouseleave", auto);
  el.addEventListener("pointerdown", (e) => { dragX = e.clientX; moved = 0; stop(); });
  window.addEventListener("pointerup", onUp);
  function onUp(e) {
    if (dragX == null) return;
    const dx = e.clientX - dragX; moved = Math.abs(dx);
    if (dx > 40) go(center - 1); else if (dx < -40) go(center + 1);
    dragX = null; auto();
  }
  el.addEventListener("click", (e) => {
    if (moved > 40) return;
    const c = e.target.closest(".cf-card"); if (!c) return;
    const i = cards.indexOf(c);
    if (i === center) navigate(`/product/${c.dataset.slug}`); else go(i);
  });
  root.querySelector("[data-cf-prev]").addEventListener("click", () => { go(center - 1); auto(); });
  root.querySelector("[data-cf-next]").addEventListener("click", () => { go(center + 1); auto(); });
  dots.forEach((d, i) => d.addEventListener("click", () => { go(i); auto(); }));
  const onResize = () => layout();
  window.addEventListener("resize", onResize);
  return () => { stop(); window.removeEventListener("resize", onResize); window.removeEventListener("pointerup", onUp); };
}
