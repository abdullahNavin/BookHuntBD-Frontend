# BookHuntBD Backend — Product Requirements (v1)

> **Scope:** `BookHuntBD-Server/` (Express 5, Prisma, PostgreSQL, Redis/BullMQ, Better Auth, Cheerio scrapers, Resend).
> **Companion:** `prd.md` (frontend v2). Section numbers here are referenced from there (§5.1, §5.2, §5.4, §6, §7, §9, §12).
> **Principle:** every API change is **additive and backward compatible**. Existing clients keep working.

---

## 1. Overview

BookHuntBD compares book prices across nine Bangladeshi stores. The backend scrapes stores in parallel, caches results for 24 hours, and runs a six-hourly price-alert worker. This PRD adds what the redesigned frontend and the new admin dashboard need: richer search, public aggregate endpoints, analytics, curation, roles, observability, and hardening.

**Goals**
1. Make search results correct and complete (server-side filters, ISBN-aware grouping, stock status, consistent error shape).
2. Support new home-page features (stats, trending, popular searches/authors, store status, newsletter).
3. Provide a secure admin API with roles and an audit trail.
4. Track what matters (searches, click-outs, scraper health) without collecting unnecessary personal data.
5. Improve reliability, performance, and maintainability of scrapers and jobs.

**Non-goals:** payments/checkout, user-submitted prices, reviews, native apps, real-time sockets.

---

## 2. Current State (from the README)

- Nine store scrapers run in parallel for `GET /api/books/search` (5 s per-store timeout, partial results on failure).
- Results cached in PostgreSQL for 24 hours; daily cleanup job.
- Search rate limit: 10 requests/IP/minute.
- Params: `query`, `sort` (price asc/desc, discount, site), `site` (multi-select), `page`, `limit` (default 10, max 50).
- Auth: email/password and Google via Better Auth. Wishlist and price-alert CRUD per user.
- Alert worker: BullMQ job every 6 hours, emails through Resend.
- Result fields include title, author, publisher, price, previous price, discount, image, site, link; Rokomari affiliate link applied from env.

---

## 3. Problems & Gaps Found

| # | Issue | Impact | Section |
|---|-------|--------|---------|
| 1 | Failed-store list is named `failed` in the README, but the v1 frontend PRD assumed `errors[{site,message}]` | UI banner cannot name failing stores reliably | §5.1 |
| 2 | Pagination is server-side, but price/discount/stock filtering was planned client-side | Filters only apply to one page; totals and page counts wrong | §5.1 |
| 3 | No ISBN; grouping across stores relies on title/author text | Different editions merge, same book splits | §7 |
| 4 | No `inStock` field guaranteed from scrapers | Stock filter unreliable | §7 |
| 5 | No price history stored | No sparkline, no "lowest ever", weak alert logic | §6 |
| 6 | No role model | Cannot protect admin features | §6, §9 |
| 7 | No analytics (searches, click-outs, zero-result queries) | Cannot curate trending or find catalogue gaps | §5.2, §6 |
| 8 | No scraper health data | Breakages found only by users | §7, §10 |
| 9 | Affiliate handling is Rokomari-only via env | Hard to add stores or change terms | §6, §5.4 |
| 10 | Scrapers duplicated across JS/TS variants (per README structure) | Drift, harder maintenance | §7 |
| 11 | Alert emails: no unsubscribe/pause link, no cooldown policy documented | Deliverability and UX risk | §8 |

---

## 4. Product Requirements Summary

| ID | Requirement | Priority |
|----|-------------|----------|
| B1 | Unified failed-store field + new search params and fields | P0 |
| B2 | `User.role`, `requireRole`, admin bootstrap, audit log | P0 |
| B3 | Click-out redirect + search logging (privacy-safe) | P0 |
| B4 | Public aggregates: stats, trending, popular searches/authors, store status, meta | P1 |
| B5 | Admin API (stores, scrapers, featured, users, alerts, cache, analytics, settings, newsletter) | P1 |
| B6 | Canonical book (ISBN) + listings + price snapshots + history API | P1 |
| B7 | Scraper framework: contract, per-store circuit breaker, fixtures/tests | P1 |
| B8 | Newsletter with double opt-in; alert email improvements | P1 |
| B9 | Hardening: validation, security headers, observability, CI | P0/P1 |
| B10 | Autocomplete endpoint | P2 |

---

## 5. API Specification

All responses are JSON. Errors use one shape: `{ "error": { "code": "RATE_LIMITED", "message": "…", "requestId": "…" } }` with proper HTTP status. Include `X-Request-Id` on every response.

### 5.1 Search — `GET /api/books/search` (extended)

**Existing params (unchanged):** `query`, `sort`, `site`, `page`, `limit`.

**New optional params**

| Param | Type | Meaning |
|-------|------|---------|
| `priceMin`, `priceMax` | number (BDT) | Filter on listing price; listings with price ≤ 0 are always excluded from range filters |
| `minDiscount` | 0–90 | Minimum discount percent |
| `inStock` | `true` | Exclude listings known to be out of stock (unknown = kept) |
| `group` | `true` | Also return `groups[]` |
| `sort` | adds `relevance` | Default stays as today |

Filters are applied **before** pagination so `total` and `totalPages` are correct. Cache stores the raw per-store results; filters/sorts are applied in memory/DB per request, so filters do not multiply cache entries.

**Response (additive)**

```jsonc
{
  "query": "humayun",
  "cached": true,
  "cachedAt": "2026-10-28T08:12:00Z",        // NEW
  "page": 1, "limit": 10, "total": 84, "totalPages": 9,
  "results": [ {
      "id": "lst_…",                          // NEW: listing id (used by /api/out/:id)
      "title": "…", "author": "…", "publisher": "…",
      "isbn": "9789840…",                     // NEW, optional
      "price": 320, "previousPrice": 380, "discount": 16,
      "inStock": true,                        // NEW, optional (absent = unknown)
      "image": "…", "site": "rokomari", "link": "…", "affiliateLink": "…"
  } ],
  "failed": ["wafilife"],                     // existing
  "errors": [ { "site": "wafilife", "message": "Timed out after 5000ms" } ],  // NEW (same stores as failed)
  "facets": { "stores": { "rokomari": 12, "wafilife": 9 } },   // NEW: counts after other filters
  "groups": [ {                               // NEW, when group=true
      "groupKey": "isbn:9789840…" ,           // or "text:<normalized>"
      "title": "…", "author": "…", "image": "…",
      "bestListingId": "lst_…", "bestPrice": 320,
      "listings": [ { "id": "lst_…", "site": "rokomari", "price": 320, "inStock": true } ]
  } ]
}
```

- `failed` and `errors` both stay for at least two releases; the frontend accepts either.
- Pagination applies to `groups` when `group=true` (page = groups), and to `results` otherwise.
- `Retry-After` header on 429 responses.
- Invalid params → 400 with field details (validated with Zod).

### 5.2 Public endpoints (new)

| Endpoint | Purpose | Cache |
|----------|---------|-------|
| `GET /api/meta` | `{ apiVersion, features: { priceHistory, newsletter, suggest, serverFilters, groups, … }, maintenance: { on, message } }` — lets the frontend detect capabilities | 60 s |
| `GET /api/stats` | `{ stores: 9, booksTracked, priceDropsThisWeek, refreshHours: 6 }` — computed from DB, not hardcoded | 10 min |
| `GET /api/trending?type=price_drops\|bestsellers\|new&limit=8` | Curated entries first, then computed fallback (largest recent drops; most click-outs; newly seen listings) | 10 min |
| `GET /api/popular-searches?window=7d&limit=6` | Top normalized queries, filtered (min 5 distinct sessions, no emails/phones, profanity/blocklist, length 2–40) | 15 min |
| `GET /api/authors/popular?limit=12` | Curated list, fallback to most-searched authors | 1 h |
| `GET /api/stores/status` | `[ { site, label, status: "operational\|degraded\|down", lastSuccessAt, avgResponseMs } ]` from scraper health | 60 s |
| `GET /api/books/suggest?q=` | ≤ 6 suggestions from known titles/authors (prefix + trigram), min 2 chars | 5 min |
| `GET /api/books/:id/history?days=90` | `{ points: [ { date, bestPrice, byStore?: {site: price} } ] }` from price snapshots | 1 h |
| `GET /api/out/:listingId` | 302 redirect to the store/affiliate URL; logs a click-out (no user id unless signed in); validates the target host is on the store allow-list (no open redirect) | none |
| `POST /api/newsletter/subscribe` | Body `{ email, hp? }`; sends confirmation email; always responds 202 with the same message (no enumeration); honeypot `hp` must be empty; rate-limited | — |
| `GET /api/newsletter/confirm?token=` | Confirms subscription | — |
| `GET /api/newsletter/unsubscribe?token=` | One-click unsubscribe (also `List-Unsubscribe` header) | — |
| `GET /health`, `GET /ready` | Liveness; readiness checks DB + Redis | — |

### 5.3 Existing user endpoints (improvements)

- Wishlist/alerts keep their routes and shapes.
- Alerts: add optional `rearm: boolean` (default `false`, current behavior) and `cooldownHours` (default 24) to avoid repeat emails; alert response includes `lastCheckedAt`, `lastKnownPrice`, `notifiedAt`.
- `DELETE /api/me` (account deletion incl. wishlist, alerts, sessions) and `GET /api/me/export` (JSON of the user's data).
- Duplicate wishlist/alert detection returns 409 with a clear code.

### 5.4 Admin API — `/api/admin/*` (all require `role = admin`; `viewer` may call read-only GETs)

All list endpoints: `page`, `pageSize` (≤ 100), `sort`, `q`, plus resource filters. All write endpoints create an `AuditLog` row.

| Resource | Endpoints |
|----------|-----------|
| Overview | `GET /overview?range=24h\|7d\|30d` → KPIs, time series, "needs attention" |
| Stores | `GET /stores`, `PATCH /stores/:site` (enabled, label, color, timeoutMs, priority, affiliateTemplate), `POST /stores/:site/test` `{query}` → parsed results + timing + error |
| Scrapers | `GET /scrapers/health`, `GET /scrapers/failures?site=&from=&to=` |
| Featured | `GET/PUT /featured/:kind` (`price_drops`, `bestsellers`, `new`, `authors`, `chips`) — ordered items with optional start/end dates |
| Users | `GET /users`, `GET /users/:id`, `PATCH /users/:id` (role, disabled), `DELETE /users/:id`, `GET /users/:id/export`, `POST /users/:id/reveal-email` (audit-logged) |
| Alerts | `GET /alerts`, `PATCH /alerts/:id` (pause/resume), `DELETE /alerts/:id`, `POST /alerts/:id/test-email` |
| Cache | `GET /cache/stats`, `POST /cache/purge` `{ scope: "query\|store\|expired\|all", value? }` |
| Analytics | `GET /analytics/queries?range=`, `/analytics/zero-results`, `/analytics/clickouts`, `/analytics/funnel` |
| Newsletter | `GET /newsletter/subscribers`, `GET /newsletter/export.csv`, `GET /newsletter/digest-preview` |
| Audit | `GET /audit-log` (read-only) |
| Settings | `GET/PATCH /settings` (feature flags, maintenance message, affiliate config; secrets returned masked) |

Admin responses never include password hashes, session tokens, or raw secrets. Emails are masked unless `reveal-email` is used.

---

## 6. Data Model Changes (Prisma, additive migrations)

```prisma
enum Role { USER VIEWER ADMIN }

model User {            // existing; add:
  role        Role     @default(USER)
  disabledAt  DateTime?
  lastActiveAt DateTime?
}

model Store {           // registry replaces hardcoded config
  site         String  @id            // "rokomari"
  label        String
  color        String                 // hex, validated
  enabled      Boolean @default(true)
  timeoutMs    Int     @default(5000)
  priority     Int     @default(0)
  affiliateTemplate String?           // e.g. "{url}?ref={token}"; token from env/secret, never stored in plaintext in responses
  updatedAt    DateTime @updatedAt
}

model Book {            // canonical book
  id        String @id @default(cuid())
  isbn13    String? @unique
  title     String
  titleNorm String                    // normalized for matching/search
  author    String?
  authorNorm String?
  @@index([titleNorm])
  @@index([authorNorm])
}

model Listing {         // one per store product
  id        String @id @default(cuid())
  bookId    String?
  book      Book?   @relation(fields: [bookId], references: [id])
  site      String
  url       String
  title     String
  publisher String?
  image     String?
  price     Int?                      // BDT, null = unknown
  previousPrice Int?
  inStock   Boolean?
  lastSeenAt DateTime
  @@unique([site, url])
  @@index([bookId])
}

model PriceSnapshot {   // written when a listing's price changes (not every scrape)
  id        String @id @default(cuid())
  listingId String
  price     Int
  seenAt    DateTime @default(now())
  @@index([listingId, seenAt])
}

model SearchLog {       // privacy-safe
  id        String @id @default(cuid())
  queryNorm String
  resultCount Int
  cached    Boolean
  sessionHash String?                 // salted daily hash of IP+UA; no raw IP
  createdAt DateTime @default(now())
  @@index([createdAt])
  @@index([queryNorm])
}

model ClickOut {
  id        String @id @default(cuid())
  listingId String
  site      String
  userId    String?
  createdAt DateTime @default(now())
  @@index([createdAt])
  @@index([site, createdAt])
}

model ScraperRun {      // sampled/aggregated; keep 30 days
  id String @id @default(cuid())
  site String
  ok Boolean
  durationMs Int
  errorType String?                   // TIMEOUT | HTTP_4XX | HTTP_5XX | PARSE | EMPTY | UNKNOWN
  errorMessage String?
  query String?
  createdAt DateTime @default(now())
  @@index([site, createdAt])
}

model FeaturedItem {
  id String @id @default(cuid())
  kind String                         // price_drops | bestsellers | new | authors | chips
  position Int
  payload Json                        // listingId / author name / chip text
  startsAt DateTime?
  endsAt DateTime?
  @@index([kind, position])
}

model NewsletterSubscriber {
  id String @id @default(cuid())
  email String @unique
  status String                       // PENDING | CONFIRMED | UNSUBSCRIBED
  token String @unique
  confirmedAt DateTime?
  createdAt DateTime @default(now())
}

model AuditLog {
  id String @id @default(cuid())
  actorId String
  action String
  target String
  summary String?
  requestId String?
  createdAt DateTime @default(now())
  @@index([createdAt])
}

model Setting { key String @id; value Json; updatedAt DateTime @updatedAt }
```

- Existing `SearchCache` stays; it caches per-store raw results keyed by normalized query.
- **Retention:** `SearchLog` 90 days, `ScraperRun` 30 days, `ClickOut` 13 months (aggregates kept), `PriceSnapshot` indefinitely (compact), `AuditLog` 24 months.
- Migrations are reversible, tested on a copy of production data, and deployed before code that uses them.

---

## 7. Scraping, Matching & Data Quality

**Scraper contract (all nine stores)**
```ts
interface Scraper {
  site: string;
  search(query: string, opts: { signal: AbortSignal }): Promise<RawListing[]>;
}
// RawListing → normalized: { title, author?, publisher?, isbn?, price?, previousPrice?, inStock?, image?, url }
```
- One TypeScript implementation per store (remove duplicate JS variants); a shared `normalize()` converts prices ("৳ 1,250" / Bangla digits → integer BDT), trims titles, resolves absolute URLs, and sets `inStock` when the page exposes it.
- Timeouts via `AbortController` using `Store.timeoutMs`; max 2 attempts with jitter for network errors only (not parse errors).
- **Per-store circuit breaker:** open after 5 consecutive failures; skip for 5 minutes, then one probe request (half-open). State is exposed in `/api/stores/status` and admin scrapers page.
- **Politeness:** identify with a clear `User-Agent` including a contact URL, limit concurrent requests per store, honor reasonable request rates, and cache aggressively. Obtain written permission or an official feed where possible and record it in the store registry notes.
- **Fixtures & tests:** saved HTML/JSON samples per store with snapshot tests for parsing; a scheduled "canary" search per store (daily) that raises an alert when parsing returns zero results unexpectedly.

**Matching & grouping**
1. If listings share an ISBN-13 → same `Book`.
2. Otherwise match on `titleNorm + authorNorm` (lowercase, strip punctuation/diacritics, normalize Bangla/English digits, collapse whitespace). Low-confidence matches (same title, different publisher) are **not** merged automatically; they surface as separate groups with an "editions" hint.
3. Admin can later add manual merge/split (P2).
4. ISBN extraction: from structured data (JSON-LD, meta tags) or product spec tables; validate with the ISBN-13 checksum.

**Data rules:** price ≤ 0 or non-numeric ⇒ stored as `null` (never 0); `previousPrice` must be > `price` to produce a discount; discount recomputed server-side for consistency.

---

## 8. Alerts, Jobs & Email

- Alert job (every 6 h) groups active alerts by normalized query + store to avoid duplicate scraping; reuses fresh cache when available.
- Per-alert state: `notifiedAt`, `cooldownHours`, optional `rearm`. An alert fires when any matching listing price ≤ target and is in stock (or stock unknown).
- Emails: HTML + text parts, book title/store/price/links through `/api/out/:id`, **pause/unsubscribe link** (signed token), plain footer with business identity. Send failures are recorded and retried (exponential backoff, max 5; dead-letter queue visible in admin).
- Newsletter weekly digest job (Mondays): built from Featured + top verified price drops; only `CONFIRMED` subscribers; per-send batching and unsubscribe header.
- Other jobs: daily cache cleanup (existing), daily `SearchLog`/`ScraperRun` retention cleanup, hourly stats/trending precompute into Redis, per-5-minute store-status refresh.
- All jobs are idempotent and safe to run twice.

---

## 9. Authentication, Authorization & Security

- **Roles:** `USER`, `VIEWER`, `ADMIN`. Middleware `requireRole(...roles)` on `/api/admin/*`. Session must belong to a non-disabled user.
- **Admin bootstrap:** `ADMIN_EMAILS` env allow-list promotes a verified email to `ADMIN` on first sign-in, or a CLI seed script (`pnpm admin:grant <email>`). No public endpoint can grant roles. Role changes are audit-logged; an admin cannot demote or delete the last remaining admin.
- **Sessions & CSRF:** cookie sessions use `HttpOnly`, `Secure`, `SameSite=Lax` (or `None` only if the API is on a different site, with strict Origin allow-list checks on state-changing requests).
- **CORS:** explicit allow-list of frontend origins; credentials only for them.
- **Input validation:** Zod on every route (query, params, body); max lengths (query ≤ 120 chars); reject control characters.
- **Headers:** `helmet`, `X-Content-Type-Options`, strict `Content-Security-Policy` on API docs pages if any, HSTS in production.
- **Rate limits** (Redis-backed, sliding window): search 10/min/IP (existing); suggest 60/min/IP; newsletter 5/hour/IP; auth endpoints 10/min/IP; admin 120/min/user.
- **Open-redirect protection** on `/api/out/:id` (target must match the store allow-list).
- **Email verification** required before alerts can be created; **password reset** flow; optional TOTP/2FA for admins is a recommended P2 hardening.
- **Secrets** only in environment/secret manager; never logged; affiliate tokens masked in admin responses.
- **Privacy:** no raw IP storage in analytics (salted daily hash); `SearchLog` excludes user ids; honor deletion/export requests (§5.3); document the policy at `/privacy`.
- **Dependency hygiene:** lockfile, automated vulnerability audit in CI.

---

## 10. Performance & Reliability

| Target | Value |
|--------|-------|
| Cached search, p95 | ≤ 300 ms |
| Uncached search, p95 | ≤ 6.5 s (5 s scraper timeout + processing); always returns partial results rather than failing |
| Public aggregates (`/stats`, `/trending`, …) | ≤ 100 ms from Redis |
| Availability (API) | 99.5% monthly (excluding upstream store outages) |
| Alert job | completes within 15 minutes; failures retried |

- **Caching tiers:** Redis (hot queries, aggregates) → PostgreSQL cache (24 h). Add stale-while-revalidate for popular queries (serve cached, refresh in the background).
- **Indexes** for every new lookup (see §6); `EXPLAIN` the top queries before release.
- **Graceful shutdown:** stop accepting requests, drain in-flight scrapes, close queues and DB.
- **Backpressure:** global limit on concurrent outbound scrapes; queue overflow returns cached/partial data.
- **Config:** typed env validation at startup (fail fast with a clear message).
- **Backups:** automated daily DB backups with a tested restore.

---

## 11. Observability & Testing

- Structured logs (pino) with `requestId`; log level via env; no PII in logs.
- Metrics: request rate/latency/error by route, scraper success/latency by store, cache hit rate, queue depth/age, email send/failure counts. Error tracking (e.g. Sentry) with PII scrubbing.
- Alerts to the operator when: any store's success rate < 70% over 1 h, queue age > 30 min, email failure rate > 10%, DB/Redis readiness fails.
- **Tests:** unit (normalizers, matching, price parsing, ISBN checksum), integration (search endpoint with mocked scrapers, filters+pagination correctness, admin RBAC: non-admin → 403 on every admin route, audit entries created), contract tests for response shapes in §5.1, job tests (idempotency, cooldown). CI runs lint, typecheck, tests, and migration check.

---

## 12. Rollout Plan

Phases are ordered by dependency; each is independently releasable. Size: S (days), M (≈1–2 weeks), L (several weeks) for one developer.

| Phase | Content | Unblocks (frontend) | Size |
|-------|---------|--------------------|------|
| **A — Contract & roles** | `errors[]` + `Retry-After`, Zod validation, unified error shape, `Role` + `requireRole`, admin bootstrap, `AuditLog`, `/api/meta`, `/health` | Failed-store banner, admin guard | M |
| **B — Tracking** | `SearchLog`, `ClickOut`, `/api/out/:id`, listing ids in results | Click-out links, analytics | M |
| **C — Public aggregates** | `/stats`, `/trending` (computed), `/popular-searches`, `/authors/popular`, `/stores/status`, `ScraperRun` + circuit breaker | Live stats, home P1 sections | M |
| **D — Admin API** | All §5.4 endpoints (stores registry first), settings, cache tools | Admin dashboard | L |
| **E — Search v2** | Server-side filters, `facets`, `inStock`, ISBN extraction, `Book`/`Listing`, `groups[]`, `relevance` sort | Correct filters/pagination, grouping | L |
| **F — Price history** | `PriceSnapshot`, history endpoint, smarter alerts | Sparkline/history | M |
| **G — Email & newsletter** | Newsletter double opt-in + digest, alert email improvements, unsubscribe links, DLQ | Newsletter section | M |
| **H — Hardening** | Observability, load test, backups restore drill, optional admin 2FA, suggest endpoint | Autocomplete, release confidence | M |

Release practice: feature flags in `Setting` (exposed through `/api/meta`), migrations before code, canary deploy, rollback plan per phase.

---

## 13. Acceptance Criteria (overall)

1. Existing frontend continues to work against the new API with no changes (backward compatibility test).
2. With `priceMin/priceMax/minDiscount/inStock`, `total` and `totalPages` match the filtered set across all pages.
3. A non-admin or signed-out request to **any** `/api/admin/*` route returns 401/403 and no data (automated test enumerates all routes).
4. Every admin write creates an audit entry; the last admin cannot be removed.
5. `/api/out/:id` only redirects to allow-listed store hosts and records one click-out.
6. If one scraper fails or its circuit is open, search still returns other stores' results with `errors[]` populated within the timeout.
7. Public aggregate endpoints respond from cache in ≤ 100 ms p95.
8. Alerts do not re-send within the cooldown; emails include unsubscribe/pause links; failed sends are retried and visible to admins.
9. No raw IPs or user ids are stored in `SearchLog`; deletion/export endpoints work end to end.
10. CI passes lint, typecheck, tests, and migration checks; a restore from backup has been tested.

---

## 14. Risks & Open Questions

| Item | Notes / Decision needed |
|------|-------------------------|
| **Legal/ToS of scraping** | Review each store's terms; seek permission or feeds; keep stored data to prices/titles/links; honor takedown requests quickly. Highest business risk. |
| **Affiliate programs** | Which stores offer programs and what are the terms? Where do tokens live (env vs encrypted setting)? |
| **ISBN availability** | If stores rarely expose ISBN, grouping stays heuristic; consider a manual merge tool (P2). |
| **Infrastructure cost** | Redis and background jobs add cost; measure before scaling scrape frequency. |
| **Storage growth** | Price snapshots only on change; confirm retention fits the database plan. |
| **Admin MFA** | Recommended before multiple admins exist. |
| **Email domain reputation** | Configure SPF/DKIM/DMARC for the sending domain before launching the newsletter. |
| **Trending quality** | Computed trending may be noisy at low traffic; rely on curated items initially. |
