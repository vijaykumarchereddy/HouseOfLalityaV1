// Chooses the data backend: Supabase (live) or browser-only demo mode.
// Both expose the exact same async functions, so the UI never cares which one runs.
import { CONFIG } from "./config.js";

let backend = null;
export let MODE = "demo";

export async function initApi() {
  let url = (CONFIG.supabaseUrl || "").trim();
  let key = (CONFIG.supabaseAnonKey || "").trim();

  if (!url || !key) {
    try {
      const res = await fetch("/api/config", { cache: "no-store" });
      const type = res.headers.get("content-type") || "";
      if (res.ok && type.includes("json")) {
        const j = await res.json();
        url = (j.supabaseUrl || "").trim();
        key = (j.supabaseAnonKey || "").trim();
      }
    } catch { /* local preview without serverless functions */ }
  }

  if (url && key) {
    const m = await import("./backend-supabase.js");
    backend = await m.createBackend(url, key);
    MODE = "live";
  } else {
    const m = await import("./backend-demo.js");
    backend = m.createBackend();
    MODE = "demo";
  }
  return backend;
}

export const api = new Proxy({}, {
  get(_, prop) {
    if (!backend) throw new Error("API not initialised");
    const v = backend[prop];
    return typeof v === "function" ? v.bind(backend) : v;
  },
});

// ---- shared helpers used by both backends ----
export function sellingPrice(p) {
  return p.discountPrice != null && p.discountPrice !== "" ? Number(p.discountPrice) : Number(p.originalPrice);
}

export function shippingFor(amount) {
  return amount >= CONFIG.store.freeShippingThreshold ? 0 : CONFIG.store.shippingFee;
}

export function computeCouponDiscount(coupon, subtotal) {
  if (!coupon || !coupon.isActive) return 0;
  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) return 0;
  if (subtotal < Number(coupon.minOrder || 0)) return 0;
  let d = coupon.discountType === "percent"
    ? Math.round(subtotal * Number(coupon.value) / 100)
    : Math.min(Number(coupon.value), subtotal);
  if (coupon.maxDiscount) d = Math.min(d, Number(coupon.maxDiscount));
  return d;
}
