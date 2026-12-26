# KHORA — Immersive 3D Fashion Flagship

A production-quality 3D luxury fashion e-commerce platform built with **Next.js (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Three.js / React Three Fiber / Drei**, **GSAP + ScrollTrigger**, **Lenis**, **Framer Motion**, and **Supabase (PostgreSQL + Auth + Storage + RLS)**.

## Architecture Overview

- **Design System**: Warm alabaster (`#FAF7F2`), deep architectural navy (`#0B1829`), obsidian (`#0A0E14`), and coral highlight accents (`#D95543`) paired with `Cormorant Garamond`, `Inter`, and `JetBrains Mono`.
- **3D Engine (`src/components/three/`)**:
  - Real-time Three.js / R3F WebGL garments (`trench`, `shell`, `cape`, `knit`) with procedural PBR weave/knit/ripstop/chrome bump textures and physical sheen/clearcoat materials.
  - Drop-in **GLB/GLTF loader** (`GltfModelLoader.tsx`) — assign a `model_url` (e.g., uploaded via the Admin Console to the `product-models` Supabase Storage bucket) and the studio automatically normalizes bounds, lighting, and material swaps.
  - Adaptive DPR, IntersectionObserver render pausing, WebGL fallback to editorial studio imagery, procedural studio `<Lightformer>` environment (no external HDR CDN dependency), camera presets (`3/4`, `Front`, `Side`, `Back`, `Detail`), and `prefers-reduced-motion` support.
- **Animation Architecture**:
  - **GSAP + ScrollTrigger**: Hero reveals, scroll-driven 3D camera parallax, and editorial section entrances.
  - **Lenis**: Smooth inertia scrolling synced cleanly with `ScrollTrigger.update` via `gsap.ticker`.
  - **Framer Motion**: Animated shopping bag drawer, search overlay, mobile nav, preloader, and toast notifications.
- **E-Commerce & Backend**:
  - Persistent shopping bag (`zustand/persist`), live finish & size inventory checking, `/checkout` with Cash on Delivery active and extensible payment provider adapters (`src/lib/payments/adapter.ts`).
  - Atomic server-side order creation (`POST /api/orders`) invoking `public.create_order_atomic` (callable exclusively by `service_role`) so clients can never tamper with prices or stock.
  - Protected `/admin` console enforcing Supabase Auth + `profiles.role = 'admin'`.

## Routes

| Route | Description |
| --- | --- |
| `/` | Atmospheric 3D Flagship Homepage, Seasonal Environments, Live 3D Garment Inspector, Capsule Archive, Atelier Story & Newsletter |
| `/collections` | Filterable, searchable, sortable 3D Collections Gallery with live capsule preview stage |
| `/products/[slug]` | Full 3D studio inspector, material & size selector, specs, editorial gallery toggle |
| `/atelier` | Brand monograph ("Architecture Before Cloth"), process timeline, material specs, and Private Viewing booking form |
| `/checkout` | Validated shipping & COD checkout with live server recalculation |
| `/orders/[orderNumber]` | Order confirmation & itemized receipt |
| `/auth` | Supabase client sign in / registration |
| `/account` | Protected client profile & order history |
| `/admin` | Protected admin dashboard (KPIs, Product/GLB/Image CRUD, Inventory, Capsules, Orders) |

## Setup & Supabase Integration

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and fill in your Supabase project details:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   SUPABASE_SERVICE_ROLE_KEY=your_server_only_service_role_key
   ```
   > **Security**: Never prefix `SUPABASE_SERVICE_ROLE_KEY` with `NEXT_PUBLIC_`.

3. **Apply Database Schema & Storage Buckets**:
   Run `supabase/migrations/20261227000001_initial_schema.sql` in your Supabase SQL Editor (or via Supabase CLI). It creates:
   - `profiles`, `categories`, `products`, `product_variants`, `product_images`, `addresses`, `orders`, `order_items`, `newsletter_subscribers`, `atelier_viewings`
   - Optimized RLS policies using `(select auth.uid())` and `private.is_admin()`
   - Anti-role-escalation trigger on `profiles`
   - Atomic order creation function (`create_order_atomic`)
   - Storage buckets: `product-images` & `product-models`

4. **Seed Catalog Data**:
   Run `supabase/seed.sql` in the SQL Editor.

5. **Promote Your Admin User**:
   After registering via `/auth`, promote your account in SQL Editor:
   ```sql
   update public.profiles
   set role = 'admin'
   where email = 'your-admin@domain.com';
   ```

6. **Run Development / Production Build**:
   ```bash
   npm run dev
   npm run typecheck
   npm run build
   ```
