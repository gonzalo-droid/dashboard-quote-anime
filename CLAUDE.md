# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server (localhost:3000)
npm run build    # Production build + TypeScript check
npm run lint     # ESLint
```

There are no tests. TypeScript errors surface via `npm run build` (runs `tsc --noEmit` internally via Next.js).

## Environment

Requires `.env.local` with Firebase credentials. See `.env.local.example` for the required keys. Firebase is initialized lazily (client-side only) via `src/services/firebase/config.ts` — `getDb()` is called on first use to avoid SSR crashes.

The page exports `export const dynamic = "force-dynamic"` to prevent Next.js from prerendering it at build time (Firebase would crash without env vars during static generation).

## Architecture

**Data flow:** Firebase Realtime Database → `useQuotes` hook (real-time subscription) → `useFilters` (client-side filter+sort) → `usePagination` → rendered table.

All Firebase reads use `onValue` for live updates. Writes go through `createQuote` / `updateQuote` / `deleteQuote` in `src/services/firebase/quotes.ts`.

**Key layers:**

- `src/types/index.ts` — Single source of truth for all types. `Quote.categories` is `Category[] | null` and `Quote.imageUrl` is `string | null` because existing Firebase data may lack these fields.
- `src/lib/categories.ts` — The 10 allowed emotion categories, their Tailwind color mappings, and `validateCategories()`. Category validation rules: 2–4 per quote, at least one "strong emotion" (motivación, lucha, tristeza, amor). These rules only apply when categories are provided — both fields are optional.
- `src/lib/utils.ts` — Pure functions: `filterQuotes`, `sortQuotes`, `paginateQuotes`. No side effects.
- `src/hooks/` — Each hook has a single responsibility. `useFilters` receives the full quote list and returns a filtered+sorted subset; it does not fetch data. `useToast` manages its own timer cleanup internally.
- `src/components/ui/` — Headless-style primitives (Button, Input, Modal, etc.) with no business logic.
- `src/components/quotes/` — Domain components that consume Quote types directly.

**State management:** No external store. All state lives in `src/app/page.tsx` via hooks, which is the single page of this app.

**Styling:** Tailwind CSS v4 with `@import "tailwindcss"` in `globals.css`. Custom CSS animations defined there (slide-in, fade-in) since Tailwind v4 drops some plugin-based animation utilities. Use `cn()` from `src/lib/utils.ts` for conditional class merging.

**Icons:** `lucide-react` exclusively.
