import { CONFIG } from "../config.js";
import { api, sellingPrice } from "../api.js";
import { state, productBySlug, categoryById, collectionById, activeProducts, addToCart, toggleWishlist, pushRecent, recentProducts, on } from "../store.js";
import { esc, inr, icon, stars, toast, flyToCart, heartBurst, fmtDate, waLink, thumb, initReveal } from "../ui.js";
import { productCard, bindCards, crumbs, emptyState, offPct, sizeGuide, isPincode } from "../components.js";
import { navigate } from "../router.js";

export default async function product({ params }) {
  const p = productBySlug(params.slug);
  if (!p || !p.isActive) {
    return { title: "Product not found", html: `<section class="section container">${emptyState({ iconName: "search", title: "Product not found", text: "This piece may have sold out or moved.", cta: { label: "Back to collection", href: "/shop" } })}</section>` };
  }
  pushRecent(p.id);
  const S = CONFIG.store;
  const cat = categoryById(p.categoryId);
  const coll = p.collectionId ? collectionById(p.collectionId) : null;
  const imgs = p.images.length ? p.images : ["/assets/img/hero_lalitya_editorial.webp"];
  const off = offPct(p);
  const price = sellingPrice(p);
  const sold = p.stockQuantity <= 0;
  const related = activeProducts().filter((x) => x.id !== p.id && x.categoryId === p.categoryId).slice(0, 8);
  const alsoLove = activeProducts().filter((x) => x.id !== p.id && x.categoryId !== p.categoryId && (p.collectionId ? x.collectionId === p.collectionId : x.occasions.some((o) => p.occasions.includes(o)))).slice(0, 8);
  const recent = recentProducts(p.id).slice(0, 8);
  let reviews = [];
  try { reviews = await api.listReviews(p.id); } catch { /* ignore */ }

  let size = p.sizes.length === 1 ? p.sizes[0] : "";
  let colour = p.colours[0] ? p.colours[0].name : "";
  let qty = 1;
  let idx = 0;
  const stockPct = Math.max(6, Math.min(100, (p.stockQuantity / 40) * 100));

  const html = `
  <section class="container" style="padding-top:24px">
    ${crumbs([{ label: "Home", href: "/" }, { label: "Shop", href: "/shop" }, ...(cat ? [{ label: cat.name, href: `/category/${cat.slug}` }] : []), { label: p.name }])}
    <div class="pdp">
      <div class="gallery">
        <div class="thumbs" data-thumbs>${imgs.map((src, i) => `<button class="${i === 0 ? "on" : ""}" data-i="${i}" aria-label="Image ${i + 1}"><img src="${esc(thumb(src))}" alt=""></button>`).join("")}</div>
        <div class="main-img" data-main>
          <img src="${esc(imgs[0])}" alt="${esc(p.name)}" data-mainimg>
          ${imgs.length > 1 ? `<button class="nav prev" data-prev aria-label="Previous image">${icon("chevronLeft")}</button><button class="nav next" data-next aria-label="Next image">${icon("chevronRight")}</button><span class="count" data-count>1 / ${imgs.length}</span>` : ""}
          <div class="badges" style="position:absolute;left:16px;top:16px;display:flex;gap:6px;z-index:2">
            ${p.isNewArrival ? `<span class="pbadge">New</span>` : ""}${p.isBestSeller ? `<span class="pbadge">Bestseller</span>` : ""}${off >= 20 ? `<span class="pbadge sale">−${off}%</span>` : ""}
          </div>
        </div>
      </div>

      <div class="pdp-info">
        ${cat ? `<a class="cat-link" href="/category/${esc(cat.slug)}">${esc(cat.name)}</a>` : ""}${coll ? ` <span class="muted">·</span> <a class="cat-link" href="/collection/${esc(coll.slug)}">${esc(coll.name)}</a>` : ""}
        <h1>${esc(p.name)}</h1>
        <div class="meta-row">
          ${p.reviewCount ? `<a href="#reviews" class="rating-mini" data-toreviews>${stars(p.rating)} <b style="color:var(--ink)">${Number(p.rating).toFixed(1)}</b> (${p.reviewCount} reviews)</a>` : `<span>New piece</span>`}
          ${p.sku ? `<span>SKU ${esc(p.sku)}</span>` : ""}
        </div>
        <div class="pdp-price"><span class="now">${inr(price)}</span>${off ? `<s>MRP ${inr(p.originalPrice)}</s><span class="off">Save ${inr(p.originalPrice - price)} (${off}%)</span>` : ""}</div>
        <div class="tax-note">Inclusive of all taxes · ${price >= S.freeShippingThreshold ? "Free shipping" : `Free shipping above ${inr(S.freeShippingThreshold)}`}</div>

        <div class="stock-meter">
          ${sold ? `<b style="color:var(--danger)">Sold out — message us to be notified on restock</b>`
            : p.stockQuantity <= 5 ? `<span><b class="accent">Hurry — only ${p.stockQuantity} left</b> in stock</span>` : `<span><b style="color:var(--success)">In stock</b> · ready to dispatch in 24–48 hrs</span>`}
          ${sold ? "" : `<div class="bar"><i style="width:0" data-stockbar="${stockPct}"></i></div>`}
        </div>

        ${p.colours.length ? `
          <div class="opt-label">Colour <span class="sel" data-csel>${esc(colour)}</span></div>
          <div class="colour-opts">${p.colours.map((c, i) => `<button class="${i === 0 ? "on" : ""}" data-colour="${esc(c.name)}" aria-pressed="${i === 0}"><i style="background:${esc(c.hex)}"></i>${esc(c.name)}</button>`).join("")}</div>` : ""}

        <div class="opt-label">Size <span class="sel" data-ssel>${esc(size || "Please select")}</span> <button type="button" data-sizeguide>${icon("ruler", "")} Size guide</button></div>
        <div class="size-opts" data-sizes>${p.sizes.map((s) => `<button class="${s === size ? "on" : ""}" data-size="${esc(s)}">${esc(s)}</button>`).join("")}</div>

        <div class="buy-row" data-buyrow>
          <div class="qty"><button data-qdec aria-label="Decrease quantity">−</button><input data-qty value="1" readonly aria-label="Quantity"><button data-qinc aria-label="Increase quantity">+</button></div>
          <button class="btn" data-add ${sold ? "disabled" : ""}>${sold ? "Sold out" : "Add to bag"} <span class="arrow"></span></button>
          <button class="heart-lg ${state.wishlist.has(p.id) ? "on" : ""}" data-wish aria-label="Save to wishlist">${icon("heart")}</button>
        </div>
        ${sold ? `<a class="btn btn-outline btn-block" style="margin-top:10px" target="_blank" rel="noopener" href="${waLink(`Hi! Please notify me when "${p.name}" (${p.sku}) is back in stock.`, "919346421486")}">Notify me on WhatsApp</a>`
          : `<button class="btn btn-rose btn-block" data-buynow style="margin-top:10px;height:56px">Buy it now</button>`}

        <div class="assure">
          <div>${icon("truck")}Free shipping<br>over ${inr(S.freeShippingThreshold)}</div>
          <div>${icon("refresh")}${S.returnDays}-day easy<br>size exchange</div>
          <div>${icon("wallet")}Payment arranged<br>before dispatch</div>
        </div>

        <div class="card" style="margin-top:16px;padding:18px">
          <b style="font-size:13px;letter-spacing:.12em;text-transform:uppercase;display:flex;gap:8px;align-items:center">${icon("pin")} Check delivery</b>
          <form class="pincode" data-pin><input class="input" style="height:46px" inputmode="numeric" maxlength="6" placeholder="Enter PIN code" aria-label="PIN code"><button class="btn btn-outline btn-sm" style="height:46px">Check</button></form>
          <div class="pin-result" data-pinres></div>
        </div>

        <div class="accordion">
          <div class="acc-item open"><button type="button" data-acc>Description <i></i></button><div class="acc-body"><div><p>${esc(p.description)}</p>${p.occasions.length ? `<p><b>Perfect for:</b> ${p.occasions.map(esc).join(", ")}</p>` : ""}</div></div></div>
          <div class="acc-item"><button type="button" data-acc>Fabric &amp; care <i></i></button><div class="acc-body"><div>${p.fabricDetails ? `<p><b>Fabric:</b> ${esc(p.fabricDetails)}</p>` : ""}${p.careInstructions ? `<p><b>Care:</b> ${esc(p.careInstructions)}</p>` : ""}<p class="muted">Handcrafted pieces may carry slight irregularities in weave or colour — the signature of the artisan's hand.</p></div></div></div>
          <div class="acc-item"><button type="button" data-acc>Shipping &amp; exchange <i></i></button><div class="acc-body"><div><p>Dispatched within 24–48 hours of order confirmation. Delivery in 2–7 working days across India. Free shipping on orders above ${inr(S.freeShippingThreshold)}, otherwise ${inr(S.shippingFee)}.</p><p>Size exchange within ${S.returnDays} days of delivery for unworn pieces with tags. <a class="accent" href="/shipping-returns">Full policy</a></p></div></div></div>
        </div>
        <a class="btn btn-ghost" style="margin-top:14px;padding-left:0" target="_blank" rel="noopener" href="${waLink(`Hi! I have a question about "${p.name}" (${p.sku}).`, "919346421486")}">${icon("phone")} Ask a stylist about this piece</a>
      </div>
    </div>
  </section>

  <section class="section" id="reviews">
    <div class="container">
      <div class="section-head"><div><span class="eyebrow">Reviews</span><h2 class="title-caps">What clients say</h2></div></div>
      <div class="reviews">
        <div class="rev-summary">
          <div class="big">${p.reviewCount ? Number(p.rating).toFixed(1) : "—"}</div>
          ${stars(p.rating)}
          <p class="muted" style="font-size:13px;margin:6px 0 0">${p.reviewCount ? `Based on ${p.reviewCount} reviews` : "No reviews yet"}</p>
          <div class="rev-bars">${[5, 4, 3, 2, 1].map((n) => {
            const c = reviews.filter((r) => r.rating === n).length;
            return `<div><span>${n}★</span><span class="b"><i style="width:${reviews.length ? (c / reviews.length) * 100 : 0}%"></i></span><span>${c}</span></div>`;
          }).join("")}</div>
          <button class="btn btn-outline btn-sm btn-block" style="margin-top:20px" data-writereview>Write a review</button>
        </div>
        <div>
          <form class="card" data-revform hidden style="margin-bottom:16px">
            <h3 class="card-title" style="font-size:22px">Share your experience</h3>
            <div class="star-input" style="margin-bottom:14px">${[5, 4, 3, 2, 1].map((n) => `<input type="radio" name="rating" id="r${n}" value="${n}" ${n === 5 ? "checked" : ""}><label for="r${n}" title="${n} stars">★</label>`).join("")}</div>
            <div class="field" style="margin-bottom:12px"><label>Title</label><input class="input" name="title" maxlength="80" required placeholder="Sum it up in a few words"></div>
            <div class="field" style="margin-bottom:14px"><label>Your review</label><textarea class="textarea" name="comment" maxlength="1000" required placeholder="Fit, fabric, how you styled it…"></textarea></div>
            <button class="btn btn-sm">Submit review</button>
          </form>
          <div class="rev-list" data-revlist>
            ${reviews.length ? reviews.map(reviewHtml).join("") : `<div class="card center muted">Be the first to review this piece after your purchase.</div>`}
          </div>
        </div>
      </div>
    </div>
  </section>

  ${related.length ? `<section class="section" style="padding-top:0"><div class="container">
    <div class="section-head"><div><span class="eyebrow">Complete the look</span><h2 class="title-caps">More ${esc(cat ? cat.name : "")}</h2></div>${cat ? `<a class="link-underline" href="/category/${esc(cat.slug)}">View all</a>` : ""}</div>
    <div class="hscroll" data-cards>${related.map((x) => productCard(x)).join("")}</div></div></section>` : ""}
  ${alsoLove.length ? `<section class="section" style="padding-top:0"><div class="container">
    <div class="section-head"><div><span class="eyebrow">Handpicked for you</span><h2 class="title-caps">You may also love</h2></div></div>
    <div class="hscroll" data-cards>${alsoLove.map((x) => productCard(x)).join("")}</div></div></section>` : ""}
  ${recent.length ? `<section class="section" style="padding-top:0"><div class="container">
    <div class="section-head"><div><span class="eyebrow">Your history</span><h2 class="title-caps">Recently viewed</h2></div></div>
    <div class="hscroll" data-cards>${recent.map((x) => productCard(x)).join("")}</div></div></section>` : ""}

  <div class="sticky-buy" data-sticky>
    <img src="${esc(thumb(imgs[0]))}" alt="">
    <div class="t"><b>${esc(p.name)}</b><span>${inr(price)}</span></div>
    <button class="btn btn-sm" data-add ${sold ? "disabled" : ""}>${sold ? "Sold out" : "Add to bag"}</button>
  </div>`;

  return {
    title: p.name,
    description: p.description.slice(0, 155),
    html,
    mount(root) {
      const cleanups = [];
      const mainImg = root.querySelector("[data-mainimg]");
      const main = root.querySelector("[data-main]");
      const setImg = (i) => {
        idx = (i + imgs.length) % imgs.length;
        mainImg.style.opacity = "0";
        setTimeout(() => { mainImg.src = imgs[idx]; mainImg.style.opacity = "1"; }, 160);
        root.querySelectorAll("[data-thumbs] button").forEach((b, j) => b.classList.toggle("on", j === idx));
        const c = root.querySelector("[data-count]"); if (c) c.textContent = `${idx + 1} / ${imgs.length}`;
      };
      // zoom
      if (window.matchMedia("(hover: hover)").matches) {
        main.addEventListener("mousemove", (e) => {
          if (e.target.closest(".nav")) { main.classList.remove("zoom"); return; }
          const r = main.getBoundingClientRect();
          mainImg.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
          main.classList.add("zoom");
        });
        main.addEventListener("mouseleave", () => main.classList.remove("zoom"));
      }
      // swipe
      let sx = null;
      main.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
      main.addEventListener("touchend", (e) => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) setImg(idx + (dx < 0 ? 1 : -1)); sx = null; });
      const onKey = (e) => { if (/input|textarea/i.test(document.activeElement.tagName)) return; if (e.key === "ArrowRight") setImg(idx + 1); if (e.key === "ArrowLeft") setImg(idx - 1); };
      document.addEventListener("keydown", onKey);
      cleanups.push(() => document.removeEventListener("keydown", onKey));

      setTimeout(() => { const sb = root.querySelector("[data-stockbar]"); if (sb) sb.style.width = sb.dataset.stockbar + "%"; }, 400);

      const shakeSizes = () => {
        const so = root.querySelector("[data-sizes]");
        so.classList.remove("shake"); void so.offsetWidth; so.classList.add("shake");
        so.scrollIntoView({ block: "center", behavior: "smooth" });
        toast("Please select your size", { type: "error" });
      };
      const add = (goCheckout = false) => {
        if (!size) { shakeSizes(); return false; }
        try {
          addToCart(p.id, { size, colour, quantity: qty });
          if (goCheckout) { navigate("/checkout"); return true; }
          flyToCart(mainImg);
          toast(`Added to bag · ${size}${colour ? " · " + colour : ""}`, { image: imgs[0], action: { label: "View bag", href: "#bag" } });
          return true;
        } catch (err) { toast(err.message, { type: "error" }); return false; }
      };

      root.addEventListener("click", async (e) => {
        const t = e.target;
        const th = t.closest("[data-thumbs] button"); if (th) setImg(Number(th.dataset.i));
        if (t.closest("[data-prev]")) setImg(idx - 1);
        if (t.closest("[data-next]")) setImg(idx + 1);
        const c = t.closest("[data-colour]");
        if (c) { colour = c.dataset.colour; root.querySelectorAll("[data-colour]").forEach((b) => { b.classList.toggle("on", b === c); b.setAttribute("aria-pressed", b === c); }); root.querySelector("[data-csel]").textContent = colour; }
        const s = t.closest("[data-size]");
        if (s) { size = s.dataset.size; root.querySelectorAll("[data-size]").forEach((b) => b.classList.toggle("on", b === s)); root.querySelector("[data-ssel]").textContent = size; }
        if (t.closest("[data-sizeguide]")) sizeGuide();
        if (t.closest("[data-qdec]")) { qty = Math.max(1, qty - 1); root.querySelector("[data-qty]").value = qty; }
        if (t.closest("[data-qinc]")) { qty = Math.min(Math.min(10, p.stockQuantity), qty + 1); root.querySelector("[data-qty]").value = qty; }
        if (t.closest("[data-add]")) add(false);
        if (t.closest("[data-buynow]")) add(true);
        const w = t.closest("[data-wish]");
        if (w) {
          try { const onn = await toggleWishlist(p.id); w.classList.toggle("on", onn); if (onn) { heartBurst(w); toast("Saved to your wishlist", { image: imgs[0] }); } }
          catch (err) { toast(err.message, { type: "error" }); }
        }
        const acc = t.closest("[data-acc]"); if (acc) acc.parentElement.classList.toggle("open");
        if (t.closest("[data-toreviews]")) { e.preventDefault(); root.querySelector("#reviews").scrollIntoView({ behavior: "smooth" }); }
        if (t.closest("[data-writereview]")) {
          if (!state.user) { toast("Please sign in to write a review"); navigate(`/login?next=/product/${p.slug}`); return; }
          const f = root.querySelector("[data-revform]"); f.hidden = !f.hidden; if (!f.hidden) f.querySelector("input[name=title]").focus();
        }
      });

      // pincode
      root.querySelector("[data-pin]").addEventListener("submit", (e) => {
        e.preventDefault();
        const v = e.target.querySelector("input").value.trim();
        const out = root.querySelector("[data-pinres]");
        if (!isPincode(v)) { out.innerHTML = `<span style="color:var(--danger)">Please enter a valid 6-digit PIN code.</span>`; return; }
        const metro = ["11", "40", "41", "56", "60", "70", "50"].includes(v.slice(0, 2));
        const a = new Date(); const b = new Date();
        a.setDate(a.getDate() + (metro ? 2 : 4)); b.setDate(b.getDate() + (metro ? 4 : 7));
        out.innerHTML = `<span style="color:var(--success)">✓ Delivers to ${esc(v)}</span> — expected <b>${fmtDate(a, { day: "numeric", month: "short" })} – ${fmtDate(b, { day: "numeric", month: "short" })}</b>. Payment will be arranged before dispatch.`;
      });

      // review submit
      const rf = root.querySelector("[data-revform]");
      rf.addEventListener("submit", async (e) => {
        e.preventDefault();
        const btn = rf.querySelector("button"); btn.classList.add("loading");
        const fd = new FormData(rf);
        try {
          const r = await api.addReview(p.id, { rating: Number(fd.get("rating")), title: fd.get("title"), comment: fd.get("comment"), userName: state.user.fullName || "Customer" });
          const list = root.querySelector("[data-revlist]");
          if (!reviews.length) list.innerHTML = "";
          reviews.unshift(r);
          list.insertAdjacentHTML("afterbegin", reviewHtml(r));
          rf.hidden = true; rf.reset();
          toast("Thank you for your review!", { type: "success" });
        } catch (err) { toast(err.message, { type: "error", timeout: 5000 }); }
        btn.classList.remove("loading");
      });

      root.querySelectorAll("[data-cards]").forEach((el) => cleanups.push(bindCards(el)));

      // sticky buy bar on mobile
      const sticky = root.querySelector("[data-sticky]");
      const io = new IntersectionObserver(([en]) => sticky.classList.toggle("show", !en.isIntersecting && en.boundingClientRect.top < 0), { threshold: 0 });
      io.observe(root.querySelector("[data-buyrow]"));
      cleanups.push(() => io.disconnect());
      cleanups.push(on("wishlist", () => { const w = root.querySelector("[data-wish]"); if (w) w.classList.toggle("on", state.wishlist.has(p.id)); }));
      return () => cleanups.forEach((fn) => fn && fn());
    },
  };
}

function reviewHtml(r) {
  return `<div class="rev reveal in">
    <div class="top">${stars(r.rating)}<span class="muted" style="font-size:12px">${fmtDate(r.createdAt)}</span></div>
    ${r.title ? `<h4>${esc(r.title)}</h4>` : ""}<p>${esc(r.comment)}</p>
    <div class="by"><b>${esc(r.userName)}</b>${r.verified ? `<span class="verified">${icon("check")} Verified purchase</span>` : ""}</div>
  </div>`;
}
