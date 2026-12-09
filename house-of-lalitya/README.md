# House of Lalitya — Shopping Website (Vercel + Supabase)

Ladies' fashion & heritage boutique. **GitHub → Vercel** (hosting) + **Supabase** (database, logins, image storage). No build step.
No payment gateway: customers place an order → **Awaiting confirmation** → the **admin accepts it** (order confirmed) → packed → shipped → delivered. Our team contacts the customer by phone/WhatsApp before dispatch to confirm and arrange payment.

## What's inside

| Area | Features |
|---|---|
| **Storefront** | Animated home, shop with filters & search, product pages (zoom, size guide, reviews), wishlist, bag drawer, coupons, 3-step checkout |
| **Customer login** (`/login`) | Register / sign in / forgot password, my orders + tracking timeline, cancel, exchange/return, invoice, addresses, profile |
| **Admin login** (`/admin/login`) | Separate admin sign-in page. Customers are refused. Link also in the footer ("Admin") and on the customer login page |
| **First-time setup** (`/admin/setup`) | Create the very first owner/admin account from the website — works only once, needs a secret setup code |
| **Admin console** (`/admin`) | Dashboard · **Orders: Accept / Reject → Packed → Shipped → Delivered** · Products + photo upload · Categories · **Collections** · Customers · **Admins (create / promote / remove admins)** · Coupons · Reports |

```
index.html  vercel.json  README.md  .gitignore
api/config.js          gives the browser the PUBLIC Supabase URL + anon key
api/admin-users.js     creates admin accounts (uses the secret key on the server only)
assets/                css, js, images, fonts
supabase/schema.sql    tables, security rules, order logic, image bucket
supabase/seed.sql      8 categories, 3 collections, 32 products, coupons
```

---

## Step 1 — Put the files on GitHub
1. Unzip. Open the `house-of-lalitya` folder.
2. On github.com → **New repository** (e.g. `house-of-lalitya`, Private is fine) → **Create**.
3. Click **"uploading an existing file"** → drag **everything inside** the `house-of-lalitya` folder (`index.html`, `vercel.json`, `api`, `assets`, `supabase`, …) → **Commit changes**.
   *(Or with git: `git init && git add . && git commit -m "House of Lalitya" && git branch -M main && git remote add origin <repo-url> && git push -u origin main`)*

## Step 2 — Supabase (database)
1. Use the active Supabase project **vijay** (`odzzfbzmtvqaanqhfgvv`, region: **Australia — Sydney**). Its Project URL is `https://odzzfbzmtvqaanqhfgvv.supabase.co`.
2. If the schema has not already been installed in this project, use **SQL Editor → New query** to run `supabase/schema.sql`, then run `supabase/seed.sql` to add the sample catalogue. Do not rerun the seed if you have already customized catalogue records.
3. **Authentication → URL Configuration** → **Site URL** = your Vercel URL (after Step 3), and add `https://YOUR-SITE/**` to **Redirect URLs**.
4. *(Optional)* **Authentication → Sign In / Providers → Email** → turn off "Confirm email" if customers should log in instantly.
5. **Project Settings → API Keys** → copy the **anon / publishable key** and **service_role / secret key** (keep this one private!). The project URL is configured in the app.

## Step 3 — Vercel (hosting)
1. [vercel.com](https://vercel.com) → **Add New → Project** → **Import** your GitHub repo. Framework preset: **Other**. Leave build settings empty.
2. **Environment Variables** — add these four:

| Name | Value |
|---|---|
| `SUPABASE_URL` | `https://odzzfbzmtvqaanqhfgvv.supabase.co` |
| `SUPABASE_ANON_KEY` | anon / publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role / secret key — **server-only**, used just to create admin accounts |
| `ADMIN_SETUP_CODE` | any secret phrase you invent, e.g. `lalitya-owner-7419` |

3. **Deploy**. Every future change pushed/uploaded to GitHub redeploys automatically.

## Step 4 — Create the owner (first admin)
1. Open `https://YOUR-SITE/admin/setup`.
2. Enter name, email, password and the **setup code** (`ADMIN_SETUP_CODE`) → **Create owner account**. You're logged into the admin console.
3. This page closes itself forever once an admin exists.

*(No service key? Alternative: register on the site normally, then in Supabase SQL Editor run
`update public.profiles set role = 'admin' where email = 'you@example.com';`)*

## Adding more admins later
Admin console → **Admins**:
- **Create new admin** — name, email, temporary password (or "Generate"). They log in at `/admin/login` and can change the password in *My account → Password*.
- **Promote existing customer** — enter the email of someone already registered (also available as **Make admin** on the Customers page).
- **Remove admin access** — turns an admin back into a customer. You can't remove yourself, and at least one admin always remains.

---

## Preview without Supabase (demo mode)
With no keys set, the site runs in **demo mode** (data saved in the browser only, "Demo mode" tag bottom-left).
Demo logins — customer `ananya@example.com` / `Lalitya@123` · admin `admin@houseoflalitya.in` / `Admin@123`. These don't exist on the live site.

## Customising
- Store phone / WhatsApp / email / address / GSTIN / shipping: `assets/js/config.js`. If you change free-shipping rules, also update `public.shipping_for()` in `supabase/schema.sql` and re-run that function.
- Homepage copy & marketing numbers ("1,200+ women", testimonials): `assets/js/views/home.js` — replace with your real ones.
- Colours & fonts: top of `assets/css/styles.css`.
- Products, categories, collections, coupons, admins: all from the admin console.

## Security
- Prices, coupons, stock and totals are calculated **in the database** (`place_order`) — can't be changed from the browser.
- Row Level Security: customers see only their own orders/addresses; only admins can edit the catalogue, see all orders, upload images or change roles. Nobody can make themselves admin.
- The service/secret key lives only in Vercel environment variables and is used only by `api/admin-users.js`, which checks the caller is an admin (or the one-time setup code). It is never sent to the browser.
