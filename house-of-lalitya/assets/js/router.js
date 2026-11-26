// Minimal history-API router with animated page transitions.
import { $, closeAllLayers, initReveal, initParallax, initMagnetic, countUp, setMeta, toast } from "./ui.js";

const routes = [];
// Hash routing is only used by the sandboxed preview build (window.HL_HASH_ROUTING = true).
const HASH = typeof window !== "undefined" && !!window.HL_HASH_ROUTING;
export function currentUrl() {
  if (!HASH) return { pathname: location.pathname, search: location.search };
  const h = location.hash.startsWith("#/") ? location.hash.slice(1) : "/";
  const i = h.indexOf("?");
  return i < 0 ? { pathname: h, search: "" } : { pathname: h.slice(0, i), search: h.slice(i) };
}
export function setUrl(url, replace = false) {
  history[replace ? "replaceState" : "pushState"]({}, "", HASH ? "#" + url : url);
}
let current = { unmount: null };
let navToken = 0;

export function route(pattern, loader) {
  const keys = [];
  const rx = new RegExp("^" + pattern.replace(/\/:([a-zA-Z]+)/g, (_, k) => { keys.push(k); return "/([^/]+)"; }) + "/?$");
  routes.push({ rx, keys, loader });
}

export function navigate(url, { replace = false } = {}) {
  const cur = currentUrl();
  if (url === cur.pathname + cur.search && !replace) { window.scrollTo({ top: 0, behavior: "smooth" }); return; }
  setUrl(url, replace);
  render();
}

export async function render() {
  const token = ++navToken;
  const cur = currentUrl();
  const path = decodeURIComponent(cur.pathname);
  const query = Object.fromEntries(new URLSearchParams(cur.search));
  let match = null; let params = {};
  for (const r of routes) {
    const m = path.match(r.rx);
    if (m) { match = r; r.keys.forEach((k, i) => { params[k] = m[i + 1]; }); break; }
  }
  const app = $("#app");
  closeAllLayers();
  if (current.unmount) { try { current.unmount(); } catch { /* ignore */ } current.unmount = null; }

  const loader = match ? match.loader : routes.find((r) => r.rx.test("/__404")).loader;
  app.classList.add("leaving");
  let view;
  try {
    const [mod] = await Promise.all([loader(), new Promise((r) => setTimeout(r, 140))]);
    view = await mod({ params, query, path });
  } catch (e) {
    console.error(e);
    view = { title: "Something went wrong", html: `<section class="section container center"><h1 class="h2">Something went wrong</h1><p class="muted">${String(e.message || e)}</p><a class="btn" href="/">Back home</a></section>` };
  }
  if (token !== navToken) return; // a newer navigation started
  if (view && view.redirect) { navigate(view.redirect, { replace: true }); if (view.toast) toast(view.toast); return; }

  document.body.classList.toggle("admin-mode", !!view.admin);
  setMeta(view.title, view.description);
  // fresh container per page so event listeners never pile up across navigations
  const page = document.createElement("div");
  page.className = "view";
  page.innerHTML = view.html;
  app.replaceChildren(page);
  app.classList.remove("leaving");
  app.classList.remove("entering"); void app.offsetWidth; app.classList.add("entering");
  if (!view.keepScroll) window.scrollTo(0, 0);
  if (view.mount) { try { current.unmount = view.mount(page) || null; } catch (e) { console.error(e); } }
  initReveal(app); initParallax(app); initMagnetic(app); countUp(app);
  document.dispatchEvent(new CustomEvent("routechange", { detail: { path, query } }));
}

export function startRouter() {
  window.addEventListener("popstate", () => { if (!HASH || location.hash === "" || location.hash.startsWith("#/")) render(); });
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const href = a.getAttribute("href");
    if (!href || !href.startsWith("/") || href.startsWith("//") || a.target === "_blank" || a.hasAttribute("download") || a.dataset.external != null) return;
    if (href.startsWith("/api/")) return;
    e.preventDefault();
    navigate(href);
  });
  render();
}
