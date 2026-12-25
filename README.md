# BookHuntBD Frontend

Web frontend for **BookHuntBD**, a book price comparison and price-alert platform for readers in Bangladesh.

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **UI Library:** React 19, TypeScript 5
- **Styling:** Tailwind CSS v4
- **State & Data Fetching:** TanStack Query v5, Axios
- **Forms & Validation:** React Hook Form, Zod
- **UI Primitives & Icons:** Radix UI (`dialog`, `checkbox`, `dropdown-menu`, `select`), Lucide React, Sonner
- **Authentication:** Better Auth React client (`better-auth/react`)

## Project Structure

```text
src/
├── app/
│   ├── page.tsx                        # Home page (hero search, discover, price drops, sponsors, FAQ)
│   ├── layout.tsx                      # Root layout, theme script, Navbar, Footer, EntryModal
│   ├── globals.css                     # Tailwind v4 & CSS theme variables
│   ├── search/page.tsx                 # Search results, filters, sorting, pagination
│   ├── wishlist/page.tsx               # Saved books wishlist
│   ├── alerts/page.tsx                 # Manage book-level price alerts
│   ├── auth/                           # Login & registration pages
│   ├── email-preferences/unsubscribe/  # Email alert pause/unsubscribe flow
│   ├── about/page.tsx                  # About Us
│   ├── contact/page.tsx                # Contact & retailer partnership inquiries
│   ├── privacy/page.tsx                # Privacy Policy
│   ├── terms/page.tsx                  # Terms and Conditions
│   └── admin/                          # Protected admin dashboard
│       ├── page.tsx                    # Overview
│       ├── alerts/                     # Alert monitoring
│       ├── analytics/                  # Search & usage analytics
│       ├── books/                      # Books management
│       ├── inquiries/                  # Contact & partnership inquiries
│       ├── modal/                      # Entry promotional modal config
│       ├── retailers/                  # Retailer ON/OFF toggles & health
│       ├── settings/                   # General site settings
│       └── sponsors/                   # Home & search sponsor banners
├── components/
│   ├── admin/                          # AdminShell, AdminOverview
│   ├── alerts/                         # AlertCard, CreateAlertDialog
│   ├── home/                           # DiscoverBooks, PriceDrops, SupportedStores, banners
│   ├── layout/                         # Navbar, Footer, EntryModal, MaintenanceNotice, ThemeProvider
│   ├── search/                         # SearchBar, SearchFilters, SearchToolbar, GroupedBookCard, Pagination
│   ├── shared/                         # BookCover, PriceBadge, SiteLogo, SponsorBanner, EmptyState
│   ├── ui/                             # Radix UI wrappers
│   └── wishlist/                       # WishlistItem, WishlistEmpty
├── hooks/                              # useBooks, useAlerts, useWishlist, useFilters, usePromotions, etc.
├── lib/                                # env, auth, axios, queryClient, format, safe-link, clickout
└── types/                              # TypeScript definitions for API, books, alerts, wishlist
```

## Key Features

- **Unified Book Search:** Search across enabled Bangladeshi bookshops with debounced input, filters, sorting, grouped offer comparison, and pagination.
- **Book-Level Price Alerts:** Set a single target price (৳) for a book; the backend monitors all enabled retailers every 6 hours and emails when any reaches the target.
- **Wishlist:** Save and manage favourite book listings.
- **Sponsored & Promotional Placements:** Clearly labeled home-page banners, promotional placements, search sponsor banners, and an optional entry modal managed from the admin dashboard. Paid placements are kept separate from organic search results.
- **Theme Support:** Light and dark mode persisted in `localStorage` (`bookhunt-theme`).
- **Admin Dashboard:** Role-protected management interface for retailers, sponsors, entry modal, inquiries, analytics, books, alerts, and settings.
- **Public & Legal Pages:** About, Contact (including retailer partnership inquiries), Privacy Policy, and Terms and Conditions.

## Getting Started

### Prerequisites

- Node.js 20+
- `pnpm`
- Running instance of `bookHuntBD-server`

### Environment Variables

Create a `.env` or `.env.local` file in the frontend root:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_NAME=BookHuntBD
```

Both variables are validated at runtime in [src/lib/env.ts](src/lib/env.ts).

### Commands

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Lint codebase
pnpm lint

# Build for production
pnpm build

# Start production server
pnpm start
```

## Image Configuration

Remote book cover image domains are whitelisted in [next.config.ts](next.config.ts) for all supported retailers (`bookshoper.com`, `dheebooks.com`, `boibazar.com`, `harekrokom.com`, `eboighar.com`, `baatighar.com`, `rokomari.com`, `wafilife.com`, `prothoma.com`).
