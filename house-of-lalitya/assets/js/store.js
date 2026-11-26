// App state: catalogue cache, signed-in user, bag (cart), wishlist, recently viewed.
import { api, sellingPrice, shippingFor } from "./api.js";

export const state = {
  user: null,
  categories: [],
  collections: [],
  products: [],
  wishlist: new Set(),
  coupon: null, // { code, discount, message }
};

// ---- tiny event bus ----
const subs = {};
export const on = (evt, cb) => { (subs[evt] ||= new Set()).add(cb); return () => subs[evt].delete(cb); };
export const emit = (evt, data) => (subs[evt] || []).forEach((cb) => cb(data));

const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* full */ } },
};

// ---- catalogue ----
export async function loadCatalogue() {
  const [categories, collections, products] = await Promise.all([
    api.listCategories(), api.listCollections(), api.listProducts(),
  ]);
  state.categories = categories;
  state.collections = collections;
  state.products = products;
  emit("catalogue");
}
export const activeProducts = () => state.products.filter((p) => p.isActive);
export const activeCategories = () => state.categories.filter((c) => c.isActive).sort((a, b) => a.displayOrder - b.displayOrder);
export const activeCollections = () => state.collections.filter((c) => c.isActive).sort((a, b) => a.displayOrder - b.displayOrder);
export const productById = (id) => state.products.find((p) => p.id === id);
export const productBySlug = (slug) => state.products.find((p) => p.slug === slug);
export const categoryById = (id) => state.categories.find((c) => c.id === id);
export const categoryBySlug = (slug) => state.categories.find((c) => c.slug === slug);
export const collectionById = (id) => state.collections.find((c) => c.id === id);
export const collectionBySlug = (slug) => state.collections.find((c) => c.slug === slug);
export const productsInCategory = (id) => activeProducts().filter((p) => p.categoryId === id);

// ---- user ----
export async function refreshUser() {
  state.user = await api.currentUser();
  emit("user", state.user);
  return state.user;
}

// ---- wishlist (guest = local, signed-in = synced) ----
export async function loadWishlist() {
  const local = LS.get("hl_wish", []);
  if (state.user) {
    let server = [];
    try { server = await api.listWishlist(); } catch { /* ignore */ }
    const toPush = local.filter((id) => !server.includes(id) && productById(id));
    await Promise.all(toPush.map((id) => api.setWishlist(id, true).catch(() => {})));
    state.wishlist = new Set([...server, ...toPush]);
    LS.set("hl_wish", []);
  } else {
    state.wishlist = new Set(local);
  }
  emit("wishlist");
}
export async function toggleWishlist(productId) {
  const on = !state.wishlist.has(productId);
  if (on) state.wishlist.add(productId); else state.wishlist.delete(productId);
  emit("wishlist");
  if (state.user) {
    try { await api.setWishlist(productId, on); }
    catch (e) { if (on) state.wishlist.delete(productId); else state.wishlist.add(productId); emit("wishlist"); throw e; }
  } else {
    LS.set("hl_wish", [...state.wishlist]);
  }
  return on;
}

// ---- bag ----
let cart = LS.get("hl_cart", []);
const saveCart = () => { LS.set("hl_cart", cart); emit("cart"); };
const keyOf = (productId, size, colour) => `${productId}|${size || ""}|${colour || ""}`;

export function cartLines() {
  return cart.map((l) => ({ ...l, product: productById(l.productId) }))
    .filter((l) => l.product && l.product.isActive);
}
export const cartCount = () => cartLines().reduce((s, l) => s + l.quantity, 0);
export function addToCart(productId, { size = "", colour = "", quantity = 1 } = {}) {
  const p = productById(productId);
  if (!p) throw new Error("Product not found");
  if (p.stockQuantity <= 0) throw new Error("Sorry, this piece is sold out");
  const key = keyOf(productId, size, colour);
  const existing = cart.find((l) => l.key === key);
  const inBag = cart.filter((l) => l.productId === productId).reduce((s, l) => s + l.quantity, 0);
  const allowed = Math.max(0, Math.min(10, p.stockQuantity) - inBag);
  if (allowed <= 0) throw new Error(`Only ${p.stockQuantity} available — already in your bag`);
  const q = Math.min(quantity, allowed);
  if (existing) existing.quantity += q;
  else cart.push({ key, productId, size, colour, quantity: q });
  saveCart();
  return q;
}
export function setQty(key, qty) {
  const l = cart.find((x) => x.key === key);
  if (!l) return;
  const p = productById(l.productId);
  const others = cart.filter((x) => x.productId === l.productId && x.key !== key).reduce((s, x) => s + x.quantity, 0);
  const max = Math.max(1, Math.min(10, (p ? p.stockQuantity : 10) - others));
  l.quantity = Math.max(1, Math.min(max, qty));
  saveCart();
}
export function removeLine(key) { cart = cart.filter((l) => l.key !== key); saveCart(); }
export function clearCart() { cart = []; state.coupon = null; sessionStorage.removeItem("hl_coupon"); saveCart(); }

export function cartTotals() {
  const lines = cartLines();
  const subtotal = lines.reduce((s, l) => s + sellingPrice(l.product) * l.quantity, 0);
  const mrp = lines.reduce((s, l) => s + Number(l.product.originalPrice) * l.quantity, 0);
  const discount = state.coupon ? Math.min(state.coupon.discount, subtotal) : 0;
  const shipping = subtotal > 0 ? shippingFor(subtotal - discount) : 0;
  return { lines, subtotal, mrp, savings: mrp - subtotal, discount, shipping, total: subtotal - discount + shipping };
}

export async function applyCoupon(code) {
  const { subtotal } = cartTotals();
  const res = await api.validateCoupon(code, subtotal);
  if (!res.valid) throw new Error(res.message || "Invalid code");
  state.coupon = { code: res.code, discount: Number(res.discount), message: res.message };
  sessionStorage.setItem("hl_coupon", res.code);
  emit("cart");
  return state.coupon;
}
export function removeCoupon() { state.coupon = null; sessionStorage.removeItem("hl_coupon"); emit("cart"); }
// re-check coupon whenever bag changes (min order / percent amount)
export async function revalidateCoupon() {
  const code = state.coupon ? state.coupon.code : sessionStorage.getItem("hl_coupon");
  if (!code) return;
  const { subtotal } = cartTotals();
  if (!subtotal) { state.coupon = null; return; }
  try {
    const res = await api.validateCoupon(code, subtotal);
    state.coupon = res.valid ? { code: res.code, discount: Number(res.discount), message: res.message } : null;
    if (!res.valid) sessionStorage.removeItem("hl_coupon");
  } catch { /* keep */ }
}

// ---- recently viewed ----
export function pushRecent(id) {
  const list = LS.get("hl_recent", []).filter((x) => x !== id);
  list.unshift(id);
  LS.set("hl_recent", list.slice(0, 12));
}
export const recentProducts = (excludeId) => LS.get("hl_recent", []).filter((id) => id !== excludeId).map(productById).filter((p) => p && p.isActive);

// ---- checkout handoff ----
export const checkoutDraft = {
  get: () => LS.get("hl_checkout", {}),
  set: (v) => LS.set("hl_checkout", v),
  clear: () => localStorage.removeItem("hl_checkout"),
};
