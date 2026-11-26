// Shared UI helpers: escaping, formatting, icons, toasts, modals, drawers, animations.
import { CONFIG } from "./config.js";

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

export function esc(v) {
  return String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
export const inr = (n) => "₹" + Math.round(Number(n) || 0).toLocaleString("en-IN");
export const fmtDate = (d, opts = { day: "numeric", month: "short", year: "numeric" }) =>
  d ? new Date(d).toLocaleDateString("en-IN", opts) : "";
export const fmtDateTime = (d) => d ? new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "";
export const slugify = (s) => String(s || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "")
  .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
export const initials = (name) => String(name || "?").trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
export const debounce = (fn, ms = 250) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
export const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const waLink = (text, number = CONFIG.store.whatsapp) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

// ---------- icons (stroke icons, 24px grid) ----------
const P = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  bag: '<path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  heart: '<path d="M12 20s-7.5-4.6-9.2-9.4C1.6 7 3.9 4 7.2 4c2 0 3.5 1.1 4.8 2.8C13.3 5.1 14.8 4 16.8 4c3.3 0 5.6 3 4.4 6.6C19.5 15.4 12 20 12 20Z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  arrowUpRight: '<path d="M7 17 17 7M8 7h9v9"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  chevronLeft: '<path d="m15 6-6 6 6 6"/>',
  chevronRight: '<path d="m9 6 6 6-6 6"/>',
  truck: '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  refresh: '<path d="M4 4v6h6M20 20v-6h-6"/><path d="M20 10a8 8 0 0 0-14.3-4.3L4 8M4 14a8 8 0 0 0 14.3 4.3L20 16"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/>',
  sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  package: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>',
  home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M3 3l18 18M10.6 6.1A9.6 9.6 0 0 1 12 6c6.5 0 10 6 10 6a17 17 0 0 1-3.2 3.9M6.6 6.6C3.8 8.4 2 12 2 12s3.5 6 10 6a9.5 9.5 0 0 0 4.4-1.1M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  grid2: '<rect x="4" y="4" width="7" height="16" rx="1.5"/><rect x="13" y="4" width="7" height="16" rx="1.5"/>',
  grid3: '<rect x="3" y="4" width="5" height="16" rx="1"/><rect x="9.5" y="4" width="5" height="16" rx="1"/><rect x="16" y="4" width="5" height="16" rx="1"/>',
  grid4: '<rect x="3" y="4" width="3.6" height="16" rx="1"/><rect x="8" y="4" width="3.6" height="16" rx="1"/><rect x="13" y="4" width="3.6" height="16" rx="1"/><rect x="18" y="4" width="3" height="16" rx="1"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8L3 12Z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5.5 6.5-5.5s5.5 2 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c1.8.8 3 2.6 3.5 5.2"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  box: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="M4 7.5 12 12l8-4.5"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>',
  ticket: '<path d="M3 8a2 2 0 0 0 0 4v4h18v-4a2 2 0 0 1 0-4V4H3v4Z"/><path d="M13 4v16" stroke-dasharray="2 2"/>',
  download: '<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
  printer: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2Z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8S10 3 7.5 4.5 9 8 12 8Zm0 0s2-5 4.5-3.5S15 8 12 8Z"/>',
  ruler: '<path d="m3 17 14-14 4 4L7 21l-4-4Z"/><path d="m7 13 2 2M10 10l2 2M13 7l2 2"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z"/>',
  mapPin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  wallet: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M16 13h2M3 10h18M6 6V4h11v2"/>',
  scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.5 7.5 20 18M8.5 16.5 20 6"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
  store: '<path d="M4 10v10h16V10M3 10l2-6h14l2 6M3 10c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3s3-1.3 3-3"/>',
};
export function icon(name, cls = "") {
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ""}</svg>`;
}
export const WA_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.7-.7 2-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3M12 21.8a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8M20.5 3.5A11.8 11.8 0 0 0 1.9 17.7L.2 24l6.4-1.7A11.8 11.8 0 0 0 24 12c0-3.2-1.2-6.1-3.5-8.5"/></svg>';
export function stars(rating, size = "") {
  const r = Math.round(Number(rating || 0) * 2) / 2;
  let out = "";
  for (let i = 1; i <= 5; i++) {
    const fill = r >= i ? "currentColor" : r >= i - 0.5 ? "url(#half)" : "none";
    out += `<svg viewBox="0 0 24 24" class="${size}" stroke="currentColor" stroke-width="1.4" fill="${fill}"><defs><linearGradient id="half"><stop offset="50%" stop-color="currentColor"/><stop offset="50%" stop-color="transparent"/></linearGradient></defs>${P.star}</svg>`;
  }
  return `<span class="stars" aria-label="${r} out of 5">${out}</span>`;
}

// ---------- toasts ----------
export function toast(message, { type = "info", image = "", action = null, timeout = 3600 } = {}) {
  const root = $("#toasts");
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  const ic = type === "error" ? icon("x") : type === "success" ? icon("check") : icon("sparkle");
  el.innerHTML = `${image ? `<img src="${esc(image)}" alt="">` : `<span class="ic">${ic}</span>`}<span>${esc(message)}</span>${action ? `<a href="${esc(action.href)}">${esc(action.label)}</a>` : ""}`;
  root.appendChild(el);
  const kill = () => { el.classList.add("out"); setTimeout(() => el.remove(), 400); };
  setTimeout(kill, timeout);
  el.addEventListener("click", (e) => { if (!e.target.closest("a")) kill(); });
}

// ---------- scrim, drawers ----------
const openLayers = new Set();
function syncScrim() {
  $("#scrim").classList.toggle("open", openLayers.size > 0);
  document.body.classList.toggle("lock", openLayers.size > 0);
}
export function openLayer(el) { el.classList.add("open"); el.setAttribute("aria-hidden", "false"); openLayers.add(el); syncScrim(); }
export function closeLayer(el) { el.classList.remove("open"); el.setAttribute("aria-hidden", "true"); openLayers.delete(el); syncScrim(); }
export function closeAllLayers() { [...openLayers].forEach(closeLayer); closeModal(); }
export function initLayers() {
  $("#scrim").addEventListener("click", closeAllLayers);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAllLayers(); });
}

// ---------- modal ----------
let modalOnClose = null;
export function openModal(html, { width = 560, onClose = null, bare = false } = {}) {
  closeModal(true);
  const root = $("#modalRoot");
  root.innerHTML = `<div class="modal" role="dialog" aria-modal="true" style="--w:${width}px">${bare ? "" : ""}<button class="icon-btn modal-x" data-close aria-label="Close">${icon("x")}</button>${html}</div>`;
  const m = root.firstElementChild;
  openLayers.add(m); syncScrim();
  requestAnimationFrame(() => m.classList.add("open"));
  m.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeModal(); });
  modalOnClose = onClose;
  const f = m.querySelector("input, select, textarea, button:not([data-close])");
  if (f && window.innerWidth > 760) setTimeout(() => f.focus(), 250);
  return m;
}
export function closeModal(immediate = false) {
  const m = $("#modalRoot .modal");
  if (!m) return;
  openLayers.delete(m); syncScrim();
  const cb = modalOnClose; modalOnClose = null;
  if (immediate) { m.remove(); } else { m.classList.remove("open"); setTimeout(() => m.remove(), 350); }
  if (cb) cb();
}
export function confirmDialog(title, text, { okLabel = "Confirm", danger = false, input = null } = {}) {
  return new Promise((resolve) => {
    let done = false;
    const m = openModal(`
      <div class="modal-head"><h3>${esc(title)}</h3></div>
      <div class="modal-body">
        <p class="muted" style="margin:0 0 18px">${esc(text)}</p>
        ${input ? `<div class="field" style="margin-bottom:18px"><label>${esc(input.label)}</label>${input.options
          ? `<select class="input" data-in>${input.options.map((o) => `<option>${esc(o)}</option>`).join("")}</select>`
          : `<textarea class="textarea" data-in placeholder="${esc(input.placeholder || "")}" style="min-height:80px"></textarea>`}</div>` : ""}
        <div style="display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap">
          <button class="btn btn-outline btn-sm" data-close>Cancel</button>
          <button class="btn btn-sm ${danger ? "btn-rose" : ""}" data-ok>${esc(okLabel)}</button>
        </div>
      </div>`, { width: 460, onClose: () => { if (!done) resolve(null); } });
    m.querySelector("[data-ok]").addEventListener("click", () => {
      done = true;
      const v = input ? m.querySelector("[data-in]").value.trim() : true;
      closeModal();
      resolve(input ? v : true);
    });
  });
}

// ---------- animations ----------
let revealObserver;
export function initReveal(root = document) {
  if (!revealObserver) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); revealObserver.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  }
  $$(".split:not([data-split])", root).forEach(splitWords);
  $$(".reveal, .reveal-img, .split", root).forEach((el) => {
    if (reduceMotion()) el.classList.add("in"); else revealObserver.observe(el);
  });
}
function splitWords(el) {
  el.dataset.split = "1";
  let i = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement("span"); w.className = "w";
          const s = document.createElement("span"); s.textContent = part; s.style.setProperty("--i", i++);
          w.appendChild(s); frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.classList.contains("pill-img")) walk(n);
    });
  };
  walk(el);
}

// parallax for [data-parallax] images
let parallaxEls = [];
let ticking = false;
export function initParallax(root = document) {
  parallaxEls = $$("[data-parallax]", root);
  if (reduceMotion()) return;
  updateParallax();
}
function updateParallax() {
  const vh = window.innerHeight;
  parallaxEls.forEach((el) => {
    const r = el.parentElement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) return;
    const p = (r.top + r.height / 2 - vh / 2) / vh;
    el.style.transform = `translate3d(0, ${(-p * Number(el.dataset.parallax || 60)).toFixed(1)}px, 0)`;
  });
  ticking = false;
}
window.addEventListener("scroll", () => { if (!ticking && parallaxEls.length) { ticking = true; requestAnimationFrame(updateParallax); } }, { passive: true });

// fly product image to bag
export function flyToCart(imgEl) {
  const target = window.innerWidth <= 760 ? $('#tabbar a[data-tab="bag"]') : $("#cartOpen");
  if (!imgEl || !target || reduceMotion()) return;
  const a = imgEl.getBoundingClientRect(); const b = target.getBoundingClientRect();
  const f = document.createElement("img");
  f.src = imgEl.currentSrc || imgEl.src; f.className = "fly-img";
  const w = Math.min(a.width, 160), h = w * 1.3;
  Object.assign(f.style, { left: a.left + a.width / 2 - w / 2 + "px", top: a.top + a.height / 2 - h / 2 + "px", width: w + "px", height: h + "px", opacity: 1 });
  document.body.appendChild(f);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    Object.assign(f.style, { left: b.left + b.width / 2 - 12 + "px", top: b.top + b.height / 2 - 12 + "px", width: "24px", height: "24px", opacity: .2, borderRadius: "50%" });
  }));
  setTimeout(() => f.remove(), 900);
}

export function confetti(count = 110) {
  if (reduceMotion()) return;
  const wrap = document.createElement("div"); wrap.className = "confetti";
  const colors = ["#C9748A", "#5A1A2E", "#C6A06A", "#F4DDE2", "#E9D7B8", "#A8566D"];
  for (let i = 0; i < count; i++) {
    const c = document.createElement("i");
    c.style.left = Math.random() * 100 + "vw";
    c.style.background = colors[i % colors.length];
    c.style.animationDuration = 2.2 + Math.random() * 2.2 + "s";
    c.style.animationDelay = Math.random() * 0.6 + "s";
    c.style.transform = `rotate(${Math.random() * 360}deg)`;
    if (i % 3 === 0) c.style.borderRadius = "50%";
    wrap.appendChild(c);
  }
  document.body.appendChild(wrap);
  setTimeout(() => wrap.remove(), 5200);
}

export function heartBurst(btn) {
  if (!btn.querySelector(".burst")) {
    btn.insertAdjacentHTML("beforeend", `<span class="burst">${Array.from({ length: 8 }, (_, i) => `<i style="--a:${i * 45}deg"></i>`).join("")}</span>`);
  }
  btn.classList.remove("pop"); void btn.offsetWidth; btn.classList.add("pop");
}

// count up numbers when visible
export function countUp(root = document) {
  $$("[data-countup]", root).forEach((el) => {
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      const end = Number(el.dataset.countup); const suffix = el.dataset.suffix || "";
      if (reduceMotion()) { el.textContent = end.toLocaleString("en-IN") + suffix; return; }
      const t0 = performance.now(); const dur = 1600;
      const step = (t) => {
        const p = Math.min(1, (t - t0) / dur); const e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(end * e).toLocaleString("en-IN") + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    io.observe(el);
  });
}

// magnetic hover for [data-magnetic]
export function initMagnetic(root = document) {
  if (reduceMotion() || window.matchMedia("(hover: none)").matches) return;
  $$("[data-magnetic]", root).forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.25}px)`;
    });
    el.addEventListener("mouseleave", () => { el.style.transform = ""; });
  });
}

// ---------- images ----------
// Compress + resize an uploaded image in the browser before upload (keeps storage light & pages fast)
export function compressImage(file, { maxSize = 1600, quality = 0.84 } = {}) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) return reject(new Error("Please choose an image file"));
    if (file.size > 25 * 1024 * 1024) return reject(new Error("Image is too large (max 25 MB)"));
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const r = Math.min(1, maxSize / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      c.toBlob((b) => b ? resolve(b) : reject(new Error("Could not process image")), "image/webp", quality);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Could not read this image")); };
    img.src = url;
  });
}
// small version of bundled images for thumbnails
export const thumb = (src) => (src && src.startsWith("/assets/img/") && src.endsWith(".webp") && !src.includes("-sm.")) ? src.replace(/\.webp$/, "-sm.webp") : src;

export function setMeta(title, description) {
  document.title = title ? `${title} — ${CONFIG.store.name}` : `${CONFIG.store.name} — Ladies' Fashion & Heritage Boutique`;
  if (description) { const m = $('meta[name="description"]'); if (m) m.setAttribute("content", description); }
}

export function downloadCSV(filename, rows) {
  const csv = rows.map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
