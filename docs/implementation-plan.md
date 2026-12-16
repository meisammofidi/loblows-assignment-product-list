# Product Listing Page (PLP): 45-minute implementation plan

## Context
This is a timed, recorded assignment: build a mock e-commerce PLP with Next.js, React and TypeScript on top of the Fake Store API. It must have a responsive grid, reusable tiles, a category filter, infinite scroll, and a rich content block (a promo banner) whose insertion row is set in config. Reviewers grade both the result and how AI agents are directed and checked. The project folder is empty. Node 22 and npm 10 are installed.
**Decisions:** Next.js App Router with Tailwind (from create-next-app) and TanStack Query (`useInfiniteQuery`).

## Main technical challenges (say these out loud at the start)
1. **The API has no pagination.** `fakestoreapi.com/products` returns only 20 products. It supports `?limit` but has no offset. Categories: electronics 6, jewelery 4, men's 4, women's 6.
   → Build our own paginated endpoint, `app/api/products/route.ts`, that takes `?category&offset&limit`. It fetches upstream once (cached with `'use cache'` + `cacheLife('hours')`, because Next.js 16 with Cache Components does not support `revalidate`/`dynamic` route config), slices, and returns `{ items, total, nextOffset | null }`. The client sees a real paginated API, so swapping in a real backend later changes only this file.
2. **"Row" depends on the viewport.** "After row 2" means after product 4 on mobile (2 columns) and after product 8 on desktop (4 columns).
   → A `useColumns()` hook reads the same breakpoints as the Tailwind grid. A pure function `buildGridItems(products, slots, columns)` puts the banner at index `afterRow * columns`.
3. **Filtered lists can be short.** Every category has 8 or fewer items, so "after row 2" may never be reached.
   → Rule: insert the slot at its row if enough products exist. Once all products are loaded and there are fewer, append it at the end. Say this decision on camera.
4. **Infinite-scroll correctness.** The sentinel can fire twice, StrictMode runs effects twice, and a slow response for the previous filter can arrive after the new one.
   → Fetch only when `hasNextPage && !isFetchingNextPage`. TanStack Query keys by `['products', category]`. Dedupe by `id` with a Map when flattening pages.
5. **Upstream reliability.** Fake Store sometimes rate-limits or blocks server requests.
   → Keep a local `data/products.fallback.json` fixture and use it if the upstream fetch fails.
6. **Next.js gotchas:** `next/image` needs `images.remotePatterns` for `fakestoreapi.com`, and the column count can't be known during server rendering. Default to 2 columns and render the grid as a client component.

## Architecture: BFF + pure function components
Three layers. Each layer depends only on the one below it:

```
┌─ UI (pure function components) ─────────────────────────────┐
│ ProductTile, ProductGrid, CategoryFilter, PromoBanner,       │
│ states/*  → props in, JSX out. No fetching, no effects.      │
├─ Container + hooks (the only place with side effects) ──────┤
│ ProductListing (orchestrator) ← useInfiniteProducts,         │
│ useInView, useColumns, URL state (useSearchParams)           │
├─ Pure domain logic (no React) ──────────────────────────────┤
│ buildGridItems(products, slots, cols), dedupeById,           │
│ paginate(items, offset, limit)  → easy to unit-test          │
├─ BFF (Next.js route handlers, server only) ─────────────────┤
│ /api/products?category&offset&limit, /api/categories        │
│ → hides the Fake Store API, adds pagination, caching,        │
│   fallback data and a stable response type                   │
└──────────────────────────────────────────────────────────────┘
                     ↓ fetch ('use cache' + cacheLife)
                 fakestoreapi.com
```
**Why this fits:**
- **BFF:** the upstream API can't paginate and isn't reliable. The BFF turns it into the contract the UI needs (`{ items, total, nextOffset }`). The browser never calls a third party, and a real backend later means changing one file.
- **Pure function components:** the same props always give the same output, so they're easy to reuse, review and demo. All side effects live in hooks, and all placement and pagination rules live in plain TypeScript functions.
- **One small addition (container/presentational):** a single `ProductListing` container connects the hooks to the pure components, so data wiring stays out of the components that draw the UI.

### File layout
```
src/
  types/product.ts              Product, Category, ProductPage
  lib/fakestore.ts              server-only upstream fetch + fallback
  app/api/products/route.ts     paginated adapter (category, offset, limit)
  app/api/categories/route.ts   (or a static list from fakestore.ts)
  app/page.tsx                  server shell → <ProductListing/>
  app/providers.tsx             QueryClientProvider
  hooks/useInfiniteProducts.ts  useInfiniteQuery wrapper, flatten + dedupe
  hooks/useInView.ts            IntersectionObserver sentinel
  hooks/useColumns.ts           matchMedia breakpoints → 2 | 3 | 4
  features/plp/ProductListing.tsx  orchestrates filter + grid + states
  features/plp/CategoryFilter.tsx  chips + Clear; state in URL ?category=
  features/plp/ProductGrid.tsx     renders GridItem[] only (no insertion logic)
  features/plp/ProductTile.tsx     image, title, price, rating, Add to Cart
  features/plp/states/*            Skeleton, EmptyState, ErrorState
  features/rich-content/
    config.ts        [{ type: 'promoBanner', afterRow: 2, props: {...} }]
    registry.tsx     Record<RichType, ComponentType<props>>
    PromoBanner.tsx
    buildGridItems.ts  pure: (products, slots, cols) → GridItem[]
```
- `GridItem = { kind: 'product'; product } | { kind: 'rich'; slot }` is a discriminated union. The grid gives rich items `col-span-full`.
- **Extensibility:** a new block type means one new component, one registry entry and one config line. The grid and the insertion logic stay unchanged. This answers the "minimal changes" requirement.
- Filter state lives in the URL and is updated with `window.history.pushState` (no page refresh or server round trip, link can be shared, Back undoes a filter; Next.js 16 keeps `useSearchParams` in sync). Changing the filter changes the query key, so the list resets on its own.
- Page size 4 or 6, so infinite scroll is visible with only 20 products. In development, add a ~400 ms delay to the API route so loading states show in the demo.

## Task breakdown (about 52 minutes; each step is one prompt to the agent plus my review)
| # | Min | Task | Done when |
|---|-----|------|-----------|
| 0 | 3 | Intro on camera: tools, the challenges above, plan | — |
| 1 | 3 | `npx create-next-app@latest .` (TS, Tailwind, App Router, src/), install `@tanstack/react-query`, set `remotePatterns`, add CLAUDE.md with these constraints | dev server runs |
| 1b | 2 | **Git + GitHub:** `gh auth status` → `git init -b main` (skip if create-next-app already ran it) → check `.gitignore` excludes `node_modules`, `.next`, `.env*` → `git add -A && git commit -m "chore: initial Next.js scaffold"` → `gh repo create loblows-assignment-product-list --public --source=. --remote=origin --push` | public repo on GitHub, `main` pushed |
| 2 | 5 | `types/product.ts`, `lib/fakestore.ts` + fallback JSON, `/api/products` route | `curl '/api/products?offset=4&limit=4'` returns the right slice |
| 3 | 5 | `ProductTile` + `ProductGrid` (`grid-cols-2 md:grid-cols-3 lg:grid-cols-4`) on page 1 | tiles render at all widths |
| 4 | 7 | `providers.tsx`, `useInfiniteProducts`, `useInView` sentinel, end-of-list message | scroll loads all 20 once, no duplicates, then stops |
| 5 | 5 | `CategoryFilter` + URL param + Clear | filter and clear work without reload; scroll resets |
| 6 | 8 | rich-content: config, registry, `PromoBanner`, `useColumns`, `buildGridItems` | banner after row 2 at every width, with filter and scroll |
| 7 | 4 | Skeleton, empty and error (Retry) states | each state can be triggered |
| 8 | 5 | Review pass: `tsc --noEmit`, lint, browser checks below | clean |
| 9 | 4 | Demo + show how to move the banner to a different row (edit one config line) | — |

After each of steps 2–8, make a small commit and push to `main` (for example `feat: paginated products BFF`), so the history matches the recorded session.

If time runs short, cut in this order: skeleton polish → categories endpoint (hard-code 4 categories) → dev delay. Never cut the core requirements.

## How to direct the AI (to show on camera)
- One vertical slice per prompt, each stating the files, contracts and the "done when" from the table.
- Read every diff before accepting it. Things AI often gets wrong here: observer without a `hasNextPage` guard; banner index off by one (`afterRow * cols`, not `-1`); hard-coded column count; insertion logic leaking into `ProductGrid`; missing `key`s; `any` types; fetching in `useEffect` instead of the query hook.
- Have the agent write a small unit check for `buildGridItems` (pure function, cheap to test), even though full test coverage isn't required.

## Verification
- `npx tsc --noEmit` and `npm run lint` pass.
- Browser (Next DevTools `browser_eval` or by hand):
  - Resize to 375 / 768 / 1280 px. The grid has 2 / 3 / 4 columns and the banner always follows row 2.
  - Scroll to the end. Exactly 20 unique tiles, then "You've seen everything", and no more requests in the Network tab.
  - Pick a category. The list resets; the banner appears at the end if there are too few products. Clear goes back to all products. The URL updates and the page doesn't reload.
  - Set Network to Offline and retry: the error state appears. A category with no results shows the empty state (test with a forced bad category).
  - Change `afterRow` to 1 in `config.ts`. The banner moves and no other file changes.
