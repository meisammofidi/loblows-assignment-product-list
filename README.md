# Product Listing Page (PLP)

A mock e-commerce product listing page built on the [Fake Store API](https://fakestoreapi.com) with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS and TanStack Query.

**Features**
- Responsive product grid: 2 columns on mobile, 3 on tablet, 4 on desktop.
- Reusable product tiles with image, title, price, rating and Add to Cart. No real cart.
- Category filter that is kept in the URL (`?category=`), so it can be shared. It can be cleared, and the Back button undoes it, all without a page refresh.
- Infinite scroll with no duplicate products. It stops when every matching product is shown.
- A full-width promo banner inserted after a configured grid row. It works with every screen width, filter and scroll position.
- Loading skeleton, empty state and error states. If a later page fails, the products already loaded stay on screen and the list can be retried.

## Getting started

Requires Node.js 22+.

```bash
npm install
cp .env.example .env.local   # required: the app fails fast if a variable is missing
npm run dev                   # http://localhost:3000
```

| Script | What it does |
|---|---|
| `npm run dev` | Dev server (adds a small API delay so loading states are visible) |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |

### Environment variables

All URLs and tunable values come from `.env.local` (template: [.env.example](.env.example)). Code reads them only through [src/config/env.server.ts](src/config/env.server.ts) and [src/config/env.public.ts](src/config/env.public.ts), which validate them on load.

| Variable | Scope | Purpose |
|---|---|---|
| `FAKESTORE_API_URL` | server | Upstream API base URL; also the allowed image host |
| `API_MAX_PAGE_SIZE` | server | Upper limit for `?limit` on `/api/products` |
| `API_DEV_DELAY_MS` | server | Artificial latency in development only |
| `NEXT_PUBLIC_PRODUCTS_PAGE_SIZE` | public | Products per infinite-scroll page |
| `NEXT_PUBLIC_LOCALE`, `NEXT_PUBLIC_CURRENCY` | public | Price formatting |

## Architecture

The app has four layers: a backend-for-frontend (BFF), plain logic functions, hooks for side effects, and pure function components. Each layer depends only on the ones below it.

```
UI (pure function components)   ProductTile, ProductGrid, CategoryFilter, PromoBanner, states/*
                                props in → markup out; no fetching, no effects
Container + hooks               ProductListing ← useInfiniteProducts, useCategories,
                                useCategoryParam, useInView, useColumns
Pure logic (no React)           buildGridItems, paginate, dedupeById
BFF (Next.js route handlers)    GET /api/products?category&offset&limit, GET /api/categories
        ↓ cached ('use cache' + cacheLife)
  fakestoreapi.com (with a local fallback copy)
```

**Why a BFF:** Fake Store has only 20 products and no offset pagination, and it sometimes blocks server requests. The route handlers fetch the catalogue once, cache it, and serve it to the UI as pages of `{ items, total, nextOffset }`. If the upstream call fails, they serve a local copy, [src/data/products.fallback.json](src/data/products.fallback.json). The browser never calls a third party, and moving to a real backend means changing only [src/lib/fakestore.ts](src/lib/fakestore.ts).

```
src/
  app/                    page, layout, providers, api/products, api/categories
  config/                 typed env access (server / public)
  lib/                    fakestore (upstream), api-client (browser → BFF), paginate
  hooks/                  data, URL state, scroll position, column count
  features/plp/           listing container, grid, tile, filter, states/
  features/rich-content/  config, registry, PromoBanner, buildGridItems
```

### Rich content (configuration-driven)

The banner is defined in [src/features/rich-content/config.ts](src/features/rich-content/config.ts):

```ts
{ id: "holiday-sale", type: "promoBanner", afterRow: 2, props: { title: "Holiday Sale: up to 40% off", ... } }
```

- **Placement:** [buildGridItems](src/features/rich-content/buildGridItems.ts) turns rows into positions using the live column count: `afterRow × columns`. So "after row 2" means after 4 products on mobile and after 8 on desktop. `ProductGrid` only draws the list it is given, and gives rich items the full width.
- **Short lists:** if a filtered list has fewer products than the target row needs, the banner waits until every page has loaded, then goes at the end. It never jumps around.
- **Moving it:** change `afterRow`. No other file changes.
- **Adding a new content type:**
  1. Create the component.
  2. Add its props to `RichContentPropsMap` in [types.ts](src/features/rich-content/types.ts).
  3. Register it in [registry.tsx](src/features/rich-content/registry.tsx). TypeScript fails if a type has no component.
  4. Add a config entry.

### Notable decisions

- **TanStack Query `useInfiniteQuery`:** the cache key includes the category, so changing the filter starts a fresh list, and a late response for the old filter can't overwrite it.
- **Infinite scroll:** an `IntersectionObserver` watches an empty element below the grid and starts loading 400px early. It only loads when another page exists and none is loading, and it doesn't retry a failed page on its own.
- **URL state:** the filter is written to the URL with `window.history.pushState`. Next.js keeps `useSearchParams` in sync, so there's no server round trip.
- **Next.js 16 Cache Components:** route handlers cache with `'use cache'` and `cacheLife` instead of `revalidate`. The listing sits inside `<Suspense>` because it reads the URL.

## Out of scope

- No real cart: Add to Cart only marks the button as added.
- No automated tests (as allowed by the brief). Everything was verified in the browser at 375, 768 and 1280 px.

The original implementation plan and task breakdown are in [docs/implementation-plan.md](docs/implementation-plan.md).
