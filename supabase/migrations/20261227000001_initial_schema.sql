-- =============================================================================
-- KHORA — Immersive 3D Fashion Flagship
-- Initial PostgreSQL Schema, RLS Policies, Triggers, Indexes & Storage Buckets
-- Follows Supabase Postgres Best Practices & Security Checklist
-- =============================================================================

-- Extensions
create extension if not exists "pgcrypto";

-- Dedicated private schema for helper functions (not exposed via PostgREST)
create schema if not exists private;

-- Enum types
create type public.user_role as enum ('customer', 'admin');
create type public.order_status as enum (
  'pending',
  'confirmed',
  'tailoring',
  'shipped',
  'delivered',
  'cancelled'
);
create type public.payment_method as enum ('cod', 'card', 'wire');
create type public.payment_status as enum ('unpaid', 'pending', 'paid', 'refunded');
create type public.garment_archetype as enum (
  'trench',
  'shell',
  'cape',
  'knit',
  'hoodie',
  'pants',
  'shirt',
  'tee',
  'compression-ss',
  'compression-ls',
  'jogger'
);
create type public.viewing_status as enum ('requested', 'confirmed', 'completed', 'cancelled');

-- Generic updated_at trigger function
create or replace function private.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- =============================================================================
-- 1. PROFILES
-- =============================================================================
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text,
  phone text,
  role public.user_role not null default 'customer',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index profiles_role_idx on public.profiles (role);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

-- Helper: check if the current authenticated user is an admin.
-- Uses private schema + explicit auth.uid() check + empty search_path.
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role = 'admin'
  );
$$;

revoke execute on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;

-- Prevent non-admin users from escalating their own role via UPDATE.
create or replace function private.prevent_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role then
    if not exists (
      select 1 from public.profiles
      where id = (select auth.uid()) and role = 'admin'
    ) and current_setting('request.jwt.claim.role', true) is distinct from 'service_role' then
      raise exception 'Forbidden: only administrators may change user roles.';
    end if;
  end if;
  return new;
end;
$$;

create trigger profiles_prevent_role_escalation
  before update on public.profiles
  for each row execute function private.prevent_role_escalation();

-- Auto-create profile row on auth.users signup (never trusts user_metadata for role).
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

alter table public.profiles enable row level security;

create policy "profiles_select_own_or_admin"
  on public.profiles for select
  to authenticated
  using (
    (select auth.uid()) = id
    or (select private.is_admin())
  );

create policy "profiles_update_own_or_admin"
  on public.profiles for update
  to authenticated
  using (
    (select auth.uid()) = id
    or (select private.is_admin())
  )
  with check (
    (select auth.uid()) = id
    or (select private.is_admin())
  );

-- =============================================================================
-- 2. CATEGORIES (Capsules / Environments)
-- =============================================================================
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  code text not null,
  name text not null,
  slug text not null unique,
  subtitle text,
  description text,
  hero_image_url text,
  environment_preset text not null default 'obsidian',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index categories_sort_active_idx on public.categories (is_active, sort_order);

create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function private.set_updated_at();

alter table public.categories enable row level security;

create policy "categories_select_public"
  on public.categories for select
  to anon, authenticated
  using (is_active = true or (select private.is_admin()));

create policy "categories_admin_insert"
  on public.categories for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "categories_admin_update"
  on public.categories for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "categories_admin_delete"
  on public.categories for delete
  to authenticated
  using ((select private.is_admin()));

-- =============================================================================
-- 3. PRODUCTS
-- =============================================================================
create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories (id) on delete set null,
  sku text not null unique,
  name text not null,
  slug text not null unique,
  subtitle text,
  description text not null,
  material_composition text,
  gsm_weight text,
  origin text,
  care_instructions text,
  base_price_cents integer not null check (base_price_cents >= 0),
  currency text not null default 'USD',
  featured boolean not null default false,
  is_active boolean not null default true,
  model_url text,
  model_archetype public.garment_archetype not null default 'trench',
  default_finish text not null default 'obsidian-wool',
  edition_size integer check (edition_size is null or edition_size > 0),
  specs jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index products_category_id_idx on public.products (category_id);
create index products_featured_active_idx on public.products (is_active, featured);
create index products_price_idx on public.products (base_price_cents);

create trigger products_set_updated_at
  before update on public.products
  for each row execute function private.set_updated_at();

alter table public.products enable row level security;

create policy "products_select_public"
  on public.products for select
  to anon, authenticated
  using (is_active = true or (select private.is_admin()));

create policy "products_admin_insert"
  on public.products for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "products_admin_update"
  on public.products for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "products_admin_delete"
  on public.products for delete
  to authenticated
  using ((select private.is_admin()));

-- =============================================================================
-- 4. PRODUCT VARIANTS
-- =============================================================================
create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  sku text not null unique,
  color_name text not null,
  color_hex text not null,
  finish_key text not null,
  size text not null,
  price_override_cents integer check (price_override_cents is null or price_override_cents >= 0),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  reserved_quantity integer not null default 0 check (reserved_quantity >= 0),
  material_params jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint product_variants_unique_spec unique (product_id, finish_key, size)
);

create index product_variants_product_id_idx on public.product_variants (product_id);
create index product_variants_stock_idx on public.product_variants (product_id, is_active, stock_quantity);

create trigger product_variants_set_updated_at
  before update on public.product_variants
  for each row execute function private.set_updated_at();

alter table public.product_variants enable row level security;

create policy "product_variants_select_public"
  on public.product_variants for select
  to anon, authenticated
  using (
    (is_active = true and exists (
      select 1 from public.products p
      where p.id = product_variants.product_id and p.is_active = true
    ))
    or (select private.is_admin())
  );

create policy "product_variants_admin_insert"
  on public.product_variants for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "product_variants_admin_update"
  on public.product_variants for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "product_variants_admin_delete"
  on public.product_variants for delete
  to authenticated
  using ((select private.is_admin()));

-- =============================================================================
-- 5. PRODUCT IMAGES
-- =============================================================================
create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  url text not null,
  alt_text text not null,
  finish_key text,
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create index product_images_product_id_idx on public.product_images (product_id, sort_order);

alter table public.product_images enable row level security;

create policy "product_images_select_public"
  on public.product_images for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.products p
      where p.id = product_images.product_id and p.is_active = true
    )
    or (select private.is_admin())
  );

create policy "product_images_admin_insert"
  on public.product_images for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "product_images_admin_update"
  on public.product_images for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "product_images_admin_delete"
  on public.product_images for delete
  to authenticated
  using ((select private.is_admin()));

-- =============================================================================
-- 6. ADDRESSES
-- =============================================================================
create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  label text not null default 'Primary',
  full_name text not null,
  phone text not null,
  line1 text not null,
  line2 text,
  city text not null,
  state_province text,
  postal_code text not null,
  country_code text not null default 'US',
  is_default boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index addresses_user_id_idx on public.addresses (user_id);

create trigger addresses_set_updated_at
  before update on public.addresses
  for each row execute function private.set_updated_at();

alter table public.addresses enable row level security;

create policy "addresses_select_own_or_admin"
  on public.addresses for select
  to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()));

create policy "addresses_insert_own"
  on public.addresses for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "addresses_update_own_or_admin"
  on public.addresses for update
  to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()))
  with check ((select auth.uid()) = user_id or (select private.is_admin()));

create policy "addresses_delete_own_or_admin"
  on public.addresses for delete
  to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()));

-- =============================================================================
-- 7. ORDERS & ORDER ITEMS
-- =============================================================================
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references public.profiles (id) on delete set null,
  guest_email text not null,
  customer_name text not null,
  customer_phone text not null,
  shipping_address jsonb not null,
  payment_method public.payment_method not null default 'cod',
  payment_status public.payment_status not null default 'unpaid',
  status public.order_status not null default 'pending',
  currency text not null default 'USD',
  subtotal_cents integer not null check (subtotal_cents >= 0),
  shipping_cents integer not null default 0 check (shipping_cents >= 0),
  tax_cents integer not null default 0 check (tax_cents >= 0),
  total_cents integer not null check (total_cents >= 0),
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index orders_user_id_idx on public.orders (user_id);
create index orders_status_created_idx on public.orders (status, created_at desc);
create index orders_created_at_idx on public.orders (created_at desc);

create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function private.set_updated_at();

alter table public.orders enable row level security;

create policy "orders_select_own_or_admin"
  on public.orders for select
  to authenticated
  using (
    (select auth.uid()) = user_id
    or (select private.is_admin())
  );

create policy "orders_admin_update"
  on public.orders for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- Order creation is performed strictly via server-side API route using atomic SQL
-- so clients cannot tamper with prices, discounts, or inventory quantities.

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  variant_id uuid references public.product_variants (id) on delete set null,
  product_name text not null,
  variant_label text not null,
  sku text not null,
  image_url text,
  unit_price_cents integer not null check (unit_price_cents >= 0),
  quantity integer not null check (quantity > 0),
  line_total_cents integer not null check (line_total_cents >= 0),
  created_at timestamptz not null default timezone('utc', now())
);

create index order_items_order_id_idx on public.order_items (order_id);
create index order_items_product_id_idx on public.order_items (product_id);
create index order_items_variant_id_idx on public.order_items (variant_id);

alter table public.order_items enable row level security;

create policy "order_items_select_own_or_admin"
  on public.order_items for select
  to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and (o.user_id = (select auth.uid()) or (select private.is_admin()))
    )
  );

-- =============================================================================
-- 8. NEWSLETTER SUBSCRIBERS
-- =============================================================================
create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  source text not null default 'footer',
  status text not null default 'subscribed' check (status in ('subscribed', 'unsubscribed')),
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.newsletter_subscribers enable row level security;

create policy "newsletter_insert_public"
  on public.newsletter_subscribers for insert
  to anon, authenticated
  with check (char_length(email) >= 5 and email like '%@%.%');

create policy "newsletter_admin_select"
  on public.newsletter_subscribers for select
  to authenticated
  using ((select private.is_admin()));

create policy "newsletter_admin_delete"
  on public.newsletter_subscribers for delete
  to authenticated
  using ((select private.is_admin()));

-- =============================================================================
-- 9. ATELIER VIEWING REQUESTS
-- =============================================================================
create table public.atelier_viewings (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text,
  city text not null,
  preferred_date date,
  notes text,
  status public.viewing_status not null default 'requested',
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.atelier_viewings enable row level security;

create policy "viewings_insert_public"
  on public.atelier_viewings for insert
  to anon, authenticated
  with check (char_length(full_name) >= 2 and email like '%@%.%');

create policy "viewings_admin_select"
  on public.atelier_viewings for select
  to authenticated
  using ((select private.is_admin()));

create policy "viewings_admin_update"
  on public.atelier_viewings for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- =============================================================================
-- 10. ATOMIC ORDER CREATION FUNCTION (SERVER/SERVICE_ROLE ONLY)
-- =============================================================================
create or replace function private.create_order_atomic(
  p_order_number text,
  p_user_id uuid,
  p_guest_email text,
  p_customer_name text,
  p_customer_phone text,
  p_shipping_address jsonb,
  p_payment_method public.payment_method,
  p_notes text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order_id uuid;
  v_subtotal integer := 0;
  v_shipping integer := 0;
  v_tax integer := 0;
  v_total integer := 0;
  v_item jsonb;
  v_variant record;
  v_unit_price integer;
  v_qty integer;
  v_line_total integer;
  v_image_url text;
begin
  if jsonb_array_length(p_items) = 0 then
    raise exception 'Order must contain at least one item.';
  end if;

  insert into public.orders (
    order_number,
    user_id,
    guest_email,
    customer_name,
    customer_phone,
    shipping_address,
    payment_method,
    payment_status,
    status,
    currency,
    subtotal_cents,
    shipping_cents,
    tax_cents,
    total_cents,
    notes
  ) values (
    p_order_number,
    p_user_id,
    p_guest_email,
    p_customer_name,
    p_customer_phone,
    p_shipping_address,
    p_payment_method,
    'unpaid',
    'pending',
    'USD',
    0, 0, 0, 0,
    p_notes
  )
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item ->> 'quantity')::integer;
    if v_qty is null or v_qty <= 0 or v_qty > 20 then
      raise exception 'Invalid quantity specified.';
    end if;

    select
      pv.id,
      pv.product_id,
      pv.sku,
      pv.color_name,
      pv.size,
      pv.price_override_cents,
      pv.stock_quantity,
      pv.finish_key,
      p.name as product_name,
      p.base_price_cents,
      p.is_active as product_active
    into v_variant
    from public.product_variants pv
    join public.products p on p.id = pv.product_id
    where pv.id = (v_item ->> 'variant_id')::uuid
      and pv.is_active = true
    for update;

    if not found or not v_variant.product_active then
      raise exception 'Product variant not available.';
    end if;

    if v_variant.stock_quantity < v_qty then
      raise exception 'Insufficient stock for % (% / %)',
        v_variant.product_name, v_variant.color_name, v_variant.size;
    end if;

    v_unit_price := coalesce(v_variant.price_override_cents, v_variant.base_price_cents);
    v_line_total := v_unit_price * v_qty;
    v_subtotal := v_subtotal + v_line_total;

    select pi.url into v_image_url
    from public.product_images pi
    where pi.product_id = v_variant.product_id
    order by
      case when pi.finish_key = v_variant.finish_key then 0 else 1 end,
      pi.is_primary desc,
      pi.sort_order asc
    limit 1;

    update public.product_variants
    set stock_quantity = stock_quantity - v_qty
    where id = v_variant.id;

    insert into public.order_items (
      order_id,
      product_id,
      variant_id,
      product_name,
      variant_label,
      sku,
      image_url,
      unit_price_cents,
      quantity,
      line_total_cents
    ) values (
      v_order_id,
      v_variant.product_id,
      v_variant.id,
      v_variant.product_name,
      v_variant.color_name || ' / ' || v_variant.size,
      v_variant.sku,
      v_image_url,
      v_unit_price,
      v_qty,
      v_line_total
    );
  end loop;

  -- Complimentary armored courier shipping over $1,500
  v_shipping := case when v_subtotal >= 150000 then 0 else 4500 end;
  v_tax := round(v_subtotal * 0.08)::integer;
  v_total := v_subtotal + v_shipping + v_tax;

  update public.orders
  set
    subtotal_cents = v_subtotal,
    shipping_cents = v_shipping,
    tax_cents = v_tax,
    total_cents = v_total
  where id = v_order_id;

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_number', p_order_number,
    'subtotal_cents', v_subtotal,
    'shipping_cents', v_shipping,
    'tax_cents', v_tax,
    'total_cents', v_total
  );
end;
$$;

revoke execute on function private.create_order_atomic(
  text, uuid, text, text, text, jsonb, public.payment_method, text, jsonb
) from public, anon, authenticated;

-- Exposed thin wrapper strictly callable by service_role
create or replace function public.create_order_atomic(
  p_order_number text,
  p_user_id uuid,
  p_guest_email text,
  p_customer_name text,
  p_customer_phone text,
  p_shipping_address jsonb,
  p_payment_method public.payment_method,
  p_notes text,
  p_items jsonb
)
returns jsonb
language sql
security definer
set search_path = ''
as $$
  select private.create_order_atomic(
    p_order_number,
    p_user_id,
    p_guest_email,
    p_customer_name,
    p_customer_phone,
    p_shipping_address,
    p_payment_method,
    p_notes,
    p_items
  );
$$;

revoke execute on function public.create_order_atomic(
  text, uuid, text, text, text, jsonb, public.payment_method, text, jsonb
) from public, anon, authenticated;
grant execute on function public.create_order_atomic(
  text, uuid, text, text, text, jsonb, public.payment_method, text, jsonb
) to service_role;

-- =============================================================================
-- 11. EXPLICIT DATA API GRANTS
-- =============================================================================
grant usage on schema public to anon, authenticated;

grant select on public.categories, public.products, public.product_variants, public.product_images to anon, authenticated;
grant insert on public.newsletter_subscribers, public.atelier_viewings to anon, authenticated;

grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.addresses to authenticated;
grant select on public.orders, public.order_items to authenticated;
grant insert, update, delete on public.categories, public.products, public.product_variants, public.product_images to authenticated;
grant update on public.orders to authenticated;
grant select, delete on public.newsletter_subscribers to authenticated;
grant select, update on public.atelier_viewings to authenticated;

-- =============================================================================
-- 12. STORAGE BUCKETS (product-images & product-models)
-- =============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('product-images', 'product-images', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('product-models', 'product-models', true, 52428800, array['model/gltf-binary', 'model/gltf+json', 'application/octet-stream'])
on conflict (id) do nothing;

-- Public read
create policy "storage_product_images_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id in ('product-images', 'product-models'));

-- Admin INSERT + SELECT + UPDATE + DELETE (required for upsert)
create policy "storage_product_assets_admin_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id in ('product-images', 'product-models')
    and (select private.is_admin())
  );

create policy "storage_product_assets_admin_update"
  on storage.objects for update
  to authenticated
  using (
    bucket_id in ('product-images', 'product-models')
    and (select private.is_admin())
  )
  with check (
    bucket_id in ('product-images', 'product-models')
    and (select private.is_admin())
  );

create policy "storage_product_assets_admin_delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id in ('product-images', 'product-models')
    and (select private.is_admin())
  );
