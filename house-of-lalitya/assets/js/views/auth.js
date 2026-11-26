import { api, MODE } from "../api.js";
import { state, refreshUser, loadWishlist, loadCatalogue } from "../store.js";
import { esc, toast } from "../ui.js";
import { pwField, bindPw, formData, setBusy, showFormError, isPhone } from "../components.js";
import { navigate } from "../router.js";

const safeNext = (n) => (n && n.startsWith("/") && !n.startsWith("//") ? n : null);

function shell(inner, quote = "Grace, draped in heritage.") {
  return `
  <section class="auth-wrap">
    <div class="auth-art"><img src="/assets/img/hero_lalitya_editorial.webp" alt=""><div class="q">“${esc(quote)}”</div></div>
    <div class="auth-form"><div class="auth-card">${inner}</div></div>
  </section>`;
}
const tabs = (on, next) => `<div class="tabs"><a href="/login${next ? `?next=${encodeURIComponent(next)}` : ""}" class="${on === "login" ? "on" : ""}">Sign in</a><a href="/register${next ? `?next=${encodeURIComponent(next)}` : ""}" class="${on === "register" ? "on" : ""}">Create account</a></div>`;

async function afterSignIn(next) {
  await refreshUser();
  await loadCatalogue();
  await loadWishlist();
  navigate(next || "/account", { replace: true });
}

export async function login({ query }) {
  const next = safeNext(query.next);
  if (state.user) return { redirect: next || "/account" };
  return {
    title: "Sign in",
    html: shell(`
      <span class="eyebrow">Customer portal</span>
      <h1 class="h1" style="margin-top:10px">Welcome back</h1>
      ${tabs("login", next)}
      <form data-form novalidate style="display:grid;gap:16px">
        <div class="field"><label for="f-email">Email address</label><input class="input" id="f-email" name="email" type="email" required autocomplete="email" placeholder="you@example.com"></div>
        ${pwField("password", "Password")}
        <div style="display:flex;justify-content:flex-end"><a href="/forgot-password" class="accent" style="font-size:13px;font-weight:600">Forgot password?</a></div>
        <button class="btn btn-block">Sign in <span class="arrow"></span></button>
      </form>
      <p class="center muted" style="font-size:13px;margin:22px 0 0">Store owner or staff? <a class="accent" href="/admin/login" style="font-weight:600">Admin login →</a></p>
      ${MODE === "demo" ? `<div class="demo-box"><b>Demo customer:</b> <code>ananya@example.com</code> / <code>Lalitya@123</code><br><button class="link-underline" data-fill style="font-size:11px;margin-top:8px">Fill demo details</button></div>` : ""}
    `),
    mount(root) {
      bindPw(root);
      const form = root.querySelector("[data-form]");
      root.querySelector("[data-fill]")?.addEventListener("click", () => { form.email.value = "ananya@example.com"; form.password.value = "Lalitya@123"; });
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const d = formData(form);
        if (!d.email || !d.password) return showFormError(form, "Please enter your email and password.");
        const btn = form.querySelector(".btn"); setBusy(btn, true); showFormError(form, null);
        try {
          const u = await api.signIn(d.email, d.password);
          toast(`Welcome back${u && u.fullName ? ", " + u.fullName.split(" ")[0] : ""} ✨`, { type: "success" });
          await afterSignIn(next);
        } catch (err) { showFormError(form, err.message); setBusy(btn, false); }
      });
    },
  };
}

export async function register({ query }) {
  const next = safeNext(query.next);
  if (state.user) return { redirect: next || "/account" };
  return {
    title: "Create account",
    html: shell(`
      <span class="eyebrow">New here?</span>
      <h1 class="h1" style="margin-top:10px">Join House of Lalitya</h1>
      ${tabs("register", next)}
      <form data-form novalidate style="display:grid;gap:14px">
        <div class="field"><label for="f-name">Full name</label><input class="input" id="f-name" name="fullName" required autocomplete="name"></div>
        <div class="form-grid" style="gap:14px">
          <div class="field"><label for="f-em">Email</label><input class="input" id="f-em" name="email" type="email" required autocomplete="email"></div>
          <div class="field"><label for="f-ph">Mobile</label><input class="input" id="f-ph" name="phone" inputmode="tel" required autocomplete="tel" placeholder="10-digit"></div>
        </div>
        ${pwField("password", "Password (min 8 characters)", { autocomplete: "new-password", minlength: 8 })}
        <label class="check" style="font-size:13px"><input type="checkbox" name="agree" required> I agree to the <a class="accent" href="/terms" target="_blank">terms</a> &amp; <a class="accent" href="/privacy" target="_blank">privacy policy</a></label>
        <button class="btn btn-block">Create account <span class="arrow"></span></button>
      </form>`, "Elegant. Feminine. You."),
    mount(root) {
      bindPw(root);
      const form = root.querySelector("[data-form]");
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const d = formData(form);
        if (!d.fullName) return showFormError(form, "Please enter your name.");
        if (!/^\S+@\S+\.\S+$/.test(d.email)) return showFormError(form, "Please enter a valid email address.");
        if (!isPhone(d.phone)) return showFormError(form, "Please enter a valid 10-digit Indian mobile number.");
        if ((d.password || "").length < 8) return showFormError(form, "Password must be at least 8 characters.");
        if (!form.agree.checked) return showFormError(form, "Please accept the terms to continue.");
        const btn = form.querySelector(".btn"); setBusy(btn, true); showFormError(form, null);
        try {
          const res = await api.signUp({ fullName: d.fullName, email: d.email, phone: d.phone.replace(/\D/g, "").slice(-10), password: d.password });
          if (res.needsConfirmation) {
            form.outerHTML = `<div class="form-ok" style="font-size:15px;line-height:1.6"><b>Almost there!</b><br>We've sent a confirmation link to <b>${esc(d.email)}</b>. Click it to activate your account, then sign in.</div>
              <a class="btn btn-outline btn-block" style="margin-top:16px" href="/login${next ? `?next=${encodeURIComponent(next)}` : ""}">Go to sign in</a>`;
            return;
          }
          toast("Account created — welcome! ✨", { type: "success" });
          await afterSignIn(next);
        } catch (err) { showFormError(form, err.message); setBusy(btn, false); }
      });
    },
  };
}

export async function forgot() {
  return {
    title: "Forgot password",
    html: shell(`
      <span class="eyebrow">Account recovery</span>
      <h1 class="h1" style="margin:10px 0 10px">Reset your password</h1>
      <p class="muted" style="margin:0 0 22px">Enter your registered email and we'll send you a secure link to set a new password.</p>
      <form data-form novalidate style="display:grid;gap:16px">
        <div class="field"><label>Registered email</label><input class="input" name="email" type="email" required autocomplete="email"></div>
        <button class="btn btn-block">Send reset link <span class="arrow"></span></button>
        <a href="/login" class="center accent" style="font-size:13px;font-weight:600">Back to sign in</a>
      </form>`),
    mount(root) {
      const form = root.querySelector("[data-form]");
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const d = formData(form);
        if (!/^\S+@\S+\.\S+$/.test(d.email)) return showFormError(form, "Please enter a valid email address.");
        const btn = form.querySelector(".btn"); setBusy(btn, true);
        try {
          await api.sendPasswordReset(d.email);
          form.innerHTML = `<div class="form-ok">If an account exists for <b>${esc(d.email)}</b>, a reset link is on its way. Please check your inbox (and spam folder).</div>
            ${MODE === "demo" ? `<a class="btn btn-outline btn-block" href="/reset-password">Demo: open reset page</a>` : ""}
            <a href="/login" class="center accent" style="font-size:13px;font-weight:600">Back to sign in</a>`;
        } catch (err) { showFormError(form, err.message); setBusy(btn, false); }
      });
    },
  };
}

export async function reset() {
  return {
    title: "Set new password",
    html: shell(`
      <span class="eyebrow">Account recovery</span>
      <h1 class="h1" style="margin:10px 0 22px">Choose a new password</h1>
      <form data-form novalidate style="display:grid;gap:16px">
        ${pwField("password", "New password (min 8 characters)", { autocomplete: "new-password", minlength: 8 })}
        ${pwField("confirm", "Confirm new password", { autocomplete: "new-password", minlength: 8 })}
        <button class="btn btn-block">Update password <span class="arrow"></span></button>
      </form>`),
    mount(root) {
      bindPw(root);
      const form = root.querySelector("[data-form]");
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const d = formData(form);
        if ((d.password || "").length < 8) return showFormError(form, "Password must be at least 8 characters.");
        if (d.password !== d.confirm) return showFormError(form, "Passwords don't match.");
        const btn = form.querySelector(".btn"); setBusy(btn, true);
        try {
          await api.updatePassword(d.password);
          toast("Password updated ✨", { type: "success" });
          await refreshUser();
          navigate(state.user ? "/account" : "/login", { replace: true });
        } catch (err) { showFormError(form, err.message); setBusy(btn, false); }
      });
    },
  };
}
