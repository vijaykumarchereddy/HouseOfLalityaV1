// Vercel Serverless Function: /api/admin-users
// Creates admin accounts using the Supabase *service role / secret* key, which stays
// on the server (Vercel env var) and is NEVER sent to the browser.
//
//   GET                                   -> { setupAvailable, canCreateAdmins }
//   POST { action:"create", ... }         -> an existing admin creates a new admin account
//   POST { action:"bootstrap", setupCode } -> one-time: create the FIRST admin (only while no admin exists)
//
// Vercel env vars: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SECRET_KEY), ADMIN_SETUP_CODE
const crypto = require("crypto");

const env = process.env;
const SUPABASE_URL = (env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL || "https://odzzfbzmtvqaanqhfgvv.supabase.co").replace(/\/+$/, "");
const SERVICE_KEY = env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_SECRET_KEY || "";
const SETUP_CODE = env.ADMIN_SETUP_CODE || "";

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

function serviceHeaders(extra = {}) {
  const h = { apikey: SERVICE_KEY, "Content-Type": "application/json", ...extra };
  // legacy service_role keys are JWTs; new "sb_secret_..." keys only go in the apikey header
  if (SERVICE_KEY.startsWith("eyJ") && !h.Authorization) h.Authorization = `Bearer ${SERVICE_KEY}`;
  return h;
}

async function call(path, { method = "GET", headers = {}, body } = {}) {
  const res = await fetch(SUPABASE_URL + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) {
    const msg = (data && (data.msg || data.message || data.error_description || data.error)) || `Supabase error ${res.status}`;
    const err = new HttpError(res.status, String(msg));
    err.code = data && (data.error_code || data.code);
    throw err;
  }
  return data;
}

async function adminCount() {
  const rows = await call("/rest/v1/profiles?select=id&role=eq.admin&limit=1", { headers: serviceHeaders() });
  return Array.isArray(rows) ? rows.length : 0;
}

async function callerIsAdmin(req) {
  const auth = req.headers.authorization || req.headers.Authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token) throw new HttpError(401, "Please sign in as an admin.");
  let user;
  try {
    user = await call("/auth/v1/user", { headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${token}` } });
  } catch { throw new HttpError(401, "Your session has expired. Please sign in again."); }
  const rows = await call(`/rest/v1/profiles?select=role&id=eq.${encodeURIComponent(user.id)}`, { headers: serviceHeaders() });
  if (!rows || !rows[0] || rows[0].role !== "admin") throw new HttpError(403, "Only admins can create admin accounts.");
  return user;
}

function validate({ fullName, email, password, phone }) {
  const e = String(email || "").trim().toLowerCase();
  if (!String(fullName || "").trim()) throw new HttpError(400, "Please enter a name.");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) throw new HttpError(400, "Please enter a valid email address.");
  if (String(password || "").length < 8) throw new HttpError(400, "Password must be at least 8 characters.");
  return { fullName: String(fullName).trim().slice(0, 120), email: e, password: String(password), phone: String(phone || "").replace(/\D/g, "").slice(-10) };
}

async function makeAdmin(u, { promoteIfExists }) {
  let created;
  try {
    created = await call("/auth/v1/admin/users", {
      method: "POST", headers: serviceHeaders(),
      body: { email: u.email, password: u.password, email_confirm: true, user_metadata: { full_name: u.fullName, phone: u.phone } },
    });
  } catch (e) {
    const exists = e.code === "email_exists" || /already (been )?registered|already exists/i.test(e.message);
    if (!exists) throw e;
    if (!promoteIfExists) throw new HttpError(409, "This email already has an account — use “Make admin” to promote it instead.");
    const rows = await call(`/rest/v1/profiles?select=id&email=eq.${encodeURIComponent(u.email)}`, { headers: serviceHeaders() });
    if (!rows || !rows[0]) throw new HttpError(409, "This email is already registered. Sign in with it and ask an admin to promote you.");
    await call(`/rest/v1/profiles?id=eq.${rows[0].id}`, { method: "PATCH", headers: serviceHeaders({ Prefer: "return=minimal" }), body: { role: "admin" } });
    return { id: rows[0].id, email: u.email, promoted: true };
  }
  const id = created.id || (created.user && created.user.id);
  // profile row is created by the on_auth_user_created trigger; upsert keeps this safe either way
  await call("/rest/v1/profiles?on_conflict=id", {
    method: "POST", headers: serviceHeaders({ Prefer: "resolution=merge-duplicates,return=minimal" }),
    body: { id, email: u.email, full_name: u.fullName, phone: u.phone, role: "admin" },
  });
  return { id, email: u.email, promoted: false };
}

function sameCode(a, b) {
  const ha = crypto.createHash("sha256").update(String(a)).digest();
  const hb = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const send = (status, obj) => { res.statusCode = status; res.setHeader("Content-Type", "application/json"); res.end(JSON.stringify(obj)); };
  try {
    const configured = !!(SUPABASE_URL && SERVICE_KEY);
    if (req.method === "GET") {
      let setupAvailable = false;
      if (configured && SETUP_CODE) { try { setupAvailable = (await adminCount()) === 0; } catch { setupAvailable = false; } }
      return send(200, { setupAvailable, canCreateAdmins: configured });
    }
    if (req.method !== "POST") return send(405, { error: "Method not allowed" });
    if (!configured) {
      return send(501, { error: "Admin creation isn't switched on yet: add SUPABASE_SERVICE_ROLE_KEY in Vercel → Settings → Environment Variables, then redeploy." });
    }
    let body = req.body || {};
    if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = {}; } }

    if (body.action === "create") {
      await callerIsAdmin(req);
      const u = validate(body);
      return send(200, await makeAdmin(u, { promoteIfExists: false }));
    }

    if (body.action === "bootstrap") {
      if (!SETUP_CODE) throw new HttpError(501, "First-time setup is off. Add ADMIN_SETUP_CODE in Vercel → Environment Variables and redeploy.");
      if (!body.setupCode || !sameCode(body.setupCode, SETUP_CODE)) {
        await new Promise((r) => setTimeout(r, 800)); // slow down guessing
        throw new HttpError(403, "Setup code is incorrect.");
      }
      if ((await adminCount()) > 0) throw new HttpError(409, "An admin already exists. Please sign in at /admin/login.");
      const u = validate(body);
      return send(200, await makeAdmin(u, { promoteIfExists: true }));
    }

    return send(400, { error: "Unknown action" });
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 500;
    if (status >= 500 && !(e instanceof HttpError)) console.error(e);
    return send(status >= 400 && status < 600 ? status : 500, { error: e.message || "Something went wrong" });
  }
};
