// Reusable UI pieces: product card, quick view, size guide, order status, empty states.
import { esc, inr, icon, stars, toast, openModal, closeModal, flyToCart, heartBurst, thumb, $ } from "./ui.js";
import { state, categoryById, addToCart, toggleWishlist, productById } from "./store.js";
import { sellingPrice } from "./api.js";
import { CONFIG } from "./config.js";

export const offPct = (p) => {
  const now = sellingPrice(p);
  return p.originalPrice > now ? Math.round((1 - now / p.originalPrice) * 100) : 0;
};

export function priceRow(p) {
  const now = sellingPrice(p); const off = offPct(p);
  return `<div class="price-row"><span class="now">${inr(now)}</span>${off ? `<s>${inr(p.originalPrice)}</s><span class="off">${off}% off</span>` : ""}</div>`;
}

export function productCard(p, { eager = false } = {}) {
  const cat = categoryById(p.categoryId);
  const off = offPct(p);
  const imgs = p.images.length ? p.images : ["/assets/img/hero_lalitya_editorial.webp"];
  const wished = state.wishlist.has(p.id);
  const sold = p.stockQuantity <= 0;
  const low = !sold && p.stockQuantity <= 5;
  const freeSize = p.sizes.length <= 1;
  const badges = [
    p.isNewArrival ? `<span class="pbadge">New</span>` : "",
    off >= 20 ? `<span class="pbadge sale">−${off}%</span>` : "",
    p.isBestSeller && !p.isNewArrival ? `<span class="pbadge">Bestseller</span>` : "",
    low ? `<span class="pbadge low">Only ${p.stockQuantity} left</span>` : "",
    sold ? `<span class="pbadge out">Sold out</span>` : "",
  ].join("");
  return `
  <article class="pcard" data-pid="${p.id}">
    <div class="media">
      <a href="/product/${esc(p.slug)}" aria-label="${esc(p.name)}">
        <img src="${esc(imgs[0])}" alt="${esc(p.name)}" loading="${eager ? "eager" : "lazy"}" decoding="async">
        ${imgs[1] ? `<img class="alt" src="${esc(imgs[1])}" alt="" loading="lazy" decoding="async">` : ""}
      </a>
      <div class="badges">${badges}</div>
      <button class="heart ${wished ? "on" : ""}" data-act="wish" aria-label="${wished ? "Remove from" : "Add to"} wishlist" aria-pressed="${wished}">${icon("heart")}</button>
      ${sold ? "" : `
      <div class="quick">
        ${freeSize ? `<div class="row2"><button class="btn btn-sm" data-act="add" data-size="${esc(p.sizes[0] || "")}">Add to bag</button><button class="btn btn-outline btn-sm" data-act="qv" style="flex:0 0 auto">${icon("eye")}</button></div>`
          : `<div class="q-label">Quick add · select size</div><div class="sizes">${p.sizes.map((s) => `<button data-act="add" data-size="${esc(s)}">${esc(s)}</button>`).join("")}</div>`}
      </div>`}
    </div>
    <div class="info">
      <span class="cat">${esc(cat ? cat.name : "")}</span>
      <h3 class="name"><a href="/product/${esc(p.slug)}">${esc(p.name)}</a></h3>
      ${priceRow(p)}
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <div class="swatches">${p.colours.slice(0, 5).map((c) => `<i style="background:${esc(c.hex)}" title="${esc(c.name)}"></i>`).join("")}</div>
        ${p.reviewCount ? `<span class="rating-mini">${stars(p.rating)} <span>${Number(p.rating).toFixed(1)}</span></span>` : ""}
      </div>
    </div>
  </article>`;
}

// Delegated events for product cards anywhere inside root
export function bindCards(root) {
  const handler = async (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const card = btn.closest("[data-pid]");
    if (!card) return;
    const p = productById(card.dataset.pid);
    if (!p) return;
    e.preventDefault();
    const act = btn.dataset.act;
    if (act === "wish") {
      try {
        const on = await toggleWishlist(p.id);
        btn.classList.toggle("on", on);
        btn.setAttribute("aria-pressed", on);
        if (on) { heartBurst(btn); toast("Saved to your wishlist", { image: p.images[0], action: { label: "View", href: "/wishlist" } }); }
      } catch (err) { toast(err.message, { type: "error" }); }
    } else if (act === "add") {
      try {
        addToCart(p.id, { size: btn.dataset.size || "", colour: p.colours[0] ? p.colours[0].name : "", quantity: 1 });
        flyToCart(card.querySelector(".media img"));
        toast(`Added to bag${btn.dataset.size ? " · " + btn.dataset.size : ""}`, { image: p.images[0], action: { label: "View bag", href: "#bag" } });
      } catch (err) { toast(err.message, { type: "error" }); }
    } else if (act === "qv") {
      quickView(p);
    }
  };
  root.addEventListener("click", handler);
  return () => root.removeEventListener("click", handler);
}

export function quickView(p) {
  const cat = categoryById(p.categoryId);
  let size = p.sizes.length === 1 ? p.sizes[0] : "";
  let colour = p.colours[0] ? p.colours[0].name : "";
  const m = openModal(`
    <div class="quickview">
      <div class="qv-img"><img src="${esc(p.images[0])}" alt="${esc(p.name)}"></div>
      <div class="qv-body">
        <span class="eyebrow">${esc(cat ? cat.name : "")}</span>
        <h3 class="h3" style="margin:10px 0 8px;font-size:32px;font-weight:500">${esc(p.name)}</h3>
        ${p.reviewCount ? `<div class="rating-mini">${stars(p.rating)} ${Number(p.rating).toFixed(1)} · ${p.reviewCount} reviews</div>` : ""}
        <div class="pdp-price" style="margin:14px 0 4px"><span class="now" style="font-size:32px">${inr(sellingPrice(p))}</span>${offPct(p) ? `<s>${inr(p.originalPrice)}</s><span class="off">${offPct(p)}% off</span>` : ""}</div>
        <p class="muted" style="font-size:14px;margin:10px 0 0">${esc(p.description).slice(0, 180)}${p.description.length > 180 ? "…" : ""}</p>
        ${p.colours.length ? `<div class="opt-label">Colour <span class="sel" data-csel>${esc(colour)}</span></div>
        <div class="colour-opts">${p.colours.map((c, i) => `<button class="${i === 0 ? "on" : ""}" data-colour="${esc(c.name)}"><i style="background:${esc(c.hex)}"></i>${esc(c.name)}</button>`).join("")}</div>` : ""}
        <div class="opt-label">Size <span class="sel" data-ssel>${esc(size || "Select")}</span></div>
        <div class="size-opts">${p.sizes.map((s) => `<button class="${s === size ? "on" : ""}" data-size="${esc(s)}">${esc(s)}</button>`).join("")}</div>
        <div class="buy-row"><button class="btn" data-qadd ${p.stockQuantity <= 0 ? "disabled" : ""}>${p.stockQuantity <= 0 ? "Sold out" : "Add to bag"} <span class="arrow"></span></button></div>
        <a class="link-underline" href="/product/${esc(p.slug)}" style="display:inline-block;margin-top:18px">View full details</a>
      </div>
    </div>`, { width: 920 });
  m.addEventListener("click", (e) => {
    const c = e.target.closest("[data-colour]");
    const s = e.target.closest("[data-size]");
    if (c) { colour = c.dataset.colour; m.querySelectorAll("[data-colour]").forEach((b) => b.classList.toggle("on", b === c)); m.querySelector("[data-csel]").textContent = colour; }
    if (s) { size = s.dataset.size; m.querySelectorAll("[data-size]").forEach((b) => b.classList.toggle("on", b === s)); m.querySelector("[data-ssel]").textContent = size; }
    if (e.target.closest("[data-qadd]")) {
      if (!size) { const so = m.querySelector(".size-opts"); so.classList.remove("shake"); void so.offsetWidth; so.classList.add("shake"); toast("Please select a size", { type: "error" }); return; }
      try {
        addToCart(p.id, { size, colour, quantity: 1 });
        flyToCart(m.querySelector(".qv-img img"));
        closeModal();
        toast(`Added to bag · ${size}`, { image: p.images[0], action: { label: "View bag", href: "#bag" } });
      } catch (err) { toast(err.message, { type: "error" }); }
    }
  });
}

export const SIZE_CHART = [
  ["XS", 32, 26, 35], ["S", 34, 28, 37], ["M", 36, 30, 39], ["L", 38, 32, 41], ["XL", 40, 34, 43], ["XXL", 42, 36, 45],
];
export function sizeGuide() {
  openModal(`
    <div class="modal-head"><h3>Size Guide</h3></div>
    <div class="modal-body">
      <p class="muted" style="margin:0 0 16px;font-size:14px">All body measurements are in inches. If you're between sizes, choose the larger size for a relaxed fit.</p>
      <div class="table-wrap"><table class="table">
        <thead><tr><th>Size</th><th>Bust</th><th>Waist</th><th>Hip</th></tr></thead>
        <tbody>${SIZE_CHART.map((r) => `<tr><td><b>${r[0]}</b></td><td>${r[1]}"</td><td>${r[2]}"</td><td>${r[3]}"</td></tr>`).join("")}</tbody>
      </table></div>
      <div class="card" style="margin-top:18px;padding:18px;display:grid;gap:8px;font-size:13.5px">
        <b style="display:flex;gap:8px;align-items:center">${icon("ruler")} How to measure</b>
        <span><b>Bust:</b> around the fullest part of your bust, tape parallel to the floor.</span>
        <span><b>Waist:</b> around your natural waistline, the narrowest part of your torso.</span>
        <span><b>Hip:</b> around the fullest part of your hips.</span>
        <span class="muted">Sarees are 5.5 m drape with a 0.8 m unstitched blouse piece. Need help? <a class="accent" href="https://wa.me/${CONFIG.store.whatsapp}" target="_blank" rel="noopener">WhatsApp our stylist</a>.</span>
      </div>
    </div>`, { width: 620 });
}

// ---- orders ----
export const STATUS_LABEL = {
  pending: "Awaiting confirmation", confirmed: "Confirmed", packed: "Packed", shipped: "Shipped", delivered: "Delivered",
  cancelled: "Cancelled", rejected: "Not accepted", return_requested: "Return requested", returned: "Returned",
};
export const statusBadge = (s) => `<span class="status-badge st-${esc(s)}">${esc(STATUS_LABEL[s] || s)}</span>`;
const FLOW = ["pending", "confirmed", "packed", "shipped", "delivered"];
export function orderTimeline(order) {
  if (["cancelled", "rejected"].includes(order.status)) {
    const h = [...order.statusHistory].reverse().find((x) => x.status === order.status);
    return `<div class="form-error" style="margin:16px 0">${order.status === "cancelled" ? "This order was cancelled" : "This order could not be accepted"}${h && h.note ? ` — ${esc(h.note)}` : ""}. Any stock has been released.</div>`;
  }
  const idx = order.status === "return_requested" || order.status === "returned" ? 4 : FLOW.indexOf(order.status);
  const when = (s) => { const h = order.statusHistory.find((x) => x.status === s); return h ? new Date(h.at).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : ""; };
  const labels = ["Placed", "Confirmed", "Packed", "Shipped", "Delivered"];
  return `<div class="timeline">${FLOW.map((s, i) => `
    <div class="tl ${i <= idx ? "done" : ""} ${i === idx ? "cur" : ""}">
      <i>${i <= idx ? icon("check") : ""}</i><b>${labels[i]}</b>${when(s)}
    </div>`).join("")}</div>`;
}

export function emptyState({ iconName = "bag", title, text, cta = null }) {
  return `<div class="empty reveal"><div class="ic">${icon(iconName)}</div><h3>${esc(title)}</h3><p>${esc(text)}</p>${cta ? `<a class="btn" href="${esc(cta.href)}">${esc(cta.label)} <span class="arrow"></span></a>` : ""}</div>`;
}

export function crumbs(items) {
  return `<nav class="crumbs" aria-label="Breadcrumb">${items.map((it, i) =>
    (i ? `<span class="sep">/</span>` : "") + (it.href ? `<a href="${esc(it.href)}">${esc(it.label)}</a>` : `<span>${esc(it.label)}</span>`)).join("")}</nav>`;
}

export function pwField(name, label, { autocomplete = "current-password", placeholder = "", minlength = 6 } = {}) {
  return `<div class="field"><label for="f-${name}">${esc(label)}</label>
    <div class="pw-wrap"><input class="input" id="f-${name}" name="${name}" type="password" required minlength="${minlength}" autocomplete="${autocomplete}" placeholder="${esc(placeholder)}">
    <button type="button" data-pw aria-label="Show password">${icon("eye")}</button></div></div>`;
}
export function bindPw(root) {
  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-pw]");
    if (!b) return;
    const inp = b.parentElement.querySelector("input");
    const show = inp.type === "password";
    inp.type = show ? "text" : "password";
    b.innerHTML = icon(show ? "eyeOff" : "eye");
  });
}

export function formData(form) {
  const o = {};
  new FormData(form).forEach((v, k) => { o[k] = typeof v === "string" ? v.trim() : v; });
  return o;
}
export function setBusy(btn, busy) { if (!btn) return; btn.classList.toggle("loading", busy); btn.disabled = busy; }
export function showFormError(form, msg) {
  let el = form.querySelector(".form-error");
  if (!msg) { if (el) el.remove(); return; }
  if (!el) {
    el = document.createElement("div"); el.className = "form-error";
    const head = form.querySelector(":scope > .panel-head");
    if (head) head.after(el); else form.prepend(el);
  }
  el.style.marginBottom = "14px";
  el.textContent = msg;
  el.scrollIntoView({ block: "nearest", behavior: "smooth" });
}
export const isPhone = (v) => /^[6-9]\d{9}$/.test(String(v).replace(/\D/g, "").slice(-10));
export const isPincode = (v) => /^[1-9]\d{5}$/.test(String(v).trim());

export const INDIAN_STATES = ["Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka",
  "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab",
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"];

export function addressFields(a = {}) {
  return `
  <div class="form-grid">
    <div class="field"><label>Full name</label><input class="input" name="fullName" required value="${esc(a.fullName || "")}" autocomplete="name"></div>
    <div class="field"><label>Mobile number</label><input class="input" name="phone" required inputmode="tel" value="${esc(a.phone || "")}" autocomplete="tel" placeholder="10-digit mobile"></div>
    <div class="field full"><label>House / flat, building</label><input class="input" name="line1" required value="${esc(a.line1 || "")}" autocomplete="address-line1"></div>
    <div class="field full"><label>Street, area, landmark</label><input class="input" name="line2" value="${esc(a.line2 || "")}" autocomplete="address-line2"></div>
    <div class="field"><label>City</label><input class="input" name="city" required value="${esc(a.city || "")}" autocomplete="address-level2"></div>
    <div class="field"><label>PIN code</label><input class="input" name="pincode" required inputmode="numeric" maxlength="6" value="${esc(a.pincode || "")}" autocomplete="postal-code"></div>
    <div class="field"><label>State</label><select class="input" name="state" required><option value="">Select state</option>${INDIAN_STATES.map((s) => `<option ${a.state === s ? "selected" : ""}>${s}</option>`).join("")}</select></div>
    <div class="field"><label>Save as</label><select class="input" name="label">${["Home", "Work", "Other"].map((l) => `<option ${a.label === l ? "selected" : ""}>${l}</option>`).join("")}</select></div>
  </div>`;
}
export function validateAddress(a) {
  if (!a.fullName || !a.line1 || !a.city || !a.state) return "Please fill in all address fields.";
  if (!isPhone(a.phone)) return "Please enter a valid 10-digit Indian mobile number.";
  if (!isPincode(a.pincode)) return "Please enter a valid 6-digit PIN code.";
  return null;
}
export const addressText = (a) => a ? [a.line1, a.line2, `${a.city}${a.state ? ", " + a.state : ""} ${a.pincode || ""}`].filter(Boolean).map(esc).join("<br>") : "";

export const productThumb = (src) => esc(thumb(src) || "");
export { $ };
