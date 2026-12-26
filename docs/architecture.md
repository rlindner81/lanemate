# Lanemate — Technical Architecture

> **Persona:** Senior Web-App Developer
> **Document Purpose:** Pragmatic, opinionated engineering blueprint for **Lanemate**, designed for maintainability, zero-cost personal hosting, offline-capable poolside UX, and clean execution by future AI coding agents.
> **Companion Docs:** [Product Vision](./product-vision.md) · [Design Guideline](./design-guideline.md)

---

## 1. Architectural Philosophy

Lanemate is a **personal, low-traffic, high-reliability PWA** serving 2 primary users (and cleanly supporting private Lanes of up to ~6 users). The architecture optimizes for:
- **Zero operational overhead:** Serverless + managed Postgres/Auth/Storage on generous free tiers.
- **Offline-resilient mobile UX:** Indoor *Hallenbäder* have notoriously bad cellular reception. Logging must never fail because of a dead zone.
- **End-to-end TypeScript safety:** Shared schemas and types from Postgres to UI so AI agents and humans catch regressions at compile time.
- **Simple, boring, battle-tested primitives:** No microservices, no message queues, no GraphQL, no custom auth crypto.

---

## 2. Recommended Tech Stack

| Layer | Choice | Rationale |
| :--- | :--- | :--- |
| **Framework** | **Next.js 15+ (App Router) + React 19 + TypeScript** | Full-stack monolith (UI + Server Actions + Route Handlers), great PWA support, universally understood by AI agents. |
| **Styling** | **Tailwind CSS v4** + CSS Custom Properties | Maps 1:1 to design tokens in `design-guideline.md`; zero runtime CSS overhead. |
| **Database** | **Supabase (PostgreSQL 16)** | Managed Postgres with Row Level Security (RLS), Realtime, Auth, and Storage in one free-tier project. |
| **ORM / Schema** | **Drizzle ORM** + `drizzle-kit` | Schema-as-code in TypeScript, clean SQL migrations, strict static typing, zero heavy runtime engine. |
| **Authentication** | **Supabase Auth (Magic Link / OTP)** | Passwordless, effortless on mobile; no OAuth app review headaches. |
| **Media Storage** | **Supabase Storage** (private bucket + signed URLs) | Stores compressed poolside photos securely scoped to Lane members. |
| **PWA & Offline** | **Serwist** (Service Worker) + **IndexedDB (`idb-keyval`)** | App-shell caching, installable Home Screen PWA, offline mutation queue for Swim logs. |
| **Push Notifications** | **Web Push API (`web-push` + VAPID)** | Native iOS (16.4+ installed PWA) and Android push notifications with zero third-party SaaS cost. |
| **Weather Data** | **Open-Meteo API** | Free, open-source, no API key required, fast global coverage for Germany & Cyprus. |
| **Validation** | **Zod** | Single source of truth for form validation, Server Action inputs, and API contracts. |
| **Hosting & CI** | **Vercel** + GitHub Actions | Zero-config Next.js deployment, preview URLs, automated typecheck/lint/test on PRs. |

---

## 3. High-Level System Architecture

```mermaid
flowchart TB
    subgraph Client["Mobile / Desktop PWA (Next.js Client)"]
        UI["React UI + Tailwind Tokens"]
        SW["Serwist Service Worker (Cache + Push)"]
        IDB["IndexedDB Offline Swim Queue"]
    end

    subgraph Server["Next.js App Router (Vercel)"]
        SA["Server Actions & Route Handlers"]
        Push["Web Push Dispatcher (VAPID)"]
        Weather["Weather Proxy / Cache (Open-Meteo)"]
    end

    subgraph Data["Supabase Platform"]
        Auth["Supabase Auth (Magic Link)"]
        DB[("PostgreSQL + RLS")]
        RT["Supabase Realtime"]
        Storage["Supabase Storage (Swim Photos)"]
    end

    UI <--> SW
    UI <--> IDB
    UI -->|"Mutations / Queries"| SA
    UI <-->|"Live Feed & Splashes"| RT
    UI -->|"Direct Upload (Signed URL)"| Storage

    SA --> Auth
    SA --> DB
    SA --> Weather
    SA --> Push
    Push -->|"Push Event"| SW
    Weather -->|"HTTPS"| OM["Open-Meteo API"]
```

---

## 4. Data Model & PostgreSQL Schema

All tables live in the `public` schema, use `uuid` primary keys (`gen_random_uuid()`), store timestamps in `timestamptz` (UTC), and enforce strict **Row Level Security (RLS)** so users can only access data belonging to Lanes they are members of.

### Entity Relationship Overview

```mermaid
erDiagram
    profiles ||--o{ lane_members : joins
    lanes ||--o{ lane_members : has
    lanes ||--o{ lane_invites : issues
    lanes ||--o{ pools : owns
    lanes ||--o{ swims : contains
    lanes ||--o{ splashes : broadcasts
    lanes ||--o{ challenges : runs
    profiles ||--o{ swims : logs
    pools ||--o{ swims : hosts
    swims ||--o{ swim_reactions : receives
    swims ||--o{ swim_comments : has
    profiles ||--o{ push_subscriptions : registers
```

### Core Tables

1. **`profiles`** (1:1 with `auth.users`)
   - `id` (`uuid`, PK, FK → `auth.users.id`)
   - `display_name` (`text`, not null)
   - `avatar_url` (`text`, nullable)
   - `home_city` (`text`, not null — e.g., `"Munich"`, `"Limassol"`)
   - `country_code` (`text`, not null — e.g., `"DE"`, `"CY"`)
   - `home_lat` (`double precision`, nullable)
   - `home_lng` (`double precision`, nullable)
   - `timezone` (`text`, not null — IANA, e.g., `"Europe/Berlin"`, `"Asia/Nicosia"`)
   - `weekly_target_swims` (`integer`, default `1`)
   - `quiet_hours_start` (`smallint`, nullable — 0–23 local hour, e.g., `22`)
   - `quiet_hours_end` (`smallint`, nullable — 0–23 local hour, e.g., `7`)
   - `created_at` (`timestamptz`, default `now()`)

2. **`lanes`**
   - `id` (`uuid`, PK)
   - `name` (`text`, not null — e.g., `"Germany ↔ Cyprus"`)
   - `created_by` (`uuid`, FK → `profiles.id`)
   - `active_crossing_id` (`text`, default `'germany_to_cyprus'`)
   - `created_at` (`timestamptz`)

3. **`lane_members`**
   - `lane_id` (`uuid`, FK → `lanes.id`, on delete cascade)
   - `user_id` (`uuid`, FK → `profiles.id`, on delete cascade)
   - `role` (`text`, enum `'owner' | 'member'`)
   - `accent_key` (`text`, enum `'pool' | 'sun'` — visual identity token per swimmer)
   - `joined_at` (`timestamptz`)
   - *Primary Key:* `(lane_id, user_id)`

4. **`lane_invites`**
   - `id` (`uuid`, PK)
   - `lane_id` (`uuid`, FK → `lanes.id`)
   - `token` (`text`, unique, not null — 32-byte URL-safe random string)
   - `created_by` (`uuid`, FK → `profiles.id`)
   - `expires_at` (`timestamptz`, not null)
   - `redeemed_by` (`uuid`, nullable, FK → `profiles.id`)

5. **`pools`**
   - `id` (`uuid`, PK)
   - `lane_id` (`uuid`, FK → `lanes.id`)
   - `created_by` (`uuid`, FK → `profiles.id`)
   - `name` (`text`, not null — e.g., `"Nordbad"`, `"Limassol Olympic Pool"`)
   - `city` (`text`, not null)
   - `pool_type` (`text`, enum `'outdoor_pool' | 'indoor_pool' | 'open_water'`)
   - `length_meters` (`integer`, nullable — `25`, `50`, or `null` for open water)
   - `lat` (`double precision`, nullable)
   - `lng` (`double precision`, nullable)
   - `notes` (`text`, nullable)
   - `created_at` (`timestamptz`)

6. **`swims`**
   - `id` (`uuid`, PK)
   - `client_id` (`uuid`, unique, nullable — idempotency key for offline queue sync)
   - `lane_id` (`uuid`, FK → `lanes.id`, indexed)
   - `user_id` (`uuid`, FK → `profiles.id`, indexed)
   - `pool_id` (`uuid`, nullable, FK → `pools.id`, on delete set null)
   - `swam_at` (`timestamptz`, not null — defaults to `now()`, editable for backfilling)
   - `distance_meters` (`integer`, not null, check `> 0 and <= 50000`)
   - `lanes_count` (`integer`, nullable)
   - `duration_minutes` (`integer`, nullable, check `> 0 and <= 600`)
   - `water_temp_c` (`numeric(3,1)`, nullable)
   - `air_temp_c` (`numeric(3,1)`, nullable — auto-snapshotted)
   - `weather_code` (`integer`, nullable — WMO weather code from Open-Meteo)
   - `vibe` (`text`, nullable — enum `'smooth' | 'tough' | 'freezing' | 'sun_drenched' | 'fast' | 'meditative'`)
   - `note` (`text`, nullable — max 280 chars)
   - `photo_path` (`text`, nullable — Supabase Storage path)
   - `created_at` (`timestamptz`, default `now()`)

7. **`swim_reactions`**
   - `swim_id` (`uuid`, FK → `swims.id`, on delete cascade)
   - `user_id` (`uuid`, FK → `profiles.id`, on delete cascade)
   - `emoji` (`text`, not null — constrained to curated set: `🏊`, `🥶`, `☀️`, `🍟`, `🌊`, `🔥`)
   - `created_at` (`timestamptz`)
   - *Primary Key:* `(swim_id, user_id, emoji)`

8. **`swim_comments`**
   - `id` (`uuid`, PK)
   - `swim_id` (`uuid`, FK → `swims.id`, on delete cascade)
   - `user_id` (`uuid`, FK → `profiles.id`)
   - `body` (`text`, not null — max 500 chars)
   - `created_at` (`timestamptz`)

9. **`splashes`**
   - `id` (`uuid`, PK)
   - `lane_id` (`uuid`, FK → `lanes.id`, indexed)
   - `user_id` (`uuid`, FK → `profiles.id`)
   - `preset_key` (`text`, nullable — `'heading_out' | 'your_turn' | 'pool_check' | 'custom'`)
   - `message` (`text`, not null — max 80 chars)
   - `expires_at` (`timestamptz`, not null — default `now() + interval '12 hours'`)
   - `created_at` (`timestamptz`, default `now()`)

10. **`challenges`**
    - `id` (`uuid`, PK)
    - `lane_id` (`uuid`, FK → `lanes.id`, indexed)
    - `created_by` (`uuid`, FK → `profiles.id`)
    - `title` (`text`, not null)
    - `mode` (`text`, enum `'coop' | 'duel'`)
    - `metric` (`text`, enum `'distance_meters' | 'swim_count'`)
    - `target_value` (`integer`, nullable — required for `'coop'`)
    - `starts_at` (`timestamptz`, not null)
    - `ends_at` (`timestamptz`, not null)
    - `created_at` (`timestamptz`)

11. **`wave_pauses`** (Supports guilt-free travel/illness pauses)
    - `id` (`uuid`, PK)
    - `lane_id` (`uuid`, FK → `lanes.id`)
    - `user_id` (`uuid`, FK → `profiles.id`)
    - `week_start` (`date`, not null — ISO Monday)
    - `reason` (`text`, nullable)

12. **`push_subscriptions`**
    - `id` (`uuid`, PK)
    - `user_id` (`uuid`, FK → `profiles.id`, on delete cascade)
    - `endpoint` (`text`, unique, not null)
    - `p256dh` (`text`, not null)
    - `auth` (`text`, not null)
    - `user_agent` (`text`, nullable)
    - `created_at` (`timestamptz`)

### Key Indexes
- `swims (lane_id, swam_at DESC)` — fast paginated postcard feed.
- `swims (lane_id, user_id, swam_at DESC)` — fast Wave & Challenge aggregation.
- `splashes (lane_id, expires_at DESC)` — active splash bar lookup.

---

## 5. Offline-First & PWA Architecture

Poolside reliability is a core architectural requirement:

1. **App Shell Caching (Serwist):** Static assets, fonts, and core routes are precached so the app launches instantaneously even on airplane mode or weak *Hallenbad* LTE.
2. **Idempotent Offline Swim Queue:**
   - When the user submits a Swim, the client generates a UUID `client_id`.
   - If `navigator.onLine` is false (or the Server Action times out), the payload (and optional compressed image Blob) is persisted in IndexedDB under `pending_swims`.
   - The UI immediately renders the Swim card with a subtle `"Pending sync"` badge.
   - On `window.addEventListener('online')` or app focus, a sync manager flushes `pending_swims` sequentially.
   - The server performs an `INSERT ... ON CONFLICT (client_id) DO NOTHING` so retries never create duplicate swims.
3. **Client-Side Image Compression:** Before upload, poolside photos are resized client-side via `<canvas>` / `createImageBitmap` to max `1600px` longest edge and WebP/JPEG (~150–300 KB) to keep uploads fast on spotty cellular connections and stay well within free storage limits.
4. **iOS PWA Considerations:**
   - Include proper `manifest.webmanifest`, `apple-touch-icon`, and `viewport-fit=cover` with `env(safe-area-inset-bottom)` handling.
   - Guide iOS users with a lightweight, dismissible "Add to Home Screen to enable Splash notifications" banner (iOS only supports Web Push in installed standalone PWAs).

---

## 6. Key Subsystems & Flows

### 6.1 Weather Enrichment (Open-Meteo)
- **Live Header Weather:** Next.js Route Handler `GET /api/weather?lat=...&lng=...` fetches current temperature and WMO weather code from Open-Meteo, cached with `next: { revalidate: 1800 }` (30 minutes) so it is instant and respectful of the upstream API.
- **Swim Snapshot:** When logging a swim at a Pool with `lat/lng` (or falling back to the Swimmer's home coordinates), the server fetches and stores `air_temp_c` and `weather_code` directly on the `swims` row so historical postcards remain accurate forever.

### 6.2 Web Push Notifications & Quiet Hours
- Triggered asynchronously (via `after()` in Next.js 15+ so the user's mutation response stays fast) on:
  - New Swim logged in Lane
  - New Splash sent in Lane
  - New Comment on your Swim
- **Quiet Hours Check:** Before dispatching a push to a recipient, convert `now()` to the recipient's IANA `timezone` (`Intl.DateTimeFormat`). If the local hour falls inside `[quiet_hours_start, quiet_hours_end)`, skip the push (the activity still appears in-app when they open it).
- Clean up stale subscriptions automatically when `web-push` returns HTTP `404` or `410`.

### 6.3 Crossing & Wave Calculation
- **Crossing:** Pure domain function `computeCrossingProgress(totalMeters, milestones)` in `src/domain/crossing.ts`. Milestones are defined as a versioned static config array so adding new crossings requires no DB migration.
- **Wave:** Pure domain function `computeWeeklyWave(swims, pauses, members, now)` using ISO week boundaries (Monday–Sunday) in each Swimmer's respective timezone. Fully unit-tested with edge cases (DST transitions, Germany vs. Cyprus midnight boundary, paused weeks).

### 6.4 Realtime Updates
- Subscribe to Supabase Realtime Postgres Changes filtered by `lane_id` for `swims`, `splashes`, and `swim_reactions`.
- When Paolo logs a swim or sends a Splash while the app is open, the feed updates live without manual refresh.

---

## 7. Security & Privacy Model

1. **Row Level Security (RLS) Everywhere:**
   - Helper SQL function `public.is_lane_member(target_lane_id uuid)` checks `EXISTS (SELECT 1 FROM lane_members WHERE lane_id = target_lane_id AND user_id = auth.uid())`.
   - Every table enforces `is_lane_member(lane_id)` on `SELECT`, `INSERT`, `UPDATE`, `DELETE`.
   - Mutations on user-owned records (`swims`, `swim_comments`) additionally require `user_id = auth.uid()`.
2. **Private Photo Storage:**
   - Bucket `swim-photos` is **private**.
   - Object keys follow `{lane_id}/{swim_id}.webp`.
   - Storage policies enforce `is_lane_member((storage.foldername(name))[1]::uuid)`.
   - Images are rendered via short-lived signed URLs (1 hour) generated server-side.
3. **Input Validation:** Every Server Action validates input with Zod schemas before touching the database.

---

## 8. Recommended Project Structure

```text
lanemate/
├── docs/
│   ├── product-vision.md
│   ├── architecture.md
│   └── design-guideline.md
├── public/
│   ├── icons/                 # PWA icons (192, 512, maskable, apple-touch)
│   └── manifest.webmanifest
├── src/
│   ├── app/
│   │   ├── (auth)/            # /login, /auth/callback, /invite/[token]
│   │   ├── (app)/             # Authenticated PWA shell (bottom nav + FAB)
│   │   │   ├── page.tsx       # Home: Lane Header, Crossing strip, Splashes, Feed
│   │   │   ├── challenges/    # Crossing detail, Wave, Active & Past Challenges
│   │   │   ├── pools/         # Poolbook (Germany & Cyprus spots)
│   │   │   └── settings/      # Profile, quiet hours, notifications, invite link
│   │   ├── api/
│   │   │   ├── weather/       # Cached Open-Meteo proxy
│   │   │   └── push/          # Push subscription registration
│   │   ├── layout.tsx
│   │   └── sw.ts              # Serwist service worker entry
│   ├── components/
│   │   ├── ui/                # Design-system primitives (Button, Sheet, Chip, Card)
│   │   ├── lane/              # DualLocationHeader, SplashBar, SwimPostcard
│   │   ├── logger/            # QuickLogSheet, DistanceStepper, PhotoPicker
│   │   └── progress/          # CrossingTrack, WaveBadge, ChallengeCard
│   ├── domain/                # Pure, framework-free business logic (unit-tested)
│   │   ├── crossing.ts
│   │   ├── wave.ts
│   │   ├── pace.ts
│   │   └── weather.ts         # WMO code → label & icon mapping
│   ├── db/
│   │   ├── schema.ts          # Drizzle schema definitions
│   │   ├── index.ts           # DB client
│   │   └── migrations/        # Generated SQL + RLS migration files
│   ├── actions/               # Next.js Server Actions (swims, splashes, pools, challenges)
│   └── lib/
│       ├── supabase/          # Server & browser Supabase clients
│       ├── offline-queue.ts   # IndexedDB sync manager
│       └── push.ts            # web-push helper + quiet hours filter
├── drizzle.config.ts
├── next.config.ts
└── package.json
```

---

## 9. Testing & Quality Strategy

- **Unit Tests (Vitest):** 100% coverage target on `src/domain/*` (Crossing milestones, Wave week-boundary math across `Europe/Berlin` and `Asia/Nicosia`, pace formatting, quiet-hours logic).
- **Integration / RLS Tests:** SQL verification script confirming User C (non-member) cannot read or insert into Lane A's swims, pools, or photos.
- **End-to-End Smoke Tests (Playwright):** Critical flows—Magic Link login (mocked), 15-second Swim logging, offline queue + reconnect sync, Splash creation, and Challenge creation.
- **CI Gate:** `tsc --noEmit && eslint && vitest run && next build` must pass on every commit.

---

## 10. Implementation Guidelines for Future AI Agents

When implementing features in this codebase, AI agents MUST adhere to these invariants:
1. **Keep `src/domain/` pure:** No React, Next.js, or Supabase imports inside `src/domain/`. All date/distance/streak logic belongs here and must have unit tests.
2. **Never bypass RLS:** Application queries should respect authenticated user context; only use the Supabase service-role key inside tightly scoped server routines (e.g., invite token redemption or push dispatch) after explicit authorization checks.
3. **Preserve offline idempotency:** Every swim creation path must accept and persist `client_id`.
4. **Use Server Actions for mutations, Server Components for initial reads:** Keep client bundles lean; reserve Client Components for interactive sheets, optimistic UI, and Realtime listeners.
5. **Respect design tokens:** Never hardcode hex colors or ad-hoc spacing in components; consume the CSS variables and Tailwind theme tokens specified in [Design Guideline](./design-guideline.md).
