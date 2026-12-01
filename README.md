# Auto Prestige

New website for Auto Prestige, Podgorica (autoprestige.me). Next.js 16, mobile first,
runs on Cloudflare Workers through the OpenNext adapter (same stack as asmotors).

## Run it

```bash
npm install          # also generates the Cloudflare types
npm run dev          # http://localhost:3000
npm run build && npm run start   # the production build, locally
npm run preview      # the Cloudflare version, locally (needs esbuild/workerd install scripts approved)
```

## How it's put together

- **Pages**: `app/(site)/page.tsx` is the home screen (story showcase + marketplace with
  search, status/brand filters and sorting, kept in the address bar);
  `app/(site)/vozila/[slug]/page.tsx` is a car page (swipe gallery, specs, WhatsApp/call bar).
- **Cars (for now)**: `lib/cars.ts` holds the 18 cars from the old site. They move to a
  Cloudflare D1 database when the admin panel is built.
- **Photos**: `public/cars/<slug>/NN-640.webp` and `NN-1280.webp`, made by
  `npm run photos` (`scripts/fetch-photos.ts`) from the old site. `lib/image-loader.ts`
  picks the size, so no paid image resizing is needed. They move to R2 with the admin.
- **Animations**: the card photo grows into the car page with React's `<ViewTransition>`;
  everything else is CSS. Kept light on purpose: no hover photo swaps or SVG blur
  placeholders, which made scrolling heavy.
- **Contact details**: `lib/site.ts` (phone, WhatsApp, Instagram).
