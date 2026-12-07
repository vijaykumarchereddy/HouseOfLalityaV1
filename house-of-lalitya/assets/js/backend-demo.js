// DEMO backend — everything lives in this browser's localStorage.
// Used automatically when Supabase isn't configured, so the full site can be previewed.
// Mirrors the server rules in supabase/schema.sql (pricing, stock, statuses).
import { SEED } from "./seed-data.js";
import { sellingPrice, shippingFor, computeCouponDiscount } from "./api.js";

const DB_KEY = "hl_demo_db_v1";
const SESSION_KEY = "hl_demo_session";
const wait = (ms = 120) => new Promise((r) => setTimeout(r, ms));
const clone = (x) => JSON.parse(JSON.stringify(x));
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : "id-" + Date.now() + Math.random().toString(16).slice(2));
const now = () => new Date().toISOString();

function freshDb() {
  return {
    seq: 1000,
    users: [
      { id: "demo-admin", email: "admin@houseoflalitya.in", password: "Admin@123", fullName: "Lalitya Admin", phone: "9346421486", role: "admin", createdAt: now() },
      { id: "demo-ananya", email: "ananya@example.com", password: "Lalitya@123", fullName: "Ananya Deshmukh", phone: "9346421486", role: "customer", createdAt: now() },
    ],
    categories: clone(SEED.categories),
    collections: clone(SEED.collections),
    products: clone(SEED.products),
    reviews: clone(SEED.reviews),
    coupons: clone(SEED.coupons),
    addresses: [
      { id: uuid(), userId: "demo-ananya", label: "Home", fullName: "Ananya Deshmukh", phone: "9346421486", line1: "10-32-5/c", line2: "Cooperative Colony, Christina Peta 7th Line", city: "Kavali", state: "Andhra Pradesh", pincode: "524201", country: "India", isDefault: true },
    ],
    wishlist: [],
    orders: [],
    newsletter: [],
  };
}

function load() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  const db = freshDb();
  save(db);
  return db;
}
function save(db) {
  try { localStorage.setItem(DB_KEY, JSON.stringify(db)); }
  catch { throw new Error("Browser storage is full (demo mode). Use smaller images or connect Supabase."); }
}

export function createBackend() {
  let db = load();
  const listeners = new Set();
  const orderListeners = new Set();

  // cross-tab: admin in one tab sees orders placed in another
  window.addEventListener("storage", (e) => {
    if (e.key !== DB_KEY || !e.newValue) return;
    const before = new Set(db.orders.map((o) => o.id));
    db = JSON.parse(e.newValue);
    db.orders.filter((o) => !before.has(o.id)).forEach((o) => orderListeners.forEach((cb) => cb(clone(o))));
  });

  const sessionUserId = () => localStorage.getItem(SESSION_KEY);
  const me = () => db.users.find((u) => u.id === sessionUserId()) || null;
  const requireUser = () => { const u = me(); if (!u) throw new Error("Please sign in first."); return u; };
  const requireAdmin = () => { const u = requireUser(); if (u.role !== "admin") throw new Error("Not authorised"); return u; };
  const publicUser = (u) => u && ({ id: u.id, email: u.email, fullName: u.fullName, phone: u.phone, role: u.role });
  const emit = (event) => listeners.forEach((cb) => setTimeout(() => cb(event), 0));
  const restock = (o) => o.items.forEach((i) => {
    const p = db.products.find((x) => x.id === i.productId);
    if (p) p.stockQuantity += i.quantity;
  });
  const findCoupon = (code) => db.coupons.find((c) => c.code.toUpperCase() === String(code || "").trim().toUpperCase() && c.isActive);
  const upsert = (table, obj) => {
    const list = db[table];
    if (obj.id) {
      const i = list.findIndex((x) => x.id === obj.id);
      if (i < 0) throw new Error("Not found");
      list[i] = { ...list[i], ...obj };
      return list[i];
    }
    const row = { ...obj, id: uuid(), createdAt: now() };
    list.push(row);
    return row;
  };
  const uniqueSlug = (table, obj) => {
    if (db[table].some((x) => x.slug === obj.slug && x.id !== obj.id)) {
      throw new Error("That URL name (slug) is already used — please change the name or slug.");
    }
  };

  return {
    mode: "demo",

    // ---------------- AUTH ----------------
    async currentUser() { return publicUser(me()); },
    async signIn(email, password) {
      await wait(300);
      const u = db.users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
      if (!u || u.password !== password) throw new Error("Incorrect email or password.");
      localStorage.setItem(SESSION_KEY, u.id);
      emit("SIGNED_IN");
      return publicUser(u);
    },
    async signUp({ fullName, email, phone, password }) {
      await wait(300);
      if (db.users.some((x) => x.email.toLowerCase() === email.trim().toLowerCase())) {
        throw new Error("An account with this email already exists. Please sign in.");
      }
      const u = { id: uuid(), email: email.trim().toLowerCase(), password, fullName, phone, role: "customer", createdAt: now() };
      db.users.push(u); save(db);
      localStorage.setItem(SESSION_KEY, u.id);
      emit("SIGNED_IN");
      return { user: publicUser(u) };
    },
    async signOut() { localStorage.removeItem(SESSION_KEY); emit("SIGNED_OUT"); },
    async sendPasswordReset(email) {
      await wait(300);
      const u = db.users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
      if (u) localStorage.setItem("hl_demo_reset", u.id);
    },
    async updatePassword(password) {
      const id = sessionUserId() || localStorage.getItem("hl_demo_reset");
      const u = db.users.find((x) => x.id === id);
      if (!u) throw new Error("Reset link expired. Please request a new one.");
      u.password = password; save(db);
      localStorage.removeItem("hl_demo_reset");
    },
    async changePassword(current, next) {
      const u = requireUser();
      if (u.password !== current) throw new Error("Your current password is incorrect.");
      u.password = next; save(db);
    },
    onAuthChange(cb) { listeners.add(cb); return () => listeners.delete(cb); },
    async updateProfile({ fullName, phone }) {
      const u = requireUser(); u.fullName = fullName; u.phone = phone; save(db); return publicUser(u);
    },

    // ---------------- CATALOGUE ----------------
    async listCategories() { await wait(60); return clone(db.categories).sort((a, b) => a.displayOrder - b.displayOrder); },
    async listCollections() { return clone(db.collections).sort((a, b) => a.displayOrder - b.displayOrder); },
    async listProducts() {
      const admin = me() && me().role === "admin";
      return clone(db.products.filter((p) => admin || p.isActive))
        .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
    },
    async listReviews(productId) {
      return clone(db.reviews.filter((r) => r.productId === productId)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
    async addReview(productId, { rating, title, comment, userName }) {
      const u = requireUser();
      const bought = db.orders.some((o) => o.userId === u.id && ["delivered", "return_requested", "returned"].includes(o.status)
        && o.items.some((i) => i.productId === productId));
      if (!bought) throw new Error("You can review this piece once your order has been delivered.");
      if (db.reviews.some((r) => r.productId === productId && r.userId === u.id)) throw new Error("You've already reviewed this piece.");
      const r = { id: uuid(), productId, userId: u.id, userName, rating, title, comment, verified: true, createdAt: now() };
      db.reviews.push(r);
      const p = db.products.find((x) => x.id === productId);
      if (p) { p.rating = Math.round(((p.rating * p.reviewCount) + rating) / (p.reviewCount + 1) * 10) / 10; p.reviewCount += 1; }
      save(db);
      return clone(r);
    },

    // ---------------- ADDRESSES ----------------
    async listAddresses() { const u = requireUser(); return clone(db.addresses.filter((a) => a.userId === u.id)); },
    async saveAddress(a) {
      const u = requireUser();
      if (a.isDefault) db.addresses.filter((x) => x.userId === u.id).forEach((x) => { x.isDefault = false; });
      const row = upsert("addresses", { ...a, userId: u.id });
      save(db); return clone(row);
    },
    async deleteAddress(id) { const u = requireUser(); db.addresses = db.addresses.filter((a) => !(a.id === id && a.userId === u.id)); save(db); },

    // ---------------- WISHLIST ----------------
    async listWishlist() { const u = me(); if (!u) return []; return db.wishlist.filter((w) => w.userId === u.id).map((w) => w.productId); },
    async setWishlist(productId, on) {
      const u = requireUser();
      db.wishlist = db.wishlist.filter((w) => !(w.userId === u.id && w.productId === productId));
      if (on) db.wishlist.push({ userId: u.id, productId });
      save(db);
    },

    // ---------------- CART / ORDERS ----------------
    async validateCoupon(code, subtotal) {
      await wait(200);
      const c = findCoupon(code);
      if (!c) return { valid: false, message: "This code is not valid" };
      if (subtotal < c.minOrder) return { valid: false, message: `Add items worth ₹${Math.ceil(c.minOrder - subtotal)} more to use ${c.code}` };
      return { valid: true, code: c.code, discount: computeCouponDiscount(c, subtotal), message: c.description };
    },
    async placeOrder({ items, contact, address, coupon, note }) {
      await wait(500);
      const u = requireUser();
      if (!items || !items.length) throw new Error("Your bag is empty");
      if (!contact.name || !contact.phone) throw new Error("Name and mobile number are required");
      if (!address.line1 || !address.pincode) throw new Error("Delivery address is incomplete");
      const lines = [];
      let subtotal = 0;
      for (const it of items) {
        const qty = Math.max(1, Math.min(10, Number(it.quantity) || 1));
        const p = db.products.find((x) => x.id === it.productId && x.isActive);
        if (!p) throw new Error("A piece in your bag is no longer available");
        const already = lines.filter((l) => l.productId === p.id).reduce((s, l) => s + l.quantity, 0);
        if (p.stockQuantity < qty + already) throw new Error(`${p.name} has only ${p.stockQuantity} left in stock`);
        const price = sellingPrice(p);
        lines.push({ id: uuid(), productId: p.id, productName: p.name, productImage: p.images[0] || "", sku: p.sku || "",
          size: it.size || "", colour: it.colour || "", unitPrice: price, quantity: qty, lineTotal: price * qty });
        subtotal += price * qty;
      }
      lines.forEach((l) => { db.products.find((x) => x.id === l.productId).stockQuantity -= l.quantity; });
      const c = findCoupon(coupon);
      const discount = c ? computeCouponDiscount(c, subtotal) : 0;
      const shippingFee = shippingFor(subtotal - discount);
      db.seq += 1;
      const d = new Date();
      const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
      const order = {
        id: uuid(), orderNumber: `HL${ymd}-${db.seq}`, userId: u.id,
        customerName: contact.name, customerEmail: contact.email || u.email, customerPhone: contact.phone,
        shippingAddress: address, subtotal, discount, shippingFee, total: subtotal - discount + shippingFee,
        couponCode: discount > 0 ? c.code : null, paymentMethod: "cod", status: "pending",
        statusHistory: [{ status: "pending", at: now(), by: "customer", note: "Order placed" }],
        customerNote: note || "", adminNote: "", returnReason: "", createdAt: now(), updatedAt: now(), items: lines,
      };
      db.orders.push(order); save(db);
      return { id: order.id, orderNumber: order.orderNumber, total: order.total };
    },
    async myOrders() { const u = requireUser(); return clone(db.orders.filter((o) => o.userId === u.id)).reverse(); },
    async getOrder(id) {
      const u = requireUser();
      const o = db.orders.find((x) => x.id === id && (x.userId === u.id || u.role === "admin"));
      return o ? clone(o) : null;
    },
    async cancelOrder(id, reason) {
      const u = requireUser();
      const o = db.orders.find((x) => x.id === id && x.userId === u.id);
      if (!o) throw new Error("Order not found");
      if (!["pending", "confirmed"].includes(o.status)) throw new Error("This order can no longer be cancelled online — please contact us");
      restock(o);
      o.status = "cancelled"; o.updatedAt = now();
      o.statusHistory.push({ status: "cancelled", at: now(), by: "customer", note: reason || "Cancelled by customer" });
      save(db);
    },
    async requestReturn(id, reason) {
      const u = requireUser();
      const o = db.orders.find((x) => x.id === id && x.userId === u.id);
      if (!o) throw new Error("Order not found");
      if (o.status !== "delivered") throw new Error("Returns can be requested after delivery");
      o.status = "return_requested"; o.returnReason = reason; o.updatedAt = now();
      o.statusHistory.push({ status: "return_requested", at: now(), by: "customer", note: reason });
      save(db);
    },
    async subscribe(email) {
      const e = email.trim().toLowerCase();
      if (!db.newsletter.some((n) => n.email === e)) { db.newsletter.push({ email: e, createdAt: now() }); save(db); }
    },

    // ---------------- ADMIN ----------------
    async adminOrders() { requireAdmin(); return clone(db.orders).reverse(); },
    async adminUpdateOrderStatus(id, status, note) {
      requireAdmin();
      const o = db.orders.find((x) => x.id === id);
      if (!o) throw new Error("Order not found");
      const closed = ["cancelled", "rejected", "returned"];
      if (closed.includes(status) && !closed.includes(o.status)) restock(o);
      o.status = status; o.updatedAt = now();
      if (note) o.adminNote = note;
      o.statusHistory.push({ status, at: now(), by: "admin", note: note || "" });
      save(db);
    },
    async adminCustomers() {
      requireAdmin();
      return db.users.map((u) => ({ id: u.id, email: u.email, fullName: u.fullName, phone: u.phone, role: u.role, createdAt: u.createdAt }));
    },
    async saveProduct(p) {
      requireAdmin(); uniqueSlug("products", p);
      if (p.sku && db.products.some((x) => x.sku === p.sku && x.id !== p.id)) throw new Error("That SKU is already used by another product.");
      const row = upsert("products", p.id ? p : { rating: 0, reviewCount: 0, ...p });
      save(db); return clone(row);
    },
    async deleteProduct(id) { requireAdmin(); db.products = db.products.filter((p) => p.id !== id); save(db); },
    async saveCategory(c) { requireAdmin(); uniqueSlug("categories", c); const r = upsert("categories", c); save(db); return clone(r); },
    async deleteCategory(id) {
      requireAdmin();
      db.categories = db.categories.filter((c) => c.id !== id);
      db.products.forEach((p) => { if (p.categoryId === id) p.categoryId = null; });
      save(db);
    },
    async saveCollection(c) { requireAdmin(); uniqueSlug("collections", c); const r = upsert("collections", c); save(db); return clone(r); },
    async deleteCollection(id) {
      requireAdmin();
      db.collections = db.collections.filter((c) => c.id !== id);
      db.products.forEach((p) => { if (p.collectionId === id) p.collectionId = null; });
      save(db);
    },
    async setProductsCollection(ids, collectionId) {
      requireAdmin();
      db.products.forEach((p) => { if (ids.includes(p.id)) p.collectionId = collectionId; });
      save(db);
    },
    async uploadImage(blob) {
      requireAdmin();
      return await new Promise((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(r.result);
        r.onerror = () => reject(new Error("Could not read image"));
        r.readAsDataURL(blob);
      });
    },
    async listCoupons() { requireAdmin(); return clone(db.coupons); },
    async saveCoupon(c) {
      requireAdmin();
      const code = c.code.trim().toUpperCase();
      const i = db.coupons.findIndex((x) => x.code === code);
      const row = { ...c, code };
      if (i >= 0) db.coupons[i] = { ...db.coupons[i], ...row }; else db.coupons.push(row);
      save(db);
    },
    async deleteCoupon(code) { requireAdmin(); db.coupons = db.coupons.filter((c) => c.code !== code); save(db); },
    async listSubscribers() { requireAdmin(); return clone(db.newsletter).reverse(); },
    // ---- admin team (mirrors admin_set_role + /api/admin-users rules) ----
    async adminSetRole(email, role) {
      const me_ = requireAdmin();
      const u = db.users.find((x) => x.email.toLowerCase() === String(email).trim().toLowerCase());
      if (!u) throw new Error(`No account found for ${String(email).trim()} — ask them to sign up first, or use "Create new admin"`);
      if (role === "customer" && u.role === "admin") {
        if (u.id === me_.id) throw new Error("You can't remove your own admin access");
        if (db.users.filter((x) => x.role === "admin").length <= 1) throw new Error("At least one admin must remain");
      }
      u.role = role; save(db);
      return publicUser(u);
    },
    async adminSetupStatus() { return { setupAvailable: !db.users.some((u) => u.role === "admin"), canCreateAdmins: true }; },
    async adminCreateAdmin({ fullName, email, phone, password }) {
      requireAdmin();
      await wait(300);
      const e = String(email || "").trim().toLowerCase();
      if (!String(fullName || "").trim()) throw new Error("Please enter a name.");
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) throw new Error("Please enter a valid email address.");
      if (String(password || "").length < 8) throw new Error("Password must be at least 8 characters.");
      if (db.users.some((x) => x.email === e)) throw new Error("This email already has an account — use “Make admin” to promote it instead.");
      const u = { id: uuid(), email: e, password, fullName: String(fullName).trim(), phone: String(phone || ""), role: "admin", createdAt: now() };
      db.users.push(u); save(db);
      return { id: u.id, email: e, promoted: false };
    },
    async bootstrapAdmin({ fullName, email, phone, password }) {
      if (db.users.some((u) => u.role === "admin")) throw new Error("An admin already exists. Please sign in at /admin/login.");
      const u = { id: uuid(), email: String(email).trim().toLowerCase(), password, fullName, phone, role: "admin", createdAt: now() };
      db.users.push(u); save(db);
      return { id: u.id, email: u.email, promoted: false };
    },
    onNewOrder(cb) { orderListeners.add(cb); return () => orderListeners.delete(cb); },

    // demo only
    resetDemo() { localStorage.removeItem(DB_KEY); localStorage.removeItem(SESSION_KEY); db = load(); },
  };
}
