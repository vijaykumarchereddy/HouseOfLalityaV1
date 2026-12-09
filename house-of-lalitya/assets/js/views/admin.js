// ADMIN PANEL — orders (accept / reject / fulfil), products + image upload, categories, collections, customers, coupons, reports.
import { CONFIG } from "../config.js";
import { api, MODE, sellingPrice } from "../api.js";
import { state, refreshUser, loadCatalogue, categoryById, collectionById, loadWishlist } from "../store.js";
import {
  esc, inr, icon, toast, fmtDate, fmtDateTime, slugify, confirmDialog, openModal, closeModal, compressImage, thumb, waLink, downloadCSV,
  debounce, initials, $,
} from "../ui.js";
import { statusBadge, STATUS_LABEL, formData, setBusy, showFormError, pwField, bindPw, addressText } from "../components.js";
import { navigate, currentUrl, setUrl } from "../router.js";

const S = CONFIG.store;
const NAV = [
  ["", "Dashboard", "chart"], ["orders", "Orders", "package"], ["products", "Products", "box"], ["categories", "Categories", "grid"],
  ["collections", "Collections", "layers"], ["customers", "Customers", "users"], ["admins", "Admins", "shield"], ["coupons", "Coupons", "ticket"], ["reports", "Reports", "download"],
];
const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "Free Size"];
const OCCASIONS = ["Wedding", "Festive", "Office", "Everyday", "Brunch", "Evening", "Vacation", "Lounge"];
const NEXT = {
  pending: [["confirmed", "Accept order", "btn-rose"], ["rejected", "Reject", "btn-outline"]],
  confirmed: [["packed", "Mark packed", ""], ["cancelled", "Cancel", "btn-outline"]],
  packed: [["shipped", "Mark shipped", ""], ["cancelled", "Cancel", "btn-outline"]],
  shipped: [["delivered", "Mark delivered", ""]],
  return_requested: [["returned", "Mark returned", ""], ["delivered", "Decline return", "btn-outline"]],
};
const isRevenue = (o) => !["cancelled", "rejected", "returned", "pending"].includes(o.status);

// ---------- live order notifications ----------
let liveOff = null;
function ding() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [880, 1320].forEach((f, i) => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.frequency.value = f; o.type = "sine"; o.connect(g); g.connect(ctx.destination);
      const t = ctx.currentTime + i * 0.18;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      o.start(t); o.stop(t + 0.4);
    });
  } catch { /* no audio */ }
}
function startLive() {
  if (liveOff) return;
  liveOff = api.onNewOrder((o) => {
    ding();
    document.querySelectorAll(".notify-pop").forEach((n) => n.remove());
    document.body.insertAdjacentHTML("beforeend", `<a class="notify-pop" href="/admin/orders/${esc(o.id)}"><i>${icon("bell")}</i><div><b>New order #${esc(o.orderNumber)}</b><br><span style="font-size:13px;opacity:.85">${esc(o.customerName)} · ${inr(o.total)} — tap to review</span></div></a>`);
    setTimeout(() => document.querySelectorAll(".notify-pop").forEach((n) => n.remove()), 12000);
    document.dispatchEvent(new CustomEvent("admin:neworder"));
  });
}
document.addEventListener("click", (e) => { if (e.target.closest(".notify-pop")) setTimeout(() => document.querySelectorAll(".notify-pop").forEach((n) => n.remove()), 50); });

async function guard() {
  if (!state.user) return { redirect: "/admin/login" };
  if (state.user.role !== "admin") return { redirect: "/admin/login", toast: "This account doesn't have admin access." };
  return null;
}

function shell(section, title, sub, actions, body, pendingCount = 0) {
  return `
  <div class="admin">
    <aside class="admin-side">
      <a href="/admin" class="brand" style="padding:0;margin-bottom:20px"><img src="/assets/img/logo-192.png" alt=""><span class="name">Lalitya Admin</span></a>
      ${NAV.map(([k, l, ic]) => `<a href="/admin${k ? "/" + k : ""}" class="${section === k ? "on" : ""}">${icon(ic)} ${l}${k === "orders" && pendingCount ? `<span class="count" data-pendingcount>${pendingCount}</span>` : ""}</a>`).join("")}
      <div class="grow"></div>
      <a href="/" target="_blank" rel="noopener">${icon("store")} View store</a>
      <button data-adminout>${icon("logout")} Sign out</button>
      <div style="font-size:11px;padding:12px 14px;opacity:.7">${MODE === "demo" ? "⚠ Demo mode — data saved in this browser only" : "● Live · Supabase connected"}</div>
    </aside>
    <main class="admin-main">
      <div class="admin-top"><div><h1>${esc(title)}</h1>${sub ? `<p>${sub}</p>` : ""}</div><div style="display:flex;gap:10px;flex-wrap:wrap">${actions || ""}</div></div>
      ${body}
    </main>
  </div>`;
}

function bindShell(root) {
  root.querySelector("[data-adminout]").addEventListener("click", async () => {
    await api.signOut(); await refreshUser(); await loadCatalogue(); await loadWishlist();
    if (liveOff) { liveOff(); liveOff = null; }
    navigate("/admin/login", { replace: true });
  });
  startLive();
}

// =====================================================================
export async function adminLogin() {
  if (state.user && state.user.role === "admin") return { redirect: "/admin" };
  return {
    admin: true,
    title: "Admin sign in",
    html: `
    <section class="admin-login">
      <div class="card" style="padding:36px">
        <div style="display:flex;gap:12px;align-items:center;margin-bottom:24px"><img src="/assets/img/logo-192.png" alt="" style="width:52px;height:52px;border-radius:50%"><div><b style="font-family:var(--serif);font-size:24px;color:var(--wine)">House of Lalitya</b><div class="eyebrow" style="font-size:10px">Restricted · Admin console</div></div></div>
        ${state.user ? `<div class="form-error" style="margin-bottom:14px">You're signed in as ${esc(state.user.email)}, which isn't an admin account. Sign in with an admin account below.</div>` : ""}
        <form data-form style="display:grid;gap:16px" novalidate>
          <div class="field"><label>Admin email</label><input class="input" name="email" type="email" required autocomplete="username"></div>
          ${pwField("password", "Password")}
          <button class="btn btn-block btn-rose">Enter console <span class="arrow"></span></button>
        </form>
        ${MODE === "demo" ? `<div class="demo-box"><b>Demo admin:</b> <code>admin@houseoflalitya.in</code> / <code>Admin@123</code><br><button class="link-underline" data-fill style="font-size:11px;margin-top:8px">Fill demo details</button></div>`
          : `<p class="muted" style="font-size:12.5px;margin:16px 0 0">Admin access is granted in Supabase — see README → "Make yourself admin".</p>`}
        <div data-setuplink></div>
        <div style="display:flex;justify-content:space-between;gap:10px;margin-top:18px;font-size:13px"><a href="/" class="muted">← Back to store</a><a href="/forgot-password" class="muted">Forgot password?</a></div>
      </div>
    </section>`,
    mount(root) {
      bindPw(root);
      const form = root.querySelector("[data-form]");
      root.querySelector("[data-fill]")?.addEventListener("click", () => { form.email.value = "admin@houseoflalitya.in"; form.password.value = "Admin@123"; });
      api.adminSetupStatus().then((st) => {
        if (st && st.setupAvailable && MODE !== "demo") {
          root.querySelector("[data-setuplink]").innerHTML = `<div class="demo-box" style="margin-top:16px"><b>First time here?</b> No admin account exists yet.<br><a class="btn btn-outline btn-sm btn-block" style="margin-top:10px" href="/admin/setup">Create the owner account</a></div>`;
        }
      }).catch(() => {});
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const d = formData(form);
        const btn = form.querySelector(".btn"); setBusy(btn, true); showFormError(form, null);
        try {
          if (state.user) await api.signOut();
          const u = await api.signIn(d.email, d.password);
          if (!u || u.role !== "admin") {
            await api.signOut(); await refreshUser();
            throw new Error("This account doesn't have admin access.");
          }
          await refreshUser(); await loadCatalogue();
          toast(`Welcome, ${u.fullName || "Admin"}`, { type: "success" });
          navigate("/admin", { replace: true });
        } catch (err) { showFormError(form, err.message); setBusy(btn, false); }
      });
    },
  };
}

// =====================================================================
export async function admin({ params, query }) {
  const g = await guard(); if (g) return g;
  const section = params.section || "";
  const views = { "": dashboard, orders: ordersView, products: productsView, categories: categoriesView, collections: collectionsView, customers: customersView, admins: adminsView, coupons: couponsView, reports: reportsView };
  const fn = views[section];
  if (!fn) return { redirect: "/admin" };
  const orders = ["", "orders", "customers", "reports"].includes(section) ? await api.adminOrders() : null;
  const pending = orders ? orders.filter((o) => o.status === "pending").length : 0;
  const v = await fn({ query, orders });
  return {
    admin: true,
    title: `Admin · ${NAV.find((n) => n[0] === section)[1]}`,
    html: shell(section, v.title, v.sub, v.actions, v.body, pending),
    mount(root) {
      bindShell(root);
      const off = v.mount ? v.mount(root) : null;
      return () => { if (typeof off === "function") off(); };
    },
  };
}

// ---------------- DASHBOARD ----------------
async function dashboard({ orders }) {
  const products = state.products;
  const revenue = orders.filter(isRevenue).reduce((s, o) => s + o.total, 0);
  const pending = orders.filter((o) => o.status === "pending");
  const lowStock = products.filter((p) => p.isActive && p.stockQuantity <= 5).sort((a, b) => a.stockQuantity - b.stockQuantity);
  const days = [...Array(14)].map((_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (13 - i)); return d; });
  const perDay = days.map((d) => { const n = new Date(d); n.setDate(n.getDate() + 1); const os = orders.filter((o) => isRevenue(o) && new Date(o.createdAt) >= d && new Date(o.createdAt) < n); return { d, v: os.reduce((s, o) => s + o.total, 0), c: os.length }; });
  const max = Math.max(1, ...perDay.map((x) => x.v));
  const sold = {};
  orders.filter(isRevenue).forEach((o) => o.items.forEach((i) => { sold[i.productName] = sold[i.productName] || { q: 0, v: 0, img: i.productImage }; sold[i.productName].q += i.quantity; sold[i.productName].v += i.lineTotal; }));
  const top = Object.entries(sold).sort((a, b) => b[1].q - a[1].q).slice(0, 5);
  const customers = new Set(orders.map((o) => o.userId)).size;

  return {
    title: `Hello, ${(state.user.fullName || "Admin").split(" ")[0]} ✨`,
    sub: `Here's what's happening at ${esc(S.name)} today, ${fmtDate(new Date(), { weekday: "long", day: "numeric", month: "long" })}.`,
    actions: `<a class="btn btn-sm" href="/admin/products?new=1">${icon("plus")} Add product</a><a class="btn btn-outline btn-sm" href="/admin/collections?new=1">${icon("layers")} New collection</a>`,
    body: `
      <div class="kpis">
        <a class="kpi ${pending.length ? "alert" : ""}" href="/admin/orders?status=pending"><small>Awaiting acceptance</small><b>${pending.length}</b><span>${pending.length ? "Tap to review & accept →" : "All caught up"}</span></a>
        <div class="kpi"><small>Confirmed revenue</small><b>${inr(revenue)}</b><span>${orders.filter(isRevenue).length} accepted orders</span></div>
        <div class="kpi"><small>Total orders</small><b>${orders.length}</b><span>${customers} customers ordered</span></div>
        <a class="kpi" href="/admin/products?stock=low"><small>Low stock</small><b>${lowStock.length}</b><span>${products.filter((p) => p.isActive).length} live products</span></a>
      </div>
      <div class="admin-grid-2">
        <div class="panel"><div class="panel-head"><h3>Revenue · last 14 days</h3><span class="muted" style="font-size:13px">${inr(perDay.reduce((s, x) => s + x.v, 0))}</span></div>
          <div class="chart">${perDay.map((x, i) => `<div class="col"><i style="height:${(x.v / max) * 100}%;animation-delay:${i * 40}ms" data-v="${inr(x.v)} · ${x.c} orders"></i><span>${x.d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }).replace(" ", " ")}</span></div>`).join("")}</div>
        </div>
        <div class="panel"><div class="panel-head"><h3>Best sellers</h3></div>
          ${top.length ? top.map(([n, v], i) => `<div class="mini-item"><div class="im"><img src="${esc(thumb(v.img))}" alt=""><em>${i + 1}</em></div><div class="t">${esc(n)}<span>${v.q} sold</span></div><b>${inr(v.v)}</b></div>`).join("") : `<p class="muted">Sales will appear here once orders are accepted.</p>`}
        </div>
      </div>
      <div class="admin-grid-2">
        <div class="panel"><div class="panel-head"><h3>Orders needing action</h3><a class="link-underline" href="/admin/orders" style="font-size:11px">All orders</a></div>
          ${orderTable(orders.filter((o) => ["pending", "return_requested", "confirmed", "packed"].includes(o.status)).slice(0, 8), true)}</div>
        <div class="panel"><div class="panel-head"><h3>Low stock</h3><a class="link-underline" href="/admin/products?stock=low" style="font-size:11px">Manage</a></div>
          ${lowStock.length ? lowStock.slice(0, 8).map((p) => `<div class="mini-item"><div class="im"><img src="${esc(thumb(p.images[0]))}" alt=""></div><div class="t">${esc(p.name)}<span>${esc(p.sku || "")}</span></div><b style="color:${p.stockQuantity ? "var(--warn)" : "var(--danger)"}">${p.stockQuantity} left</b></div>`).join("") : `<p class="muted">All products are well stocked.</p>`}
        </div>
      </div>`,
    mount(root) {
      bindOrderQuickActions(root);
      const reload = () => navigate("/admin", { replace: true });
      document.addEventListener("admin:neworder", reload);
      return () => document.removeEventListener("admin:neworder", reload);
    },
  };
}

function orderTable(list, compact = false) {
  if (!list.length) return `<p class="muted" style="padding:10px 0">No orders here yet.</p>`;
  return `<div class="table-wrap"><table class="atable"><thead><tr><th>Order</th>${compact ? "" : "<th>Date</th>"}<th>Customer</th>${compact ? "" : "<th>Items</th>"}<th>Total</th><th>Status</th><th style="text-align:right">Action</th></tr></thead><tbody>
    ${list.map((o) => `<tr data-oid="${esc(o.id)}">
      <td><a href="/admin/orders/${esc(o.id)}" style="font-weight:700">#${esc(o.orderNumber)}</a>${compact ? `<div class="muted" style="font-size:11.5px">${fmtDateTime(o.createdAt)}</div>` : ""}</td>
      ${compact ? "" : `<td style="white-space:nowrap">${fmtDateTime(o.createdAt)}</td>`}
      <td><b style="font-weight:600">${esc(o.customerName)}</b>${compact ? "" : `<div class="muted" style="font-size:12px">${esc(o.customerPhone)} · ${esc((o.shippingAddress || {}).city || "")}</div>`}</td>
      ${compact ? "" : `<td>${o.items.reduce((s, i) => s + i.quantity, 0)}</td>`}
      <td style="font-weight:700">${inr(o.total)}</td>
      <td>${statusBadge(o.status)}</td>
      <td><div class="row-actions">${o.status === "pending"
        ? `<button class="btn btn-xs btn-rose" data-quick="confirmed">Accept</button>${compact ? "" : `<button class="btn btn-xs btn-outline" data-quick="rejected">Reject</button>`}`
        : (NEXT[o.status] ? `<button class="btn btn-xs" data-quick="${NEXT[o.status][0][0]}">${NEXT[o.status][0][1]}</button>` : "")}
        ${compact ? "" : `<a class="btn btn-xs btn-ghost" href="/admin/orders/${esc(o.id)}">View</a>`}</div></td>
    </tr>`).join("")}</tbody></table></div>`;
}

async function changeStatus(orderId, status) {
  let note = "";
  if (status === "rejected" || status === "cancelled") {
    note = await confirmDialog(status === "rejected" ? "Reject this order?" : "Cancel this order?", "Stock will be released back. The customer will see this in their account.", { okLabel: status === "rejected" ? "Reject order" : "Cancel order", danger: true, input: { label: "Reason shown to customer", placeholder: "e.g. Out of stock in this size" } });
    if (note === null) return false;
  } else if (status === "shipped") {
    note = await confirmDialog("Mark as shipped", "Add courier & tracking details so the customer can follow their parcel.", { okLabel: "Mark shipped", input: { label: "Courier / tracking (optional)", placeholder: "e.g. Delhivery · AWB 1234567890" } });
    if (note === null) return false;
  } else if (status === "confirmed") {
    note = "Order accepted — preparing your pieces";
  }
  await api.adminUpdateOrderStatus(orderId, status, note);
  toast(`Order ${STATUS_LABEL[status].toLowerCase()}`, { type: "success" });
  return true;
}

function bindOrderQuickActions(root, after) {
  root.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-quick]");
    if (!b) return;
    const row = b.closest("[data-oid]");
    setBusy(b, true);
    try {
      const ok = await changeStatus(row.dataset.oid, b.dataset.quick);
      if (ok) { if (after) after(); else navigate(currentUrl().pathname + currentUrl().search, { replace: true }); }
      else setBusy(b, false);
    } catch (err) { toast(err.message, { type: "error" }); setBusy(b, false); }
  });
}

// ---------------- ORDERS ----------------
async function ordersView({ query, orders }) {
  const tabs = ["all", "pending", "confirmed", "packed", "shipped", "delivered", "return_requested", "cancelled", "rejected", "returned"];
  let status = query.status || "all";
  let q = query.q || "";
  const count = (s) => s === "all" ? orders.length : orders.filter((o) => o.status === s).length;
  const filtered = () => orders.filter((o) => (status === "all" || o.status === status) && (!q || [o.orderNumber, o.customerName, o.customerPhone, o.customerEmail].join(" ").toLowerCase().includes(q.toLowerCase())));
  return {
    title: "Orders",
    sub: "Accept new orders to confirm them, then move them through packing, shipping and delivery.",
    actions: `<button class="btn btn-outline btn-sm" data-export>${icon("download")} Export CSV</button>`,
    body: `
      <div class="admin-tabs">${tabs.filter((t) => t === "all" || count(t)).map((t) => `<button class="chip chip-sm ${status === t ? "active" : ""}" data-tab="${t}">${t === "all" ? "All" : STATUS_LABEL[t]} <b style="opacity:.6">${count(t)}</b></button>`).join("")}</div>
      <div class="panel">
        <div class="panel-head"><input class="input" data-search placeholder="Search order #, name, phone, email…" value="${esc(q)}" style="max-width:380px;height:44px"></div>
        <div data-table>${orderTable(filtered())}</div>
      </div>`,
    mount(root) {
      const table = root.querySelector("[data-table]");
      const redraw = () => { table.innerHTML = orderTable(filtered()); };
      root.addEventListener("click", (e) => {
        const t = e.target.closest("[data-tab]");
        if (t) { status = t.dataset.tab; root.querySelectorAll("[data-tab]").forEach((x) => x.classList.toggle("active", x === t)); setUrl(`/admin/orders${status !== "all" ? "?status=" + status : ""}`, true); redraw(); }
        if (e.target.closest("[data-export]")) {
          downloadCSV(`lalitya-orders-${new Date().toISOString().slice(0, 10)}.csv`, [
            ["Order", "Date", "Status", "Customer", "Phone", "Email", "City", "State", "PIN", "Items", "Subtotal", "Discount", "Shipping", "Total", "Coupon"],
            ...filtered().map((o) => { const a = o.shippingAddress || {}; return [o.orderNumber, new Date(o.createdAt).toLocaleString("en-IN"), STATUS_LABEL[o.status], o.customerName, o.customerPhone, o.customerEmail, a.city, a.state, a.pincode, o.items.map((i) => `${i.productName} (${i.size || "-"}/${i.colour || "-"}) x${i.quantity}`).join("; "), o.subtotal, o.discount, o.shippingFee, o.total, o.couponCode || ""]; }),
          ]);
        }
      });
      root.querySelector("[data-search]").addEventListener("input", debounce((e) => { q = e.target.value.trim(); redraw(); }, 150));
      bindOrderQuickActions(root, async () => { orders = await api.adminOrders(); redraw(); });
      const onNew = async () => { orders = await api.adminOrders(); redraw(); const r = table.querySelector("tbody tr"); if (r) r.classList.add("new"); };
      document.addEventListener("admin:neworder", onNew);
      return () => document.removeEventListener("admin:neworder", onNew);
    },
  };
}

export async function adminOrder({ params }) {
  const g = await guard(); if (g) return g;
  const all = await api.adminOrders();
  const o = all.find((x) => x.id === params.id);
  const pending = all.filter((x) => x.status === "pending").length;
  if (!o) return { admin: true, title: "Order", html: shell("orders", "Order not found", "", "", `<a class="btn" href="/admin/orders">Back to orders</a>`, pending), mount: bindShell };
  const a = o.shippingAddress || {};
  const custOrders = all.filter((x) => x.userId === o.userId);
  const waMsg = {
    pending: `Hello ${o.customerName}! This is House of Lalitya. We've received your order #${o.orderNumber} for ${inr(o.total)}. Could you please confirm your delivery address so we can accept it?`,
    confirmed: `Hello ${o.customerName}! Your House of Lalitya order #${o.orderNumber} is confirmed ✨ We're preparing your pieces and will share tracking soon.`,
    packed: `Hello ${o.customerName}! Your order #${o.orderNumber} is packed and will ship shortly.`,
    shipped: `Hello ${o.customerName}! Your order #${o.orderNumber} has been shipped. ${o.adminNote || ""} We have arranged the payment of ${inr(o.total)} with you before dispatch.`,
    delivered: `Hello ${o.customerName}! We hope you love your House of Lalitya pieces 💕 We'd be grateful for a review!`,
  }[o.status] || `Hello ${o.customerName}! Regarding your House of Lalitya order #${o.orderNumber}:`;
  const phone = "91" + String(o.customerPhone).replace(/\D/g, "").slice(-10);

  return {
    admin: true,
    title: `Order ${o.orderNumber}`,
    html: shell("orders", `Order #${o.orderNumber}`, `Placed ${fmtDateTime(o.createdAt)} · ${statusBadge(o.status)}`, `<a class="btn btn-outline btn-sm" href="/admin/orders">← All orders</a><a class="btn btn-outline btn-sm" href="/invoice/${esc(o.id)}">${icon("printer")} Invoice</a>`, `
      <div class="order-detail">
        <div>
          <div class="panel">
            <div class="panel-head"><h3>Next step</h3>${statusBadge(o.status)}</div>
            ${o.status === "pending" ? `<p style="margin:0 0 14px">Check stock and contact the customer if needed, then <b>accept</b> to confirm the order. The customer sees the update instantly.</p>` : ""}
            ${o.status === "return_requested" ? `<div class="form-ok" style="background:#FDF0E6;color:#B5651D;margin-bottom:14px"><b>Return requested:</b> ${esc(o.returnReason)}</div>` : ""}
            <div style="display:flex;gap:10px;flex-wrap:wrap" data-oid="${esc(o.id)}">
              ${(NEXT[o.status] || []).map(([s, l, c]) => `<button class="btn btn-sm ${c}" data-quick="${s}">${l}</button>`).join("") || `<span class="muted">This order is closed — no further action needed.</span>`}
              <a class="btn btn-sm btn-ghost" style="background:#E7F8EE;color:#1A7F43" target="_blank" rel="noopener" href="${waLink(waMsg, phone)}">WhatsApp customer</a>
              <a class="btn btn-sm btn-ghost" href="tel:${esc(o.customerPhone)}">${icon("phone")} Call</a>
            </div>
          </div>
          <div class="panel">
            <div class="panel-head"><h3>Items (${o.items.reduce((s, i) => s + i.quantity, 0)})</h3></div>
            ${o.items.map((i) => `<div class="mini-item"><div class="im"><img src="${esc(thumb(i.productImage))}" alt=""><em>${i.quantity}</em></div><div class="t"><b style="font-weight:600">${esc(i.productName)}</b><span>${esc(i.sku || "")} · Size <b>${esc(i.size || "-")}</b> · ${esc(i.colour || "-")} · ${inr(i.unitPrice)} each</span></div><b>${inr(i.lineTotal)}</b></div>`).join("")}
            <div style="max-width:340px;margin:12px 0 0 auto">
              <div class="sum-row"><span>Subtotal</span><span>${inr(o.subtotal)}</span></div>
              ${o.discount ? `<div class="sum-row disc"><span>Coupon ${esc(o.couponCode || "")}</span><span>−${inr(o.discount)}</span></div>` : ""}
              <div class="sum-row"><span>Shipping</span><span>${o.shippingFee ? inr(o.shippingFee) : "Free"}</span></div>
              <div class="sum-row total"><span>Collect on delivery</span><span>${inr(o.total)}</span></div>
            </div>
          </div>
          ${o.customerNote ? `<div class="panel"><div class="panel-head"><h3>Customer note</h3></div><p style="margin:0">${esc(o.customerNote)}</p></div>` : ""}
        </div>
        <div>
          <div class="panel"><div class="panel-head"><h3>Customer</h3></div>
            <div style="display:flex;gap:12px;align-items:center;margin-bottom:14px"><span style="width:46px;height:46px;border-radius:50%;background:var(--blush);color:var(--wine);display:grid;place-items:center;font-family:var(--serif);font-size:20px;font-weight:600">${esc(initials(o.customerName))}</span><div><b>${esc(o.customerName)}</b><div class="muted" style="font-size:12.5px">${custOrders.length} order${custOrders.length === 1 ? "" : "s"} · ${inr(custOrders.filter(isRevenue).reduce((s, x) => s + x.total, 0))} lifetime</div></div></div>
            <dl class="kv"><dt>Phone</dt><dd><a href="tel:${esc(o.customerPhone)}">${esc(o.customerPhone)}</a></dd><dt>Email</dt><dd><a href="mailto:${esc(o.customerEmail)}">${esc(o.customerEmail)}</a></dd><dt>Payment</dt><dd>Arranged by phone/WhatsApp before dispatch</dd></dl>
          </div>
          <div class="panel"><div class="panel-head"><h3>Ship to</h3><button class="btn btn-xs btn-ghost" data-copyaddr>Copy</button></div>
            <p style="margin:0" data-addr>${esc(a.fullName)}<br>${addressText(a)}<br>${esc(a.phone)}</p></div>
          <div class="panel"><div class="panel-head"><h3>History</h3></div>
            <div class="history">${[...o.statusHistory].reverse().map((h) => `<div><span><b>${esc(STATUS_LABEL[h.status] || h.status)}</b> <span class="muted">· ${fmtDateTime(h.at)} · by ${esc(h.by || "")}</span>${h.note ? `<br><span class="muted">${esc(h.note)}</span>` : ""}</span></div>`).join("")}</div></div>
        </div>
      </div>`, pending),
    mount(root) {
      bindShell(root);
      bindOrderQuickActions(root);
      root.querySelector("[data-copyaddr]").addEventListener("click", () => {
        navigator.clipboard?.writeText(root.querySelector("[data-addr]").innerText).then(() => toast("Address copied", { type: "success" }));
      });
    },
  };
}

// ---------------- PRODUCTS ----------------
async function productsView({ query }) {
  let q = ""; let cat = ""; let st = query.stock === "low" ? "low" : "";
  const list = () => state.products.filter((p) =>
    (!q || [p.name, p.sku].join(" ").toLowerCase().includes(q.toLowerCase())) && (!cat || p.categoryId === cat) &&
    (!st || (st === "low" ? p.stockQuantity <= 5 : st === "hidden" ? !p.isActive : p.isActive)));
  const rows = () => {
    const l = list();
    return l.length ? `<div class="table-wrap"><table class="atable"><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th style="text-align:right">Actions</th></tr></thead><tbody>
      ${l.map((p) => `<tr data-pid="${p.id}">
        <td><div class="pname"><img class="thumb" src="${esc(thumb(p.images[0] || ""))}" alt=""><div><b>${esc(p.name)}</b><span>${esc(p.sku || "")}${p.collectionId && collectionById(p.collectionId) ? " · " + esc(collectionById(p.collectionId).name) : ""}</span></div></div></td>
        <td>${esc((categoryById(p.categoryId) || {}).name || "—")}</td>
        <td><b>${inr(sellingPrice(p))}</b>${p.discountPrice && p.discountPrice < p.originalPrice ? `<div class="muted" style="font-size:12px"><s>${inr(p.originalPrice)}</s></div>` : ""}</td>
        <td><input class="input" type="number" min="0" value="${p.stockQuantity}" data-stock style="width:84px;height:38px;${p.stockQuantity <= 5 ? "border-color:var(--warn)" : ""}" aria-label="Stock"></td>
        <td><label class="switch"><input type="checkbox" data-active ${p.isActive ? "checked" : ""}> <span style="font-size:12.5px">${p.isActive ? "Live" : "Hidden"}</span></label></td>
        <td><div class="row-actions"><button class="btn btn-xs" data-edit>${icon("edit")} Edit</button><button class="btn btn-xs btn-ghost" data-dup title="Duplicate">Copy</button><button class="btn btn-xs btn-ghost" data-del style="color:var(--danger)" title="Delete">${icon("trash")}</button></div></td>
      </tr>`).join("")}</tbody></table></div>` : `<p class="muted">No products match.</p>`;
  };
  return {
    title: "Products",
    sub: `${state.products.length} products · upload photos, set prices, sizes, colours and stock.`,
    actions: `<button class="btn btn-sm" data-new>${icon("plus")} Add product</button>`,
    body: `
      <div class="panel">
        <div class="panel-head" style="gap:10px">
          <input class="input" data-search placeholder="Search name or SKU…" style="max-width:320px;height:44px">
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <select class="select" data-cat><option value="">All categories</option>${state.categories.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("")}</select>
            <select class="select" data-st><option value="">All</option><option value="live">Live</option><option value="hidden">Hidden</option><option value="low" ${st === "low" ? "selected" : ""}>Low stock (≤5)</option></select>
          </div>
        </div>
        <div data-rows>${rows()}</div>
      </div>`,
    mount(root) {
      const box = root.querySelector("[data-rows]");
      const redraw = () => { box.innerHTML = rows(); };
      root.querySelector("[data-search]").addEventListener("input", debounce((e) => { q = e.target.value.trim(); redraw(); }, 120));
      root.querySelector("[data-cat]").addEventListener("change", (e) => { cat = e.target.value; redraw(); });
      root.querySelector("[data-st]").addEventListener("change", (e) => { st = e.target.value; redraw(); });
      const after = async () => { await loadCatalogue(); redraw(); };
      root.querySelector("[data-new]").addEventListener("click", () => productEditor(null, after));
      if (query.new) productEditor(null, after);
      box.addEventListener("click", async (e) => {
        const row = e.target.closest("[data-pid]"); if (!row) return;
        const p = state.products.find((x) => x.id === row.dataset.pid);
        if (e.target.closest("[data-edit]")) productEditor(p, after);
        if (e.target.closest("[data-dup]")) productEditor({ ...p, id: null, name: p.name + " (copy)", slug: "", sku: p.sku ? p.sku + "-C" : "" }, after);
        if (e.target.closest("[data-del]")) {
          if (!await confirmDialog("Delete product?", `“${p.name}” will be permanently removed. Past orders keep their details. Tip: hide it instead if you might sell it again.`, { okLabel: "Delete forever", danger: true })) return;
          try { await api.deleteProduct(p.id); toast("Product deleted", { type: "success" }); after(); } catch (err) { toast(err.message, { type: "error" }); }
        }
      });
      box.addEventListener("change", async (e) => {
        const row = e.target.closest("[data-pid]"); if (!row) return;
        const id = row.dataset.pid;
        try {
          if (e.target.matches("[data-stock]")) { await api.saveProduct({ id, stockQuantity: Math.max(0, parseInt(e.target.value, 10) || 0) }); toast("Stock updated", { type: "success" }); }
          if (e.target.matches("[data-active]")) { await api.saveProduct({ id, isActive: e.target.checked }); toast(e.target.checked ? "Product is live" : "Product hidden", { type: "success" }); }
          await after();
        } catch (err) { toast(err.message, { type: "error" }); }
      });
    },
  };
}

function imageUploader(container, images, { folder = "products", max = 8 } = {}) {
  const render = () => {
    container.innerHTML = `<div class="img-uploader">
      ${images.map((src, i) => `<div class="img-slot" draggable="true" data-i="${i}"><img src="${esc(src)}" alt=""><button type="button" class="x" data-rmimg="${i}" aria-label="Remove">✕</button>${i === 0 ? `<span class="cover">Cover</span>` : ""}</div>`).join("")}
      ${images.length < max ? `<label class="img-add" data-drop>${icon("upload")}<span>Add photos<br><small>drag &amp; drop or click</small></span><input type="file" accept="image/*" multiple hidden data-file></label>` : ""}
    </div>
    <div style="display:flex;gap:8px;margin-top:10px"><input class="input" data-url placeholder="…or paste an image URL" style="height:40px;font-size:13px"><button type="button" class="btn btn-outline btn-xs" data-addurl style="height:40px">Add</button></div>
    <p class="muted" style="font-size:12px;margin:6px 0 0">First photo is the cover. Drag to reorder. Photos are auto-compressed (WebP, max 1600px). Portrait 3:4 looks best.</p>`;
  };
  const upload = async (files) => {
    const add = container.querySelector("[data-drop]");
    if (add) { add.classList.add("uploading"); add.querySelector("span").innerHTML = "Uploading…"; }
    for (const f of [...files].slice(0, max - images.length)) {
      try { const blob = await compressImage(f); const url = await api.uploadImage(blob, folder); images.push(url); }
      catch (err) { toast(err.message, { type: "error" }); }
    }
    render();
  };
  let dragFrom = null;
  container.addEventListener("change", (e) => { if (e.target.matches("[data-file]")) upload(e.target.files); });
  container.addEventListener("click", (e) => {
    const rm = e.target.closest("[data-rmimg]"); if (rm) { e.preventDefault(); images.splice(Number(rm.dataset.rmimg), 1); render(); }
    if (e.target.closest("[data-addurl]")) { const u = container.querySelector("[data-url]").value.trim(); if (/^(https?:\/\/|\/)/.test(u)) { images.push(u); render(); } else toast("Enter a valid image URL", { type: "error" }); }
  });
  container.addEventListener("dragstart", (e) => { const s = e.target.closest(".img-slot"); if (s) { dragFrom = Number(s.dataset.i); s.classList.add("dragging"); } });
  container.addEventListener("dragend", () => { dragFrom = null; container.querySelectorAll(".dragging").forEach((x) => x.classList.remove("dragging")); });
  container.addEventListener("dragover", (e) => { e.preventDefault(); const d = e.target.closest("[data-drop]"); container.querySelectorAll("[data-drop]").forEach((x) => x.classList.toggle("drag", x === d)); });
  container.addEventListener("drop", (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length) { upload(e.dataTransfer.files); return; }
    const s = e.target.closest(".img-slot");
    if (s && dragFrom != null) { const to = Number(s.dataset.i); const [m] = images.splice(dragFrom, 1); images.splice(to, 0, m); render(); }
  });
  render();
  return images;
}

function productEditor(p, after) {
  const isNew = !p || !p.id;
  const d = p ? { ...p } : { name: "", slug: "", sku: "", categoryId: (state.categories[0] || {}).id, collectionId: null, description: "", fabricDetails: "", careInstructions: "Dry clean recommended.", images: [], originalPrice: "", discountPrice: "", sizes: ["S", "M", "L", "XL"], colours: [{ name: "Blush Rose", hex: "#E8B4BC" }], occasions: [], stockQuantity: 10, isActive: true, isFeatured: false, isNewArrival: true, isTrending: false, isBestSeller: false };
  const images = [...(d.images || [])];
  let colours = (d.colours || []).map((c) => ({ ...c }));
  let sizes = [...(d.sizes || [])];
  let occ = [...(d.occasions || [])];
  let slugTouched = !isNew && !!d.slug;

  const m = openModal(`
    <div class="modal-head"><h3>${isNew ? "Add product" : "Edit product"}</h3></div>
    <form class="modal-body" data-pf novalidate>
      <div class="field" style="margin-bottom:16px"><label>Photos</label><div data-imgs></div></div>
      <div class="form-grid">
        <div class="field full"><label>Product name *</label><input class="input" name="name" required value="${esc(d.name)}" placeholder="e.g. Gulabi Banarasi Katan Silk Saree"></div>
        <div class="field"><label>URL slug</label><input class="input" name="slug" value="${esc(d.slug)}" placeholder="auto from name"></div>
        <div class="field"><label>SKU</label><input class="input" name="sku" value="${esc(d.sku || "")}" placeholder="HL-SAR-101"></div>
        <div class="field"><label>Category *</label><select class="input" name="categoryId">${state.categories.map((c) => `<option value="${c.id}" ${c.id === d.categoryId ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></div>
        <div class="field"><label>Collection</label><select class="input" name="collectionId"><option value="">— None —</option>${state.collections.map((c) => `<option value="${c.id}" ${c.id === d.collectionId ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></div>
        <div class="field"><label>MRP / original price (₹) *</label><input class="input" name="originalPrice" type="number" min="0" step="1" required value="${esc(d.originalPrice)}"></div>
        <div class="field"><label>Selling price (₹)</label><input class="input" name="discountPrice" type="number" min="0" step="1" value="${esc(d.discountPrice ?? "")}" placeholder="leave empty = MRP"><span class="hint" data-off></span></div>
        <div class="field"><label>Stock quantity *</label><input class="input" name="stockQuantity" type="number" min="0" step="1" required value="${esc(d.stockQuantity)}"></div>
        <div class="field"><label>Sizes</label><div class="size-pick" data-sizes>${SIZES.map((s) => `<button type="button" class="${sizes.includes(s) ? "on" : ""}" data-sz="${s}">${s}</button>`).join("")}</div></div>
        <div class="field full"><label>Colours</label><div class="colour-rows" data-colours></div><button type="button" class="btn btn-ghost btn-xs" data-addcolour style="justify-self:start;padding-left:0">${icon("plus")} Add colour</button></div>
        <div class="field full"><label>Occasions</label><div class="size-pick" data-occ>${OCCASIONS.map((o) => `<button type="button" class="${occ.includes(o) ? "on" : ""}" data-o="${o}">${o}</button>`).join("")}</div></div>
        <div class="field full"><label>Description</label><textarea class="textarea" name="description" placeholder="Story, craft, how it drapes…">${esc(d.description)}</textarea></div>
        <div class="field"><label>Fabric details</label><input class="input" name="fabricDetails" value="${esc(d.fabricDetails)}" placeholder="100% Pure Katan Silk with Zari"></div>
        <div class="field"><label>Care instructions</label><input class="input" name="careInstructions" value="${esc(d.careInstructions)}"></div>
        <div class="field full"><label>Visibility &amp; badges</label><div class="toggles">
          ${[["isActive", "Live on store"], ["isFeatured", "Featured (home carousel)"], ["isNewArrival", "New arrival"], ["isTrending", "Trending"], ["isBestSeller", "Bestseller"]].map(([k, l]) => `<label class="switch"><input type="checkbox" name="${k}" ${d[k] ? "checked" : ""}> ${l}</label>`).join("")}
        </div></div>
      </div>
      <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:24px;position:sticky;bottom:-26px;background:var(--ivory);padding:14px 0">
        <button type="button" class="btn btn-outline btn-sm" data-close>Cancel</button>
        <button class="btn btn-sm btn-rose" data-save>${isNew ? "Create product" : "Save changes"}</button>
      </div>
    </form>`, { width: 860 });

  imageUploader(m.querySelector("[data-imgs]"), images, { folder: "products" });
  const form = m.querySelector("[data-pf]");
  const drawColours = () => {
    m.querySelector("[data-colours]").innerHTML = colours.map((c, i) => `<div class="cr"><input type="color" value="${esc(c.hex || "#E8B4BC")}" data-ch="${i}"><input class="input" value="${esc(c.name)}" data-cn="${i}" placeholder="Colour name" style="height:44px"><button type="button" class="icon-btn" data-rc="${i}" aria-label="Remove colour">${icon("trash")}</button></div>`).join("") || `<span class="muted" style="font-size:13px">No colours — add at least one.</span>`;
  };
  drawColours();
  const updOff = () => {
    const o = Number(form.originalPrice.value); const dp = Number(form.discountPrice.value);
    m.querySelector("[data-off]").textContent = o && dp && dp < o ? `${Math.round((1 - dp / o) * 100)}% off shown on store` : "";
  };
  updOff();
  form.addEventListener("input", (e) => {
    if (e.target.name === "name" && !slugTouched) form.slug.value = slugify(e.target.value);
    if (e.target.name === "slug") slugTouched = true;
    if (["originalPrice", "discountPrice"].includes(e.target.name)) updOff();
    if (e.target.dataset.ch) colours[e.target.dataset.ch].hex = e.target.value;
    if (e.target.dataset.cn) colours[e.target.dataset.cn].name = e.target.value;
  });
  m.addEventListener("click", (e) => {
    const sz = e.target.closest("[data-sz]"); if (sz) { const v = sz.dataset.sz; sizes = sizes.includes(v) ? sizes.filter((x) => x !== v) : [...sizes, v]; sz.classList.toggle("on"); }
    const o = e.target.closest("[data-o]"); if (o) { const v = o.dataset.o; occ = occ.includes(v) ? occ.filter((x) => x !== v) : [...occ, v]; o.classList.toggle("on"); }
    if (e.target.closest("[data-addcolour]")) { colours.push({ name: "", hex: "#C9748A" }); drawColours(); }
    const rc = e.target.closest("[data-rc]"); if (rc) { colours.splice(Number(rc.dataset.rc), 1); drawColours(); }
  });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = formData(form);
    const original = Number(f.originalPrice); const disc = f.discountPrice === "" ? null : Number(f.discountPrice);
    if (!f.name) return showFormError(form, "Please enter a product name.");
    if (!original || original <= 0) return showFormError(form, "Please enter the MRP / original price.");
    if (disc != null && disc > original) return showFormError(form, "Selling price can't be higher than MRP.");
    if (!images.length) return showFormError(form, "Please add at least one photo.");
    if (!sizes.length) return showFormError(form, "Please select at least one size.");
    const order = SIZES;
    const payload = {
      id: isNew ? undefined : d.id,
      name: f.name, slug: slugify(f.slug || f.name), sku: f.sku || null, categoryId: f.categoryId || null, collectionId: f.collectionId || null,
      description: f.description, fabricDetails: f.fabricDetails, careInstructions: f.careInstructions, images,
      originalPrice: original, discountPrice: disc, sizes: [...sizes].sort((a, b) => order.indexOf(a) - order.indexOf(b)),
      colours: colours.filter((c) => c.name.trim()).map((c) => ({ name: c.name.trim(), hex: c.hex })), occasions: occ,
      stockQuantity: Math.max(0, parseInt(f.stockQuantity, 10) || 0),
      isActive: form.isActive.checked, isFeatured: form.isFeatured.checked, isNewArrival: form.isNewArrival.checked, isTrending: form.isTrending.checked, isBestSeller: form.isBestSeller.checked,
    };
    const btn = form.querySelector("[data-save]"); setBusy(btn, true); showFormError(form, null);
    try { await api.saveProduct(payload); closeModal(); toast(isNew ? "Product created ✨" : "Product saved", { type: "success" }); after && after(); }
    catch (err) { showFormError(form, err.message); setBusy(btn, false); }
  });
}

// ---------------- CATEGORIES ----------------
async function categoriesView() {
  const cards = () => state.categories.length ? `<div class="grid-products" style="--cols:4">${[...state.categories].sort((a, b) => a.displayOrder - b.displayOrder).map((c) => `
    <div class="panel" style="padding:12px" data-cid="${c.id}">
      <div style="aspect-ratio:4/3;border-radius:14px;overflow:hidden;background:var(--cream);margin-bottom:12px"><img src="${esc(thumb(c.imageUrl))}" alt="" style="width:100%;height:100%;object-fit:cover"></div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-family:var(--serif);font-size:20px">${esc(c.name)}</b>${c.isActive ? `<span class="status-badge st-delivered">Live</span>` : `<span class="status-badge st-returned">Hidden</span>`}</div>
      <div class="muted" style="font-size:12.5px;margin:4px 0 10px">${state.products.filter((p) => p.categoryId === c.id).length} products · order ${c.displayOrder}</div>
      <div class="row-actions" style="justify-content:flex-start"><button class="btn btn-xs" data-edit>${icon("edit")} Edit</button><button class="btn btn-xs btn-ghost" data-del style="color:var(--danger)">${icon("trash")}</button></div>
    </div>`).join("")}</div>` : `<p class="muted">No categories yet.</p>`;
  return {
    title: "Categories",
    sub: "Shop-by sections like Sarees, Kurtis or Dresses. Each needs a cover image.",
    actions: `<button class="btn btn-sm" data-new>${icon("plus")} Add category</button>`,
    body: `<div data-cards>${cards()}</div>`,
    mount(root) {
      const box = root.querySelector("[data-cards]");
      const after = async () => { await loadCatalogue(); box.innerHTML = cards(); };
      root.querySelector("[data-new]").addEventListener("click", () => categoryEditor(null, after));
      box.addEventListener("click", async (e) => {
        const card = e.target.closest("[data-cid]"); if (!card) return;
        const c = state.categories.find((x) => x.id === card.dataset.cid);
        if (e.target.closest("[data-edit]")) categoryEditor(c, after);
        if (e.target.closest("[data-del]")) {
          const n = state.products.filter((p) => p.categoryId === c.id).length;
          if (!await confirmDialog("Delete category?", n ? `${n} products will become uncategorised (they stay in the shop). Consider hiding the category instead.` : "This category will be removed.", { okLabel: "Delete", danger: true })) return;
          try { await api.deleteCategory(c.id); toast("Category deleted", { type: "success" }); after(); } catch (err) { toast(err.message, { type: "error" }); }
        }
      });
    },
  };
}

function bannerUploader(container, getUrl, setUrl, folder) {
  const draw = () => {
    const u = getUrl();
    container.innerHTML = `<label class="banner-up">${u ? `<img src="${esc(u)}" alt=""><span class="over">Change image</span>` : `<span>${icon("image")}<br>Upload cover image<br><small>click or drag &amp; drop</small></span>`}<input type="file" accept="image/*" hidden></label>`;
  };
  const up = async (file) => {
    const lbl = container.querySelector(".banner-up"); lbl.style.opacity = ".6";
    try { const blob = await compressImage(file, { maxSize: 1800 }); setUrl(await api.uploadImage(blob, folder)); }
    catch (err) { toast(err.message, { type: "error" }); }
    draw();
  };
  container.addEventListener("change", (e) => { if (e.target.files && e.target.files[0]) up(e.target.files[0]); });
  container.addEventListener("dragover", (e) => e.preventDefault());
  container.addEventListener("drop", (e) => { e.preventDefault(); if (e.dataTransfer.files[0]) up(e.dataTransfer.files[0]); });
  draw();
}

function categoryEditor(c, after) {
  const isNew = !c;
  const d = c ? { ...c } : { name: "", slug: "", description: "", imageUrl: "", isActive: true, displayOrder: state.categories.length + 1 };
  let slugTouched = !isNew;
  const m = openModal(`
    <div class="modal-head"><h3>${isNew ? "Add category" : "Edit category"}</h3></div>
    <form class="modal-body" data-cf novalidate>
      <div class="field" style="margin-bottom:16px"><label>Cover image *</label><div data-banner></div></div>
      <div class="form-grid">
        <div class="field"><label>Name *</label><input class="input" name="name" required value="${esc(d.name)}"></div>
        <div class="field"><label>URL slug</label><input class="input" name="slug" value="${esc(d.slug)}"></div>
        <div class="field full"><label>Short description</label><input class="input" name="description" value="${esc(d.description)}" placeholder="Handwoven Banarasi, Organza & Kanjeevaram drapes"></div>
        <div class="field"><label>Display order</label><input class="input" type="number" name="displayOrder" value="${esc(d.displayOrder)}"></div>
        <div class="field" style="align-self:end"><label class="switch"><input type="checkbox" name="isActive" ${d.isActive ? "checked" : ""}> Visible on store</label></div>
      </div>
      <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:24px"><button type="button" class="btn btn-outline btn-sm" data-close>Cancel</button><button class="btn btn-sm btn-rose" data-save>Save category</button></div>
    </form>`, { width: 640 });
  bannerUploader(m.querySelector("[data-banner]"), () => d.imageUrl, (u) => { d.imageUrl = u; }, "categories");
  const form = m.querySelector("[data-cf]");
  form.addEventListener("input", (e) => { if (e.target.name === "name" && !slugTouched) form.slug.value = slugify(e.target.value); if (e.target.name === "slug") slugTouched = true; });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = formData(form);
    if (!f.name) return showFormError(form, "Please enter a name.");
    if (!d.imageUrl) return showFormError(form, "Please upload a cover image.");
    const btn = form.querySelector("[data-save]"); setBusy(btn, true);
    try {
      await api.saveCategory({ id: d.id, name: f.name, slug: slugify(f.slug || f.name), description: f.description, imageUrl: d.imageUrl, displayOrder: Number(f.displayOrder) || 0, isActive: form.isActive.checked });
      closeModal(); toast("Category saved", { type: "success" }); after();
    } catch (err) { showFormError(form, err.message); setBusy(btn, false); }
  });
}

// ---------------- COLLECTIONS ----------------
async function collectionsView({ query }) {
  const cards = () => state.collections.length ? `<div class="coll-grid" style="grid-template-columns:repeat(auto-fill,minmax(320px,1fr));grid-auto-rows:auto">${[...state.collections].sort((a, b) => a.displayOrder - b.displayOrder).map((c) => {
    const n = state.products.filter((p) => p.collectionId === c.id).length;
    return `<div class="panel" style="padding:12px" data-colid="${c.id}">
      <div style="position:relative;aspect-ratio:16/8;border-radius:14px;overflow:hidden;background:var(--cream);margin-bottom:12px"><img src="${esc(thumb(c.bannerUrl))}" alt="" style="width:100%;height:100%;object-fit:cover"><span style="position:absolute;left:10px;top:10px">${c.isActive ? `<span class="status-badge st-delivered">Live</span>` : `<span class="status-badge st-returned">Hidden</span>`}</span></div>
      <b style="font-family:var(--serif);font-size:24px">${esc(c.name)}</b>
      <div class="muted" style="font-size:13px;margin:2px 0 10px">${esc(c.tagline)} · ${n} products</div>
      <div class="row-actions" style="justify-content:flex-start;flex-wrap:wrap"><button class="btn btn-xs" data-edit>${icon("edit")} Edit &amp; products</button><a class="btn btn-xs btn-ghost" href="/collection/${esc(c.slug)}" target="_blank" rel="noopener">${icon("external")} View</a><button class="btn btn-xs btn-ghost" data-del style="color:var(--danger)">${icon("trash")}</button></div>
    </div>`;
  }).join("")}</div>` : `<div class="panel center" style="padding:50px"><p class="muted">No collections yet — launch your first seasonal edit.</p></div>`;
  return {
    title: "Collections",
    sub: "Seasonal or themed edits (e.g. “Wedding Trousseau”, “Diwali 2026”). They appear on the homepage and have their own page.",
    actions: `<button class="btn btn-sm" data-new>${icon("plus")} New collection</button>`,
    body: `<div data-cards>${cards()}</div>`,
    mount(root) {
      const box = root.querySelector("[data-cards]");
      const after = async () => { await loadCatalogue(); box.innerHTML = cards(); };
      root.querySelector("[data-new]").addEventListener("click", () => collectionEditor(null, after));
      if (query.new) collectionEditor(null, after);
      box.addEventListener("click", async (e) => {
        const card = e.target.closest("[data-colid]"); if (!card) return;
        const c = state.collections.find((x) => x.id === card.dataset.colid);
        if (e.target.closest("[data-edit]")) collectionEditor(c, after);
        if (e.target.closest("[data-del]")) {
          if (!await confirmDialog("Delete collection?", "Products in it stay in the shop — they're just removed from this collection.", { okLabel: "Delete", danger: true })) return;
          try { await api.deleteCollection(c.id); toast("Collection deleted", { type: "success" }); after(); } catch (err) { toast(err.message, { type: "error" }); }
        }
      });
    },
  };
}

function collectionEditor(c, after) {
  const isNew = !c;
  const d = c ? { ...c } : { name: "", slug: "", tagline: "", description: "", bannerUrl: "", isActive: true, displayOrder: state.collections.length + 1 };
  const initial = new Set(c ? state.products.filter((p) => p.collectionId === c.id).map((p) => p.id) : []);
  const chosen = new Set(initial);
  let slugTouched = !isNew; let pq = "";
  const m = openModal(`
    <div class="modal-head"><h3>${isNew ? "New collection" : "Edit collection"}</h3></div>
    <form class="modal-body" data-colf novalidate>
      <div class="field" style="margin-bottom:16px"><label>Banner image * <span class="muted" style="font-weight:400">(wide/landscape works best)</span></label><div data-banner></div></div>
      <div class="form-grid">
        <div class="field"><label>Collection name *</label><input class="input" name="name" required value="${esc(d.name)}" placeholder="e.g. Diwali Glow 2026"></div>
        <div class="field"><label>URL slug</label><input class="input" name="slug" value="${esc(d.slug)}"></div>
        <div class="field full"><label>Tagline</label><input class="input" name="tagline" value="${esc(d.tagline)}" placeholder="A short, evocative line"></div>
        <div class="field full"><label>Description</label><textarea class="textarea" name="description" style="min-height:80px">${esc(d.description)}</textarea></div>
        <div class="field"><label>Display order</label><input class="input" type="number" name="displayOrder" value="${esc(d.displayOrder)}"></div>
        <div class="field" style="align-self:end"><label class="switch"><input type="checkbox" name="isActive" ${d.isActive ? "checked" : ""}> Visible on store</label></div>
        <div class="field full"><label>Products in this collection <span class="muted" data-pc style="font-weight:400"></span></label>
          <input class="input" data-psearch placeholder="Search products…" style="height:42px">
          <div data-plist style="max-height:280px;overflow-y:auto;border:1px solid var(--line);border-radius:14px;background:#fff;margin-top:8px"></div></div>
      </div>
      <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:24px"><button type="button" class="btn btn-outline btn-sm" data-close>Cancel</button><button class="btn btn-sm btn-rose" data-save>${isNew ? "Launch collection" : "Save collection"}</button></div>
    </form>`, { width: 760 });
  bannerUploader(m.querySelector("[data-banner]"), () => d.bannerUrl, (u) => { d.bannerUrl = u; }, "collections");
  const form = m.querySelector("[data-colf]");
  const plist = m.querySelector("[data-plist]");
  const drawList = () => {
    const l = state.products.filter((p) => !pq || p.name.toLowerCase().includes(pq));
    plist.innerHTML = l.map((p) => `<label class="check" style="padding:8px 12px;border-bottom:1px solid #F3ECEE"><input type="checkbox" value="${p.id}" ${chosen.has(p.id) ? "checked" : ""}><img src="${esc(thumb(p.images[0] || ""))}" alt="" style="width:34px;height:44px;object-fit:cover;border-radius:8px"><span style="flex:1">${esc(p.name)}<br><span class="muted" style="font-size:11.5px">${esc((categoryById(p.categoryId) || {}).name || "")}${p.collectionId && p.collectionId !== d.id && collectionById(p.collectionId) ? " · in " + esc(collectionById(p.collectionId).name) : ""}</span></span></label>`).join("");
    m.querySelector("[data-pc]").textContent = `(${chosen.size} selected)`;
  };
  drawList();
  plist.addEventListener("change", (e) => { const v = e.target.value; if (e.target.checked) chosen.add(v); else chosen.delete(v); m.querySelector("[data-pc]").textContent = `(${chosen.size} selected)`; });
  m.querySelector("[data-psearch]").addEventListener("input", debounce((e) => { pq = e.target.value.trim().toLowerCase(); drawList(); }, 100));
  form.addEventListener("input", (e) => { if (e.target.name === "name" && !slugTouched) form.slug.value = slugify(e.target.value); if (e.target.name === "slug") slugTouched = true; });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (e.submitter && !e.submitter.matches("[data-save]")) return;
    const f = formData(form);
    if (!f.name) return showFormError(form, "Please enter a collection name.");
    if (!d.bannerUrl) return showFormError(form, "Please upload a banner image.");
    const btn = form.querySelector("[data-save]"); setBusy(btn, true);
    try {
      const saved = await api.saveCollection({ id: d.id, name: f.name, slug: slugify(f.slug || f.name), tagline: f.tagline, description: f.description, bannerUrl: d.bannerUrl, displayOrder: Number(f.displayOrder) || 0, isActive: form.isActive.checked });
      const add = [...chosen].filter((id) => !initial.has(id));
      const remove = [...initial].filter((id) => !chosen.has(id));
      await api.setProductsCollection(add, saved.id);
      await api.setProductsCollection(remove, null);
      closeModal(); toast(isNew ? "Collection launched ✨" : "Collection saved", { type: "success" }); after();
    } catch (err) { showFormError(form, err.message); setBusy(btn, false); }
  });
}

// ---------------- CUSTOMERS ----------------
async function customersView({ orders }) {
  const people = await api.adminCustomers();
  const rows = people.map((u) => {
    const os = orders.filter((o) => o.userId === u.id);
    const last = os[0];
    return { ...u, count: os.length, spend: os.filter(isRevenue).reduce((s, o) => s + o.total, 0), city: last ? (last.shippingAddress || {}).city : "" };
  }).sort((a, b) => b.spend - a.spend);
  let q = "";
  const table = () => {
    const l = rows.filter((r) => !q || [r.fullName, r.email, r.phone].join(" ").toLowerCase().includes(q));
    return `<div class="table-wrap"><table class="atable"><thead><tr><th>Customer</th><th>Phone</th><th>City</th><th>Joined</th><th>Orders</th><th>Lifetime spend</th><th style="text-align:right"></th></tr></thead><tbody>
      ${l.map((r) => `<tr><td><div class="pname" style="min-width:0"><span style="width:38px;height:38px;border-radius:50%;background:var(--blush);color:var(--wine);display:grid;place-items:center;font-weight:700;font-size:13px;flex:none">${esc(initials(r.fullName || r.email))}</span><div><b>${esc(r.fullName || "—")}</b><span>${esc(r.email)}${r.role === "admin" ? " · <b style='color:var(--wine)'>Admin</b>" : ""}</span></div></div></td>
        <td>${esc(r.phone || "—")}</td><td>${esc(r.city || "—")}</td><td>${fmtDate(r.createdAt)}</td><td>${r.count}</td><td><b>${inr(r.spend)}</b></td>
        <td><div class="row-actions">${r.role !== "admin" ? `<button class="btn btn-xs btn-ghost" data-mkadmin="${esc(r.email)}">Make admin</button>` : ""}${r.count ? `<a class="btn btn-xs btn-ghost" href="/admin/orders?q=${encodeURIComponent(r.email)}">Orders</a>` : ""}${r.phone ? `<a class="btn btn-xs btn-ghost" target="_blank" rel="noopener" href="${waLink(`Hello ${r.fullName || ""}!`, "91" + String(r.phone).replace(/\D/g, "").slice(-10))}">WhatsApp</a>` : ""}</div></td></tr>`).join("")}
    </tbody></table></div>`;
  };
  return {
    title: "Customers",
    sub: `${rows.length} registered accounts`,
    actions: `<button class="btn btn-outline btn-sm" data-export>${icon("download")} Export CSV</button>`,
    body: `<div class="panel"><div class="panel-head"><input class="input" data-search placeholder="Search name, email, phone…" style="max-width:360px;height:44px"></div><div data-t>${table()}</div></div>`,
    mount(root) {
      root.querySelector("[data-search]").addEventListener("input", debounce((e) => { q = e.target.value.trim().toLowerCase(); root.querySelector("[data-t]").innerHTML = table(); }, 120));
      root.querySelector("[data-t]").addEventListener("click", async (e) => {
        const b = e.target.closest("[data-mkadmin]"); if (!b) return;
        if (!await confirmDialog("Make this customer an admin?", `${b.dataset.mkadmin} will get full access to orders, products, customers and settings.`, { okLabel: "Make admin" })) return;
        try { await api.adminSetRole(b.dataset.mkadmin, "admin"); toast("Admin access granted", { type: "success" }); navigate("/admin/admins"); }
        catch (err) { toast(err.message, { type: "error" }); }
      });
      root.querySelector("[data-export]").addEventListener("click", () => downloadCSV("lalitya-customers.csv", [["Name", "Email", "Phone", "City", "Joined", "Orders", "Lifetime spend"], ...rows.map((r) => [r.fullName, r.email, r.phone, r.city, fmtDate(r.createdAt), r.count, r.spend])]));
    },
  };
}

// ---------------- ADMIN TEAM ----------------
async function adminsView() {
  let people = await api.adminCustomers();
  const status = await api.adminSetupStatus();
  const meId = state.user.id;
  const table = () => {
    const admins = people.filter((p) => p.role === "admin");
    return `<div class="table-wrap"><table class="atable"><thead><tr><th>Admin</th><th>Phone</th><th>Added</th><th style="text-align:right"></th></tr></thead><tbody>
      ${admins.map((a) => `<tr><td><div class="pname" style="min-width:0"><span style="width:38px;height:38px;border-radius:50%;background:var(--wine);color:#fff;display:grid;place-items:center;font-weight:700;font-size:13px;flex:none">${esc(initials(a.fullName || a.email))}</span><div><b>${esc(a.fullName || "—")}${a.id === meId ? ` <span class="status-badge st-confirmed" style="height:22px;font-size:10px">You</span>` : ""}</b><span>${esc(a.email)}</span></div></div></td>
        <td>${esc(a.phone || "—")}</td><td>${fmtDate(a.createdAt)}</td>
        <td><div class="row-actions">${a.id === meId ? `<span class="muted" style="font-size:12px">Can't remove yourself</span>` : `<button class="btn btn-xs btn-ghost" style="color:var(--danger)" data-demote="${esc(a.email)}">Remove admin access</button>`}</div></td></tr>`).join("")}
    </tbody></table></div>`;
  };
  return {
    title: "Admins",
    sub: "Give your team access to this console. Admins can manage orders, products, customers and other admins.",
    actions: "",
    body: `
      <div class="admin-grid-2">
        <div class="panel"><div class="panel-head"><h3>Admin team</h3><span class="muted" style="font-size:13px" data-count>${people.filter((p) => p.role === "admin").length} admins</span></div><div data-t>${table()}</div></div>
        <div>
          <form class="panel" data-create novalidate>
            <div class="panel-head"><h3>Create new admin</h3></div>
            ${status.canCreateAdmins ? "" : `<div class="form-error" style="margin-bottom:14px;background:#FFF4E0;color:#9A6212">To create brand-new admin logins, add <b>SUPABASE_SERVICE_ROLE_KEY</b> in Vercel → Settings → Environment Variables and redeploy (see README). Until then, use “Promote existing customer” below.</div>`}
            <div style="display:grid;gap:12px">
              <div class="field"><label>Full name</label><input class="input" name="fullName" required></div>
              <div class="field"><label>Email (their login)</label><input class="input" name="email" type="email" required autocomplete="off"></div>
              <div class="field"><label>Mobile (optional)</label><input class="input" name="phone" inputmode="tel"></div>
              <div class="field"><label>Temporary password (min 8)</label>
                <div style="display:flex;gap:8px"><input class="input" name="password" required minlength="8" autocomplete="new-password"><button type="button" class="btn btn-outline btn-xs" data-gen style="height:50px">Generate</button></div>
                <span class="hint">Share it privately — they can change it in My account → Password.</span></div>
            </div>
            <button class="btn btn-sm btn-rose btn-block" style="margin-top:16px">${icon("plus")} Create admin account</button>
          </form>
          <form class="panel" data-promote novalidate>
            <div class="panel-head"><h3>Promote existing customer</h3></div>
            <p class="muted" style="margin:0 0 12px;font-size:13.5px">Already registered on the website? Enter their email to give them admin access.</p>
            <div style="display:flex;gap:8px"><input class="input" name="email" type="email" placeholder="customer@email.com" required><button class="btn btn-sm">Make admin</button></div>
          </form>
        </div>
      </div>`,
    mount(root) {
      const t = root.querySelector("[data-t]");
      const reload = async () => {
        people = await api.adminCustomers();
        t.innerHTML = table();
        root.querySelector("[data-count]").textContent = `${people.filter((p) => p.role === "admin").length} admins`;
      };
      t.addEventListener("click", async (e) => {
        const b = e.target.closest("[data-demote]"); if (!b) return;
        if (!await confirmDialog("Remove admin access?", `${b.dataset.demote} will become a normal customer and lose access to this console.`, { okLabel: "Remove access", danger: true })) return;
        try { await api.adminSetRole(b.dataset.demote, "customer"); toast("Admin access removed", { type: "success" }); reload(); }
        catch (err) { toast(err.message, { type: "error" }); }
      });
      const create = root.querySelector("[data-create]");
      create.querySelector("[data-gen]").addEventListener("click", () => {
        const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
        const arr = new Uint32Array(10); crypto.getRandomValues(arr);
        create.password.value = Array.from(arr, (n) => chars[n % chars.length]).join("") + "@" + (arr[0] % 90 + 10);
      });
      create.addEventListener("submit", async (e) => {
        e.preventDefault();
        const d = formData(create);
        if (!d.fullName) return showFormError(create, "Please enter a name.");
        if (!/^\S+@\S+\.\S+$/.test(d.email || "")) return showFormError(create, "Please enter a valid email address.");
        if ((d.password || "").length < 8) return showFormError(create, "Password must be at least 8 characters.");
        const btn = create.querySelector(".btn-rose"); setBusy(btn, true); showFormError(create, null);
        try {
          await api.adminCreateAdmin(d);
          toast(`Admin account created for ${d.email}`, { type: "success", timeout: 5000 });
          create.reset(); reload();
        } catch (err) { showFormError(create, err.message); }
        setBusy(btn, false);
      });
      const promote = root.querySelector("[data-promote]");
      promote.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = promote.email.value.trim();
        if (!email) return showFormError(promote, "Enter their email address.");
        const btn = promote.querySelector(".btn"); setBusy(btn, true); showFormError(promote, null);
        try { await api.adminSetRole(email, "admin"); toast(`${email} is now an admin`, { type: "success" }); promote.reset(); reload(); }
        catch (err) { showFormError(promote, err.message); }
        setBusy(btn, false);
      });
    },
  };
}

// ---------------- FIRST-TIME SETUP (/admin/setup) ----------------
export async function adminSetup() {
  if (state.user && state.user.role === "admin") return { redirect: "/admin" };
  const st = await api.adminSetupStatus();
  const closed = !st.setupAvailable;
  return {
    admin: true,
    title: "Admin setup",
    html: `
    <section class="admin-login">
      <div class="card" style="padding:36px;width:min(480px,100%)">
        <div style="display:flex;gap:12px;align-items:center;margin-bottom:20px"><img src="/assets/img/logo-192.png" alt="" style="width:52px;height:52px;border-radius:50%"><div><b style="font-family:var(--serif);font-size:24px;color:var(--wine)">Create the owner account</b><div class="eyebrow" style="font-size:10px">One-time admin setup</div></div></div>
        ${closed ? `
          <div class="form-ok" style="background:#FFF4E0;color:#9A6212">${MODE === "demo" ? "Demo mode already has an admin account." : "Setup is closed — an admin already exists, or setup isn't switched on (needs ADMIN_SETUP_CODE and SUPABASE_SERVICE_ROLE_KEY in Vercel)."}</div>
          <a class="btn btn-block btn-rose" style="margin-top:16px" href="/admin/login">Go to admin login</a>`
        : `
        <p class="muted" style="margin:0 0 18px;font-size:14px">This page works only once — while no admin exists. You'll need the <b>setup code</b> you saved as <code>ADMIN_SETUP_CODE</code> in Vercel.</p>
        <form data-form style="display:grid;gap:14px" novalidate>
          <div class="field"><label>Your full name</label><input class="input" name="fullName" required autocomplete="name"></div>
          <div class="form-grid" style="gap:14px">
            <div class="field"><label>Email (admin login)</label><input class="input" name="email" type="email" required autocomplete="username"></div>
            <div class="field"><label>Mobile</label><input class="input" name="phone" inputmode="tel" autocomplete="tel"></div>
          </div>
          ${pwField("password", "Password (min 8 characters)", { autocomplete: "new-password", minlength: 8 })}
          ${pwField("confirm", "Confirm password", { autocomplete: "new-password", minlength: 8 })}
          <div class="field"><label>Setup code</label><input class="input" name="setupCode" required autocomplete="off" placeholder="from ADMIN_SETUP_CODE"></div>
          <button class="btn btn-block btn-rose">Create owner account <span class="arrow"></span></button>
        </form>`}
        <a href="/" class="muted" style="display:block;text-align:center;margin-top:18px;font-size:13px">← Back to store</a>
      </div>
    </section>`,
    mount(root) {
      bindPw(root);
      const form = root.querySelector("[data-form]");
      if (!form) return;
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const d = formData(form);
        if (!d.fullName) return showFormError(form, "Please enter your name.");
        if (!/^\S+@\S+\.\S+$/.test(d.email || "")) return showFormError(form, "Please enter a valid email address.");
        if ((d.password || "").length < 8) return showFormError(form, "Password must be at least 8 characters.");
        if (d.password !== d.confirm) return showFormError(form, "Passwords don't match.");
        if (!d.setupCode) return showFormError(form, "Please enter the setup code.");
        const btn = form.querySelector(".btn"); setBusy(btn, true); showFormError(form, null);
        try {
          await api.bootstrapAdmin({ fullName: d.fullName, email: d.email, phone: d.phone, password: d.password, setupCode: d.setupCode });
          await api.signIn(d.email, d.password);
          await refreshUser(); await loadCatalogue();
          toast("Owner account created — welcome! ✨", { type: "success", timeout: 5000 });
          navigate("/admin", { replace: true });
        } catch (err) { showFormError(form, err.message); setBusy(btn, false); }
      });
    },
  };
}

// ---------------- COUPONS ----------------
async function couponsView() {
  let coupons = await api.listCoupons();
  const table = () => coupons.length ? `<div class="table-wrap"><table class="atable"><thead><tr><th>Code</th><th>Offer</th><th>Min order</th><th>Status</th><th style="text-align:right"></th></tr></thead><tbody>
    ${coupons.map((c) => `<tr data-code="${esc(c.code)}"><td><b style="font-family:monospace;font-size:14px;letter-spacing:.06em">${esc(c.code)}</b><div class="muted" style="font-size:12px">${esc(c.description || "")}</div></td>
      <td>${c.discountType === "percent" ? `${c.value}% off${c.maxDiscount ? ` (max ${inr(c.maxDiscount)})` : ""}` : `${inr(c.value)} off`}</td><td>${c.minOrder ? inr(c.minOrder) : "—"}</td>
      <td>${c.isActive && !(c.expiresAt && new Date(c.expiresAt) < new Date()) ? `<span class="status-badge st-delivered">Active</span>` : `<span class="status-badge st-returned">${c.isActive ? "Expired" : "Off"}</span>`}${c.expiresAt ? `<div class="muted" style="font-size:11.5px">until ${fmtDate(c.expiresAt)}</div>` : ""}</td>
      <td><div class="row-actions"><button class="btn btn-xs" data-edit>${icon("edit")} Edit</button><button class="btn btn-xs btn-ghost" data-del style="color:var(--danger)">${icon("trash")}</button></div></td></tr>`).join("")}
    </tbody></table></div>` : `<p class="muted">No coupons yet.</p>`;
  return {
    title: "Coupons",
    sub: "Promo codes customers can apply in their bag. Discounts are calculated securely on the server.",
    actions: `<button class="btn btn-sm" data-new>${icon("plus")} New coupon</button>`,
    body: `<div class="panel" data-t>${table()}</div>`,
    mount(root) {
      const box = root.querySelector("[data-t]");
      const after = async () => { coupons = await api.listCoupons(); box.innerHTML = table(); };
      const editor = (c) => {
        const d = c || { code: "", description: "", discountType: "percent", value: 10, minOrder: 0, maxDiscount: null, isActive: true, expiresAt: null };
        const m = openModal(`<div class="modal-head"><h3>${c ? "Edit coupon" : "New coupon"}</h3></div><form class="modal-body" data-f><div class="form-grid">
          <div class="field"><label>Code *</label><input class="input" name="code" required value="${esc(d.code)}" ${c ? "readonly" : ""} style="text-transform:uppercase" placeholder="DIWALI20"></div>
          <div class="field"><label>Type</label><select class="input" name="discountType"><option value="percent" ${d.discountType === "percent" ? "selected" : ""}>Percentage (%)</option><option value="flat" ${d.discountType === "flat" ? "selected" : ""}>Flat amount (₹)</option></select></div>
          <div class="field"><label>Value *</label><input class="input" type="number" min="1" name="value" required value="${esc(d.value)}"></div>
          <div class="field"><label>Minimum order (₹)</label><input class="input" type="number" min="0" name="minOrder" value="${esc(d.minOrder || 0)}"></div>
          <div class="field"><label>Max discount (₹, for %)</label><input class="input" type="number" min="0" name="maxDiscount" value="${esc(d.maxDiscount ?? "")}" placeholder="no cap"></div>
          <div class="field"><label>Expires on</label><input class="input" type="date" name="expiresAt" value="${d.expiresAt ? String(d.expiresAt).slice(0, 10) : ""}"></div>
          <div class="field full"><label>Description (shown to customer)</label><input class="input" name="description" value="${esc(d.description || "")}" placeholder="20% off festive orders"></div>
          <div class="field full"><label class="switch"><input type="checkbox" name="isActive" ${d.isActive ? "checked" : ""}> Active</label></div>
        </div><div style="display:flex;gap:10px;justify-content:flex-end;margin-top:22px"><button type="button" class="btn btn-outline btn-sm" data-close>Cancel</button><button class="btn btn-sm btn-rose">Save coupon</button></div></form>`, { width: 620 });
        const f = m.querySelector("[data-f]");
        f.addEventListener("submit", async (e) => {
          e.preventDefault();
          const x = formData(f);
          if (!/^[A-Za-z0-9_-]{3,24}$/.test(x.code)) return showFormError(f, "Code must be 3–24 letters/numbers.");
          if (!(Number(x.value) > 0)) return showFormError(f, "Please enter a discount value.");
          if (x.discountType === "percent" && Number(x.value) > 90) return showFormError(f, "Percentage can't exceed 90%.");
          const btn = f.querySelector(".btn-rose"); setBusy(btn, true);
          try {
            await api.saveCoupon({ code: x.code, description: x.description, discountType: x.discountType, value: Number(x.value), minOrder: Number(x.minOrder) || 0, maxDiscount: x.maxDiscount ? Number(x.maxDiscount) : null, isActive: f.isActive.checked, expiresAt: x.expiresAt ? new Date(x.expiresAt + "T23:59:59").toISOString() : null });
            closeModal(); toast("Coupon saved", { type: "success" }); after();
          } catch (err) { showFormError(f, err.message); setBusy(btn, false); }
        });
      };
      root.querySelector("[data-new]").addEventListener("click", () => editor(null));
      box.addEventListener("click", async (e) => {
        const row = e.target.closest("[data-code]"); if (!row) return;
        const c = coupons.find((x) => x.code === row.dataset.code);
        if (e.target.closest("[data-edit]")) editor(c);
        if (e.target.closest("[data-del]") && await confirmDialog("Delete coupon?", `${c.code} will stop working immediately.`, { okLabel: "Delete", danger: true })) {
          try { await api.deleteCoupon(c.code); after(); } catch (err) { toast(err.message, { type: "error" }); }
        }
      });
    },
  };
}

// ---------------- REPORTS ----------------
async function reportsView({ orders }) {
  let subs = [];
  try { subs = await api.listSubscribers(); } catch { /* ignore */ }
  let range = "30";
  const inRange = () => orders.filter((o) => range === "all" || (Date.now() - new Date(o.createdAt)) / 864e5 <= Number(range));
  const body = () => {
    const os = inRange(); const rev = os.filter(isRevenue);
    const total = rev.reduce((s, o) => s + o.total, 0);
    const byCat = {}; const byProd = {};
    rev.forEach((o) => o.items.forEach((i) => {
      const p = state.products.find((x) => x.id === i.productId);
      const cn = p ? ((categoryById(p.categoryId) || {}).name || "Other") : "Other";
      byCat[cn] = (byCat[cn] || 0) + i.lineTotal;
      byProd[i.productName] = byProd[i.productName] || { q: 0, v: 0 }; byProd[i.productName].q += i.quantity; byProd[i.productName].v += i.lineTotal;
    }));
    const catMax = Math.max(1, ...Object.values(byCat));
    return `
      <div class="kpis">
        <div class="kpi"><small>Revenue</small><b>${inr(total)}</b><span>accepted orders</span></div>
        <div class="kpi"><small>Orders</small><b>${os.length}</b><span>${rev.length} accepted · ${os.filter((o) => o.status === "pending").length} pending</span></div>
        <div class="kpi"><small>Avg. order value</small><b>${inr(rev.length ? total / rev.length : 0)}</b><span>per accepted order</span></div>
        <div class="kpi"><small>Cancel / reject rate</small><b>${os.length ? Math.round((os.filter((o) => ["cancelled", "rejected"].includes(o.status)).length / os.length) * 100) : 0}%</b><span>of all orders</span></div>
      </div>
      <div class="admin-grid-2">
        <div class="panel"><div class="panel-head"><h3>Top products</h3></div>
          ${Object.keys(byProd).length ? `<table class="atable"><thead><tr><th>Product</th><th>Units</th><th>Revenue</th></tr></thead><tbody>${Object.entries(byProd).sort((a, b) => b[1].v - a[1].v).slice(0, 10).map(([n, v]) => `<tr><td>${esc(n)}</td><td>${v.q}</td><td><b>${inr(v.v)}</b></td></tr>`).join("")}</tbody></table>` : `<p class="muted">No sales in this period.</p>`}</div>
        <div class="panel"><div class="panel-head"><h3>Revenue by category</h3></div>
          ${Object.keys(byCat).length ? Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([n, v]) => `<div style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;font-size:13px"><span>${esc(n)}</span><b>${inr(v)}</b></div><div class="bar" style="height:8px;background:var(--line);border-radius:6px;overflow:hidden;margin-top:5px"><i style="display:block;height:100%;width:${(v / catMax) * 100}%;background:linear-gradient(90deg,var(--rose),var(--wine))"></i></div></div>`).join("") : `<p class="muted">No sales in this period.</p>`}</div>
      </div>
      <div class="panel"><div class="panel-head"><h3>Newsletter subscribers (${subs.length})</h3><button class="btn btn-outline btn-xs" data-subs ${subs.length ? "" : "disabled"}>${icon("download")} Export</button></div>
        ${subs.length ? `<div style="display:flex;flex-wrap:wrap;gap:8px">${subs.slice(0, 60).map((s) => `<span class="chip chip-sm">${esc(s.email)}</span>`).join("")}</div>` : `<p class="muted">No subscribers yet.</p>`}</div>`;
  };
  return {
    title: "Reports",
    sub: "Sales performance and exports.",
    actions: `<select class="select" data-range><option value="7">Last 7 days</option><option value="30" selected>Last 30 days</option><option value="90">Last 90 days</option><option value="365">Last 12 months</option><option value="all">All time</option></select><button class="btn btn-outline btn-sm" data-export>${icon("download")} Orders CSV</button>`,
    body: `<div data-r>${body()}</div>`,
    mount(root) {
      root.querySelector("[data-range]").addEventListener("change", (e) => { range = e.target.value; root.querySelector("[data-r]").innerHTML = body(); });
      root.addEventListener("click", (e) => {
        if (e.target.closest("[data-subs]")) downloadCSV("lalitya-subscribers.csv", [["Email", "Subscribed"], ...subs.map((s) => [s.email, fmtDate(s.createdAt)])]);
        if (e.target.closest("[data-export]")) downloadCSV(`lalitya-sales-${range}d.csv`, [["Order", "Date", "Status", "Customer", "Total"], ...inRange().map((o) => [o.orderNumber, new Date(o.createdAt).toLocaleDateString("en-IN"), STATUS_LABEL[o.status], o.customerName, o.total])]);
      });
    },
  };
}
