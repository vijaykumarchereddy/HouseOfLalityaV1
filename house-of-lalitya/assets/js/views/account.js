import { CONFIG } from "../config.js";
import { api } from "../api.js";
import { state, refreshUser, productById, addToCart, loadCatalogue } from "../store.js";
import { esc, inr, icon, toast, fmtDate, fmtDateTime, initials, confirmDialog, openModal, closeModal, thumb, waLink } from "../ui.js";
import {
  crumbs, emptyState, statusBadge, orderTimeline, addressFields, validateAddress, addressText, formData, setBusy, showFormError,
  pwField, bindPw, isPhone, STATUS_LABEL,
} from "../components.js";
import { navigate, currentUrl } from "../router.js";

const S = CONFIG.store;
const TABS = [["orders", "My orders", "package"], ["profile", "Profile", "user"], ["addresses", "Addresses", "pin"], ["security", "Password", "lock"]];
const RETURN_REASONS = ["Need a different size", "Colour differed from photos", "Ordered by mistake", "Quality or stitching concern", "Other"];

function layout(tab, inner) {
  const u = state.user;
  return `
  <section class="page-hero"><div class="container">
    ${crumbs([{ label: "Home", href: "/" }, { label: "My account" }])}
    <h1 class="title-caps" style="font-size:clamp(34px,4.5vw,58px);margin:0 0 24px;line-height:1">My atelier account</h1>
    <div class="account">
      <nav class="acc-nav" aria-label="Account">
        <div class="who"><i>${esc(initials(u.fullName || u.email))}</i><div><b>${esc(u.fullName || "Welcome")}</b><span>${esc(u.email)}</span></div></div>
        ${TABS.map(([k, l, ic]) => `<a href="/account/${k}" class="${tab === k ? "on" : ""}">${icon(ic)} ${l}</a>`).join("")}
        <a href="/wishlist">${icon("heart")} Wishlist</a>
        ${u.role === "admin" ? `<a href="/admin">${icon("settings")} Admin panel</a>` : ""}
        <button data-signout>${icon("logout")} Sign out</button>
      </nav>
      <div data-pane>${inner}</div>
    </div>
  </div></section>`;
}

function bindSignout(root) {
  root.querySelector("[data-signout]").addEventListener("click", async () => {
    await api.signOut();
    await refreshUser();
    toast("You've been signed out");
    navigate("/", { replace: true });
  });
}

function orderCard(o) {
  return `
  <article class="order-card">
    <div class="order-head">
      <div>Order<b>#${esc(o.orderNumber)}</b></div>
      <div>Placed on<b>${fmtDate(o.createdAt)}</b></div>
      <div>Total<b>${inr(o.total)}</b></div>
      <div class="status">${statusBadge(o.status)}</div>
    </div>
    <div class="order-body">
      <div class="order-items">${o.items.map((i) => `<img src="${esc(thumb(i.productImage))}" alt="${esc(i.productName)}" title="${esc(i.productName)}">`).join("")}</div>
      ${orderTimeline(o)}
      <div class="order-actions">
        <a class="btn btn-sm" href="/account/orders/${esc(o.id)}">View details</a>
        ${["pending", "confirmed"].includes(o.status) ? `<button class="btn btn-outline btn-sm" data-cancel="${esc(o.id)}">Cancel order</button>` : ""}
        ${o.status === "delivered" ? `<button class="btn btn-outline btn-sm" data-return="${esc(o.id)}">Request exchange / return</button>` : ""}
        ${!["cancelled", "rejected", "pending"].includes(o.status) ? `<a class="btn btn-ghost btn-sm" href="/invoice/${esc(o.id)}">${icon("printer")} Invoice</a>` : ""}
      </div>
    </div>
  </article>`;
}

async function bindOrderActions(root, reload) {
  root.addEventListener("click", async (e) => {
    const c = e.target.closest("[data-cancel]");
    const r = e.target.closest("[data-return]");
    const ra = e.target.closest("[data-reorder]");
    if (c) {
      const reason = await confirmDialog("Cancel this order?", "Your items will be released back to stock. This can't be undone.", { okLabel: "Yes, cancel order", danger: true, input: { label: "Reason (optional)", placeholder: "Changed my mind, ordered wrong size…" } });
      if (reason === null) return;
      try { await api.cancelOrder(c.dataset.cancel, reason || "Cancelled by customer"); toast("Order cancelled", { type: "success" }); loadCatalogue().catch(() => {}); reload(); }
      catch (err) { toast(err.message, { type: "error" }); }
    }
    if (r) {
      const reason = await confirmDialog("Request an exchange or return", `Exchanges are accepted within ${S.returnDays} days of delivery for unworn pieces with tags intact.`, { okLabel: "Submit request", input: { label: "Reason", options: RETURN_REASONS } });
      if (reason === null) return;
      try { await api.requestReturn(r.dataset.return, reason); toast("Request received — we'll contact you within 24 hours", { type: "success" }); reload(); }
      catch (err) { toast(err.message, { type: "error" }); }
    }
    if (ra) {
      const o = JSON.parse(decodeURIComponent(ra.dataset.reorder));
      let n = 0;
      o.forEach((i) => { const p = productById(i.productId); if (p && p.isActive && p.stockQuantity > 0) { try { addToCart(p.id, { size: i.size, colour: i.colour, quantity: i.quantity }); n++; } catch { /* skip */ } } });
      toast(n ? `${n} item${n > 1 ? "s" : ""} added to your bag` : "These pieces are no longer available", { type: n ? "success" : "error", action: n ? { label: "View bag", href: "#bag" } : null });
    }
  });
}

export async function account({ params }) {
  if (!state.user) return { redirect: `/login?next=${encodeURIComponent(currentUrl().pathname)}` };
  const tab = TABS.some(([k]) => k === params.tab) ? params.tab : "orders";

  if (tab === "orders") {
    const draw = async () => {
      let orders = [];
      try { orders = await api.myOrders(); } catch (e) { return `<div class="form-error">${esc(e.message)}</div>`; }
      return orders.length ? orders.map(orderCard).join("")
        : `<div class="card">${emptyState({ iconName: "package", title: "No orders yet", text: "Once you place an order, its tracking timeline will appear here.", cta: { label: "Start shopping", href: "/shop" } })}</div>`;
    };
    return {
      title: "My orders",
      html: layout(tab, await draw()),
      mount(root) {
        bindSignout(root);
        const pane = root.querySelector("[data-pane]");
        bindOrderActions(pane, async () => { pane.innerHTML = await draw(); });
      },
    };
  }

  if (tab === "profile") {
    const u = state.user;
    return {
      title: "Profile",
      html: layout(tab, `
        <form class="card" data-form>
          <h3 class="card-title">Profile details</h3>
          <div class="form-grid">
            <div class="field"><label>Full name</label><input class="input" name="fullName" required value="${esc(u.fullName)}"></div>
            <div class="field"><label>Mobile number</label><input class="input" name="phone" inputmode="tel" value="${esc(u.phone)}"></div>
            <div class="field full"><label>Email</label><input class="input" value="${esc(u.email)}" readonly><span class="hint">Contact us to change your login email.</span></div>
          </div>
          <button class="btn" style="margin-top:20px">Save profile</button>
        </form>`),
      mount(root) {
        bindSignout(root);
        const form = root.querySelector("[data-form]");
        form.addEventListener("submit", async (e) => {
          e.preventDefault();
          const d = formData(form);
          if (!d.fullName) return showFormError(form, "Please enter your name.");
          if (d.phone && !isPhone(d.phone)) return showFormError(form, "Please enter a valid 10-digit mobile number.");
          const btn = form.querySelector(".btn"); setBusy(btn, true); showFormError(form, null);
          try { await api.updateProfile({ fullName: d.fullName, phone: d.phone }); await refreshUser(); toast("Profile saved", { type: "success" }); }
          catch (err) { showFormError(form, err.message); }
          setBusy(btn, false);
        });
      },
    };
  }

  if (tab === "addresses") {
    const draw = async () => {
      const list = await api.listAddresses();
      return `<div class="card"><h3 class="card-title">Saved addresses <button class="btn btn-sm" data-addaddr>${icon("plus")} Add address</button></h3>
        ${list.length ? `<div class="addr-opts">${list.map((a) => `
          <div class="addr-opt" style="cursor:default">${a.isDefault ? `<span class="tag">Default</span>` : ""}<b>${esc(a.label)} · ${esc(a.fullName)}</b>${addressText(a)}<br><span class="muted">${esc(a.phone)}</span>
            <div style="display:flex;gap:12px;margin-top:12px;font-size:12px;font-weight:600">
              <button class="accent" data-editaddr='${esc(JSON.stringify(a))}'>Edit</button>
              ${!a.isDefault ? `<button data-defaddr='${esc(JSON.stringify(a))}'>Make default</button>` : ""}
              <button style="color:var(--danger)" data-deladdr="${esc(a.id)}">Delete</button>
            </div></div>`).join("")}</div>`
        : `<p class="muted">No saved addresses yet. Add one for faster checkout.</p>`}</div>`;
    };
    return {
      title: "Addresses",
      html: layout(tab, await draw()),
      mount(root) {
        bindSignout(root);
        const pane = root.querySelector("[data-pane]");
        const reload = async () => { pane.innerHTML = await draw(); };
        const editor = (a = {}) => {
          const m = openModal(`<div class="modal-head"><h3>${a.id ? "Edit" : "Add"} address</h3></div><form class="modal-body" data-af>${addressFields(a)}
            <label class="switch" style="margin-top:16px"><input type="checkbox" name="isDefault" ${a.isDefault ? "checked" : ""}> Set as default</label>
            <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:20px"><button type="button" class="btn btn-outline btn-sm" data-close>Cancel</button><button class="btn btn-sm">Save address</button></div></form>`, { width: 640 });
          const f = m.querySelector("[data-af]");
          f.addEventListener("submit", async (e) => {
            e.preventDefault();
            const d = formData(f);
            const addr = { id: a.id, label: d.label, fullName: d.fullName, phone: d.phone, line1: d.line1, line2: d.line2, city: d.city, state: d.state, pincode: d.pincode, country: "India", isDefault: f.isDefault.checked };
            const err = validateAddress(addr); if (err) return showFormError(f, err);
            const btn = f.querySelector(".btn:not(.btn-outline)"); setBusy(btn, true);
            try { await api.saveAddress(addr); closeModal(); toast("Address saved", { type: "success" }); reload(); }
            catch (er) { showFormError(f, er.message); setBusy(btn, false); }
          });
        };
        pane.addEventListener("click", async (e) => {
          if (e.target.closest("[data-addaddr]")) editor();
          const ed = e.target.closest("[data-editaddr]"); if (ed) editor(JSON.parse(ed.dataset.editaddr));
          const df = e.target.closest("[data-defaddr]");
          if (df) { try { await api.saveAddress({ ...JSON.parse(df.dataset.defaddr), isDefault: true }); reload(); } catch (er) { toast(er.message, { type: "error" }); } }
          const dl = e.target.closest("[data-deladdr]");
          if (dl && await confirmDialog("Delete address?", "This address will be removed from your profile.", { okLabel: "Delete", danger: true })) {
            try { await api.deleteAddress(dl.dataset.deladdr); reload(); } catch (er) { toast(er.message, { type: "error" }); }
          }
        });
      },
    };
  }

  // security
  return {
    title: "Change password",
    html: layout(tab, `
      <form class="card" data-form style="max-width:560px">
        <h3 class="card-title">Change password</h3>
        <div style="display:grid;gap:14px">
          ${pwField("current", "Current password")}
          ${pwField("password", "New password (min 8 characters)", { autocomplete: "new-password", minlength: 8 })}
          ${pwField("confirm", "Confirm new password", { autocomplete: "new-password", minlength: 8 })}
        </div>
        <button class="btn" style="margin-top:20px">Update password</button>
      </form>`),
    mount(root) {
      bindSignout(root); bindPw(root);
      const form = root.querySelector("[data-form]");
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const d = formData(form);
        if ((d.password || "").length < 8) return showFormError(form, "New password must be at least 8 characters.");
        if (d.password !== d.confirm) return showFormError(form, "Passwords don't match.");
        const btn = form.querySelector(".btn"); setBusy(btn, true); showFormError(form, null);
        try { await api.changePassword(d.current, d.password); form.reset(); toast("Password updated", { type: "success" }); }
        catch (err) { showFormError(form, err.message); }
        setBusy(btn, false);
      });
    },
  };
}

export async function orderDetail({ params }) {
  if (!state.user) return { redirect: `/login?next=${encodeURIComponent(currentUrl().pathname)}` };
  const load = () => api.getOrder(params.id);
  let o = await load();
  if (!o) return { title: "Order", html: layout("orders", `<div class="card">${emptyState({ iconName: "package", title: "Order not found", text: "We couldn't find this order on your account.", cta: { label: "All orders", href: "/account/orders" } })}</div>`), mount: bindSignout };
  const draw = (o) => {
    const a = o.shippingAddress || {};
    return `
    <a href="/account/orders" class="link-underline" style="font-size:11px">← All orders</a>
    <div class="card" style="margin-top:16px">
      <div class="card-title" style="flex-wrap:wrap"><span>Order #${esc(o.orderNumber)}</span>${statusBadge(o.status)}</div>
      <p class="muted" style="margin:-8px 0 0;font-size:13px">Placed ${fmtDateTime(o.createdAt)} · Payment arranged by our team before dispatch</p>
      ${orderTimeline(o)}
      ${o.status === "pending" ? `<div class="form-ok" style="background:#FFF4E0;color:#9A6212">Our team is reviewing your order and will confirm it shortly by phone/WhatsApp.</div>` : ""}
      ${o.status === "return_requested" ? `<div class="form-ok" style="background:#FDF0E6;color:#B5651D">Return/exchange requested: ${esc(o.returnReason)}. We'll be in touch within 24 hours.</div>` : ""}
      <div class="order-actions">
        ${["pending", "confirmed"].includes(o.status) ? `<button class="btn btn-outline btn-sm" data-cancel="${esc(o.id)}">Cancel order</button>` : ""}
        ${o.status === "delivered" ? `<button class="btn btn-outline btn-sm" data-return="${esc(o.id)}">Request exchange / return</button>` : ""}
        ${!["cancelled", "rejected", "pending"].includes(o.status) ? `<a class="btn btn-ghost btn-sm" href="/invoice/${esc(o.id)}">${icon("printer")} Invoice</a>` : ""}
        <button class="btn btn-ghost btn-sm" data-reorder="${encodeURIComponent(JSON.stringify(o.items))}">${icon("refresh")} Buy again</button>
        <a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="${waLink(`Hi! I have a question about my order #${o.orderNumber}.`, "919346421486")}">Need help?</a>
      </div>
    </div>
    <div class="card">
      <h3 class="card-title">Items</h3>
      ${o.items.map((i) => `<div class="mini-item"><div class="im"><img src="${esc(thumb(i.productImage))}" alt=""><em>${i.quantity}</em></div><div class="t">${esc(i.productName)}<span>${[i.size, i.colour].filter(Boolean).map(esc).join(" · ")} · ${inr(i.unitPrice)} each</span></div><b>${inr(i.lineTotal)}</b></div>`).join("")}
      <div style="margin-top:14px;max-width:380px;margin-left:auto">
        <div class="sum-row"><span>Subtotal</span><span>${inr(o.subtotal)}</span></div>
        ${o.discount ? `<div class="sum-row disc"><span>Coupon ${esc(o.couponCode || "")}</span><span>−${inr(o.discount)}</span></div>` : ""}
        <div class="sum-row"><span>Shipping</span><span>${o.shippingFee ? inr(o.shippingFee) : "Free"}</span></div>
        <div class="sum-row total"><span>Total</span><span>${inr(o.total)}</span></div>
      </div>
    </div>
    <div class="card form-grid">
      <div><h3 class="card-title" style="font-size:20px">Delivery address</h3><p style="margin:0">${esc(a.fullName)}<br>${addressText(a)}<br>${esc(a.phone)}</p></div>
      <div><h3 class="card-title" style="font-size:20px">Status history</h3><div class="history">${[...o.statusHistory].reverse().map((h) => `<div><span><b>${esc(STATUS_LABEL[h.status] || h.status)}</b> · <span class="muted">${fmtDateTime(h.at)}</span>${h.note ? `<br><span class="muted">${esc(h.note)}</span>` : ""}</span></div>`).join("")}</div></div>
    </div>`;
  };
  return {
    title: `Order ${o.orderNumber}`,
    html: layout("orders", draw(o)),
    mount(root) {
      bindSignout(root);
      const pane = root.querySelector("[data-pane]");
      bindOrderActions(pane, async () => { o = await load(); pane.innerHTML = draw(o); });
    },
  };
}

export async function invoice({ params }) {
  if (!state.user) return { redirect: `/login?next=${encodeURIComponent(currentUrl().pathname)}` };
  const o = await api.getOrder(params.id);
  if (!o) return { redirect: "/account/orders" };
  const a = o.shippingAddress || {};
  const gst = o.total - o.total / (1 + S.gstPercent / 100);
  return {
    title: `Invoice ${o.orderNumber}`,
    html: `
    <section class="section-sm container">
      <div class="no-print" style="display:flex;gap:10px;justify-content:space-between;flex-wrap:wrap;max-width:860px;margin:0 auto 18px">
        <a href="${state.user.role === "admin" ? `/admin/orders/${esc(o.id)}` : `/account/orders/${esc(o.id)}`}" class="link-underline" style="font-size:11px">← Back to order</a>
        <button class="btn btn-sm" onclick="window.print()">${icon("printer")} Print / Save PDF</button>
      </div>
      <div class="invoice">
        <div class="head">
          <div style="display:flex;gap:16px;align-items:center"><img src="/assets/img/logo-192.png" alt=""><div><b style="font-family:var(--serif);font-size:26px;color:var(--wine)">${esc(S.name)}</b><div class="muted" style="font-size:12px;max-width:300px">${esc(S.address)}<br>GSTIN: ${esc(S.gstin)} · ${esc(S.phone)}</div></div></div>
          <div style="text-align:right"><b style="font-family:var(--serif);font-size:30px">Tax Invoice</b><div style="font-size:13px">Invoice # INV-${esc(o.orderNumber)}<br>Order date: ${fmtDate(o.createdAt)}<br>Payment: Arranged by phone/WhatsApp before dispatch</div></div>
        </div>
        <div class="form-grid" style="font-size:13.5px">
          <div><b>Billed / shipped to</b><br>${esc(a.fullName || o.customerName)}<br>${addressText(a)}<br>${esc(a.phone || o.customerPhone)} · ${esc(o.customerEmail)}</div>
          <div style="text-align:right"><b>Status</b><br>${esc(STATUS_LABEL[o.status] || o.status)}</div>
        </div>
        <table>
          <thead><tr><th>#</th><th>Product</th><th>Size / colour</th><th class="r">Qty</th><th class="r">Unit price</th><th class="r">Total</th></tr></thead>
          <tbody>${o.items.map((i, n) => `<tr><td>${n + 1}</td><td>${esc(i.productName)}<br><span class="muted" style="font-size:11px">${esc(i.sku || "")}</span></td><td>${[i.size, i.colour].filter(Boolean).map(esc).join(" / ")}</td><td class="r">${i.quantity}</td><td class="r">${inr(i.unitPrice)}</td><td class="r">${inr(i.lineTotal)}</td></tr>`).join("")}</tbody>
        </table>
        <div style="max-width:320px;margin-left:auto;font-size:14px">
          <div class="sum-row"><span>Subtotal</span><span>${inr(o.subtotal)}</span></div>
          ${o.discount ? `<div class="sum-row"><span>Discount (${esc(o.couponCode || "")})</span><span>−${inr(o.discount)}</span></div>` : ""}
          <div class="sum-row"><span>Shipping</span><span>${inr(o.shippingFee)}</span></div>
          <div class="sum-row"><span>Included GST (${S.gstPercent}%)</span><span>${inr(gst)}</span></div>
          <div class="sum-row total"><span>Grand total</span><span>${inr(o.total)}</span></div>
        </div>
        <p class="muted" style="font-size:11.5px;margin-top:30px;text-align:center">Thank you for shopping with ${esc(S.name)}. This is a computer-generated invoice.</p>
      </div>
    </section>`,
  };
}
