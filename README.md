# Hirfa: 3D artisan store

[![Architecture diagram](https://gitdiagram.com/diagram-badge.svg)](https://gitdiagram.com/haythem-dh-hub/hirfa?utm_source=readme&utm_medium=badge)

Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · React Three Fiber + drei · Zustand · sharp · optional Stripe Checkout.

## Run it

```bash
npm install
cp .env.example .env.local   # then set ADMIN_PASSWORD and SESSION_SECRET
npm run dev                  # store: http://localhost:3000   admin: http://localhost:3000/admin
npm run typecheck
```

Needs Node 20 or newer.

## Admin dashboard (/admin)

Add, edit, hide and delete products without touching code.

1. Set `ADMIN_PASSWORD` and `SESSION_SECRET` in `.env.local` (`openssl rand -hex 32` makes a good secret) and restart.
2. Open `/admin` and sign in.
3. **Add product**: drop in a photo, fill the details, save. The form shows a live preview of the exact store card while you type.
4. The product appears in the store straight away: in the grid, in the Inspect viewer, and in the hero ring.

**How the photo sits in the card.** The photo is always centred inside the card frame. Choose how:
- *Fill the frame* crops the edges so the frame is full.
- *Show the whole photo* shows everything, with dark bars if the shape differs.

Uploads are checked (JPG, PNG or WebP, up to 8 MB), rotated upright, resized to at most 1600 × 2000 and saved as WebP. Metadata, including GPS location, is removed. Portrait 4:5 photos with a plain background look best.

Hidden products stay in the admin but are not shown in the store or sold. A product at 0 stock shows "Sold out".

### Where the data lives (important)

Products are saved in `data/products.json` and photos in `data/uploads/`. This works on your own computer and on any server with a disk that survives restarts (a VPS, or Docker with a volume). Set `DATA_DIR` to change the folder, and back it up.

It does **not** work on Vercel or other serverless hosts, because their disk is wiped. To deploy there, replace two files and keep everything else:

- `src/lib/db.ts` → a database (Supabase, Postgres, Prisma). Keep the same exported functions.
- `src/lib/images.ts` → object storage (Vercel Blob, S3, Cloudinary). Keep `saveProductImage` and `removeProductImage`.

### Admin security

- Sign-in is one shared password. The session is a signed, HttpOnly cookie that lasts 7 days, and sign-in attempts are limited to 5 per minute per address.
- Use a long, unique password and always serve the site over HTTPS.
- The login limit is kept in memory, so it resets on restart and is per server instance.
- For several staff accounts, add a proper auth library (Auth.js, Clerk, Supabase Auth) in front of `/admin` and `/api/admin`.

## 3D

- **Product card:** the photo tilts in 3D under your cursor and catches a light reflection.
- **Inspector:** the photo stands on a glowing slab that sways, and you can drag it.
- **Hero:** all published photos stand in a slowly turning ring.

### Real 3D models (optional, best result)

A flat photo can only be turned a little. For a full 360° view, scan the product (Polycam, Luma or Kiri Engine, for example), export a `.glb` under about 5 MB and save it in `public/models/`. Then add `"model": "/models/yourfile.glb"` to that product in `data/products.json`. The card and viewer show the model with auto-rotation, and the photo remains the fallback. The admin form does not upload models yet.

## Project map

```
src/
  app/
    layout.tsx                 fonts, metadata
    page.tsx                   storefront (reads the catalogue on every request)
    admin/page.tsx             login or dashboard
    globals.css                theme tokens + the traced neon edge (.neon-card)
    api/
      checkout/route.ts        Stripe Checkout (prices and stock re-checked on the server)
      uploads/[name]/route.ts  serves uploaded photos
      admin/login, logout      session cookie
      admin/products           create (POST), update (PUT [id]), delete (DELETE [id])
  components/
    Hero, Header, ProductGrid, ProductCard, Inspector, CartDrawer, CatalogProvider
    admin/                     AdminLogin, AdminDashboard, ProductForm (with live preview)
    three/                     HeroScene, ProductScene, PhotoPanel, ModelStage
  lib/
    products.ts                Product type + first-run seed products
    db.ts                      catalogue storage (swap for a database)
    images.ts                  photo processing and storage (swap for object storage)
    auth.ts                    session signing and checks
    store.ts                   cart (Zustand, saved in localStorage)
```

Colours and fonts are tokens in `src/app/globals.css` (`@theme`). Each product has its own edge-light colour.

## Payments

`/api/checkout` creates a Stripe Checkout session. Without `STRIPE_SECRET_KEY` the Checkout button shows a friendly message.

Before you go live, check these yourself:

- Prices are in TND. Stripe may not accept TND, so the route converts to `PAYMENT_CURRENCY` using `TND_TO_CURRENCY_RATE` (the default rate is a placeholder).
- Stripe is not available to merchants in every country. If you sell from Tunisia, check whether you can open an account, or use a local payment provider and replace this one route.
- There are no orders yet. Add an orders table and a webhook (`checkout.session.completed`) to record paid orders and reduce stock.

## Next steps

- Product pages at `src/app/products/[id]/page.tsx` for SEO and shareable links.
- Orders and stock updates after payment.
- `.glb` upload in the admin form.
- Each card with a `.glb` opens its own WebGL context. Browsers allow about 16 at once, which is why contexts mount only while a card is visible. For many models, use drei's `<View>` to share one canvas.
