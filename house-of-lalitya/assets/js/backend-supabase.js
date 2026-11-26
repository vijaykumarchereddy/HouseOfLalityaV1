// Live backend — Supabase (Postgres + Auth + Storage). Security lives in supabase/schema.sql (RLS).
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const BUCKET = "product-images";

const camel = (s) => s.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
const snake = (s) => s.replace(/[A-Z]/g, (c) => "_" + c.toLowerCase());
function toCamel(row) {
  if (!row || typeof row !== "object") return row;
  const out = {};
  for (const [k, v] of Object.entries(row)) out[camel(k)] = v;
  return out;
}
function toSnake(obj, allowed) {
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined) continue;
    const sk = snake(k);
    if (!allowed || allowed.includes(sk)) out[sk] = v;
  }
  return out;
}
const num = (v) => (v == null ? v : Number(v));
function mapProduct(r) {
  const p = toCamel(r);
  p.originalPrice = num(p.originalPrice);
  p.discountPrice = num(p.discountPrice);
  p.rating = num(p.rating);
  p.images = p.images || [];
  p.colours = p.colours || [];
  p.sizes = p.sizes || [];
  p.occasions = p.occasions || [];
  return p;
}
function mapOrder(r) {
  const o = toCamel(r);
  for (const k of ["subtotal", "discount", "shippingFee", "total"]) o[k] = num(o[k]);
  o.items = (r.order_items || []).map((i) => {
    const it = toCamel(i);
    it.unitPrice = num(it.unitPrice);
    it.lineTotal = num(it.lineTotal);
    return it;
  });
  delete o.orderItems;
  o.statusHistory = o.statusHistory || [];
  return o;
}

const PRODUCT_COLS = ["sku", "name", "slug", "category_id", "collection_id", "description", "fabric_details",
  "care_instructions", "images", "original_price", "discount_price", "sizes", "colours", "occasions",
  "stock_quantity", "is_active", "is_featured", "is_new_arrival", "is_trending", "is_best_seller"];
const CATEGORY_COLS = ["name", "slug", "description", "image_url", "is_active", "display_order"];
const COLLECTION_COLS = ["name", "slug", "tagline", "description", "banner_url", "is_active", "display_order"];
const ADDRESS_COLS = ["label", "full_name", "phone", "line1", "line2", "city", "state", "pincode", "country", "is_default"];
const COUPON_COLS = ["code", "description", "discount_type", "value", "min_order", "max_discount", "is_active", "expires_at"];

function friendly(error) {
  const m = (error && (error.message || error.error_description)) || String(error);
  if (/Invalid login credentials/i.test(m)) return "Incorrect email or password.";
  if (/Email not confirmed/i.test(m)) return "Please confirm your email first — check your inbox for the verification link.";
  if (/User already registered/i.test(m)) return "An account with this email already exists. Please sign in.";
  if (/duplicate key.*slug/i.test(m)) return "That URL name (slug) is already used — please change the name or slug.";
  if (/duplicate key.*sku/i.test(m)) return "That SKU is already used by another product.";
  if (/violates row-level security/i.test(m)) return "You don't have permission to do that.";
  if (/Failed to fetch|NetworkError/i.test(m)) return "Network problem — please check your connection and try again.";
  return m;
}
function check({ data, error }) {
  if (error) throw new Error(friendly(error));
  return data;
}

async function adminUsersCall(body, token) {
  let res;
  try {
    res = await fetch("/api/admin-users", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(body),
    });
  } catch { throw new Error("Network problem — please check your connection and try again."); }
  let data = null;
  try { data = await res.json(); } catch { data = null; }
  if (!res.ok) throw new Error((data && data.error) || (res.status === 404 ? "Admin service not found — deploy on Vercel to use this." : `Request failed (${res.status})`));
  return data;
}

export async function createBackend(url, key) {
  const sb = createClient(url, key, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });

  async function uid() {
    const { data } = await sb.auth.getSession();
    return data.session ? data.session.user.id : null;
  }

  const api = {
    mode: "live",

    // ---------------- AUTH ----------------
    async currentUser() {
      const { data } = await sb.auth.getSession();
      const s = data.session;
      if (!s) return null;
      const { data: prof } = await sb.from("profiles").select("*").eq("id", s.user.id).maybeSingle();
      const meta = s.user.user_metadata || {};
      return {
        id: s.user.id,
        email: s.user.email,
        fullName: (prof && prof.full_name) || meta.full_name || "",
        phone: (prof && prof.phone) || meta.phone || "",
        role: (prof && prof.role) || "customer",
      };
    },
    async signIn(email, password) {
      check(await sb.auth.signInWithPassword({ email: email.trim(), password }));
      return api.currentUser();
    },
    async signUp({ fullName, email, phone, password }) {
      const data = check(await sb.auth.signUp({
        email: email.trim(), password,
        options: { data: { full_name: fullName, phone }, emailRedirectTo: location.origin + "/login" },
      }));
      if (!data.session) return { needsConfirmation: true };
      return { user: await api.currentUser() };
    },
    async signOut() { await sb.auth.signOut(); },
    async sendPasswordReset(email) {
      check(await sb.auth.resetPasswordForEmail(email.trim(), { redirectTo: location.origin + "/reset-password" }));
    },
    async updatePassword(password) { check(await sb.auth.updateUser({ password })); },
    async changePassword(currentPassword, newPassword) {
      const { data } = await sb.auth.getSession();
      const email = data.session && data.session.user.email;
      const res = await sb.auth.signInWithPassword({ email, password: currentPassword });
      if (res.error) throw new Error("Your current password is incorrect.");
      check(await sb.auth.updateUser({ password: newPassword }));
    },
    onAuthChange(cb) {
      const { data } = sb.auth.onAuthStateChange((event) => setTimeout(() => cb(event), 0));
      return () => data.subscription.unsubscribe();
    },
    async updateProfile({ fullName, phone }) {
      const id = await uid();
      check(await sb.from("profiles").update({ full_name: fullName, phone }).eq("id", id));
      await sb.auth.updateUser({ data: { full_name: fullName, phone } });
      return api.currentUser();
    },

    // ---------------- CATALOGUE ----------------
    async listCategories() {
      return check(await sb.from("categories").select("*").order("display_order")).map(toCamel);
    },
    async listCollections() {
      return check(await sb.from("collections").select("*").order("display_order")).map(toCamel);
    },
    async listProducts() {
      const rows = check(await sb.from("products").select("*").order("created_at", { ascending: false }).limit(2000));
      return rows.map(mapProduct);
    },
    async listReviews(productId) {
      return check(await sb.from("reviews").select("*").eq("product_id", productId)
        .order("created_at", { ascending: false })).map(toCamel);
    },
    async addReview(productId, { rating, title, comment, userName }) {
      const id = await uid();
      const row = check(await sb.from("reviews").insert({
        product_id: productId, user_id: id, user_name: userName, rating, title, comment,
      }).select().single());
      return toCamel(row);
    },

    // ---------------- ADDRESSES ----------------
    async listAddresses() {
      return check(await sb.from("addresses").select("*").order("created_at")).map(toCamel);
    },
    async saveAddress(a) {
      const id = await uid();
      if (a.isDefault) check(await sb.from("addresses").update({ is_default: false }).eq("user_id", id));
      const row = toSnake(a, ADDRESS_COLS);
      const res = a.id
        ? await sb.from("addresses").update(row).eq("id", a.id).select().single()
        : await sb.from("addresses").insert({ ...row, user_id: id }).select().single();
      return toCamel(check(res));
    },
    async deleteAddress(id) { check(await sb.from("addresses").delete().eq("id", id)); },

    // ---------------- WISHLIST ----------------
    async listWishlist() {
      const id = await uid();
      if (!id) return [];
      return check(await sb.from("wishlist").select("product_id")).map((r) => r.product_id);
    },
    async setWishlist(productId, on) {
      const id = await uid();
      if (on) {
        const { error } = await sb.from("wishlist").insert({ user_id: id, product_id: productId });
        if (error && error.code !== "23505") throw new Error(friendly(error));
      } else {
        check(await sb.from("wishlist").delete().eq("product_id", productId).eq("user_id", id));
      }
    },

    // ---------------- CART / ORDERS ----------------
    async validateCoupon(code, subtotal) {
      return check(await sb.rpc("validate_coupon", { p_code: code, p_subtotal: subtotal }));
    },
    async placeOrder({ items, contact, address, coupon, note }) {
      const data = check(await sb.rpc("place_order", {
        p_items: items.map((i) => ({ productId: i.productId, quantity: i.quantity, size: i.size || "", colour: i.colour || "" })),
        p_contact: contact, p_address: address, p_coupon: coupon || null, p_note: note || null,
      }));
      return { id: data.id, orderNumber: data.order_number, total: Number(data.total) };
    },
    async myOrders() {
      const id = await uid();
      const rows = check(await sb.from("orders").select("*, order_items(*)").eq("user_id", id)
        .order("created_at", { ascending: false }));
      return rows.map(mapOrder);
    },
    async getOrder(orderId) {
      const row = check(await sb.from("orders").select("*, order_items(*)").eq("id", orderId).maybeSingle());
      return row ? mapOrder(row) : null;
    },
    async cancelOrder(orderId, reason) { check(await sb.rpc("cancel_my_order", { p_order_id: orderId, p_reason: reason || null })); },
    async requestReturn(orderId, reason) { check(await sb.rpc("request_return", { p_order_id: orderId, p_reason: reason })); },
    async subscribe(email) {
      const { error } = await sb.from("newsletter").insert({ email: email.trim().toLowerCase() });
      if (error && error.code !== "23505") throw new Error(friendly(error));
    },

    // ---------------- ADMIN ----------------
    async adminOrders() {
      const rows = check(await sb.from("orders").select("*, order_items(*)").order("created_at", { ascending: false }).limit(5000));
      return rows.map(mapOrder);
    },
    async adminUpdateOrderStatus(orderId, status, note) {
      check(await sb.rpc("admin_update_order_status", { p_order_id: orderId, p_status: status, p_note: note || null }));
    },
    async adminCustomers() {
      return check(await sb.from("profiles").select("*").order("created_at", { ascending: false })).map(toCamel);
    },
    async saveProduct(p) {
      const row = toSnake(p, PRODUCT_COLS);
      const res = p.id
        ? await sb.from("products").update(row).eq("id", p.id).select().single()
        : await sb.from("products").insert(row).select().single();
      return mapProduct(check(res));
    },
    async deleteProduct(id) { check(await sb.from("products").delete().eq("id", id)); },
    async saveCategory(c) {
      const row = toSnake(c, CATEGORY_COLS);
      const res = c.id
        ? await sb.from("categories").update(row).eq("id", c.id).select().single()
        : await sb.from("categories").insert(row).select().single();
      return toCamel(check(res));
    },
    async deleteCategory(id) { check(await sb.from("categories").delete().eq("id", id)); },
    async saveCollection(c) {
      const row = toSnake(c, COLLECTION_COLS);
      const res = c.id
        ? await sb.from("collections").update(row).eq("id", c.id).select().single()
        : await sb.from("collections").insert(row).select().single();
      return toCamel(check(res));
    },
    async deleteCollection(id) { check(await sb.from("collections").delete().eq("id", id)); },
    async setProductsCollection(productIds, collectionId) {
      if (!productIds.length) return;
      check(await sb.from("products").update({ collection_id: collectionId }).in("id", productIds));
    },
    async uploadImage(blob, folder = "products") {
      const ext = (blob.type && blob.type.split("/")[1]) || "webp";
      const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      check(await sb.storage.from(BUCKET).upload(path, blob, { contentType: blob.type || "image/webp", upsert: false, cacheControl: "604800" }));
      return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
    },
    async listCoupons() {
      return check(await sb.from("coupons").select("*").order("created_at", { ascending: false })).map((r) => {
        const c = toCamel(r); c.value = num(c.value); c.minOrder = num(c.minOrder); c.maxDiscount = num(c.maxDiscount); return c;
      });
    },
    async saveCoupon(c) {
      const row = toSnake({ ...c, code: c.code.trim().toUpperCase() }, COUPON_COLS);
      check(await sb.from("coupons").upsert(row));
    },
    async deleteCoupon(code) { check(await sb.from("coupons").delete().eq("code", code)); },
    async listSubscribers() {
      return check(await sb.from("newsletter").select("*").order("created_at", { ascending: false })).map(toCamel);
    },
    // ---- admin team ----
    async adminSetRole(email, role) {
      const r = check(await sb.rpc("admin_set_role", { p_email: email, p_role: role }));
      return toCamel(r);
    },
    async adminSetupStatus() {
      try {
        const res = await fetch("/api/admin-users", { cache: "no-store" });
        if (!res.ok) return { setupAvailable: false, canCreateAdmins: false };
        return await res.json();
      } catch { return { setupAvailable: false, canCreateAdmins: false }; }
    },
    async adminCreateAdmin({ fullName, email, phone, password }) {
      const { data } = await sb.auth.getSession();
      const token = data.session ? data.session.access_token : "";
      return adminUsersCall({ action: "create", fullName, email, phone, password }, token);
    },
    async bootstrapAdmin({ fullName, email, phone, password, setupCode }) {
      return adminUsersCall({ action: "bootstrap", fullName, email, phone, password, setupCode });
    },
    onNewOrder(cb) {
      const ch = sb.channel("admin-orders")
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "orders" }, (payload) => cb(toCamel(payload.new)))
        .subscribe();
      return () => sb.removeChannel(ch);
    },
  };
  return api;
}
