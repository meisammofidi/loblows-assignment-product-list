@AGENTS.md

# Project: Product Listing Page (PLP)

Mock e-commerce PLP on the Fake Store API. Next.js 16 (App Router, Cache Components on), React 19, TypeScript, Tailwind, TanStack Query.

## Architecture rules
- **BFF:** the browser only calls our route handlers under `src/app/api/*`. Only `src/lib/fakestore.ts` talks to fakestoreapi.com. Cache with `'use cache'` + `cacheLife`, not `revalidate`/`dynamic`.
- **Pure function components:** components in `src/features/**` draw UI from props only. No fetching, no effects.
- **Side effects live in hooks** (`src/hooks/*`). `ProductListing` is the only container that wires hooks to UI.
- **Logic lives in plain TS functions** (`buildGridItems`, `paginate`, `dedupeById`): no React imports.
- **Rich content is config-driven:** `features/rich-content/config.ts` + `registry.tsx`. `ProductGrid` must not know about specific content types or rows.
- **No hard-coded config:** URLs, keys and tunable values live in `.env.local` (template: `.env.example`, keep both in sync). Read them only through `src/config/env.server.ts` (server-only) or `src/config/env.public.ts` (`NEXT_PUBLIC_*`, browser-safe), never `process.env` in components.
- Strict TypeScript, no `any`. Use discriminated unions for grid items.
- Keep visuals simple; functionality and structure come first.
