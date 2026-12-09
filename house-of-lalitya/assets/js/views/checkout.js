import { CONFIG } from "../config.js";
import { api, sellingPrice } from "../api.js";
import {
  state, on, cartTotals, cartLines, setQty, removeLine, clearCart, applyCoupon, removeCoupon, activeProducts, checkoutDraft, loadCatalogue,
} from "../store.js";
import { esc, inr, icon, toast, confetti, thumb, waLink, initReveal } from "../ui.js";
import {
  crumbs, emptyState, productCard, bindCards, addressFields, validateAddress, addressText, formData, setBusy, showFormError, isPhone,
} from "../components.js";
import { navigate } from "../router.js";

const S = CONFIG.store;

function summaryHtml({ editable = true, compact = false } = {}) {
  const t = cartTotals();
  return `
    ${compact ? t.lines.map((l) => `
      <div class="mini-item"><div class="im"><img src="${esc(thumb(l.product.images[0]))}" alt=""><em>${l.quantity}</em></div>
        <div class="t">${esc(l.product.name)}<span>${[l.size, l.colour].filter(Boolean).map(esc).join(" · ")}</span></div><b>${inr(sellingPrice(l.product) * l.quantity)}</b></div>`).join("") : ""}
    ${editable ? (state.coupon
      ? `<div class="coupon-applied"><span>${icon("tag")} <b>${esc(state.coupon.code)}</b> applied — you save ${inr(t.discount)}</span><button class="link-underline" data-rmcoupon style="font-size:11px">Remove</button></div>`
      : `<form class="coupon-row" data-coupon><input class="input" name="code" placeholder="Promo code" aria-label="Promo code" autocomplete="off"><button class="btn btn-outline btn-sm" style="height:46px">Apply</button></form>
         <p class="muted" style="font-size:12px;margin:-6px 0 10px">Try <b>LALITYA10</b> for 10% off orders above ₹999</p>`) : ""}
    <div class="sum-row"><span>Bag total (MRP)</span><span>${inr(t.mrp)}</span></div>
    ${t.savings ? `<div class="sum-row disc"><span>Discount on MRP</span><span>−${inr(t.savings)}</span></div>` : ""}
    ${t.discount ? `<div class="sum-row disc"><span>Coupon (${esc(state.coupon.code)})</span><span>−${inr(t.discount)}</span></div>` : ""}
    <div class="sum-row"><span>Shipping</span><span>${t.shipping ? inr(t.shipping) : `<span style="color:var(--success)">Free</span>`}</span></div>
    <div class="sum-row total"><span>Total payable</span><span>${inr(t.total)}</span></div>
    <p class="muted" style="font-size:11.5px;margin:6px 0 0">Prices include GST (${S.gstPercent}%). Final amount is confirmed by our team when we accept your order.</p>`;
}

function bindCoupon(root, rerender) {
  root.addEventListener("submit", async (e) => {
    const f = e.target.closest("[data-coupon]");
    if (!f) return;
    e.preventDefault();
    const code = f.code.value.trim();
    if (!code) return;
    const btn = f.querySelector("button"); setBusy(btn, true);
    try { const c = await applyCoupon(code); toast(`${c.code} applied — you save ${inr(c.discount)}`, { type: "success" }); }
    catch (err) { toast(err.message, { type: "error" }); setBusy(btn, false); }
    rerender();
  });
  root.addEventListener("click", (e) => { if (e.target.closest("[data-rmcoupon]")) { removeCoupon(); rerender(); } });
}

// ===================== BAG PAGE =====================
export async function cartPage() {
  const draw = () => {
    const t = cartTotals();
    if (!t.lines.length) return emptyState({ iconName: "bag", title: "Your bag is empty", text: "Explore our handcrafted sarees, kurtis, dresses and evening couture to begin curating your look.", cta: { label: "Browse collection", href: "/shop" } });
    const left = Math.max(0, S.freeShippingThreshold - (t.subtotal - t.discount));
    return `<div class="checkout">
      <div class="card">
        <div class="ship-progress">${left > 0 ? `Add <b>${inr(left)}</b> more for complimentary shipping` : `<b>Your order ships free ✨</b>`}<div class="bar"><i style="width:${Math.min(100, ((t.subtotal - t.discount) / S.freeShippingThreshold) * 100)}%"></i></div></div>
        ${t.lines.map((l) => `
          <div class="line-item" style="grid-template-columns:110px 1fr auto">
            <a href="/product/${esc(l.product.slug)}"><img src="${esc(thumb(l.product.images[0]))}" alt="" style="width:110px;height:140px"></a>
            <div>
              <a class="n" href="/product/${esc(l.product.slug)}" style="font-size:21px">${esc(l.product.name)}</a>
              <div class="v">${[l.size && "Size " + l.size, l.colour].filter(Boolean).map(esc).join(" · ")}</div>
              <div class="price-row" style="margin-top:6px"><span class="now">${inr(sellingPrice(l.product))}</span>${l.product.originalPrice > sellingPrice(l.product) ? `<s>${inr(l.product.originalPrice)}</s>` : ""}</div>
              <div class="qty"><button data-dec="${esc(l.key)}" aria-label="Decrease">−</button><input value="${l.quantity}" readonly aria-label="Quantity"><button data-inc="${esc(l.key)}" aria-label="Increase">+</button></div>
            </div>
            <div class="right"><b>${inr(sellingPrice(l.product) * l.quantity)}</b><button class="rm" data-rm="${esc(l.key)}">Remove</button></div>
          </div>`).join("")}
      </div>
      <aside class="order-mini"><div class="card"><h3 class="card-title">Order summary</h3>${summaryHtml()}
        <a class="btn btn-block" href="/checkout" style="margin-top:18px">Proceed to checkout <span class="arrow"></span></a>
        <div class="assure" style="grid-template-columns:1fr 1fr 1fr"><div>${icon("shield")}Secure<br>checkout</div><div>${icon("refresh")}Easy<br>exchange</div><div>${icon("wallet")}Payment before<br>dispatch</div></div>
      </div></aside>
    </div>`;
  };
  const recs = activeProducts().filter((p) => p.isBestSeller && !cartLines().some((l) => l.productId === p.id)).slice(0, 8);
  return {
    title: "Your bag",
    html: `
    <section class="page-hero"><div class="container">
      ${crumbs([{ label: "Home", href: "/" }, { label: "Bag" }])}
      <h1 class="title-caps" style="font-size:clamp(36px,5vw,64px);margin:0 0 24px;line-height:1">Shopping bag</h1>
      <div data-bag>${draw()}</div>
    </div></section>
    ${recs.length ? `<section class="section" style="padding-top:20px"><div class="container"><div class="section-head"><div><span class="eyebrow">Bestsellers</span><h2 class="title-caps">You might also like</h2></div></div><div class="hscroll" data-cards>${recs.map((p) => productCard(p)).join("")}</div></div></section>` : ""}`,
    mount(root) {
      const box = root.querySelector("[data-bag]");
      const rerender = () => { box.innerHTML = draw(); };
      box.addEventListener("click", (e) => {
        const dec = e.target.closest("[data-dec]"), inc = e.target.closest("[data-inc]"), rm = e.target.closest("[data-rm]");
        const find = (k) => cartTotals().lines.find((x) => x.key === k);
        if (dec) { const l = find(dec.dataset.dec); if (l) l.quantity <= 1 ? removeLine(l.key) : setQty(l.key, l.quantity - 1); }
        if (inc) { const l = find(inc.dataset.inc); if (l) setQty(l.key, l.quantity + 1); }
        if (rm) removeLine(rm.dataset.rm);
      });
      bindCoupon(box, rerender);
      const off = on("cart", () => setTimeout(rerender, 30));
      const cards = root.querySelector("[data-cards]");
      const unbind = cards ? bindCards(cards) : null;
      return () => { off(); unbind && unbind(); };
    },
  };
}

// ===================== CHECKOUT =====================
export async function checkout() {
  if (!cartLines().length) {
    return { title: "Checkout", html: `<section class="section container">${emptyState({ iconName: "bag", title: "Your shopping bag is empty", text: "Add pieces from the collection before proceeding to checkout.", cta: { label: "Browse collection", href: "/shop" } })}</section>` };
  }
  if (!state.user) {
    return {
      title: "Checkout",
      html: `<section class="page-hero"><div class="container">
        ${crumbs([{ label: "Bag", href: "/cart" }, { label: "Checkout" }])}
        <div class="checkout">
          <div class="card center" style="padding:48px 28px">
            <div class="empty" style="padding:0"><div class="ic">${icon("lock")}</div><h3>Sign in to complete your order</h3>
            <p>We'll keep your bag safe. Signing in lets you track your order, save addresses and get updates on WhatsApp.</p></div>
            <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
              <a class="btn" href="/login?next=/checkout">Sign in <span class="arrow"></span></a>
              <a class="btn btn-outline" href="/register?next=/checkout">Create account</a>
            </div>
          </div>
          <aside class="order-mini"><div class="card"><h3 class="card-title">Your bag</h3>${summaryHtml({ editable: false, compact: true })}</div></aside>
        </div></div></section>`,
    };
  }

  let addresses = [];
  try { addresses = await api.listAddresses(); } catch { /* ignore */ }
  const draft = checkoutDraft.get();
  const u = state.user;
  const ctx = {
    step: 1,
    contact: { name: draft.name || u.fullName || "", phone: draft.phone || u.phone || "", email: u.email },
    addressId: (addresses.find((a) => a.isDefault) || addresses[0] || {}).id || "new",
    newAddress: draft.address || { fullName: u.fullName, phone: u.phone },
    saveAddress: true,
    note: "",
  };

  const stepsBar = () => `<div class="steps">${["Details", "Delivery", "Review"].map((s, i) => `<div class="s ${ctx.step > i + 1 ? "done" : ""} ${ctx.step === i + 1 ? "on" : ""}"><i></i>${i + 1}. ${s}</div>`).join("")}</div>`;
  const chosenAddress = () => ctx.addressId === "new" ? ctx.newAddress : addresses.find((a) => a.id === ctx.addressId);

  const stepHtml = () => {
    if (ctx.step === 1) return `
      <form class="card" data-step1 novalidate>
        <h3 class="card-title">Your details</h3>
        <div class="form-grid">
          <div class="field"><label>Full name</label><input class="input" name="name" required value="${esc(ctx.contact.name)}" autocomplete="name"></div>
          <div class="field"><label>Mobile number</label><input class="input" name="phone" required inputmode="tel" value="${esc(ctx.contact.phone)}" placeholder="10-digit mobile" autocomplete="tel"><span class="hint">We'll call or WhatsApp to confirm your order.</span></div>
          <div class="field full"><label>Email</label><input class="input" name="email" type="email" value="${esc(ctx.contact.email)}" readonly></div>
        </div>
        <button class="btn" style="margin-top:22px">Continue to delivery <span class="arrow"></span></button>
      </form>`;
    if (ctx.step === 2) return `
      <form class="card" data-step2 novalidate>
        <h3 class="card-title">Delivery address</h3>
        ${addresses.length ? `<div class="addr-opts">${addresses.map((a) => `
          <button type="button" class="addr-opt ${ctx.addressId === a.id ? "on" : ""}" data-addr="${a.id}">${a.isDefault ? `<span class="tag">Default</span>` : ""}<b>${esc(a.label)} · ${esc(a.fullName)}</b>${addressText(a)}<br><span class="muted">${esc(a.phone)}</span></button>`).join("")}
          <button type="button" class="addr-opt ${ctx.addressId === "new" ? "on" : ""}" data-addr="new" style="display:grid;place-items:center;text-align:center">${icon("plus")}<b>Add new address</b></button></div>` : ""}
        <div data-newaddr ${ctx.addressId === "new" ? "" : "hidden"}>
          ${addressFields(ctx.newAddress)}
          <label class="switch" style="margin-top:16px"><input type="checkbox" name="save" ${ctx.saveAddress ? "checked" : ""}> Save this address to my profile</label>
        </div>
        <div style="display:flex;gap:10px;margin-top:22px;flex-wrap:wrap"><button type="button" class="btn btn-outline" data-back>Back</button><button class="btn">Review order <span class="arrow"></span></button></div>
      </form>`;
    const a = chosenAddress();
    return `
      <div class="card">
        <h3 class="card-title">Review &amp; place order</h3>
        <div class="form-grid" style="margin-bottom:18px">
          <div><b style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)">Contact</b><p style="margin:6px 0 0">${esc(ctx.contact.name)}<br>${esc(ctx.contact.phone)}<br>${esc(ctx.contact.email)}</p><button class="link-underline" data-goto="1" style="font-size:11px;margin-top:8px">Edit</button></div>
          <div><b style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)">Deliver to</b><p style="margin:6px 0 0">${esc(a.fullName)}<br>${addressText(a)}<br>${esc(a.phone)}</p><button class="link-underline" data-goto="2" style="font-size:11px;margin-top:8px">Edit</button></div>
        </div>
        <b style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)">Payment</b>
        <div class="pay-opt" style="margin:10px 0 18px"><i>${icon("wallet")}</i><div><b>Payment arranged personally by our team</b><div class="muted" style="font-size:13px">Our team will contact you by phone or WhatsApp before dispatch to confirm and arrange payment for your order.</div></div></div>
        <div class="field"><label>Note for our atelier (optional)</label><textarea class="textarea" data-note maxlength="500" placeholder="Gift wrap, delivery timing, fall & pico for saree…" style="min-height:80px">${esc(ctx.note)}</textarea></div>
        <div style="display:flex;gap:10px;margin-top:22px;flex-wrap:wrap"><button type="button" class="btn btn-outline" data-goto="2">Back</button><button class="btn btn-rose" data-place style="flex:1">Place order · ${inr(cartTotals().total)} <span class="arrow"></span></button></div>
        <p class="muted" style="font-size:12px;margin:14px 0 0">By placing this order you agree to our <a class="accent" href="/terms">terms</a> and <a class="accent" href="/shipping-returns">exchange policy</a>.</p>
      </div>`;
  };

  const html = `
  <section class="page-hero"><div class="container">
    ${crumbs([{ label: "Bag", href: "/cart" }, { label: "Checkout" }])}
    <div class="section-head" style="margin-bottom:20px"><div><span class="eyebrow">${icon("lock")} Secure checkout</span><h1 class="title-caps" style="font-size:clamp(34px,4.5vw,58px);margin:8px 0 0;line-height:1">Complete your order</h1></div></div>
    <div class="checkout">
      <div data-flow>${stepsBar()}${stepHtml()}</div>
      <aside class="order-mini"><div class="card" data-summary><h3 class="card-title">Order summary <a href="/cart" class="link-underline" style="font-size:11px;font-family:var(--sans)">Edit bag</a></h3>${summaryHtml({ compact: true })}</div></aside>
    </div>
  </div></section>`;

  return {
    title: "Checkout",
    html,
    mount(root) {
      const flow = root.querySelector("[data-flow]");
      const summary = root.querySelector("[data-summary]");
      const redraw = () => { flow.innerHTML = stepsBar() + stepHtml(); flow.scrollIntoView({ behavior: "smooth", block: "start" }); };
      const redrawSummary = () => { summary.innerHTML = `<h3 class="card-title">Order summary <a href="/cart" class="link-underline" style="font-size:11px;font-family:var(--sans)">Edit bag</a></h3>${summaryHtml({ compact: true })}`; };
      bindCoupon(summary, redrawSummary);
      const off = on("cart", () => setTimeout(() => { redrawSummary(); if (ctx.step === 3) { const b = flow.querySelector("[data-place]"); if (b) b.innerHTML = `Place order · ${inr(cartTotals().total)} <span class="arrow"></span>`; } }, 40));

      flow.addEventListener("submit", (e) => {
        e.preventDefault();
        const form = e.target;
        if (form.matches("[data-step1]")) {
          const d = formData(form);
          if (!d.name) return showFormError(form, "Please enter your name.");
          if (!isPhone(d.phone)) return showFormError(form, "Please enter a valid 10-digit Indian mobile number.");
          ctx.contact = { ...ctx.contact, name: d.name, phone: d.phone };
          checkoutDraft.set({ ...checkoutDraft.get(), name: d.name, phone: d.phone });
          if (!ctx.newAddress.fullName) ctx.newAddress.fullName = d.name;
          if (!ctx.newAddress.phone) ctx.newAddress.phone = d.phone;
          ctx.step = 2; redraw();
        } else if (form.matches("[data-step2]")) {
          if (ctx.addressId === "new") {
            const d = formData(form);
            ctx.saveAddress = !!form.querySelector("[name=save]").checked;
            const a = { label: d.label, fullName: d.fullName, phone: d.phone, line1: d.line1, line2: d.line2, city: d.city, state: d.state, pincode: d.pincode, country: "India" };
            const err = validateAddress(a);
            if (err) return showFormError(form, err);
            ctx.newAddress = a;
            checkoutDraft.set({ ...checkoutDraft.get(), address: a });
          }
          ctx.step = 3; redraw();
        }
      });
      flow.addEventListener("click", async (e) => {
        const t = e.target;
        const ad = t.closest("[data-addr]");
        if (ad) {
          ctx.addressId = ad.dataset.addr;
          flow.querySelectorAll("[data-addr]").forEach((b) => b.classList.toggle("on", b === ad));
          flow.querySelector("[data-newaddr]").hidden = ctx.addressId !== "new";
        }
        if (t.closest("[data-back]")) { ctx.step = 1; redraw(); }
        const g = t.closest("[data-goto]"); if (g) { const n = flow.querySelector("[data-note]"); if (n) ctx.note = n.value; ctx.step = Number(g.dataset.goto); redraw(); }
        const place = t.closest("[data-place]");
        if (place) {
          ctx.note = flow.querySelector("[data-note]").value.trim();
          setBusy(place, true);
          const a = chosenAddress();
          try {
            if (ctx.addressId === "new" && ctx.saveAddress) {
              try { await api.saveAddress({ ...a, isDefault: !addresses.length }); } catch { /* non-blocking */ }
            }
            const res = await api.placeOrder({
              items: cartLines().map((l) => ({ productId: l.productId, quantity: l.quantity, size: l.size, colour: l.colour })),
              contact: ctx.contact,
              address: { fullName: a.fullName, phone: a.phone, line1: a.line1, line2: a.line2 || "", city: a.city, state: a.state, pincode: a.pincode, country: a.country || "India" },
              coupon: state.coupon ? state.coupon.code : null,
              note: ctx.note,
            });
            clearCart();
            checkoutDraft.clear();
            loadCatalogue().catch(() => {}); // refresh stock counts
            navigate(`/order-success/${res.id}`);
          } catch (err) {
            setBusy(place, false);
            toast(err.message, { type: "error", timeout: 6000 });
          }
        }
      });
      return () => off();
    },
  };
}

// ===================== SUCCESS =====================
export async function success({ params }) {
  if (!state.user) return { redirect: "/login" };
  let order = null;
  try { order = await api.getOrder(params.id); } catch { /* ignore */ }
  if (!order) return { title: "Order", html: `<section class="section container">${emptyState({ iconName: "package", title: "Order not found", text: "We couldn't find this order on your account.", cta: { label: "My orders", href: "/account/orders" } })}</section>` };
  return {
    title: "Order placed",
    html: `
    <section class="section container" style="max-width:860px">
      <div class="success-hero">
        <div class="success-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg></div>
        <span class="eyebrow">Thank you, ${esc(order.customerName.split(" ")[0])}</span>
        <h1 class="h1" style="margin:12px 0 10px">Your order request is in!</h1>
        <p class="lead" style="margin:0 auto">Order <b class="wine">#${esc(order.orderNumber)}</b> has been received. Our team will review and confirm it shortly — you'll see the status update in your account.</p>
      </div>
      <div class="card" style="margin-top:20px">
        <h3 class="card-title">What happens next</h3>
        <div class="story-points" style="grid-template-columns:repeat(3,1fr);margin:0">
          <div><b>1. Confirmation</b><span>We verify stock &amp; call/WhatsApp you on ${esc(order.customerPhone)}.</span></div>
          <div><b>2. Dispatch</b><span>Your pieces are quality-checked, packed &amp; shipped within 24–48 hrs.</span></div>
          <div><b>3. Payment &amp; delivery</b><span>Our team will contact you by phone/WhatsApp before dispatch to arrange payment.</span></div>
        </div>
      </div>
      <div class="card">
        <h3 class="card-title">Order summary <span class="status-badge st-pending">Awaiting confirmation</span></h3>
        ${order.items.map((i) => `<div class="mini-item"><div class="im"><img src="${esc(thumb(i.productImage))}" alt=""><em>${i.quantity}</em></div><div class="t">${esc(i.productName)}<span>${[i.size, i.colour].filter(Boolean).map(esc).join(" · ")}</span></div><b>${inr(i.lineTotal)}</b></div>`).join("")}
        <div style="margin-top:12px">
          <div class="sum-row"><span>Subtotal</span><span>${inr(order.subtotal)}</span></div>
          ${order.discount ? `<div class="sum-row disc"><span>Coupon ${esc(order.couponCode || "")}</span><span>−${inr(order.discount)}</span></div>` : ""}
          <div class="sum-row"><span>Shipping</span><span>${order.shippingFee ? inr(order.shippingFee) : "Free"}</span></div>
          <div class="sum-row total"><span>Total</span><span>${inr(order.total)}</span></div>
        </div>
      </div>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:26px">
        <a class="btn" href="/account/orders/${esc(order.id)}">Track order <span class="arrow"></span></a>
        <a class="btn btn-outline" href="/shop">Continue shopping</a>
        <a class="btn btn-ghost" target="_blank" rel="noopener" href="${waLink(`Hi! I just placed order #${order.orderNumber}.`)}">WhatsApp us</a>
      </div>
    </section>`,
    mount() { setTimeout(() => confetti(), 300); },
  };
}
