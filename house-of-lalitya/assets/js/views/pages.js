import { CONFIG } from "../config.js";
import { esc, inr, icon, waLink, WA_ICON } from "../ui.js";
import { crumbs, emptyState } from "../components.js";

const S = CONFIG.store;
const head = (eyebrow, title, label) => `
  <section class="page-hero"><div class="container">
    ${crumbs([{ label: "Home", href: "/" }, { label }])}
    <span class="eyebrow">${esc(eyebrow)}</span>
    <h1 class="title-caps split" style="font-size:clamp(36px,5.5vw,72px);margin:10px 0 0;line-height:1">${esc(title)}</h1>
  </div></section>`;

export async function about() {
  return {
    title: "Our story",
    html: `${head("The atelier story", "Our story", "Our story")}
    <section class="container">
      <div class="shop-banner reveal-img" style="min-height:clamp(260px,34vw,460px)"><img src="/assets/img/craftsmanship_atelier.webp" alt=""><div><h2 class="h1" style="color:#fff">Heritage craft,<br>modern wardrobe.</h2></div></div>
    </section>
    <section class="section"><div class="container story">
      <div>
        <span class="eyebrow">Since 2026</span>
        <h2 class="h1 split" style="margin:14px 0 18px">Tailored for every chapter of femininity</h2>
        <p class="lead reveal">House of Lalitya was born in Kavali from a love of India's living textile traditions — the slow rhythm of a Banarasi loom, the delicate shadow-work of Lucknowi chikankari, the gleam of hand-laid zardozi.</p>
        <p class="lead reveal">We work directly with weaver and embroidery families across Varanasi, Lucknow, Kanchipuram and Jaipur, then refine every silhouette in our Kavali studio so it fits the way modern women live — from boardrooms to sangeet nights.</p>
        <div class="story-points reveal">
          <div><b data-countup="40" data-suffix="+">0</b><span>Artisan families we partner with</span></div>
          <div><b data-countup="8">0</b><span>Curated categories</span></div>
          <div><b data-countup="1200" data-suffix="+">0</b><span>Women dressed with love</span></div>
          <div><b>${S.returnDays}-day</b><span>Easy size exchange</span></div>
        </div>
      </div>
      <div class="story-media reveal-img"><img src="/assets/img/cat_silk_sarees.webp" alt="" data-parallax="60" loading="lazy"></div>
    </div></section>
    <section class="section" style="padding-top:0"><div class="container perks reveal">
      <div class="perk"><i>${icon("sparkle")}</i><div><b>Authentic handloom</b><span>Honest fabric notes, always</span></div></div>
      <div class="perk"><i>${icon("scissors")}</i><div><b>Studio-finished</b><span>Every seam checked in Kavali</span></div></div>
      <div class="perk"><i>${icon("heart")}</i><div><b>Artisan first</b><span>Fair, long-term partnerships</span></div></div>
      <div class="perk"><i>${icon("phone")}</i><div><b>Personal styling</b><span>WhatsApp a stylist anytime</span></div></div>
    </div></section>
    <section class="container center"><a class="btn" href="/shop">Explore the collection <span class="arrow"></span></a></section>`,
  };
}

export async function contact() {
  return {
    title: "Contact us",
    html: `${head("Client care", "We'd love to help", "Contact")}
    <section class="container"><div class="contact-grid">
      <div class="reveal">
        <p class="lead" style="margin-top:0">Questions about sizing, an order, custom blouse stitching or a bridal appointment? Our concierge replies within a few hours.</p>
        <div class="contact-card"><i>${WA_ICON}</i><div><b>WhatsApp</b><br><a class="accent" href="${waLink("Hello House of Lalitya!")}" target="_blank" rel="noopener">${esc(S.phone)}</a></div></div>
        <div class="contact-card"><i>${icon("phone")}</i><div><b>Call us</b><br><a href="tel:${esc(S.phone.replace(/\s/g, ""))}">${esc(S.phone)}</a><br><span class="muted">${esc(S.hours)}</span></div></div>
        <div class="contact-card"><i>${icon("mail")}</i><div><b>Email</b><br><a href="mailto:${esc(S.email)}">${esc(S.email)}</a></div></div>
        <div class="contact-card"><i>${icon("pin")}</i><div><b>Flagship atelier</b><br>${esc(S.address)}</div></div>
      </div>
      <form class="card reveal" data-contact style="--d:.1s">
        <h3 class="card-title">Send us a message</h3>
        <div class="form-grid">
          <div class="field"><label>Your name</label><input class="input" name="name" required></div>
          <div class="field"><label>Mobile / email</label><input class="input" name="reach" required></div>
          <div class="field full"><label>Topic</label><select class="input" name="topic"><option>Order help</option><option>Sizing &amp; fit</option><option>Bridal / custom appointment</option><option>Exchange / return</option><option>Something else</option></select></div>
          <div class="field full"><label>Message</label><textarea class="textarea" name="msg" required></textarea></div>
        </div>
        <div style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap"><button class="btn" data-via="wa" style="background:#25D366">Send on WhatsApp</button><button class="btn btn-outline" data-via="mail">Send by email</button></div>
      </form>
    </div></section>`,
    mount(root) {
      const f = root.querySelector("[data-contact]");
      let via = "wa";
      f.addEventListener("click", (e) => { const b = e.target.closest("[data-via]"); if (b) via = b.dataset.via; });
      f.addEventListener("submit", (e) => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(f));
        const text = `Hello House of Lalitya!\nName: ${d.name}\nContact: ${d.reach}\nTopic: ${d.topic}\n\n${d.msg}`;
        if (via === "wa") window.open(waLink(text), "_blank", "noopener");
        else location.href = `mailto:${S.email}?subject=${encodeURIComponent(d.topic + " — " + d.name)}&body=${encodeURIComponent(text)}`;
      });
    },
  };
}

const policy = (title, label, body) => async () => ({ title, html: `${head("Policies", title, label)}<section class="container"><div class="prose reveal">${body}</div></section>` });

export const shipping = policy("Shipping & returns", "Shipping & returns", `
  <h2>Shipping</h2>
  <p>We deliver across India. Orders are reviewed and confirmed by our team (usually within a few hours), then dispatched within 24–48 hours.</p>
  <ul><li>Free shipping on orders above ${inr(S.freeShippingThreshold)}; otherwise a flat ${inr(S.shippingFee)}.</li><li>Metro cities: 2–4 working days. Rest of India: 4–7 working days.</li><li>Our team will contact you by phone or WhatsApp before dispatch to confirm and arrange payment.</li></ul>
  <h2>Exchanges &amp; returns</h2>
  <p>We offer a ${S.returnDays}-day size exchange from the date of delivery for unworn, unwashed pieces with original tags and packaging.</p>
  <ul><li>Request an exchange from <a class="accent" href="/account/orders">My orders</a> or WhatsApp us your order number.</li><li>Customised, altered, or intimate pieces (nightwear) are not eligible unless faulty.</li><li>If a piece arrives damaged, please share an unboxing video within 48 hours and we'll make it right.</li></ul>
  <h2>Cancellations</h2>
  <p>You can cancel online any time before your order is packed. Once shipped, please refuse the parcel or contact us.</p>`);

export const privacy = policy("Privacy policy", "Privacy", `
  <p>Your privacy matters to us. This policy explains what we collect and why.</p>
  <h3>What we collect</h3><p>Your name, email, mobile number, delivery addresses, order history and wishlist — only what we need to fulfil and support your orders.</p>
  <h3>How we use it</h3><p>To process and deliver orders, contact you about your order (including by phone/WhatsApp), and — only if you subscribe — send occasional updates about new collections.</p>
  <h3>Storage &amp; security</h3><p>Data is stored securely with our hosting providers (Supabase and Vercel). Passwords are never stored in plain text. Access to customer data is limited to authorised staff.</p>
  <h3>Your choices</h3><p>You can update your profile any time, unsubscribe from emails, or ask us to delete your account by writing to <a class="accent" href="mailto:${esc(S.email)}">${esc(S.email)}</a>.</p>`);

export const terms = policy("Terms & conditions", "Terms", `
  <p>By using this website and placing an order you agree to these terms.</p>
  <h3>Orders</h3><p>Placing an order is an offer to purchase. An order is confirmed only when our team accepts it; we may decline an order (for example, if a piece is out of stock), in which case you won't be charged.</p>
  <h3>Pricing</h3><p>All prices are in Indian Rupees and include applicable GST. We make every effort to display accurate prices and colours; handcrafted pieces may vary slightly.</p>
  <h3>Payment</h3><p>After you place an order, our team will contact you by phone or WhatsApp before dispatch to confirm and arrange payment.</p>
  <h3>Intellectual property</h3><p>All images, designs and content on this site belong to ${esc(S.name)} and may not be reused without permission.</p>
  <h3>Contact</h3><p>${esc(S.address)} · ${esc(S.email)}</p>`);

export async function faq() {
  const qa = [
    ["How do I pay?", "Our team will contact you by phone or WhatsApp after you place the order. We will confirm your order and arrange the payment method before dispatch."],
    ["When will my order be confirmed?", "Usually within a few hours (Mon–Sat). You'll see the status change from “Awaiting confirmation” to “Confirmed” in My orders."],
    ["How do I find my size?", "Every product page has a size guide with bust, waist and hip measurements in inches. Between sizes? Choose the larger one, or WhatsApp our stylist."],
    ["Can I exchange a piece?", `Yes — within ${S.returnDays} days of delivery for unworn pieces with tags. Request it from My orders.`],
    ["Do sarees come with a blouse?", "Most sarees include an unstitched blouse piece (0.8 m). Fall & pico and blouse stitching can be arranged — add a note at checkout."],
    ["Do you ship outside India?", "Currently we ship within India only. For international orders, please message us on WhatsApp."],
  ];
  return {
    title: "FAQs",
    html: `${head("Client care", "Frequently asked", "FAQs")}
    <section class="container"><div class="prose accordion reveal" style="border-top:1px solid var(--line)">
      ${qa.map(([q, a], i) => `<div class="acc-item ${i === 0 ? "open" : ""}"><button type="button" data-acc style="text-transform:none;letter-spacing:0;font-size:17px;font-weight:600">${esc(q)} <i></i></button><div class="acc-body"><div><p>${esc(a)}</p></div></div></div>`).join("")}
    </div></section>`,
    mount(root) { root.addEventListener("click", (e) => { const b = e.target.closest("[data-acc]"); if (b) b.parentElement.classList.toggle("open"); }); },
  };
}

export async function notFound() {
  return { title: "Page not found", html: `<section class="section container">${emptyState({ iconName: "search", title: "This page has wandered off", text: "The page you're looking for doesn't exist or has moved.", cta: { label: "Back to home", href: "/" } })}</section>` };
}
