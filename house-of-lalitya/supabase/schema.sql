-- =====================================================================
--  HOUSE OF LALITYA — Supabase schema
--  Run this whole file once in Supabase → SQL Editor → New query → Run.
--  Then run seed.sql. Safe to re-run (idempotent where possible).
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- 1. PROFILES (one row per auth user, role = customer | admin)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text,
  full_name   text default '',
  phone       text default '',
  role        text not null default 'customer' check (role in ('customer','admin')),
  created_at  timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'phone', '')
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- ---------------------------------------------------------------------
-- 2. CATALOGUE
-- ---------------------------------------------------------------------
create table if not exists public.categories (
  id             uuid primary key default gen_random_uuid(),
  name           text not null,
  slug           text not null unique,
  description    text default '',
  image_url      text default '',
  is_active      boolean not null default true,
  display_order  int not null default 0,
  created_at     timestamptz not null default now()
);

create table if not exists public.collections (
  id             uuid primary key default gen_random_uuid(),
  name           text not null,
  slug           text not null unique,
  tagline        text default '',
  description    text default '',
  banner_url     text default '',
  is_active      boolean not null default true,
  display_order  int not null default 0,
  created_at     timestamptz not null default now()
);

create table if not exists public.products (
  id                 uuid primary key default gen_random_uuid(),
  sku                text unique,
  name               text not null,
  slug               text not null unique,
  category_id        uuid references public.categories(id) on delete set null,
  collection_id      uuid references public.collections(id) on delete set null,
  description        text default '',
  fabric_details     text default '',
  care_instructions  text default '',
  images             text[] not null default '{}',
  original_price     numeric(10,2) not null check (original_price >= 0),
  discount_price     numeric(10,2) check (discount_price is null or discount_price >= 0),
  sizes              text[] not null default '{}',
  colours            jsonb not null default '[]'::jsonb,
  occasions          text[] not null default '{}',
  stock_quantity     int not null default 0 check (stock_quantity >= 0),
  is_active          boolean not null default true,
  is_featured        boolean not null default false,
  is_new_arrival     boolean not null default false,
  is_trending        boolean not null default false,
  is_best_seller     boolean not null default false,
  rating             numeric(2,1) not null default 0,
  review_count       int not null default 0,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create index if not exists products_category_idx   on public.products(category_id);
create index if not exists products_collection_idx on public.products(collection_id);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- 3. CUSTOMER DATA
-- ---------------------------------------------------------------------
create table if not exists public.addresses (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  label       text default 'Home',
  full_name   text not null,
  phone       text not null,
  line1       text not null,
  line2       text default '',
  city        text not null,
  state       text not null,
  pincode     text not null,
  country     text not null default 'India',
  is_default  boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists addresses_user_idx on public.addresses(user_id);

create table if not exists public.wishlist (
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  product_id  uuid not null references public.products(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, product_id)
);

create table if not exists public.reviews (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products(id) on delete cascade,
  user_id     uuid default auth.uid() references auth.users(id) on delete set null,
  user_name   text not null default 'Customer',
  rating      int not null check (rating between 1 and 5),
  title       text default '',
  comment     text default '',
  verified    boolean not null default true,
  created_at  timestamptz not null default now(),
  unique (product_id, user_id)
);

create table if not exists public.coupons (
  code           text primary key,
  description    text default '',
  discount_type  text not null default 'percent' check (discount_type in ('percent','flat')),
  value          numeric(10,2) not null check (value > 0),
  min_order      numeric(10,2) not null default 0,
  max_discount   numeric(10,2),
  is_active      boolean not null default true,
  expires_at     timestamptz,
  created_at     timestamptz not null default now()
);

create table if not exists public.newsletter (
  email       text primary key,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 4. ORDERS (no payment gateway: admin accepts → order confirmed)
-- ---------------------------------------------------------------------
create sequence if not exists public.order_number_seq start 1001;

create table if not exists public.orders (
  id                uuid primary key default gen_random_uuid(),
  order_number      text not null unique,
  user_id           uuid references auth.users(id) on delete set null,
  customer_name     text not null,
  customer_email    text not null,
  customer_phone    text not null,
  shipping_address  jsonb not null,
  subtotal          numeric(10,2) not null default 0,
  discount          numeric(10,2) not null default 0,
  shipping_fee      numeric(10,2) not null default 0,
  total             numeric(10,2) not null default 0,
  coupon_code       text,
  payment_method    text not null default 'cod',
  status            text not null default 'pending' check (status in
                    ('pending','confirmed','packed','shipped','delivered',
                     'cancelled','rejected','return_requested','returned')),
  status_history    jsonb not null default '[]'::jsonb,
  customer_note     text default '',
  admin_note        text default '',
  return_reason     text default '',
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index if not exists orders_user_idx    on public.orders(user_id);
create index if not exists orders_status_idx  on public.orders(status);
create index if not exists orders_created_idx on public.orders(created_at desc);

drop trigger if exists orders_touch on public.orders;
create trigger orders_touch before update on public.orders
  for each row execute function public.touch_updated_at();

create table if not exists public.order_items (
  id             uuid primary key default gen_random_uuid(),
  order_id       uuid not null references public.orders(id) on delete cascade,
  product_id     uuid references public.products(id) on delete set null,
  product_name   text not null,
  product_image  text default '',
  sku            text default '',
  size           text default '',
  colour         text default '',
  unit_price     numeric(10,2) not null,
  quantity       int not null check (quantity > 0),
  line_total     numeric(10,2) not null
);
create index if not exists order_items_order_idx on public.order_items(order_id);

-- ---------------------------------------------------------------------
-- 5. BUSINESS LOGIC (runs on the server — prices can't be tampered with)
-- ---------------------------------------------------------------------

-- Shipping rules — keep in sync with assets/js/config.js
create or replace function public.shipping_for(p_amount numeric)
returns numeric language sql immutable as $$
  select case when p_amount >= 1999 then 0 else 99 end::numeric;
$$;

create or replace function public.coupon_discount(p_code text, p_subtotal numeric)
returns numeric language plpgsql stable security definer set search_path = public as $$
declare c record; d numeric := 0;
begin
  if p_code is null or trim(p_code) = '' then return 0; end if;
  select * into c from public.coupons
   where upper(code) = upper(trim(p_code)) and is_active
     and (expires_at is null or expires_at > now());
  if not found or p_subtotal < c.min_order then return 0; end if;
  if c.discount_type = 'percent' then d := round(p_subtotal * c.value / 100);
  else d := least(c.value, p_subtotal); end if;
  if c.max_discount is not null then d := least(d, c.max_discount); end if;
  return d;
end $$;

create or replace function public.validate_coupon(p_code text, p_subtotal numeric)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare c record; d numeric;
begin
  select * into c from public.coupons
   where upper(code) = upper(trim(p_code)) and is_active
     and (expires_at is null or expires_at > now());
  if not found then
    return jsonb_build_object('valid', false, 'message', 'This code is not valid');
  end if;
  if p_subtotal < c.min_order then
    return jsonb_build_object('valid', false,
      'message', 'Add items worth ₹' || to_char(c.min_order - p_subtotal, 'FM999999') || ' more to use ' || c.code);
  end if;
  d := public.coupon_discount(c.code, p_subtotal);
  return jsonb_build_object('valid', true, 'code', c.code, 'discount', d, 'message', c.description);
end $$;

create or replace function public.place_order(
  p_items jsonb, p_contact jsonb, p_address jsonb,
  p_coupon text default null, p_note text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_item jsonb; v_prod record; v_qty int; v_price numeric;
  v_subtotal numeric := 0; v_discount numeric := 0; v_shipping numeric := 0;
  v_order_id uuid; v_number text; v_code text := null;
begin
  if v_uid is null then raise exception 'Please sign in to place your order'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Your bag is empty';
  end if;
  if coalesce(trim(p_contact->>'name'),'') = '' or coalesce(trim(p_contact->>'phone'),'') = '' then
    raise exception 'Name and mobile number are required';
  end if;
  if coalesce(trim(p_address->>'line1'),'') = '' or coalesce(trim(p_address->>'pincode'),'') = '' then
    raise exception 'Delivery address is incomplete';
  end if;

  v_number := 'HL' || to_char(now() at time zone 'Asia/Kolkata', 'YYMMDD') || '-' ||
              lpad(nextval('public.order_number_seq')::text, 4, '0');

  insert into public.orders (order_number, user_id, customer_name, customer_email, customer_phone,
                             shipping_address, customer_note, status_history)
  values (v_number, v_uid, trim(p_contact->>'name'),
          coalesce(nullif(trim(p_contact->>'email'),''), (select email from auth.users where id = v_uid)),
          trim(p_contact->>'phone'), p_address, coalesce(p_note, ''),
          jsonb_build_array(jsonb_build_object('status','pending','at',now(),'by','customer',
                                               'note','Order placed')))
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := greatest(1, least(10, coalesce((v_item->>'quantity')::int, 1)));
    select * into v_prod from public.products
     where id = (v_item->>'productId')::uuid and is_active
     for update;
    if not found then raise exception 'A piece in your bag is no longer available'; end if;
    if v_prod.stock_quantity < v_qty then
      raise exception '% has only % left in stock', v_prod.name, v_prod.stock_quantity;
    end if;
    v_price := coalesce(v_prod.discount_price, v_prod.original_price);
    insert into public.order_items (order_id, product_id, product_name, product_image, sku, size, colour,
                                    unit_price, quantity, line_total)
    values (v_order_id, v_prod.id, v_prod.name, coalesce(v_prod.images[1], ''), coalesce(v_prod.sku,''),
            coalesce(v_item->>'size',''), coalesce(v_item->>'colour',''), v_price, v_qty, v_price * v_qty);
    update public.products set stock_quantity = stock_quantity - v_qty where id = v_prod.id;
    v_subtotal := v_subtotal + v_price * v_qty;
  end loop;

  v_discount := public.coupon_discount(p_coupon, v_subtotal);
  if v_discount > 0 then v_code := upper(trim(p_coupon)); end if;
  v_shipping := public.shipping_for(v_subtotal - v_discount);

  update public.orders
     set subtotal = v_subtotal, discount = v_discount, shipping_fee = v_shipping,
         total = v_subtotal - v_discount + v_shipping, coupon_code = v_code
   where id = v_order_id;

  return jsonb_build_object('id', v_order_id, 'order_number', v_number,
                            'total', v_subtotal - v_discount + v_shipping);
end $$;

create or replace function public._restock(p_order_id uuid)
returns void language sql security definer set search_path = public as $$
  update public.products p
     set stock_quantity = p.stock_quantity + s.q
    from (select product_id, sum(quantity) q from public.order_items
           where order_id = p_order_id and product_id is not null group by product_id) s
   where s.product_id = p.id;
$$;
revoke all on function public._restock(uuid) from public, anon, authenticated;

create or replace function public.admin_update_order_status(p_order_id uuid, p_status text, p_note text default null)
returns void language plpgsql security definer set search_path = public as $$
declare v_old text;
begin
  if not public.is_admin() then raise exception 'Not authorised'; end if;
  if p_status not in ('pending','confirmed','packed','shipped','delivered','cancelled','rejected',
                      'return_requested','returned') then
    raise exception 'Invalid status %', p_status;
  end if;
  select status into v_old from public.orders where id = p_order_id for update;
  if not found then raise exception 'Order not found'; end if;
  if p_status in ('cancelled','rejected','returned') and v_old not in ('cancelled','rejected','returned') then
    perform public._restock(p_order_id);
  end if;
  update public.orders
     set status = p_status,
         admin_note = coalesce(nullif(p_note,''), admin_note),
         status_history = status_history || jsonb_build_array(
            jsonb_build_object('status', p_status, 'at', now(), 'by', 'admin', 'note', coalesce(p_note,'')))
   where id = p_order_id;
end $$;

create or replace function public.cancel_my_order(p_order_id uuid, p_reason text default null)
returns void language plpgsql security definer set search_path = public as $$
declare v_old text;
begin
  select status into v_old from public.orders where id = p_order_id and user_id = auth.uid() for update;
  if not found then raise exception 'Order not found'; end if;
  if v_old not in ('pending','confirmed') then
    raise exception 'This order can no longer be cancelled online — please contact us';
  end if;
  perform public._restock(p_order_id);
  update public.orders
     set status = 'cancelled',
         status_history = status_history || jsonb_build_array(
            jsonb_build_object('status','cancelled','at',now(),'by','customer','note',coalesce(p_reason,'Cancelled by customer')))
   where id = p_order_id;
end $$;

create or replace function public.request_return(p_order_id uuid, p_reason text)
returns void language plpgsql security definer set search_path = public as $$
declare v_old text;
begin
  select status into v_old from public.orders where id = p_order_id and user_id = auth.uid() for update;
  if not found then raise exception 'Order not found'; end if;
  if v_old <> 'delivered' then raise exception 'Returns can be requested after delivery'; end if;
  update public.orders
     set status = 'return_requested', return_reason = coalesce(p_reason,''),
         status_history = status_history || jsonb_build_array(
            jsonb_build_object('status','return_requested','at',now(),'by','customer','note',coalesce(p_reason,'')))
   where id = p_order_id;
end $$;

-- Admin team management: promote a registered user to admin, or remove admin access.
-- Safety: only admins can call it, you can't remove your own access, and at least one admin always remains.
create or replace function public.admin_set_role(p_email text, p_role text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_old text; v_admins int;
begin
  if not public.is_admin() then raise exception 'Not authorised'; end if;
  if p_role not in ('customer','admin') then raise exception 'Invalid role'; end if;
  select id, role into v_id, v_old from public.profiles where lower(email) = lower(trim(p_email));
  if v_id is null then
    raise exception 'No account found for % — ask them to sign up first, or use "Create new admin"', trim(p_email);
  end if;
  if p_role = 'customer' and v_old = 'admin' then
    if v_id = auth.uid() then raise exception 'You can''t remove your own admin access'; end if;
    select count(*) into v_admins from public.profiles where role = 'admin';
    if v_admins <= 1 then raise exception 'At least one admin must remain'; end if;
  end if;
  update public.profiles set role = p_role where id = v_id;
  return (select jsonb_build_object('id', id, 'email', email, 'full_name', full_name, 'role', role) from public.profiles where id = v_id);
end $$;

-- keep product rating in step with reviews
create or replace function public.apply_review()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    update public.products
       set rating = round(((rating * review_count) + new.rating) / (review_count + 1)::numeric, 1),
           review_count = review_count + 1
     where id = new.product_id;
    return new;
  elsif tg_op = 'DELETE' then
    update public.products
       set rating = case when review_count <= 1 then 0
                    else round(((rating * review_count) - old.rating) / (review_count - 1)::numeric, 1) end,
           review_count = greatest(review_count - 1, 0)
     where id = old.product_id;
    return old;
  end if;
  return null;
end $$;
drop trigger if exists reviews_apply on public.reviews;
create trigger reviews_apply after insert or delete on public.reviews
  for each row execute function public.apply_review();

-- ---------------------------------------------------------------------
-- 6. ROW LEVEL SECURITY
-- ---------------------------------------------------------------------
alter table public.profiles     enable row level security;
alter table public.categories   enable row level security;
alter table public.collections  enable row level security;
alter table public.products     enable row level security;
alter table public.addresses    enable row level security;
alter table public.wishlist     enable row level security;
alter table public.reviews      enable row level security;
alter table public.coupons      enable row level security;
alter table public.newsletter   enable row level security;
alter table public.orders       enable row level security;
alter table public.order_items  enable row level security;

-- profiles: users read/update their own; admins read all. Role can't be self-edited.
drop policy if exists "profiles self read"   on public.profiles;
drop policy if exists "profiles self update" on public.profiles;
create policy "profiles self read"   on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "profiles self update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.profiles from anon, authenticated;
grant  update (full_name, phone) on public.profiles to authenticated;

-- catalogue: everyone reads active rows, admins read & write everything
do $$
declare t text;
begin
  foreach t in array array['categories','collections','products'] loop
    execute format('drop policy if exists "%1$s read" on public.%1$s', t);
    execute format('drop policy if exists "%1$s admin write" on public.%1$s', t);
    execute format('create policy "%1$s read" on public.%1$s for select using (is_active or public.is_admin())', t);
    execute format('create policy "%1$s admin write" on public.%1$s for all using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- addresses & wishlist: owner only
drop policy if exists "addresses owner" on public.addresses;
create policy "addresses owner" on public.addresses for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "wishlist owner" on public.wishlist;
create policy "wishlist owner" on public.wishlist for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- reviews: public read; only customers with a delivered order of that product can write
drop policy if exists "reviews read"   on public.reviews;
drop policy if exists "reviews insert" on public.reviews;
drop policy if exists "reviews admin delete" on public.reviews;
create policy "reviews read" on public.reviews for select using (true);
create policy "reviews insert" on public.reviews for insert to authenticated with check (
  user_id = auth.uid() and exists (
    select 1 from public.orders o join public.order_items i on i.order_id = o.id
     where o.user_id = auth.uid() and o.status in ('delivered','return_requested','returned')
       and i.product_id = reviews.product_id));
create policy "reviews admin delete" on public.reviews for delete using (public.is_admin());

-- coupons: admin only (customers validate through validate_coupon())
drop policy if exists "coupons admin" on public.coupons;
create policy "coupons admin" on public.coupons for all using (public.is_admin()) with check (public.is_admin());

-- newsletter: anyone can subscribe, admins can read
drop policy if exists "newsletter insert" on public.newsletter;
drop policy if exists "newsletter admin"  on public.newsletter;
create policy "newsletter insert" on public.newsletter for insert with check (true);
create policy "newsletter admin"  on public.newsletter for select using (public.is_admin());

-- orders: owners read their own, admins read all. All writes go through functions above.
drop policy if exists "orders read" on public.orders;
create policy "orders read" on public.orders for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "order items read" on public.order_items;
create policy "order items read" on public.order_items for select using (
  public.is_admin() or exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));

grant execute on function public.place_order(jsonb, jsonb, jsonb, text, text) to authenticated;
grant execute on function public.validate_coupon(text, numeric) to anon, authenticated;
grant execute on function public.cancel_my_order(uuid, text) to authenticated;
grant execute on function public.request_return(uuid, text) to authenticated;
grant execute on function public.admin_update_order_status(uuid, text, text) to authenticated;
grant execute on function public.admin_set_role(text, text) to authenticated;

-- ---------------------------------------------------------------------
-- 7. STORAGE — public bucket for product / category / collection images
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists "product images public read"  on storage.objects;
drop policy if exists "product images admin insert" on storage.objects;
drop policy if exists "product images admin update" on storage.objects;
drop policy if exists "product images admin delete" on storage.objects;
create policy "product images public read"  on storage.objects for select using (bucket_id = 'product-images');
create policy "product images admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());
create policy "product images admin update" on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and public.is_admin());
create policy "product images admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and public.is_admin());

-- ---------------------------------------------------------------------
-- 8. REALTIME — admin panel gets a live ping when a new order arrives
-- ---------------------------------------------------------------------
do $$
begin
  alter publication supabase_realtime add table public.orders;
exception when others then null;
end $$;

-- =====================================================================
--  FIRST ADMIN: easiest is the website's one-time setup page (/admin/setup,
--  needs SUPABASE_SERVICE_ROLE_KEY + ADMIN_SETUP_CODE in Vercel). Or sign up
--  on the website and run:
--  update public.profiles set role = 'admin' where email = 'you@example.com';
-- =====================================================================
