# BookHuntBD — Product & UI/UX PRD (v2)

> **Scope:** `BookHuntBD-Frontend/` — design system with **dark + light themes**, full **responsive** spec, redesigned **Home** (`/`) and **Search** (`/search`), expanded home sections, and a new **Admin Dashboard** (`/admin`). Backend work is specified in the companion **`backend-prd.md`**.  
> **Source of truth:** v1 of this PRD (Figma-aligned spec + UX detail prompts), the project README, and the backend PRD. Where they conflict, v1 visual tokens still win for the **dark** theme; the light theme is defined in §2.1 and §13. Backend contracts change only **additively** (see §16).

---

## Table of Contents

1. [Project Context & Constraints](#1-project-context--constraints)
2. [Design System & Tokens](#2-design-system--tokens)
3. [File & Component Plan](#3-file--component-plan)
4. [Shared Components](#4-shared-components)
5. [Home Page (/)](#5-home-page-)
6. [Search Page (/search)](#6-search-page-search)
7. [State Handling & Edge Cases](#7-state-handling--edge-cases)
8. [Accessibility & Quality Bar](#8-accessibility--quality-bar)
9. [Static / Placeholder Data Policy](#9-static--placeholder-data-policy)
10. [Implementation Order & Workflow](#10-implementation-order--workflow)
11. [Out of Scope](#11-out-of-scope)
12. [Open Questions / Decisions Made](#12-open-questions--decisions-made)
13. [Theme System — Dark & Light](#13-theme-system--dark--light) *(new)*
14. [Responsive Design — All Devices](#14-responsive-design--all-devices) *(new)*
15. [Admin Dashboard](#15-admin-dashboard) *(new)*
16. [Backend Dependencies](#16-backend-dependencies) *(new)*

---

## 1. Project Context & Constraints

### What we are building

BookHuntBD is a **price-comparison web app** for Bangladeshi online bookstores. Users search once and instantly see prices from 9 BD book e-commerce sites. They can add books to a wishlist and set price-drop email alerts.

### Hard rules (non-negotiable)

| Rule | Detail |
|------|--------|
| **Frontend scope** | Frontend work happens inside `BookHuntBD-Frontend/`. Backend changes are specified in `backend-prd.md` and shipped separately; the frontend must keep working (with graceful fallbacks) when a new backend endpoint is not yet deployed. |
| **pnpm only** | Never run `npm` or `yarn` inside the frontend repo. |
| **Additive API changes only** | `GET /api/books/search` keeps returning `results`, `cached`, `query`, `page`, `limit`, `total`, `totalPages` and the failed-store list. New fields/params are additive and optional. **Note:** the README names the failed-store field `failed`, while v1 of this PRD used `errors[]`; the backend adds `errors: [{site, message}]` alongside `failed` (see `backend-prd.md` §5.1) and the frontend adapter reads either. |
| **No new dependencies without approval** | All needed packages already exist in `package.json`. Ask before adding anything new. |
| **Endpoints come from the backend PRD** | Only call endpoints defined in `backend-prd.md`. Until an endpoint ships, the feature uses static data from `sample-data.ts` or hides itself (see §9 and §16). Never call an endpoint that is not specified. |
| **No hardcoded secrets** | Only reference `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_APP_NAME` via `src/lib/env.ts`. |
| **Next.js 16 + React 19** | Check `node_modules/next/dist/docs/` before any structural changes. Server components by default; `"use client"` only where interactivity requires it. |
| **Existing hooks reuse** | Reuse `useBooks`, `useWishlist`, `useAddToWishlist`, `useRemoveFromWishlist`, `useAlerts`, `useFilters`, `useDebounce`. Do NOT rewrite them (extend `useFilters` if needed). |
| **Tailwind v4 + theme tokens** | Define semantic tokens as CSS variables for **both** themes (§2.1, §13) and expose them through `@theme inline`. No hardcoded hex values in components — reference tokens only. Every component must be verified in light **and** dark. |

---

## 2. Design System & Tokens

All tokens are defined as CSS custom properties inside a Tailwind v4 `@theme {}` block in `src/app/globals.css`. Components reference them via `var(--token)` only.

### 2.1 Color Palette (dual theme)

Tokens are **semantic** (`--bg`, `--text`, …) and switch with `data-theme` on `<html>`. Tailwind utilities read them through `@theme inline`, so `bg-bg`, `text-muted`, `border-border` etc. work in both themes. Dark values are unchanged from v1; light values are new.

```css
/* globals.css */
@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));

/* ── LIGHT (default when theme = light or system prefers light) ── */
:root,
[data-theme="light"] {
  color-scheme: light;

  --bg:            #F6F8FC;   /* page background */
  --bg-alt:        #EDF1F8;   /* alternate section bg */
  --surface:       #FFFFFF;   /* surface panels */
  --card:          #FFFFFF;   /* elevated cards */

  --border:        #DCE2EE;
  --border-strong: #C3CCDD;

  --text:          #0E1320;   /* primary text */
  --muted:         #4A5468;   /* secondary text */
  --dim:           #667088;   /* decorative / tertiary only */

  --primary:       #2563EB;
  --accent:        #7C3AED;
  --gradient-start:#2563EB;
  --gradient-end:  #5B5BF0;
  --gradient-text-from: #2563EB;
  --gradient-text-to:   #7C3AED;

  --success:       #15803D;
  --success-alt:   #16A34A;
  --warning:       #B45309;
  --error:         #DC2626;

  --shadow-card:   0 2px 16px rgba(15, 23, 42, 0.08);
  --shadow-glow:   0 0 40px rgba(37, 99, 235, 0.12);
  --glow-opacity:  0.16;      /* GlowBlob opacity */
}

/* ── DARK ── */
[data-theme="dark"] {
  color-scheme: dark;

  --bg:            #0B0D12;
  --bg-alt:        #0E1117;
  --surface:       #12151C;
  --card:          #161A23;

  --border:        #242A3A;
  --border-strong: #2F3750;

  --text:          #F4F6FA;
  --muted:         #8B93A7;   /* verify AA on --card; lighten if it fails */
  --dim:           #6B7388;

  --primary:       #4F8CFF;
  --accent:        #8B5CF6;
  --gradient-start:#4F8CFF;
  --gradient-end:  #6D6BFF;
  --gradient-text-from: #5B9BFF;
  --gradient-text-to:   #A78BFA;

  --success:       #22C55E;
  --success-alt:   #4ADE80;
  --warning:       #F59E0B;
  --error:         #EF4444;

  --shadow-card:   0 4px 24px rgba(0, 0, 0, 0.4);
  --shadow-glow:   0 0 40px rgba(79, 140, 255, 0.15);
  --glow-opacity:  0.30;
}

/* ── Tailwind v4 mapping (utilities read the live variables) ── */
@theme inline {
  --color-bg: var(--bg);               --color-bg-alt: var(--bg-alt);
  --color-surface: var(--surface);     --color-card: var(--card);
  --color-border: var(--border);       --color-border-strong: var(--border-strong);
  --color-text: var(--text);           --color-muted: var(--muted);   --color-dim: var(--dim);
  --color-primary: var(--primary);     --color-accent: var(--accent);
  --color-success: var(--success);     --color-success-alt: var(--success-alt);
  --color-warning: var(--warning);     --color-error: var(--error);

  --font-sans: "Inter", "Anek Bangla", "Hind Siliguri", sans-serif;
  --font-mono: "JetBrains Mono", monospace;

  --radius-card: 20px;  --radius-card-lg: 24px;
  --radius-btn: 12px;   --radius-pill: 999px;
}
```

**Theme rules**
- Components never reference a hex value or a literal `dark:` color — only tokens. A `dark:` variant is allowed for non-color differences (e.g. image `brightness`).
- Tinted surfaces use `color-mix(in srgb, var(--token) N%, transparent)` so they adapt automatically.
- Store brand colors (§2.2) are used for **dots, borders and tints**; pill **text** uses `color-mix(in srgb, <brand> 65%, var(--text))` so it stays AA-readable in both themes.
- Full behaviour (persistence, no-flash, System mode, toggle UX) is in §13.

### 2.2 Store Brand Colors

Extract to **`src/lib/stores.ts`** — the single source of truth consumed by `SiteLogo`, `StorePill`, and filter dots. Replaces the inline records currently scattered across `SiteLogo.tsx` and `SearchFilters.tsx`.

```ts
// src/lib/stores.ts
// TODO: update colors if stores rebrand.
export const STORE_META: Record<string, { label: string; color: string }> = {
  bookshoper: { label: "Bookshoper", color: "#14B8A6" },
  dheebooks:  { label: "Dhee Books", color: "#A855F7" },
  boibazar:   { label: "Boibazar",   color: "#EAB308" },
  harekrokom: { label: "Harekrokom", color: "#EF4444" },
  eboighar:   { label: "Eboighar",   color: "#10B981" },
  baatighar:  { label: "Baatighar",  color: "#EC4899" },
  rokomari:   { label: "Rokomari",   color: "#3B82F6" },
  wafilife:   { label: "Wafilife",   color: "#F97316" },
  prothoma:   { label: "Prothoma",   color: "#38BDF8" },
};
```

### 2.3 Typography Rules

- Load fonts via **`next/font/google`** in `layout.tsx`:
  - `Inter` (subsets: `["latin"]`) → CSS var `--font-sans`
  - `Anek_Bangla` or `Hind_Siliguri` (subsets: `["latin", "bengali"]`) → CSS var `--font-bangla`
  - Combined in `--font-sans` font stack so Bangla characters fall through to the Bangla font.
- Headings: `font-weight: 800`, `letter-spacing: -0.02em` to `-0.03em`.
- Gradient text utility class (defined in `globals.css`):
  ```css
  .gradient-text {
    background: linear-gradient(135deg, var(--color-gradient-text-from), var(--color-gradient-text-to));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
  ```
- Prices: `font-variant-numeric: tabular-nums` on all price containers to keep numerals aligned.

### 2.4 Motion Tokens

```css
/* In globals.css */
--transition-base: 0.2s ease;
--transition-lift: transform 0.2s ease, box-shadow 0.2s ease;

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration:  0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}

/* Fade + slide-up on scroll — activated by IntersectionObserver adding .is-visible */
@keyframes fadeSlideUp {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}
.animate-fade-up {
  opacity: 0;
  animation: fadeSlideUp 0.5s ease forwards;
}
.animate-fade-up.is-visible { opacity: 1; }
```

- Hover lift on cards: `transform: translateY(-2px)` + `box-shadow` enhancement.
- No external JS animation libraries.

### 2.5 Layout Constants

- **Content max-width:** `1200px`, `margin: 0 auto`, `padding: 0 1.5rem`.
- **Section vertical padding:** `py-20` desktop, `py-12` mobile.
- **Card radius:** `var(--radius-card)` = 20px.
- **Breakpoints, fluid type, safe areas, touch targets:** see §14 (authoritative for all layout decisions).

---

## 3. File & Component Plan

### Files to create (new)

```
src/
├── lib/
│   ├── stores.ts          ← STORE_META constant (brand colors & labels)
│   ├── sample-data.ts     ← TRENDING_SAMPLE, STATS_PLACEHOLDER (all TODOs)
│   └── normalize.ts       ← normalizeKey() for client-side book grouping
├── components/
│   ├── ui/
│   │   ├── StorePill.tsx       ← NEW: colored dot + store label pill
│   │   ├── PriceChip.tsx       ← NEW: price chip, green if best
│   │   ├── DiscountBadge.tsx   ← NEW: amber "-N%" badge
│   │   ├── BookCover.tsx       ← NEW: image with gradient fallback
│   │   ├── SectionHead.tsx     ← NEW: eyebrow + title + subtitle block
│   │   └── GlowBlob.tsx        ← NEW: decorative blurred bg blob (aria-hidden)
│   ├── home/
│   │   ├── HeroSection.tsx          ← NEW ("use client")
│   │   ├── HeroPreviewCard.tsx      ← NEW (static, aria-hidden)
│   │   ├── StoreStrip.tsx           ← NEW
│   │   ├── StatsSection.tsx         ← NEW
│   │   ├── HowItWorks.tsx           ← NEW
│   │   ├── TrendingSection.tsx      ← NEW ("use client", static data + TODO)
│   │   ├── CategorySection.tsx      ← NEW (static links)
│   │   ├── WishlistFeatureSection.tsx ← NEW ("use client" for session check)
│   │   ├── FaqSection.tsx           ← NEW ("use client", Radix Accordion)
│   │   └── FinalCtaBanner.tsx       ← NEW ("use client")
│   └── search/
│       └── (see replacements below)
```

### Files to replace or significantly modify

| File | Action | Reason |
|------|--------|--------|
| `src/app/globals.css` | **Replace** | New design token system |
| `src/app/layout.tsx` | **Modify** | Add Bangla font loading |
| `src/app/page.tsx` | **Replace** | Assemble new home sections |
| `src/app/search/page.tsx` | **Modify** | New layout, error/rate-limit states |
| `src/components/layout/Navbar.tsx` | **Replace** | Full visual redesign |
| `src/components/layout/Footer.tsx` | **Replace** | Full visual redesign |
| `src/components/shared/SiteLogo.tsx` | **Modify** | Use `stores.ts` instead of inline record |
| `src/components/search/BookCard.tsx` | **Replace** | New grouped layout with PriceChips |
| `src/components/search/SearchBar.tsx` | **Modify** | Enhanced: clear button, 64px, gradient button |
| `src/components/search/SearchFilters.tsx` | **Replace** | New filter types (priceMin/Max, discount, inStock) |
| `src/components/search/ResultsGrid.tsx` | **Modify** | Use new BookCard |
| `src/components/search/ResultsTable.tsx` | **Modify** | Update to new design tokens |
| `src/hooks/useFilters.ts` | **Extend** | Add priceMin, priceMax, discount, inStock params |

### Files to keep unchanged

- `src/hooks/useBooks.ts`, `useWishlist.ts`, `useAlerts.ts`, `useDebounce.ts`
- `src/lib/auth.ts`, `src/lib/axios.ts`, `src/lib/providers.tsx`, `src/lib/env.ts`, `src/lib/queryClient.ts`
- `src/types/` — all type definition files
- `src/app/wishlist/`, `src/app/alerts/`, `src/app/auth/` — not in scope for this pass
- `src/components/alerts/CreateAlertDialog.tsx`
- `src/components/search/Pagination.tsx` — keep, minor token update only
- `src/components/search/NoResults.tsx` — keep, minor token update only
- `src/components/shared/PriceBadge.tsx`, `ErrorMessage.tsx`, `SkeletonCard.tsx` — keep, minor token update only

### 3.1 Additional files (v2)

```
src/
├── app/
│   ├── layout.tsx                  ← MODIFY: no-flash theme script, ThemeProvider, <html suppressHydrationWarning>
│   ├── privacy/page.tsx            ← NEW (stub → real content)
│   └── admin/                      ← NEW route group (see §15)
│       ├── layout.tsx              ← AdminShell + role guard + <meta robots noindex>
│       ├── page.tsx                ← Overview
│       ├── stores/page.tsx
│       ├── scrapers/page.tsx
│       ├── featured/page.tsx
│       ├── users/page.tsx
│       ├── alerts/page.tsx
│       ├── cache/page.tsx
│       ├── analytics/page.tsx
│       ├── newsletter/page.tsx
│       ├── audit-log/page.tsx
│       └── settings/page.tsx
├── components/
│   ├── theme/
│   │   ├── ThemeProvider.tsx       ← NEW ("use client"; no extra dependency)
│   │   ├── ThemeToggle.tsx         ← NEW (Light / Dark / System)
│   │   └── theme-script.ts         ← NEW (string injected in <head>)
│   ├── home/
│   │   ├── WhySection.tsx          ← NEW (§5.12)
│   │   ├── PopularAuthorsSection.tsx ← NEW (§5.13)
│   │   ├── StoreStatusSection.tsx  ← NEW (§5.14)
│   │   ├── HowWeEarnSection.tsx    ← NEW (§5.15)
│   │   └── NewsletterSection.tsx   ← NEW (§5.16)
│   ├── search/
│   │   ├── SuggestList.tsx         ← NEW (autocomplete, §6.12)
│   │   └── PriceHistoryPopover.tsx ← NEW (inline-SVG sparkline, §6.12)
│   └── admin/                      ← NEW (see §15.5)
├── hooks/
│   ├── useStats.ts, useTrending.ts, usePopularSearches.ts, usePopularAuthors.ts,
│   ├── useStoreStatus.ts, useSuggest.ts, usePriceHistory.ts, useNewsletter.ts   ← NEW (home/search data)
│   └── admin/                      ← NEW (one TanStack Query hook per admin resource)
└── lib/
    ├── adapters.ts                 ← NEW: maps `failed`/`errors`, optional new fields → UI types
    └── roles.ts                    ← NEW: isAdmin(session) helper (UI hint only; server enforces)
```

---

## 4. Shared Components

### 4.1 Navbar (`src/components/layout/Navbar.tsx`) — `"use client"`

**Visual:**
- `position: sticky; top: 0; z-index: 50`
- Background: `var(--color-bg-alt)` + `backdrop-filter: blur(16px)` + `background-color: color-mix(in srgb, var(--color-bg-alt) 85%, transparent)`
- Bottom border: `1px solid var(--color-border)`
- Max-width container (1200px) inside

**Logo (left):**
- Small gradient square (16×16px, `border-radius: 6px`, `background: linear-gradient(135deg, var(--color-primary), var(--color-accent))`) with a white book SVG icon.
- Next to it: `<span>BookHunt</span>` bold white + `<span>BD</span>` in `var(--color-primary)`.
- Entire logo is a `<Link href="/">`.

**Nav links (center, desktop only — hidden below `md`):**
- "Search" → `/search`
- "Trending Deals" → `/search?query=bestseller` (placeholder, static link)
- "How it works" → `/#how-it-works` (anchor)

**Right side:**
- **Signed out:** `"Sign in with Google"` button → calls `signIn()` from `@/lib/auth`.
- **Signed in:** Heart icon link `/wishlist`, Bell icon link `/alerts`, user chip (avatar initial letter in gradient circle + truncated name + `ChevronDown`). Dropdown: "Sign out" using existing `signOut()`.
- **Loading:** `animate-pulse` skeleton bar (existing pattern).

**Mobile (below `md`):**
- Show hamburger menu button (lucide `Menu` icon). Opens a Radix `<Dialog>` bottom-sheet containing all nav links + auth CTA.
- Use `@radix-ui/react-dialog` (already in `package.json`).

---

### 4.2 Footer (`src/components/layout/Footer.tsx`)

Server component — no `"use client"`.

**Structure:**
- Background: `var(--color-bg-alt)`, `border-top: 1px solid var(--color-border)`
- Top row: Logo (same as Navbar) + tagline `"Find the best book prices in Bangladesh."`
- Three link columns:
  - **Explore:** Home, Search, Wishlist, Price Alerts
  - **Stores:** All 9 stores — each links to `/search?query=<store display name>` (e.g. `/search?query=Rokomari`)
  - **About:** About (`/#how-it-works`), FAQ (`/#faq`), Privacy (`/privacy` — static placeholder page)
- Bottom bar: `"© 2025 BookHuntBD"` + `"Not affiliated with any of the listed stores."` + `"Built for book lovers in Bangladesh 🇧🇩"`

---

### 4.3 `StorePill` (`src/components/ui/StorePill.tsx`)

```
Props: site: string; size?: "sm" | "md"
```

Renders a pill with:
- Colored 8px dot (from `STORE_META[site].color`)
- Store label text
- `border-radius: var(--radius-pill)`, `border: 1px solid {color}44`, `background: {color}15`

No `"use client"` needed.

---

### 4.4 `PriceChip` (`src/components/ui/PriceChip.tsx`)

```
Props: price: number; isBest?: boolean; storeName?: string
```

- If `price <= 0` or `isNaN(price)`: render `"Unavailable"` in `var(--color-dim)` — never show ৳0.
- If `isBest`: green background, green text, star icon.
- Otherwise: muted background, muted text.
- Format: `৳ {price.toLocaleString("en-BD")}`

---

### 4.5 `DiscountBadge` (`src/components/ui/DiscountBadge.tsx`)

```
Props: discount: number
```

- Only renders if `discount > 0`.
- Shows `"-{discount}%"` amber pill (`var(--color-warning)` text on amber/10 background).

---

### 4.6 `BookCover` (`src/components/ui/BookCover.tsx`)

```
Props: imageUrl?: string; title: string; alt: string; width: number; height: number
```

- If `imageUrl` provided: renders `next/image` with `onError` fallback.
- If no `imageUrl` or load error: renders a gradient div (`background: linear-gradient(135deg, var(--color-primary)33, var(--color-accent)33)`) with the first ~2 words of title centered in white.
- Always reserves exact dimensions (`width` + `height` props) to prevent CLS.

---

### 4.7 `SectionHead` (`src/components/ui/SectionHead.tsx`)

```
Props: eyebrow?: string; title: string; subtitle?: string; centered?: boolean
```

- `eyebrow`: small uppercase pill badge with `border: 1px solid var(--color-border-strong)`, `var(--color-muted)` text.
- `title`: `<h2>`, large, may contain inline `<span className="gradient-text">` for gradient words.
- `subtitle`: `<p>` in `var(--color-muted)`.
- `centered`: applies `text-align: center; margin: 0 auto` on subtitle.

---

### 4.8 `GlowBlob` (`src/components/ui/GlowBlob.tsx`)

```
Props: color: "blue" | "violet"; className?: string
```

- `aria-hidden="true"`, `pointer-events: none`, `position: absolute`
- A blurred div: `filter: blur(100px)`, `opacity: 0.25–0.35`, large (400–600px).
- Blue variant: `var(--color-primary)` background.
- Violet variant: `var(--color-accent)` background.

---

### 4.9 `SiteLogo` (migrate existing `src/components/shared/SiteLogo.tsx`)

- Remove inline `SITE_LABELS` and `SITE_COLORS` records.
- Import from `stores.ts`: `STORE_META`.
- Same visual output — colored pill with label.

### 4.10 v2 changes to shared components

**Navbar (extends 4.1)**
- Add `<ThemeToggle>` (icon button, right side, before auth controls). Shows sun/moon for the **resolved** theme; opens a small menu with **Light / Dark / System**. `aria-label="Change theme"`, selected option exposed with `aria-checked`.
- Nav links: Search · Trending Deals · How it works · **Stores** (`/#stores`). "Trending Deals" scrolls to `/#trending` (replaces the placeholder `bestseller` search).
- If `session.user.role === "admin"`, the user dropdown shows **Admin dashboard** (`/admin`). Never shown to other users. This is a convenience only — the server enforces access.
- "Sign in with Google" becomes **Sign in** → `/auth/login` (email/password remains available); Google stays one click inside that page.
- Mobile: the hamburger sheet contains nav links, theme control (segmented Light/Dark/System), and auth actions; tap targets ≥ 44px; sheet closes on route change and on `Esc`.
- Navbar background uses `color-mix(in srgb, var(--bg-alt) 85%, transparent)` so it works in both themes.

**Footer (extends 4.2)**
- Add a segmented theme control (Light / Dark / System) in the bottom bar.
- Copyright uses the current year at render time (`new Date().getFullYear()`), not a hardcoded year.
- About column adds: **How we earn** (`/#how-we-earn`), **Store status** (`/#store-status`), Privacy (`/privacy`).
- Footer stays a server component; the theme control is a small client island.

**SiteLogo / StorePill / BookCover** — verified in both themes; `BookCover` gradient fallback uses `color-mix` tints of `--primary`/`--accent` and `var(--text)` for the title so it is legible in light and dark.

---

## 5. Home Page (`/`)

**`src/app/page.tsx`** — server component (no `"use client"` at page level). Client-only sections are their own child components with `"use client"`.

### 5.1 Hero Section (`src/components/home/HeroSection.tsx`) — `"use client"`

**Background:**
- Page bg: `var(--color-bg)`.
- Two `<GlowBlob>` absolutely positioned behind the content: blue (top-left corner), violet (top-right corner). Both `aria-hidden`, `pointer-events-none`, `z-0`.

**Layout:** Two columns on `lg+` (left ~55%, right ~45%), stacked on mobile (left first).

**Left column (copy + search):**

1. **Eyebrow pill:** `<span>` with animated green pulse dot + `"Live prices from 9 Bangladeshi bookstores"`. Style: `rounded-full`, `border: 1px solid var(--color-success)33`, green text `var(--color-success)`, small font.

2. **H1:** `"Never overpay for a book again."` — wrap `"overpay"` in `<span className="gradient-text">`. Size: `text-5xl md:text-6xl`, `font-extrabold`, `tracking-tight` (`letter-spacing: -0.03em`).

3. **Subtitle:** `"Search once. Compare prices across Rokomari, Wafilife, Prothoma and 6 more stores — instantly."` `text-xl`, `var(--color-muted)`.

4. **Large search bar (64px tall):**
   - Container: `border: 1px solid var(--color-border-strong)`, `border-radius: var(--radius-btn)`, `background: var(--color-card)`, flex row.
   - Left: `<Search>` icon (lucide, `var(--color-dim)`).
   - Input: `flex-1`, transparent bg, `var(--color-text)`, placeholder `"Search by title, author, or ISBN..."` in `var(--color-dim)`. Bangla characters must render via font fallback.
   - Clear button (`<X>` icon): visible only when input has value. `aria-label="Clear search"`.
   - Right: gradient `"Search →"` button — `background: linear-gradient(135deg, var(--color-gradient-start), var(--color-gradient-end))`, `border-radius: var(--radius-btn)`, white text, `font-semibold`. On click / Enter: `router.push("/search?query=" + encodeURIComponent(value))`.
   - No `autoFocus` on mobile (prevents unwanted keyboard pop-up).

5. **Popular chips row:** Static list, horizontal scroll on mobile. Each chip: `rounded-full`, `border: 1px solid var(--color-border)`, hover border brightens. Link to `/search?query=<chip>`.
   - Chips: `"শরৎচন্দ্র"`, `"হুমায়ূন আহমেদ"`, `"Harry Potter"`, `"Islamic Books"`, `"Academic"`, `"Poetry"`

6. **Trust row:** 3 items with green `<Check>` icons: `"No sign-up to search"` / `"Results in seconds"` / `"Free, always"`. `var(--color-muted)` text.

**Right column:** `<HeroPreviewCard />` (static, see below).

---

### 5.2 Hero Preview Card (`src/components/home/HeroPreviewCard.tsx`)

**Static, `aria-hidden="true"`, no `"use client"` needed.**

Decorative comparison card showing sample data:

```
[BookCover gradient placeholder]
"হুমায়ূন আহমেদের শ্রেষ্ঠ গল্প"
by Humayun Ahmed

Rokomari    ৳ 320   [BEST PRICE ✓]   [Buy]
Wafilife    ৳ 350
Boibazar    ৳ 345
Prothoma    ৳ 365

[♡ Save to wishlist]   [🔔 Set alert]
```

- Best price row: `background: color-mix(in srgb, var(--color-success) 10%, transparent)`, green text, `"BEST PRICE"` badge.
- Card: `var(--color-card)`, `border-radius: var(--radius-card-lg)`, `border: 1px solid var(--color-border)`, `box-shadow: var(--shadow-card)`.
- Floating toast: absolutely positioned at top-right edge of card, slightly rotated `~3deg`, `z-10`. Shows `"↓ Price dropped 18% 🎉"` with `var(--color-success)` text. `aria-hidden="true"`.

---

### 5.3 Store Strip (`src/components/home/StoreStrip.tsx`)

- Background: `var(--color-bg-alt)`, subtle `border-top` and `border-bottom`.
- `<SectionHead eyebrow="SUPPORTED STORES" title="Comparing prices across 9 Bangladeshi bookstores" centered />`.
- Row of 9 `<StorePill>` for all sites in `STORE_META`. `flex flex-wrap justify-center gap-3`.

---

### 5.4 Stats Section (`src/components/home/StatsSection.tsx`)

`grid-cols-2 lg:grid-cols-4`, each card: `var(--color-card)`, `border-radius: var(--radius-card)`, centered large number + label.

| # | Value | Label | Source |
|---|-------|-------|--------|
| 1 | **9** | Bookshops | Real — hardcoded constant |
| 2 | **Every 6h** | Price refresh | Real — `about.md §3.4` alert job schedule |
| 3 | **12,000+** | Books tracked | **PLACEHOLDER** → `STATS_PLACEHOLDER.booksTracked` |
| 4 | **850+** | Price drops this week | **PLACEHOLDER** → `STATS_PLACEHOLDER.priceDrops` |

> `sample-data.ts` TODO: Replace placeholder stats with real backend aggregate endpoints when available. See `about.md §3.6`.

---

### 5.5 How It Works (`src/components/home/HowItWorks.tsx`)

- Section `id="how-it-works"` (anchor for Navbar + Footer links).
- Background: `var(--color-bg)`.
- `<SectionHead eyebrow="HOW IT WORKS" title="Find the best price in 3 steps" centered />`.
- `grid-cols-1 md:grid-cols-3 gap-6`:

| Step | Icon (lucide) | Title | Body |
|------|--------------|-------|------|
| 1 | `Search` | Search once | Enter a title, author, or ISBN. We query all 9 stores simultaneously. |
| 2 | `BarChart2` | Compare instantly | See all prices side by side. The best price is highlighted in green. |
| 3 | `BellRing` | Save & get alerted | Add to wishlist or set a target price. We email you when it drops below your target. |

Each card: `var(--color-card)`, `border: 1px solid var(--color-border)`, `border-radius: var(--radius-card)`, hover lift via `var(--transition-lift)`. Faint large step number (`text-8xl font-black opacity-[0.05]`) in the card background behind the icon.

---

### 5.6 Trending Price Drops (`src/components/home/TrendingSection.tsx`) — `"use client"`

> ⚠️ **TODO:** No backend support for trending/bestseller/new arrivals. All data is static from `TRENDING_SAMPLE` in `sample-data.ts`. Replace with real API call when backend adds this endpoint — see `about.md §3.6`.

- Tab control (3 tabs: "Price drops" / "Bestsellers" / "New arrivals"). Implement with simple `useState` tab switcher (avoids adding `@radix-ui/react-tabs` if not already a transitive dep).
- Each tab: 4 `<BookCard>` components (existing, updated design) from `TRENDING_SAMPLE`.
- Cards link to `/search?query=<book title>`.

---

### 5.7 Browse by Category (`src/components/home/CategorySection.tsx`)

> ⚠️ **TODO:** No backend category endpoint. Links resolve to search queries — see `about.md §3.6`.

`grid-cols-2 sm:grid-cols-3 gap-4`, 6 tiles:

| Display | Query keyword |
|---------|--------------|
| Novels & Fiction | উপন্যাস |
| Islamic Books | ইসলামিক বই |
| Academic | academic textbook |
| Children's Books | শিশু বই |
| Self-Help | self help |
| Poetry | কবিতা |

Each tile: `var(--color-card)`, `border-radius: var(--radius-card)`, unique colored icon bg, bold label. Links to `/search?query=<keyword>`. Hover: `transform: translateY(-2px)`.

---

### 5.8 Wishlist & Alerts Feature (`src/components/home/WishlistFeatureSection.tsx`) — `"use client"`

Two-column layout (`md:grid-cols-2 gap-12`), stacked on mobile.

**Left column (copy):**
- `<SectionHead title="Never miss a price drop" subtitle="Track the books you want and let us do the watching." />`
- 4 check bullets with `<Check>` icon in `var(--color-success)`:
  - "Add any book from search results to your wishlist"
  - "Set a target price — we check every 6 hours"
  - "Get an email the moment the price drops"
  - "Works across all 9 bookstores"
- CTA button `"Create a free price alert"`:
  - Gradient background (`var(--color-gradient-start)` → `var(--color-gradient-end)`), white text.
  - Link to `/alerts` if `session` exists; `/auth/login` if signed out.
  - `useSession()` from `@/lib/auth` to determine this.

**Right column:** Static mock alert card (`aria-hidden="true"`):

```
🔔 Price Alert Active
"আমার ছেলেবেলা" — Humayun Ahmed

Current price:  ৳ 380
Target price:   ৳ 320
[████████░░░░] 84% of the way there

✉ We'll email you when the price drops to ৳ 320
```

Card: `var(--color-card)`, `border: 1px solid var(--color-border)`, `border-radius: var(--radius-card)`. No interactivity.

---

### 5.9 FAQ Section (`src/components/home/FaqSection.tsx`) — `"use client"`

- Section `id="faq"`.
- Background: `var(--color-bg-alt)`.
- `<SectionHead eyebrow="FAQ" title="Frequently asked questions" centered />`
- **Dependency:** `@radix-ui/react-accordion` — check if present as transitive dep in `node_modules/` first. If missing, install with `pnpm add @radix-ui/react-accordion`. If that's not approved, implement a simple `useState` accordion.

4 items (copy must reflect real behavior from `about.md`):

| Question | Answer |
|----------|--------|
| Is BookHuntBD free? | Yes, completely free. You don't need to sign up to search. Create an account only to use wishlists and price alerts. |
| How fresh are the prices? | Search results are cached for 24 hours. Searching the same query again within 24h shows cached results (look for the "Cached" badge). Price alerts are re-checked automatically every 6 hours. |
| Do you sell books? | No. BookHuntBD is a price comparison tool only. Clicking "Buy" takes you to the retailer's own website. We have no cart, checkout, or payments. |
| Why is a store sometimes missing from results? | Scraping a store can occasionally fail due to network issues or changes on the store's website. When this happens, an amber warning banner explains which stores didn't respond, and you can Retry the search. |

---

### 5.10 Final CTA Banner (`src/components/home/FinalCtaBanner.tsx`) — `"use client"`

- Full-width card: `background: linear-gradient(135deg, var(--color-primary), var(--color-accent))`, `border-radius: var(--radius-card-lg)`.
- Text: `"Start finding the best book prices today"` (white, `font-extrabold`, large) + `"Join book lovers in Bangladesh saving money every day."` (white/80, `text-lg`).
- Button logic (uses `useSession()` from `@/lib/auth`):
  - **Signed out:** white button `"Continue with Google"` → calls `signIn()`.
  - **Signed in:** white button `"Search for a book"` → `router.push("/search")`.

---

### 5.11 Home Page Assembly (`src/app/page.tsx`)

```tsx
// server component — no "use client"
export default function HomePage() {
  return (
    <main>
      <HeroSection />               {/* P0 */}
      <StoreStrip />                {/* P0 */}
      <StatsSection />              {/* P0 — real numbers when /api/stats ships */}
      <HowItWorks />                {/* P0 */}
      <WhySection />                {/* P0 — new, static */}
      <TrendingSection />           {/* P0 static → P1 live (/api/trending) */}
      <PopularAuthorsSection />     {/* P1 — new, hides if no data */}
      <CategorySection />           {/* P0 */}
      <WishlistFeatureSection />    {/* P0 */}
      <StoreStatusSection />        {/* P1 — new, hides if no data */}
      <HowWeEarnSection />          {/* P0 — new, static (trust + legal) */}
      <NewsletterSection />         {/* P1 — new, needs /api/newsletter */}
      <FaqSection />                {/* P0 — expanded to 8 questions */}
      <FinalCtaBanner />            {/* P0 */}
    </main>
  );
}
```

Narrative order: **hook → trust → how it works → why → discover → engage → transparency → convert**. Sections marked P1 depend on backend endpoints and must **render nothing** (not an empty frame) while loading fails or the endpoint is unavailable. Alternate section backgrounds between `--bg` and `--bg-alt`; every section is theme-aware (§13) and responsive (§14).

**Upgrades to existing sections (apply with their v1 specs above):**
- **Hero chips (5.1 item 5):** show the top 6 queries from `usePopularSearches()` (7-day window); fall back to the static list. Chips never contain user-identifying data.
- **Hero search:** pressing `/` outside an editable field focuses the search input (matches current behavior in the README). Input `autoFocus` only on desktop, as before.
- **StatsSection (5.4):** `Books tracked` and `Price drops this week` come from `useStats()` once `/api/stats` ships; until then the v1 placeholders remain, flagged by a `// TODO` and **visually unchanged** (no fake "live" indicator).
- **TrendingSection (5.6):** reads `useTrending()` (curated in Admin → Featured, §15) with `TRENDING_SAMPLE` fallback. Section `id="trending"`. Add a "View all deals" link to `/search?query=...`.
- **FAQ (5.9):** expand to the 8 questions in 5.17.
- **Footer store links (4.2):** unchanged.

### 5.12 Why BookHuntBD (`WhySection.tsx`) — server component — P0

Eyebrow `WHY BOOKHUNTBD`, title `"Built for Bangladeshi book buyers"`. `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6`, six cards (icon, title, 1–2 line body):

| Icon | Title | Body |
|------|-------|------|
| `Layers` | One search, nine stores | Stop opening tabs. Every result comes from the stores' own listings. |
| `Scale` | Ranked by price, not by who pays | Results are sorted by what you choose. Affiliate links never change the order. |
| `Languages` | Bangla-friendly search | Search in বাংলা or English — titles and authors render correctly. |
| `BellRing` | Price alerts | Set a target price; we check every 6 hours and email you. |
| `ShieldCheck` | No checkout, no payments | You always buy directly from the bookstore. |
| `Smartphone` | Fast on mobile | Light pages, built for phones and slower connections. |

Cards use the standard card style + hover lift. Static content; no data dependency.

### 5.13 Popular Authors (`PopularAuthorsSection.tsx`) — `"use client"` — P1

- Eyebrow `DISCOVER`, title `"Popular authors"`. Data: `usePopularAuthors()` → `GET /api/authors/popular` (curated in Admin → Featured).
- Layout: horizontal scroll-snap row on mobile (cards ~140px), `grid-cols-3 md:grid-cols-4 lg:grid-cols-6` on larger screens. Each item: circular avatar (initial in gradient — no photos, avoids rights issues), name (Bangla/English), optional book count. Link: `/search?query=<author>`.
- Not available / empty → render nothing. Loading → 6 skeleton circles.
- Keyboard: row is a list of links; scroll container is focusable only if it overflows; visible focus ring.

### 5.14 Store Status (`StoreStatusSection.tsx`) — `"use client"` — P1

- `id="store-status"`. Eyebrow `TRANSPARENCY`, title `"Live store status"`, subtitle `"We check each store every few minutes so you know when results may be incomplete."`
- Data: `useStoreStatus()` → `GET /api/stores/status` returns per-store `{site, status: "operational"|"degraded"|"down", lastSuccessAt, avgResponseMs}`.
- Nine rows/cards: store pill, status dot **plus text label** (never color alone), "checked N min ago". Summary line: `"8 of 9 stores operational"`.
- Responsive: 1 column (mobile) → 3×3 grid (lg). Auto-refetch every 60 s while visible (`refetchInterval` paused when tab hidden).
- If `down` stores exist, the search page's partial-results banner links here.
- Endpoint unavailable → render nothing.

### 5.15 How We Earn (`HowWeEarnSection.tsx`) — server component — P0

- `id="how-we-earn"`. Eyebrow `OUR PROMISE`, title `"How BookHuntBD makes money"`.
- Copy (plain, honest): BookHuntBD is free to use. When you click **Buy** and purchase from some stores, we may earn a small commission through affiliate links, at no extra cost to you. Affiliate links never affect result ranking. Any future sponsored placement will be clearly labelled "Sponsored". We don't sell your search history.
- Layout: left text, right 3 small "promise" tiles (`Free for readers`, `Ranking never paid`, `Clearly labelled`).
- Links to `/privacy`. The same disclosure appears as a one-line note near **Buy** buttons on the search page (§6.12).
- This section is required before any monetization goes live (affiliate-disclosure compliance).

### 5.16 Newsletter / Weekly Deals (`NewsletterSection.tsx`) — `"use client"` — P1

- Eyebrow `STAY UPDATED`, title `"Get the best book deals weekly"`, subtitle `"One short email a week. Unsubscribe anytime."`
- Form: email input + `Subscribe` button (React Hook Form + Zod, already in deps). Consent line with link to `/privacy`. Honeypot field for bots.
- Calls `useNewsletter()` → `POST /api/newsletter/subscribe`. **Double opt-in:** success state reads `"Check your inbox to confirm."`
- States: idle, submitting (button spinner, disabled), success, already-subscribed (neutral message, no account enumeration beyond that), validation error, 429 rate-limited, server error with retry. Announce results via `aria-live="polite"`.
- Endpoint unavailable → render nothing.

### 5.17 FAQ — expanded copy (replaces the 4-item table in 5.9)

| Question | Answer |
|----------|--------|
| Is BookHuntBD free? | Yes. Searching needs no account; create one only for wishlists and price alerts. |
| How fresh are the prices? | Results are cached for up to 24 hours (look for the "Cached" badge). Price alerts are re-checked every 6 hours. Always confirm the final price on the store's page. |
| Do you sell books? | No. We are a comparison tool. **Buy** takes you to the bookstore; there is no cart or payment here. |
| Why is a store sometimes missing? | A store may be slow or changed its website. An amber banner lists which stores didn't respond; you can retry. Check **Store status** on this page. |
| How do price alerts work? | Pick a book, set a target price, and we email you when any matching listing reaches it or drops below. |
| How does BookHuntBD make money? | Through affiliate commissions at no cost to you. Rankings are never paid. See **How we earn**. |
| Can I search in Bangla? | Yes — search by Bangla or English title, author, or publisher. |
| A price looks wrong — what should I do? | Prices come from the stores and can change quickly. Open the store link to verify, and use the **Report a problem** link (opens a pre-filled email) so we can fix scraping issues. |

### 5.18 Optional P2 — PWA install prompt

Not part of the first release. When added: standard web-app manifest + a dismissible "Add to home screen" banner shown only on mobile after the second visit. Requires no new dependency (manifest + icons only); service-worker caching is a separate decision.

### 5.19 Home page cross-cutting requirements

- **Loading/empty/error:** each data-backed section defines skeleton, empty (render nothing), and error (render nothing + silent retry) states. A failing optional section must never break the page.
- **Performance:** only the hero is above the fold; everything else may lazy-hydrate (`next/dynamic` for client sections below the fold). LCP element is the hero H1/search bar (no hero image).
- **Both themes + all breakpoints:** each section is checked in light and dark at 375 / 768 / 1440 (§13, §14).
- **No fabricated social proof:** no testimonials, user counts, or ratings unless backed by real data/consent.

---

## 6. Search Page (`/search`)

**`src/app/search/page.tsx`** — keep `"use client"` wrapper with `<Suspense>`.

### 6.1 Sticky Search Toolbar

Sticky below the Navbar (a toolbar within the page, not a second navbar):
- Contains `<SearchBar>` with the current `query` pre-filled.
- `isFetching` spinner (small) to the right of the search bar.
- Meta line below (only when `data` exists):
  - `"Searched 9 stores · {N} results for "{query}""`.
  - If `data.cached === true`: amber `"Cached"` badge.
  - If `data.errors?.length > 0`: `"⚠ {n} store(s) didn't respond"` text linking to the error banner below.

### 6.2 Page Layout

```
[ Sticky search toolbar (full-width)    ]
[ Amber warning banner (if errors)       ]
[ Sidebar 264px | Results area flex-1   ]
```

- `gap-6` between sidebar and results.
- Sidebar: `position: sticky; top: {navbar-height + toolbar-height}; align-self: start`.
- **Mobile:** Sidebar hidden. A `"Filters"` pill button (sticky below toolbar) opens a Radix `<Dialog>` bottom-sheet.

### 6.3 Extended `useFilters` Hook

Extend `src/hooks/useFilters.ts` to add these URL search params:

```ts
export interface Filters {
  sort:     string;   // price_asc | price_desc | discount_desc | site_asc
  site:     string;   // comma-separated store keys
  page:     number;
  // NEW:
  priceMin: number;   // client-side filter
  priceMax: number;   // client-side filter
  discount: string;   // "any" | "10" | "25" | "40"
  inStock:  boolean;  // client-side filter
}
```

- `priceMin`, `priceMax`, `discount`, `inStock` are applied **client-side** on `data.results` (backend does not support these params).
- `sort`, `site`, `page` continue to be sent to the API via `useBooks`.

### 6.4 Filters Sidebar (`src/components/search/SearchFilters.tsx` — rewrite)

Sidebar sections:

**1. Sort** (radio group):
- Lowest price (`price_asc`)
- Highest price (`price_desc`)
- Biggest discount (`discount_desc`)
- Site A–Z (`site_asc`)

**2. Stores** (checkbox group):
- Each row: colored dot (from `STORE_META`) + label + result count (count = items in `data.results` for that store after other filters).
- Unchecking all = show all stores.

**3. Price Range:**
- Two labeled `<input type="number">` fields: "Min ৳" and "Max ৳".
- (Note: A dual-thumb slider would require `@radix-ui/react-slider` — only add if it's already a transitive dep without a separate install. Number inputs are the acceptable fallback.)

**4. Discount** (chip group, single-select):
- `"Any"` / `"10%+"` / `"25%+"` / `"40%+"`. Applies client-side: `book.discount >= threshold`.

**5. In-Stock toggle:**
- Boolean. Filters client-side: `book.inStock === true`. Note: `inStock` field may be missing from some scrapers — treat `undefined` as "unknown" not "out of stock"; only filter if `inStock` is explicitly `false`.

**6. "Clear All"** button: resets to `?query=<current query>` via `clearFilters()`.

**Bottom-sheet (mobile):** Same content inside a Radix `<Dialog>` with `"position: fixed; bottom: 0"` panel, `border-radius: 20px 20px 0 0`.

### 6.5 Results Area

**Results header:**
- Left: `"Found {N} results for "{query}""`
- Center: Active filter chips — one chip per active non-default filter, each with `×` remove button that clears that specific filter param.
- Right: View toggle — two icon buttons `<LayoutList>` / `<LayoutGrid>` (lucide). State in `useState` (not URL — no need to make view mode shareable).

### 6.6 Client-Side Book Grouping

Before rendering, group `data.results` by a normalized key:

```ts
// src/lib/normalize.ts
export function normalizeKey(title: string, author?: string): string {
  const clean = (s: string) =>
    s.toLowerCase()
     .replace(/[\s\-_'".،,।;:!?()[\]{}]+/g, "")
     .trim();
  return `${clean(title)}||${clean(author ?? "")}`;
}
```

For each group, collect all results (one per store). Render one `<BookCard>` per group showing all store prices as `<PriceChip>` components.

**Important caveats:**
- This is a heuristic that will produce false positives (same title, different edition) and false negatives (slightly different title spellings).
- It's intentionally deterministic and easy to replace with ISBN-based matching once backend supports it. See `about.md §3.6`.
- Add a `// TODO: Replace with ISBN-based grouping. See about.md §3.6.` comment.

### 6.7 BookCard (redesigned — `src/components/search/BookCard.tsx`)

```
┌─────────────────────────────────────────────────────────────┐
│ [BookCover]   Title (bold, line-clamp-2)                     │
│  80×110px     Author · Publisher  (muted)                    │
│                                                              │
│  Store prices (PriceChips):                                  │
│  [★ Rokomari ৳320]  [Wafilife ৳350]  [Boibazar ৳345] ...   │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  BEST PRICE     ৳ 320    ~~৳ 380~~    -16%           │   │
│  │  [Buy on Rokomari ↗]         [♡]  [🔔]              │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

- **`<BookCover>`**: `width=80 height=110`, `border-radius: 8px`.
- **Store prices row**: flex-wrap row of `<PriceChip>` for each store in the group. `isBest` on the cheapest store with `price > 0`.
- **Best price box**: `background: color-mix(in srgb, var(--color-success) 8%, transparent)`, `border: 1px solid color-mix(in srgb, var(--color-success) 25%, transparent)`, `border-radius: 12px`. Contains:
  - "BEST PRICE" label in `var(--color-success)` uppercase small.
  - `<PriceChip>` with the best price (large, green).
  - Original price struck-through in `var(--color-muted)`.
  - `<DiscountBadge discount={bestDiscount}>` if applicable.
  - `"Buy on {storeName} ↗"` button — opens `book.link` (or `book.affiliateLink` if set) in new tab, `rel="noopener noreferrer"`, primary gradient bg.
  - Heart button (`aria-label="Add to wishlist"` / `"Remove from wishlist"`): calls existing `useAddToWishlist` / `useRemoveFromWishlist`. If signed out: sonner toast `"Sign in to save to wishlist"`.
  - Bell button (`aria-label="Set price alert"`): opens `<CreateAlertDialog>`. If signed out: sonner toast `"Sign in to set price alerts"`.
- **Price = 0 rule:** Never show ৳0. Never highlight `price <= 0` as best. Sort such entries last.
- **Card**: `var(--color-card)`, `border: 1px solid var(--color-border)`, `border-radius: var(--radius-card)`, hover: `transform: translateY(-2px)`, enhanced `box-shadow`.

### 6.8 Error & Warning Banner

When `data.errors?.length > 0` (rendered above results, full-width):

```
⚠  Rokomari and Wafilife didn't respond in time.
   Showing results from the other 7 stores.              [↺ Retry]
```

- Amber bg: `color-mix(in srgb, var(--color-warning) 10%, transparent)`, `border: 1px solid color-mix(in srgb, var(--color-warning) 30%, transparent)`.
- Retry button calls `refetch()` from `useBooks`.
- Stores listed in the banner come from `data.errors` (which contains `{site, message}` per `about.md §7`).

### 6.9 Rate-Limit State (HTTP 429)

When `error` has HTTP status 429:

```
🚦 Too many searches. Please wait a minute and try again.

                                        [Try again in 58s ↻]
```

- Red/error tones: `color-mix(in srgb, var(--color-error) 10%, transparent)` bg.
- Countdown: `useState(60)` with `useEffect` setInterval decrement. Button re-enables at 0 and calls `refetch()`.

### 6.10 All States

| State | Condition | Display |
|-------|-----------|---------|
| No query | `!query` | Centered prompt: `"Enter a book title, author, or ISBN to search"` |
| Loading | `isLoading && query` | 6 skeleton cards (shimmer animation) |
| Error (non-429) | `error && !isLoading` | `<ErrorMessage>` with Retry button |
| Rate-limited | `error && error.status === 429` | Rate-limit message + 60s countdown |
| Partial failure | `data.errors.length > 0` | Amber banner above results |
| Empty | `data.results.length === 0` | `<NoResults>` with popular search suggestions |
| Results | `data.results.length > 0` | Results grid/list + pagination |

### 6.11 Pagination

- Keep existing `<Pagination>` component, update styles to use new tokens.
- Previous / Next + numbered page buttons.
- Bound to the `page` URL param via `setFilter("page", n.toString())`.

### 6.12 Search page — v2 additions

**Theme & layout:** all search components use tokens only and are verified in both themes. Layout per breakpoint is defined in §14.3.

**Filtering correctness (changes v1 §6.3 decision).** v1 applied `priceMin`, `priceMax`, `discount`, `inStock` client-side on `data.results`. Because the API **paginates (default 10, max 50)**, client-side filtering only filters the current page and breaks counts and page numbers. v2 therefore:
1. **Preferred:** send these as query params once the backend supports them (`priceMin`, `priceMax`, `minDiscount`, `inStock` — see `backend-prd.md` §5.1). Pagination and totals then stay correct.
2. **Interim fallback (until shipped):** request `limit=50`, filter client-side, and paginate client-side with a note that filters apply to the first 50 results. Gate with a single `SERVER_FILTERS` capability flag in `src/lib/adapters.ts`.

**Grouping.** Use server `groups[]` (ISBN-aware) when the response includes it; otherwise use `normalizeKey()` from v1 §6.6 on `results`. UI is identical either way. Show a small "Different editions?" hint when a group contains listings with differing publishers.

**Autocomplete (P1).** `SearchBar` shows up to 6 suggestions from `useSuggest(debouncedQuery)` (`GET /api/books/suggest?q=`, min 2 chars, 250 ms debounce). WAI-ARIA combobox pattern: `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`; ↑/↓/Enter/Esc work; suggestions never block plain submit. Hidden if the endpoint is unavailable.

**Price history (P1).** In each `BookCard`, a "Price history" button opens `PriceHistoryPopover` (Radix Dialog on mobile, popover on desktop) with an **inline-SVG** line chart (no chart library) for the best store, last 30/90 days, from `GET /api/books/:id/history`. Requires ≥ 3 data points; otherwise the button is hidden. Chart has a text summary for screen readers ("Lowest ৳310 on 12 Oct; now ৳320").

**Click-out tracking.** `Buy` links point to the API redirect (`/api/out/:listingId`) when `listing.id` is present, otherwise to `link`/`affiliateLink` directly. Always `target="_blank"` and `rel="noopener noreferrer sponsored"` for affiliate links. A one-line disclosure ("We may earn a commission — see How we earn") sits under the best-price box.

**Other**
- **Recent searches:** last 5 queries in `localStorage` (guarded with try/catch), shown on the empty "no query" state; "Clear" button.
- **Share:** copy-link button for the current search URL (toast on success).
- **Rate-limit state (6.9):** use the `Retry-After` header when present instead of a fixed 60 s.
- **Retry banner:** link "See store status" → `/#store-status`.
- **Result density:** Table view collapses to stacked cards below `md` (never horizontal scroll for primary content).

---

## 7. State Handling & Edge Cases

| Scenario | Behavior |
|----------|----------|
| `price === 0` or `NaN` | Show "Unavailable" text, never highlight as best, sort last |
| `inStock === undefined` | Do NOT filter out — treat unknown as potentially in stock |
| All scrapers fail | Empty `results[]`, non-empty `errors[]` — show full amber banner + empty state |
| User signs out mid-session | Wishlist/alert actions show sonner toast "Sign in to ..."; search still works |
| Bangla characters in query | URL-encoded via `encodeURIComponent`; font fallback covers display |
| `cached: true` in response | Show amber "Cached" badge in search toolbar meta line |
| Image load failure | `BookCover` gradient fallback via `onError` |
| Very long titles | `line-clamp-2` on cards; `title` HTML attribute for full text |
| Grouping false positive | Two different editions with same title will appear merged — acceptable until ISBN matching |

---

## 8. Accessibility & Quality Bar

### Responsiveness

Validate at: **375px** (mobile), **768px** (tablet), **1440px** (desktop).
- Mobile-first CSS with `md:` and `lg:` Tailwind prefixes.
- All interactive tap targets: minimum **44×44px**.

### WCAG AA Contrast

| Foreground | Background | Status |
|-----------|-----------|--------|
| `#F4F6FA` (text) | `#161A23` (card) | ✅ Passes AA |
| `#8B93A7` (muted) | `#161A23` (card) | ⚠️ Verify — adjust if fails |
| `#6B7388` (dim) | any | ⚠️ Use for decorative text only, never as sole meaning |

### Focus Rings

```css
:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
```

All interactive elements must have visible focus rings. Tab order must be logical.

### Aria Labels

- All icon-only buttons: `aria-label` describing the action.
- Decorative elements (HeroPreviewCard, WishlistFeature right panel, floating toast, GlowBlob): `aria-hidden="true"`.
- `BookCover` `<img>`: descriptive `alt={`Cover of ${title}`}`.
- FAQ accordion: Radix handles `aria-expanded` automatically.

### Semantic HTML

- `<main>` wraps all page content.
- `<nav>` for Navbar.
- `<footer>` for Footer.
- `<section>` for each home page section (with a human-readable `aria-label` or `id`).
- `<article>` for `BookCard`.
- `<h1>` exactly once per page. `<h2>` for section headings. `<h3>` for card titles.

### Bangla Rendering

- `Anek_Bangla` or `Hind_Siliguri` loaded via `next/font/google`, injected into the `--font-sans` stack.
- The ৳ symbol must render in all price displays.
- Bangla text in search input, book titles, and author names must display without tofu characters.

### Performance & CLS Prevention

- No heavy images in the hero (CSS gradients + GlowBlobs).
- All `<BookCover>` images use `next/image` with explicit `width` and `height` to reserve space.
- Sections use `animate-fade-up` class activated by `IntersectionObserver` — no JS animation library.

### Lint & Build Gates

- `pnpm lint` must pass with zero errors.
- `pnpm build` must succeed with no TypeScript errors.
- No new `any` types introduced; extend existing types in `src/types/` as needed.
- No secrets or API URLs hardcoded; reference `env.ts` only.

### Theme, device, and admin accessibility (v2)

| Foreground | Background | Light theme | Dark theme |
|-----------|-----------|-------------|-----------|
| `--text` | `--card` | ≈ 17:1 ✅ | ≈ 15:1 ✅ |
| `--muted` | `--card` | ≈ 7.5:1 ✅ | ⚠️ verify (lighten token if < 4.5:1) |
| `--dim` | `--card` | ≈ 5:1 (large/decorative only) | ⚠️ decorative only |
| white | gradient button (`--gradient-start` → `--gradient-end`) | verify ≥ 4.5:1 | verify ≥ 4.5:1 |
| `--success` / `--warning` / `--error` text | `--card` | verify each ≥ 4.5:1 | verify each ≥ 4.5:1 |

Ratios are targets: **measure in both themes with a contrast checker** and adjust tokens (not components) when a pair fails. Non-text UI (borders of inputs, focus rings) needs ≥ 3:1.

- Never use color alone: store status, best price, discounts, errors all pair color with text or an icon.
- `ThemeToggle`: keyboard operable, announces the selected mode, honors `prefers-color-scheme` for System.
- `prefers-reduced-motion` already disables animations (2.4); also disable the theme-switch cross-fade.
- Support **200% zoom** and browser text-size increase without loss of content or horizontal scrolling of primary content (reflow at 320 CSS px).
- Touch targets ≥ 44×44px; hover-only affordances must have a tap/focus equivalent.
- **Admin:** data tables use real `<table>` semantics (`<caption>`, `<th scope>`), sortable headers are buttons with `aria-sort`, dialogs trap focus and restore it, destructive actions require a labelled confirmation, toasts use `aria-live`.
- Run automated checks (axe via browser devtools or CI if available) on Home, Search, Admin Overview in both themes; no critical/serious violations.

---

## 9. Static / Placeholder Data Policy

All placeholder data lives in **`src/lib/sample-data.ts`** with this header:

```ts
/**
 * STATIC SAMPLE DATA
 *
 * These exports are placeholder constants used where the backend does not
 * yet support the corresponding feature.
 *
 * TODO: Replace each export with a real API call when the backend adds support.
 * See: about.md §3.6 (Planned / Not Built)
 */
```

| Export | Used by | TODO note |
|--------|---------|-----------|
| `TRENDING_SAMPLE.priceDrops` | `TrendingSection` | Needs backend trending endpoint |
| `TRENDING_SAMPLE.bestsellers` | `TrendingSection` | Needs backend bestseller feed |
| `TRENDING_SAMPLE.newArrivals` | `TrendingSection` | Needs backend new arrivals feed |
| `STATS_PLACEHOLDER.booksTracked` | `StatsSection` | Needs aggregate stats endpoint |
| `STATS_PLACEHOLDER.priceDrops` | `StatsSection` | Needs aggregate stats endpoint |

**v2 note:** each export below is replaced by a real API hook as `backend-prd.md` ships (`/api/stats`, `/api/trending`). The hook returns real data when available and falls back to the sample constant on 404/network error, so the UI never breaks during staged rollout. Fallback data must remain visually identical and must not be labelled "live".

Sample books in `TRENDING_SAMPLE` must use plausible real Bangladeshi books (real authors, real titles). They link to `/search?query=<title>` so users see actual real results.

---

## 10. Implementation Order & Workflow

Keep the app buildable and shippable at the end of every phase. Backend phases (A–H) are in `backend-prd.md` §12; dependencies are noted.

**Phase 1 — Tokens, theme, fonts**
1. `globals.css`: dual-theme tokens + `@theme inline` + `@custom-variant dark` (§2.1).
2. `layout.tsx`: Bangla font, no-flash theme script, `ThemeProvider` (§13).
3. `ThemeToggle` (temporary placement in Navbar).

**Phase 2 — Foundation**
4. `stores.ts`, `sample-data.ts`, `normalize.ts`, `adapters.ts`, `roles.ts`.
5. UI atoms: `StorePill`, `PriceChip`, `DiscountBadge`, `BookCover`, `SectionHead`, `GlowBlob`. Migrate `SiteLogo`.

**Phase 3 — Shared layout**
6. Navbar (theme, mobile sheet, admin link) and Footer (§4.10).

**Phase 4 — Home (P0)**
7. Sections in order: Hero → HeroPreviewCard → StoreStrip → Stats → HowItWorks → **Why** → Trending (static) → Category → WishlistFeature → **HowWeEarn** → FAQ (8 Qs) → FinalCta.
8. Assemble `page.tsx`.

**Phase 5 — Search**
9. Extend `useFilters`; redesign `SearchFilters`, `BookCard`, `SearchBar`; update search `page.tsx` (states, grouping, rate limit).
10. Update minor shared components to tokens (`ResultsTable`, `ResultsGrid`, `Pagination`, `NoResults`, `SkeletonCard`, `PriceBadge`, `ErrorMessage`).
11. Gate: `pnpm lint`, `pnpm build`, both themes, 375/768/1440.

**Phase 6 — Admin dashboard** *(needs backend phases A + D: roles and `/api/admin/*`)*
12. Admin shell, role guard, shared admin components, Overview, then Stores/Scrapers, Users, Alerts, Cache, Featured, Analytics, Newsletter, Audit log, Settings (§15).

**Phase 7 — Live data & P1 sections** *(as backend phases C, E, F, G land)*
13. `useStats`, `useTrending`, `usePopularSearches` → live Home data.
14. `PopularAuthorsSection`, `StoreStatusSection`, `NewsletterSection`.
15. Search: server filters + groups, autocomplete, price history, click-out redirect.

**Phase 8 — Release QA**
16. `pnpm lint` (zero errors) → `pnpm build` (no TS errors).
17. Responsive matrix (§14.6), both themes, keyboard-only pass, Bangla rendering, CLS check, Lighthouse (mobile) budgets (§14.5), axe checks.
18. Staged rollout behind capability flags; verify graceful fallback with each new endpoint disabled.

---

## 11. Out of Scope

Not part of this pass:

- **Redesign** of `/wishlist`, `/alerts`, `/auth/*` and `CreateAlertDialog`. They inherit the new tokens (both themes) and must pass the responsive/theme QA in §14 and §13, but get no layout redesign.
- Checkout, cart, payments, or selling books.
- User-submitted prices, reviews, ratings, or comments.
- Native mobile apps (a PWA install prompt is optional P2, §5.18).
- Full UI translation (i18n of interface strings). Bangla **content** search/display is in scope; translating the interface is not.
- Real-time updates over WebSockets (polling is sufficient).
- Third-party analytics SDKs (first-party click/search events only; see backend PRD).
- Rokomari affiliate wiring beyond the existing env/link behavior (generalized affiliate handling is in the backend PRD, behind admin settings).
- Paid sponsored placements (disclosure and labelling are specced; selling placements is a later business decision).

*Moved **into** scope in v2:* light mode, admin dashboard, price history, ISBN-aware grouping (backend), server-side filters, newsletter.

---

## 12. Open Questions / Decisions Made

| Topic | Decision |
|-------|----------|
| Dark vs. light mode | **Both** (v2). Default is **System**; user can force Light or Dark; choice persists in `localStorage`. See §13. *(v1 was dark-only.)* |
| `@radix-ui/react-accordion` | Check `node_modules/` transitive deps first. Install via `pnpm add` if missing (needs approval). Fallback: simple `useState` accordion. |
| `@radix-ui/react-slider` (price range) | Only use if already a transitive dep. Fallback: two `<input type="number">` fields. |
| `@radix-ui/react-tabs` (trending) | Check transitive deps. Fallback: simple `useState` tab switcher — no additional install. |
| Dual-thumb price range | Two number inputs as accessible fallback if slider not available. |
| Title grouping heuristic | `normalizeKey(title, author)` in `normalize.ts`; clearly documented as temporary. |
| New filter params (priceMin/Max/discount/inStock) | Sent to the API once the backend supports them; interim client-side fallback uses `limit=50` and client pagination. v1's page-only client filtering was incorrect with server pagination (see §6.12). |
| Hero visual element | No heavy images — CSS gradient `<GlowBlob>` blobs + static `<HeroPreviewCard>`. |
| Trending section | Static sample data from `sample-data.ts` with TODO. Tab switcher via `useState`. |
| Store brand colors | Updated to Prompt 1 spec values in `stores.ts` (different from existing `SiteLogo.tsx` hardcoded values). |
| Scroll-triggered animations | CSS `@keyframes fadeSlideUp` + small `IntersectionObserver` utility. No JS animation library needed. |
| Theme library | **No new dependency.** Small custom provider + inline pre-hydration script. `next-themes` is an acceptable alternative **only with approval**. |
| Admin dashboard location | Inside the same Next.js app under `/admin` (route group, own layout), not a separate app. Server-enforced roles; UI guard is cosmetic. |
| Charts | Inline SVG components (sparkline, line, bar). A chart library (e.g. recharts) needs explicit approval. |
| Data tables in admin | Plain semantic `<table>` + TanStack Query pagination. `@tanstack/react-table` needs approval. |
| Testimonials / user counts | **Not included** until real, consented data exists. |
| New home sections | WhySection, PopularAuthors, StoreStatus, HowWeEarn, Newsletter added; P1 sections hide themselves without data. |
| Failed-store field name | Backend returns both `failed` (README) and `errors[{site,message}]` (v1 PRD); frontend adapter accepts either. |
| `semple.html` in `src/` | Unrelated artifact — left completely untouched. |
| Hero search bar autoFocus | Only on desktop — no `autoFocus` on mobile to prevent unwanted keyboard pop-up. |

---

## 13. Theme System — Dark & Light

### 13.1 Behaviour

| Mode | Meaning |
|------|---------|
| **System** (default) | Follows `prefers-color-scheme`, updates live when the OS setting changes. |
| **Light** | Forces light. |
| **Dark** | Forces dark. |

- Persisted in `localStorage` under `bookhuntbd-theme` (`"light" | "dark" | "system"`); every read/write wrapped in `try/catch`.
- The **resolved** theme is written to `document.documentElement.dataset.theme` (`light` or `dark`) and `style.colorScheme`.
- Changes sync across open tabs via the `storage` event.
- `<meta name="theme-color">` is updated per resolved theme (light `--bg`, dark `--bg`) so mobile browser chrome matches.

### 13.2 No flash of wrong theme

Inject a tiny **blocking inline script** in `<head>` (from `theme-script.ts`) before first paint:

```ts
// theme-script.ts — injected via <script dangerouslySetInnerHTML> in layout.tsx <head>
export const themeScript = `(function(){try{
  var s=localStorage.getItem('bookhuntbd-theme')||'system';
  var d=s==='dark'||(s==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);
  var r=document.documentElement;
  r.dataset.theme=d?'dark':'light'; r.style.colorScheme=d?'dark':'light';
}catch(e){}})();`;
```

`<html lang="en" suppressHydrationWarning>` avoids hydration warnings because the attribute is set before React hydrates. `ThemeProvider` reads the stored preference in an effect, exposes `{ theme, resolvedTheme, setTheme }`, and listens to `matchMedia` changes while in System mode. If storage is unavailable, behave as System.

### 13.3 `ThemeToggle`

- Icon button (`Sun` / `Moon` per resolved theme) opening a 3-option menu (Light, Dark, System) — also available as an inline segmented control in the mobile sheet and footer.
- `aria-label="Change theme"`; options are `role="menuitemradio"` with `aria-checked`; focus returns to the trigger on close.
- On switch, briefly set a `data-theme-transition` attribute to cross-fade `background-color`/`color` (≤ 150 ms); skipped under `prefers-reduced-motion`. Never animate `all`.

### 13.4 Component rules

- Backgrounds/borders/text: tokens only.
- Elevation: dark uses shadows + lighter surfaces; light uses soft shadows + 1px borders. Always use `var(--shadow-card)`.
- `GlowBlob` opacity = `var(--glow-opacity)`; in light mode blobs are subtler and must not reduce text contrast.
- Images: book covers are not inverted; add a 1px `var(--border)` outline so white covers don't vanish on light surfaces. Decorative SVGs use `currentColor`.
- Gradient text/buttons keep the brand gradient in both themes (tokens differ slightly for contrast).
- Inputs, scrollbars, and native controls follow `color-scheme`.
- Skeleton shimmer uses `color-mix` of `--border` and `--card` so it is visible in both themes.
- Admin and auth pages use the same tokens — no separate admin palette.

### 13.5 Acceptance

- Reload in each mode shows **no flash** of the other theme.
- Switching System ↔ OS setting updates live.
- Every page and component screenshot-checked in both themes at 375 and 1440; no unreadable text, invisible borders, or illegible disabled states.
- Store pills, discount badges, best-price box, error/warning banners pass AA in both themes.

---

## 14. Responsive Design — All Devices

### 14.1 Principles

- **Mobile-first**: base styles target the smallest phone; enhance with `sm:` / `md:` / `lg:` / `xl:` / `2xl:`.
- Context: many users are on mid-range Android phones and variable mobile networks. Design for that first; desktop is an enhancement.
- Content reflows; it never requires horizontal scrolling (except deliberate carousels and wide admin tables inside their own scroll container).
- Layout depends on **available width**, not device name; test on real devices where possible.

### 14.2 Breakpoints

| Name | Width | Typical devices | Notes |
|------|-------|-----------------|-------|
| base | 320–639px | small/large phones, foldable cover screens | Single column; bottom sheets; sticky compact toolbar |
| `sm` | ≥ 640px | large phones landscape, small tablets portrait | 2-column grids start |
| `md` | ≥ 768px | tablets | Desktop nav links appear; sidebar still a sheet on search |
| `lg` | ≥ 1024px | small laptops, tablets landscape | Sidebar + results; 2-col hero; admin sidebar fixed |
| `xl` | ≥ 1280px | laptops/desktops | Full layouts |
| `2xl` | ≥ 1536px | large monitors | Content stays at `max-width: 1200px` (admin: 1440px), centered; no stretched lines |

Also handle: landscape phones (short height — avoid fixed elements taller than ~25% of viewport), foldables (no layout dependence on fixed device widths), and zoom to 200%.

### 14.3 Page behaviour by breakpoint

| Area | Mobile (base) | Tablet (`md`) | Desktop (`lg+`) |
|------|---------------|---------------|-----------------|
| Navbar | Logo + theme + hamburger sheet | Logo + links + auth | Full nav, user chip |
| Hero | Stacked: copy, search (56–64px), chips scroll, preview card hidden below `sm` or reduced | Stacked with larger type | Two columns 55/45, preview card shown |
| Home grids | 1 col (why/how), 2 col (categories), swipe rows (authors/trending) | 2–3 cols | 3–4 cols |
| Search layout | Sticky toolbar + **Filters** pill → bottom sheet; cards stacked | Same as mobile with wider cards | Sticky 264px sidebar + results |
| BookCard | Cover 64×88 top-left; price chips wrap; best-price box full width; actions in one row | Cover 80×110; two-column inner layout | Full spec 6.7 |
| ResultsTable | Becomes stacked cards (no horizontal scroll) | Compact table | Full table |
| Pagination | Prev/Next + "Page X of Y" | Numbered (max 5) | Numbered with ellipsis |
| Footer | Accordion/stacked columns | 2 columns | 4 columns |
| Admin | Top bar + slide-over nav; tables → cards/rows with key fields; charts full width | Collapsible icon sidebar | Fixed sidebar 240px, multi-column dashboards |

### 14.4 Rules

- **Touch targets** ≥ 44×44px; spacing ≥ 8px between adjacent targets.
- **Hover vs touch:** use `@media (hover: hover)` for hover lift; every hover reveal has a tap/focus alternative.
- **Safe areas:** sticky/fixed bars add `env(safe-area-inset-top/bottom)` padding; set `viewport-fit=cover` via Next `viewport` export.
- **Viewport units:** use `dvh` for full-height sheets (avoids mobile browser URL-bar jumps).
- **Fluid type:** headings use `clamp()` (e.g. H1 `clamp(2.25rem, 5vw + 1rem, 3.75rem)`); body ≥ 16px (prevents iOS input zoom — inputs must be 16px+).
- **Images:** `next/image` with explicit sizes and `sizes` attribute; covers lazy-loaded below the fold; reserve space to prevent CLS.
- **Overflow:** long Bangla/English titles use `line-clamp` + `min-width: 0` on flex children; no text overflows its card.
- **Orientation:** bottom sheets scroll internally and cap at `max-height: 85dvh`.
- **Sticky stack:** Navbar (56px) + search toolbar are the only sticky elements; combined height ≤ 140px on mobile.

### 14.5 Performance budgets (mobile, mid-range Android, 4G throttled)

| Metric | Target |
|--------|--------|
| LCP (Home) | ≤ 2.5 s |
| CLS | ≤ 0.1 |
| INP | ≤ 200 ms |
| Initial JS (Home, gzipped) | as small as practical; client islands lazy-loaded below the fold |
| Search results first paint | skeleton ≤ 300 ms; results as fast as the API returns |

- Honor `prefers-reduced-data`/`Save-Data` when available (skip non-essential cover prefetching).
- Cached responses show immediately via TanStack Query while revalidating where appropriate.

### 14.6 Test matrix (must pass before release)

| Class | Viewports / devices | Browsers |
|-------|--------------------|----------|
| Small phone | 320×568, 360×640 | Chrome Android, Samsung Internet |
| Phone | 375×812, 390×844, 412×915 | Safari iOS, Chrome Android |
| Phone landscape | 812×375 | Safari iOS, Chrome Android |
| Tablet | 768×1024, 1024×768 | Safari iPadOS, Chrome |
| Laptop / desktop | 1280×800, 1440×900, 1920×1080 | Chrome, Firefox, Edge, Safari |
| Zoom / text | 200% zoom; browser min font size raised | Chrome, Firefox |

Each cell is tested in **light and dark**, with touch and keyboard. Record any intentionally unsupported combination in the PR.

---

## 15. Admin Dashboard

### 15.1 Purpose & users

Give the operator(s) one place to keep BookHuntBD healthy and useful: see usage, fix scraper problems, curate what visitors see, support users, and stay compliant. Not public; not indexed.

| Role | Access |
|------|--------|
| `admin` | Everything, including destructive actions and settings |
| `viewer` *(optional)* | Read-only on Overview, Scrapers, Analytics |
| `user` | No access (redirected) |

Roles come from the backend (`User.role`, see `backend-prd.md` §6). The first admin is bootstrapped server-side (env allow-list or seed script), never through the UI.

### 15.2 Access control & security

- Route group `/admin/*` with `layout.tsx` that: reads the session, redirects signed-out users to `/auth/login?next=/admin`, shows a **403** page to non-admins, and sets `robots: { index: false, follow: false }`.
- **The server is the authority.** Every `/api/admin/*` call is checked by `requireRole`; UI guards only avoid showing broken screens.
- Admin never appears in public nav/sitemap; only the dropdown for admins (§4.10).
- Destructive actions (delete user, purge cache, disable store) use a `ConfirmDialog` that names the target and, for irreversible actions, requires typing a confirmation word.
- All write actions return an audit entry; the UI links to it. No secrets (API keys, tokens) are ever displayed or logged in the UI.
- Session expiry during admin work → preserve the page, show re-login dialog.

### 15.3 Information architecture

```
/admin               Overview (KPIs, charts, recent problems)
/admin/stores        Store registry: enable/disable, labels, brand color, affiliate params, timeouts
/admin/scrapers      Scraper health per store, test-a-query tool, recent failures
/admin/featured      Curate Trending (price drops / bestsellers / new arrivals), Popular authors, hero chips
/admin/users         Search users, role, disable, delete (privacy request)
/admin/alerts        All price alerts, status, delivery failures, bulk pause
/admin/cache         Cache stats, purge by query/store/all, run cleanup now
/admin/analytics     Top queries, zero-result queries, click-outs, funnel
/admin/newsletter    Subscribers, export, digest preview
/admin/audit-log     Immutable log of admin actions
/admin/settings      Feature flags, maintenance banner, affiliate settings, limits (read-only where server-controlled)
```

### 15.4 Page specifications

**Overview (`/admin`)**
- KPI cards (24 h vs previous 24 h, delta arrow + text): searches, unique visitors*, click-outs, new users, active alerts, alerts emailed, cache hit rate, scraper success rate. *If not tracked, omit — no fake numbers.
- Charts (inline SVG): searches over time (7/30 days toggle), click-outs by store (bar), scraper success by store (bar).
- "Needs attention" list: stores `degraded/down`, failed email deliveries, queue backlog, zero-result spikes — each links to the relevant page.

**Stores (`/admin/stores`)**
- Table: store, enabled toggle, label, brand color, timeout (ms), priority, affiliate template, status badge, last success.
- Edit in a side panel (dialog on mobile). Changes validated (color hex, timeout 1000–15000 ms, URL template placeholders). Disabling a store asks for confirmation and states the effect on search.
- "Test search" runs one query against one store and shows parsed results + timing + raw error (no HTML dump).

**Scrapers (`/admin/scrapers`)**
- Per-store card: success rate (24 h/7 d), p50/p95 latency, last error message, last success, circuit-breaker state (closed/open/half-open).
- Failure table (time, store, query, error type); filter by store/time; link to "Test search".

**Featured (`/admin/featured`)**
- Tabs: Price drops · Bestsellers · New arrivals · Popular authors · Hero chips.
- Add by searching an existing listing/book (uses search API) or entering a curated entry; reorder (drag with keyboard alternative: move up/down buttons); pin/unpin; optional start/end dates; live preview matching the home card in both themes.
- Publishing updates what `/api/trending`, `/api/authors/popular`, `/api/popular-searches` return. Empty curation → backend falls back to computed data.

**Users (`/admin/users`)**
- Searchable, paginated table: name, email (partially masked unless "reveal" is clicked, which is audit-logged), role, created, last active, wishlist/alert counts, status.
- Actions: change role, disable/enable, delete account (cascade wishlist/alerts) with typed confirmation. Export of a single user's data (privacy request) as JSON.

**Alerts (`/admin/alerts`)**
- Table: user (masked), book, store, target, last known price, active, `notifiedAt`, last delivery status. Filters: active, notified, failed delivery, store.
- Actions: pause/resume, delete, "re-send test email" to the owner (rate-limited).

**Cache (`/admin/cache`)**
- Stats: entries, size estimate, hit rate, oldest entry. Actions: purge by exact query, by store, expired-only (run cleanup now), **purge all** (typed confirmation).

**Analytics (`/admin/analytics`)**
- Top queries (7/30 days), **zero-result queries** (catalogue gaps), click-outs by store and by query, funnel: searches → click-outs → wishlist adds → alerts created. CSV export of the current table. Queries are shown without IP or user identifiers.

**Newsletter (`/admin/newsletter`)**
- Counts (pending/confirmed/unsubscribed), searchable list (masked), CSV export, preview of the next digest built from Featured + top price drops.

**Audit log (`/admin/audit-log`)**
- Read-only table: time, actor, action, target, summary, request id. Filter by actor/action/date. Never editable or deletable from the UI.

**Settings (`/admin/settings`)**
- Feature flags (e.g. enable newsletter, enable price history), **maintenance banner** text + on/off (shown on public site), affiliate configuration (per store, token masked), displayed limits (search rate limit, cache TTL — read-only if env-controlled).

### 15.5 Components (`src/components/admin/`)

`AdminShell`, `AdminSidebar`, `AdminTopbar` (theme toggle, user menu), `KpiCard`, `MiniLineChart`, `MiniBarChart` (inline SVG, with text alternative), `DataTable` (semantic table; sorting; pagination; row actions; **card layout below `md`**), `FilterBar`, `StatusBadge` (dot + text), `ConfirmDialog` (typed confirmation option), `SidePanelForm`, `EmptyState`, `ErrorState`, `SkeletonRow`, `ToastProvider` reuse (Sonner).

### 15.6 Data & state

- One TanStack Query hook per resource in `src/hooks/admin/` (`useAdminStats`, `useAdminStores`, `useAdminUsers`, …) with consistent query keys; mutations invalidate affected keys and show a toast with an audit-log link.
- Server-side pagination, sorting, and filtering (`page`, `pageSize`, `sort`, `q`, filters) — never load whole tables.
- URL holds table state (page, sort, filters) so views are shareable and survive refresh.
- Optimistic updates only for low-risk toggles; everything else waits for the server.
- Standard states for every page: loading skeleton, empty, error with retry, 401 (re-login), 403 (no access), 429 (retry-after).

### 15.7 Responsive & theme

- `lg+`: fixed 240px sidebar; content max 1440px; dashboards in 2–4 columns.
- `md`: collapsed icon sidebar with tooltips.
- Below `md`: top bar with menu button → slide-over nav; tables render as cards with 3–4 key fields and a "Details" action; charts full-width; side panels become full-height sheets.
- Light and dark identical in structure; charts use tokens (`--primary`, `--success`, `--warning`, `--error`) and never rely on color alone (labels, patterns, or direct value labels).

### 15.8 Acceptance criteria

- Non-admin user cannot load any admin data (verified by calling `/api/admin/*` directly → 403).
- All 11 pages implement loading, empty, error, and permission states.
- Every destructive action has confirmation and produces an audit log entry visible in the UI.
- Usable at 375px (no horizontal page scroll), keyboard-only navigable, passes axe checks in both themes.
- No new runtime dependency added without approval (charts and tables are in-house).

---

## 16. Backend Dependencies

The frontend features above depend on backend work defined in **`backend-prd.md`**. Each dependency is optional at runtime: the UI falls back as shown.

| Frontend feature | Backend need (see `backend-prd.md`) | Fallback until shipped |
|------------------|--------------------------------------|------------------------|
| Role-based admin access | `User.role`, `requireRole`, admin bootstrap (§6, §9) | `/admin` shows 403 for everyone |
| Admin pages | `/api/admin/*` (§5.4) | Admin shell shows "Backend not available" per page |
| Failed-store details | `errors[]` additive field (§5.1) | Adapter reads `failed` |
| Server-side filters (price/discount/stock) | New search params (§5.1) | `limit=50` + client filter/paginate (§6.12) |
| Grouped results / ISBN | `groups[]`, `isbn`, `inStock` (§5.1, §7) | `normalizeKey()` heuristic |
| Autocomplete | `GET /api/books/suggest` (§5.2) | No suggestions |
| Price history | `GET /api/books/:id/history` + snapshots (§5.2, §6) | Button hidden |
| Click-out tracking | `GET /api/out/:listingId` (§5.2) | Direct store link |
| Live stats | `GET /api/stats` (§5.2) | `STATS_PLACEHOLDER` |
| Trending / popular searches / authors | `GET /api/trending`, `/api/popular-searches`, `/api/authors/popular` (§5.2) | `TRENDING_SAMPLE`, static chips, section hidden |
| Store status | `GET /api/stores/status` (§5.2) | Section hidden |
| Newsletter | `POST /api/newsletter/subscribe` (+ confirm/unsubscribe) (§5.2) | Section hidden |
| Maintenance banner | Public settings endpoint (§5.2) | No banner |

Capability detection: a single `src/lib/adapters.ts` exports feature flags derived from a lightweight `GET /api/meta` (returns API version + enabled features); when it fails, all flags are `false` and the UI uses fallbacks.

---
