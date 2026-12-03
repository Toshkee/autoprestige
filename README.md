# Auto Prestige

New website for Auto Prestige, Podgorica (autoprestige.me). Next.js 16, mobile first,
runs on Cloudflare Workers through the OpenNext adapter (same stack as asmotors).

## Run it

```bash
npm install          # also generates the Cloudflare types
cp .dev.vars.example .dev.vars   # local admin password + signing secret
npm run db:seed      # local database: tables + the 18 cars
npm run dev          # http://localhost:3000 (admin: /admin)
npm run build && npm run start   # the production build, locally
npm run preview      # the Cloudflare version, locally (needs esbuild/workerd install scripts approved)
```

## How it's put together

- **Pages**: `app/(site)/page.tsx` is the home screen (story showcase + marketplace with
  search, status/brand filters and sorting, kept in the address bar);
  `app/(site)/vozila/[slug]/page.tsx` is a car page (swipe gallery, specs, WhatsApp/call bar).
- **Cars**: Cloudflare D1 (`DB`), read per request in `lib/db.ts`, so admin changes show at once.
  Tables in `migrations/`. `scripts/seed/` holds the 18 cars from the old site and loads them
  (`node scripts/seed/seed.ts [--remote]`, replaces everything).
- **Photos**: two sizes per photo, picked by `lib/image-loader.ts` (no paid image resizing).
  The first 18 cars: `public/cars/<slug>/NN-640|1280.webp` (`npm run photos`). Photos added
  in the admin are resized on the phone (`lib/photo-prep.ts`) and stored in R2 (`PHOTOS`),
  served by `app/p/[...key]/route.ts` as `photos/<id>-640|1280.webp`.
- **Admin** (`/admin`): one password (`ADMIN_PASSWORD` secret), signed cookie for 30 days
  (`AUTH_SECRET`), 5 wrong tries per 5 minutes (`lib/auth.ts`). Add/edit/delete cars, photos
  (upload, order, cover), one-tap "sold". Writes are checked in `lib/admin-cars.ts`.
  Live password: `npx wrangler secret put ADMIN_PASSWORD`.
- **Animations**: the card photo grows into the car page with React's `<ViewTransition>`;
  everything else is CSS. Kept light on purpose: no hover photo swaps or SVG blur
  placeholders, which made scrolling heavy.
- **Contact details**: `lib/site.ts` (phone, WhatsApp, Instagram).
