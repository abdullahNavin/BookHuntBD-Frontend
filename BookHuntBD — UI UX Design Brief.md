# BookHuntBD — UI/UX Design Brief

*Version 1 · October 2026 · Companion to `prd.md` and the App Flow.*

BookHuntBD should feel like a fast, trustworthy tool that saves readers money: one search box, an honest price comparison, and nothing in the way. This brief sets the goals, audience, visual language and quality bar for the redesign of Home, Search and the new Admin dashboard, in both light and dark themes and on every screen size.

## 1. Project Summary

| Item | Detail |
| --- | --- |
| Product | Price-comparison site for books sold by nine Bangladeshi online stores |
| Core promise | “Never overpay for a book again.” Search once, see every store’s price, get alerted when it drops |
| Surfaces | Home `/`, Search `/search`, existing Wishlist / Alerts / Auth (restyled only), Admin `/admin` |
| Themes | Light and Dark, default follows the device |
| Devices | Phones from 320 px, tablets, laptops, large monitors |
| Languages | English interface; Bangla and English book content, search and display |
| Stack | Next.js 16, React 19, TypeScript, Tailwind CSS 4, Radix primitives |

## 2. Goals and Success Measures

| Goal | How we will know |
| --- | --- |
| Make the first search effortless | Home → first results in under 3 seconds on a mid-range phone; search bar is the first thing seen |
| Build trust | Visible store status, “Cached” badge, affiliate disclosure and How We Earn section; no unexplained gaps |
| Increase return visits | Share of searches that end in wishlist adds or alerts; alert-email click-through |
| Support revenue without hurting trust | Click-outs per search; ranking never influenced by commission |
| Give the operator control | Admin can find and fix a broken store in under 5 minutes |
| Accessibility | WCAG 2.2 AA on Home, Search and Admin Overview in both themes |

## 3. Audience

| Persona | Context | Needs | Design implication |
| --- | --- | --- | --- |
| **Rafi, university student** | Phone, mobile data, tight budget | Cheapest textbook price fast | Mobile-first, light pages, price is the loudest element, discount visible |
| **Nusrat, avid reader** | Phone and laptop, buys several books a month | Compare editions, track wishlist, get alerts | Grouped results, price history, alerts that are easy to create and manage |
| **Tanvir, gift buyer** | Occasional, unsure of exact title | Find the right book, trust the store | Clear covers and titles, simple filters, honest store labelling |
| **Operator (admin)** | Desktop, sometimes phone | Spot problems, curate content, handle user requests | Dense but calm dashboard, clear status colours, safe destructive actions |

## 4. Design Principles

1. **Price first.** The best price, store and discount are always the most prominent facts on a result.
2. **One obvious next step.** Every screen has one primary action; secondary actions are quiet.
3. **Honest by default.** Show when data is cached, when a store failed, and how we earn money.
4. **Fast and light.** No heavy imagery or motion; skeletons instead of spinners; layouts do not jump.
5. **Bangla is a first-class citizen.** Bangla titles and authors must look as good as English ones.
6. **Same system everywhere.** Admin uses the same tokens and components as the public site.
7. **Both themes, always.** Nothing ships that has only been checked in one theme.

## 5. Visual Language

### 5.1 Personality

Modern, calm and confident: clean surfaces, soft depth, one blue-to-violet brand gradient used sparingly (logo, primary button, key emphasis words, final call to action). Friendly but not playful; this is a money-saving tool.

### 5.2 Colour tokens

Colours are semantic tokens, never raw hex values in components. Light and dark values are defined in two variable collections in Figma (`Theme/Light`, `Theme/Dark`) and as CSS variables in code.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| bg | #F6F8FC | #0B0D12 | Page background |
| bg-alt | #EDF1F8 | #0E1117 | Alternate sections, nav, footer |
| surface / card | #FFFFFF | #12151C / #161A23 | Panels and cards |
| border / border-strong | #DCE2EE / #C3CCDD | #242A3A / #2F3750 | Dividers, inputs |
| text | #0E1320 | #F4F6FA | Primary text |
| muted | #4A5468 | #8B93A7 | Secondary text |
| dim | #667088 | #6B7388 | Hints, captions (not for key information) |
| primary | #2563EB | #4F8CFF | Links, active states |
| accent | #7C3AED | #8B5CF6 | Secondary brand accent |
| success | #15803D | #22C55E | Best price, operational |
| warning | #B45309 | #F59E0B | Discounts, degraded |
| error | #DC2626 | #EF4444 | Failures, destructive |

Nine store colours (Bookshoper teal, Dhee Books purple, Boibazar yellow, Harekrokom red, Eboighar green, Baatighar pink, Rokomari blue, Wafilife orange, Prothoma sky) appear only as small dots, tinted pill backgrounds and chart bars. Pill text always uses the normal text colour so it stays readable.

### 5.3 Typography

- **Inter** for Latin text; **Hind Siliguri** for Bangla (Anek Bangla is the fallback).
- Scale: Display 60/800, Section title 36/800, Card title 20/700, Body 16/400, Small 13–14, Caption 11–12 (tracking +6–8% on all-caps labels).
- Headlines use tight tracking (−2% to −3%); Bangla text uses normal tracking and a slightly larger line height.
- Body text never goes below 16 px on mobile inputs, which avoids zoom on iOS.

### 5.4 Shape, depth and motion

- Radius: 12 px controls, 16–20 px cards, 24 px hero and banners, full pills for chips and badges.
- Shadows: soft and low in light mode; deeper, darker shadows in dark mode. Borders always present so cards read in both themes.
- Motion: 150–250 ms fades and small lifts; theme change cross-fades background and text only; everything respects reduced-motion.
- Backdrop glow blobs in the hero are decorative, blurred and subtle (about 16% opacity in light, 30% in dark).

### 5.5 Iconography and imagery

- Line icons, 2 px stroke, rounded joins, drawn from one set (Lucide-style) and coloured by tokens.
- Book covers use real images when available; otherwise a tinted gradient placeholder with the title. Covers get a 1 px border so white covers do not vanish in light mode.
- No stock photography or illustrations are required for launch.

## 6. Layout and Responsiveness

| Breakpoint | Width | Layout notes |
| --- | --- | --- |
| Base | 320–639 px | Single column, bottom sheets for filters, stacked cards, 44 px touch targets |
| `sm` | ≥ 640 px | Two-column grids begin |
| `md` | ≥ 768 px | Desktop nav links appear, tablet table layouts |
| `lg` | ≥ 1024 px | Search sidebar visible, two-column hero, fixed admin sidebar |
| `xl` / `2xl` | ≥ 1280 / 1536 px | Content stays within 1200 px (admin 1440 px) |

Content width is 1200 px with 120 px side padding on desktop and 16 px on phones. Section spacing is 80 px on desktop and 40 px on mobile. Sticky elements are limited to the navbar and the search toolbar.

## 7. Screens and Components

### 7.1 Home (14 blocks, in order)

Hero with live search and a preview card → supported-store strip → stats → how it works → why BookHuntBD → trending price drops → popular authors → categories → wishlist and alerts feature → live store status → how we earn → FAQ (8 questions) → final call to action → footer.

Sections that need live data (stats, trending, authors, store status) hide themselves when the data is unavailable instead of showing empty frames.

### 7.2 Search

Sticky search bar; results header with count, “Cached” badge, sort and list/grid toggle; amber banner for partial results; filter sidebar (stores, price range, minimum discount, in-stock); book cards with cover, title, author, other-store chips, price history link, wishlist and alert buttons, and a best-price box with the Buy button and disclosure; pagination. On phones the sidebar becomes a bottom filter sheet opened from a “Filters” pill.

### 7.3 Admin

Fixed sidebar (10 sections), top bar with date range and theme toggle, KPI cards with change versus the previous period, a searches chart, click-outs by store, a “needs attention” list, scraper health and a store table with a side-panel editor. On phones, navigation becomes a slide-over menu and tables become cards.

### 7.4 Component inventory

Buttons (primary gradient, secondary outline, ghost); icon button; theme toggle and segmented control; search bar; filter chips; store pill; discount badge; cached badge; status badge; best-price box; book card (list, grid, mobile); skeleton card; section head; FAQ item; KPI card; line and bar chart; data table with card fallback; side panel form; confirm dialog; toast; empty and error states.

## 8. Content and Voice

- Plain, short, friendly. Say what happened and what to do next: “Harekrokom didn’t respond. Showing 8 stores. Retry.”
- Prices use the ৳ symbol with a thin space and thousands separators, e.g. ৳ 1,250.
- Never claim live data when it is sample data; never invent testimonials or user counts.
- Disclosure copy appears next to Buy and in the How We Earn section: affiliate links may earn a commission at no cost to the reader and never change ranking.
- Admin copy is direct and specific; destructive actions name what will be affected.

## 9. Accessibility Requirements

- WCAG 2.2 AA contrast in both themes; measure each token pair and adjust tokens, not components. Muted text on dark cards is the first pair to verify.
- Never rely on colour alone: status uses dot plus label; best price uses label plus colour; charts carry value labels.
- Full keyboard use: visible focus ring, logical order, `/` focuses search, dialogs trap and restore focus, combobox pattern for suggestions.
- Touch targets at least 44 × 44 px; 200% zoom and larger text without loss of content.
- Tables use real table semantics; charts have text summaries.
- Reduced-motion and reduced-data preferences are honoured.

## 10. States to Design

Every data-driven component needs: loading skeleton, empty, error with retry, partial data, and (for admin) no-permission and rate-limited states. The Figma file currently covers the default and key partial states; the remaining states are listed in section 12.

## 11. Deliverables

| Deliverable | Status |
| --- | --- |
| Design tokens (light and dark) and component board | Done in Figma |
| Home desktop and mobile, light and dark | Done |
| Search desktop and mobile, filter sheet, light and dark | Done |
| Admin Overview (desktop, mobile) and Stores (desktop), light and dark | Done |
| Remaining admin pages, tablet layouts, loading/empty/error states, admin mobile menu | To do |
| Prototype links for the main flows | To do |
| Developer handoff notes (spacing, tokens, interactions) | Covered by `prd.md` §2–§6 and §13–§15 |

## 12. Open Design Decisions

- Results default: list, grid, or remember the user’s last choice?
- Hero preview card on phones: hide it, or show the compact version as drawn?
- Brand gradient: keep blue to violet, or move to a single blue?
- Do you want illustrated empty states, or text with icons only?
- Should admin use a denser table style than the public site?

## 13. Review Checklist

- Every screen checked in light and dark at 375, 768 and 1440 px.
- Bangla titles render correctly in cards, pills and the hero.
- Best price is identifiable without colour.
- No horizontal scrolling for primary content at 320 px.
- All tokens used; no hard-coded colours.
- Affiliate disclosure visible wherever Buy appears.
