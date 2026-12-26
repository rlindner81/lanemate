# Lanemate — Technical Architecture

> **Persona:** Senior Web-App Developer
> **Document Purpose:** Pragmatic, opinionated engineering blueprint for **Lanemate** on **SvelteKit + Google Cloud**, designed for $0/month personal hosting, year-round reliability (no database pausing), offline-capable poolside UX, and clean execution by future AI coding agents.
> **Companion Docs:** [Product Vision](./product-vision.md) · [Design Guideline](./design-guideline.md)

---

## 1. Architectural Philosophy

Lanemate is a **personal, low-traffic, high-reliability PWA** serving 2 primary users (and cleanly supporting private Lanes of up to ~6 users). The architecture optimizes for:
- **$0/month always-free Google Cloud hosting:** Cloud Run + Cloud Firestore + Firebase Auth + Cloud Storage inside a single GCP project—with **no 7-day inactivity pausing** during quiet winter months.
- **Offline-resilient mobile UX:** Indoor *Hallenbäder* have notoriously bad cellular reception. SvelteKit's native Service Worker support plus Firestore's built-in offline persistence (and an IndexedDB photo queue) ensure logging never fails in a dead zone.
- **Lean mobile performance:** Svelte 5 compiles to minimal JavaScript, keeping poolside load times instantaneous on weak cellular connections.
- **End-to-end TypeScript safety:** Shared Zod schemas and strict TypeScript models across client, SvelteKit server endpoints, and Firestore documents.

---

## 2. Recommended Tech Stack

| Layer | Choice | Rationale |
| :--- | :--- | :--- |
| **Framework** | **SvelteKit 2 + Svelte 5 (Runes) + TypeScript** | Tiny client bundles, built-in `src/service-worker.ts`, clean Form Actions & `+server.ts` API routes, great DX for interactive UI. |
| **Adapter & Compute** | **`@sveltejs/adapter-node` on Google Cloud Run** | Always-free tier (2M requests/mo, 180k vCPU-s, 360k GiB-s). Single container serves UI + server endpoints (Web Push, weather proxy, invites). |
| **Styling** | **Tailwind CSS v4** + CSS Custom Properties | Maps 1:1 to design tokens in `design-guideline.md`; zero runtime CSS overhead. |
| **Database** | **Cloud Firestore (Native Mode)** | Always-free tier (50k reads / 20k writes per day), real-time listeners (`onSnapshot`), built-in offline cache, never pauses on inactivity. |
| **Authentication** | **Firebase Auth (Email Magic Link / Google)** | Free, passwordless mobile-friendly sign-in; verified server-side via `firebase-admin` session cookies. |
| **Media Storage** | **Cloud Storage for Firebase** | Free tier (5 GB storage) with Security Rules scoped strictly to Lane members. |
| **PWA & Offline** | **SvelteKit `$service-worker`** + **Firestore Offline Cache** + **`idb-keyval`** | Precaches app shell automatically; Firestore queues document writes offline; IndexedDB queues compressed photo blobs until online. |
| **Push Notifications** | **Web Push API (`web-push` + VAPID)** | Dispatched directly from SvelteKit server endpoints on Cloud Run; native iOS (16.4+ installed PWA) and Android support at $0 cost. |
| **Weather Data** | **Open-Meteo API** | Free, open-source, no API key required, fast global coverage for Germany & Cyprus. |
| **Validation** | **Zod** | Single source of truth for form validation, API payloads, and Firestore document parsing. |
| **CI/CD & Registry** | **GitHub Actions** + **GCP Artifact Registry** | Automated typecheck/test/build + Cloud Run deploy; Artifact Registry cleanup policy keeps storage well under the 0.5 GB free tier. |

---

## 3. High-Level System Architecture

```mermaid
flowchart TB
    subgraph Client["Mobile / Desktop PWA (SvelteKit Client)"]
        UI["Svelte 5 UI + Tailwind Tokens"]
        SW["SvelteKit Service Worker (Cache + Push)"]
        Offline["Firestore Offline Cache + IndexedDB Photo Queue"]
    end

    subgraph GCP["Google Cloud Platform (Single Project)"]
        subgraph CloudRun["Cloud Run (SvelteKit adapter-node)"]
            SSR["SSR Pages & Form Actions"]
            Push["Web Push Dispatcher (VAPID)"]
            Weather["Weather Proxy / Cache (Open-Meteo)"]
            Admin["Invite & Session Endpoints (firebase-admin)"]
        end

        Auth["Firebase Auth (Magic Link / Google)"]
        FS[("Cloud Firestore (Realtime + Security Rules)")]
        GCS["Cloud Storage (Swim Photos)"]
    end

    UI <--> SW
    UI <--> Offline
    UI <-->|"Realtime onSnapshot / Writes"| FS
    UI -->|"Auth Token"| Auth
    UI -->|"Direct Upload (Rules-Scoped)"| GCS
    UI -->|"API / Actions"| SSR

    Admin --> Auth
    Admin --> FS
    SSR --> Weather
    SSR --> Push
    Push -->|"Push Event"| SW
    Weather -->|"HTTPS"| OM["Open-Meteo API"]
```

---

## 4. Data Model & Firestore Collections

Firestore is structured around `lanes/{laneId}` as the primary tenancy boundary so Security Rules remain simple, fast, and auditable. All timestamps use Firestore `Timestamp` (UTC).

### Collection Hierarchy

```text
users/{userId}
  displayName: string
  avatarUrl: string | null
  homeCity: string                 # e.g., "Munich", "Limassol"
  countryCode: string              # e.g., "DE", "CY"
  homeLat: number | null
  homeLng: number | null
  timezone: string                 # IANA, e.g., "Europe/Berlin", "Asia/Nicosia"
  weeklyTargetSwims: number        # default 1
  quietHoursStart: number | null   # 0–23 local hour, e.g., 22
  quietHoursEnd: number | null     # 0–23 local hour, e.g., 7
  laneIds: string[]                # Lanes this user belongs to
  createdAt: Timestamp

  /pushSubscriptions/{subId}       # Private subcollection (owner + server admin only)
    endpoint: string
    p256dh: string
    auth: string
    userAgent: string | null
    createdAt: Timestamp

invites/{token}                    # Server-only (redeemed via Cloud Run + firebase-admin)
  laneId: string
  createdBy: string
  expiresAt: Timestamp
  redeemedBy: string | null

lanes/{laneId}
  name: string                     # e.g., "Germany ↔ Cyprus"
  createdBy: string
  memberIds: string[]              # Array of userIds (used directly by Security Rules)
  members: Record<string, {        # Denormalized summary for fast Lane Header rendering
    displayName: string
    homeCity: string
    countryCode: string
    homeLat: number | null
    homeLng: number | null
    timezone: string
    accentKey: 'pool' | 'sun'
    weeklyTargetSwims: number
    lastSwamAt: Timestamp | null
  }>
  activeCrossingId: string         # default "germany_to_cyprus"
  createdAt: Timestamp

  /pools/{poolId}
    name: string                   # e.g., "Nordbad", "Limassol Olympic Pool"
    city: string
    poolType: 'outdoor_pool' | 'indoor_pool' | 'open_water'
    lengthMeters: number | null    # 25, 50, or null for open water
    lat: number | null
    lng: number | null
    notes: string | null
    createdBy: string
    createdAt: Timestamp

  /swims/{swimId}                  # swimId generated client-side (UUID) for offline idempotency
    userId: string
    poolId: string | null
    poolNameSnapshot: string | null
    citySnapshot: string | null
    swamAt: Timestamp
    distanceMeters: number         # 1..50000
    lanesCount: number | null
    durationMinutes: number | null # 1..600
    waterTempC: number | null
    airTempC: number | null        # Auto-snapshotted from Open-Meteo
    weatherCode: number | null     # WMO weather code
    vibe: 'smooth' | 'tough' | 'freezing' | 'sun_drenched' | 'fast' | 'meditative' | null
    note: string | null            # max 280 chars
    photoPath: string | null       # Cloud Storage path: lanes/{laneId}/swims/{swimId}.webp
    reactions: Record<string, string[]>  # e.g. { "🏊": ["uid1"], "🍟": ["uid2"] }
    commentCount: number
    createdAt: Timestamp

    /comments/{commentId}
      userId: string
      body: string                 # max 500 chars
      createdAt: Timestamp

  /splashes/{splashId}
    userId: string
    presetKey: 'heading_out' | 'your_turn' | 'pool_check' | 'custom'
    message: string                # max 80 chars
    expiresAt: Timestamp           # default +12 hours
    createdAt: Timestamp

  /challenges/{challengeId}
    createdBy: string
    title: string
    mode: 'coop' | 'duel'
    metric: 'distance_meters' | 'swim_count'
    targetValue: number | null     # required for 'coop'
    startsAt: Timestamp
    endsAt: Timestamp
    createdAt: Timestamp

  /wavePauses/{pauseId}
    userId: string
    weekStart: string              # ISO Monday YYYY-MM-DD
    reason: string | null
    createdAt: Timestamp
```

### Composite Indexes (`firestore.indexes.json`)
- `swims`: `(swamAt DESC)` (automatic single-field index covers the main feed).
- `swims`: `(userId ASC, swamAt DESC)` (for per-swimmer Wave & stats queries).
- `splashes`: `(expiresAt DESC)` (for active Splash bar lookup).

---

## 5. Offline-First & PWA Architecture

Poolside reliability is a core architectural requirement:

1. **App Shell Caching (SvelteKit `$service-worker`):**
   - `src/service-worker.ts` precaches `build` and `files` from `$service-worker` so the app launches instantly even inside a concrete *Hallenbad* with zero signal.
2. **Firestore Offline Persistence:**
   - Enable `persistentLocalCache({ tabManager: persistentMultipleTabManager() })` on the Firestore client.
   - Swim documents use a client-generated UUID as `{swimId}`, guaranteeing idempotency across reconnects.
   - When offline, a newly logged Swim immediately renders in the feed via Firestore's local cache with `doc.metadata.hasPendingWrites` driving a subtle `"Saved poolside — will sync"` indicator.
3. **Offline Photo Queue & Client Compression:**
   - Before upload, poolside photos are resized client-side via `<canvas>` / `createImageBitmap` to max `1600px` longest edge and WebP/JPEG (~150–300 KB).
   - If offline, the compressed `Blob` is saved in IndexedDB (`idb-keyval`) keyed by `swimId` and uploaded to Cloud Storage automatically on `window.addEventListener('online')`, patching `photoPath` on the Swim document once uploaded.
4. **iOS PWA Considerations:**
   - Ship `static/manifest.webmanifest`, `apple-touch-icon.png`, and `viewport-fit=cover` with `env(safe-area-inset-bottom)`.
   - Show a lightweight, dismissible *"Add to Home Screen to enable Splash notifications"* prompt on iOS Safari (Web Push requires an installed Home Screen PWA on iOS 16.4+).

---

## 6. Key Subsystems & Flows

### 6.1 Weather Enrichment (Open-Meteo)
- **Live Header Weather:** SvelteKit endpoint `GET /api/weather?lat=...&lng=...` fetches current temperature and WMO weather code from Open-Meteo, cached in-memory on the Cloud Run instance + `Cache-Control: public, max-age=1800` (30 minutes).
- **Swim Snapshot:** When logging a Swim, the client (if online) requests the current weather snapshot from `/api/weather` and writes `airTempC` and `weatherCode` directly onto the Swim document so historical postcards remain accurate forever.

### 6.2 Web Push Notifications & Quiet Hours
- Client triggers `POST /api/notify` (authenticated via Firebase ID Token) after logging a Swim, sending a Splash, or posting a Comment.
- The Cloud Run endpoint verifies the caller is a member of `laneId`, fetches the other Lane members' `pushSubscriptions` and `quietHours` via `firebase-admin`, and checks each recipient's local hour using `Intl.DateTimeFormat` with their IANA `timezone`.
- If outside quiet hours, dispatches the payload via `web-push` (VAPID keys stored in **GCP Secret Manager** and mounted as Cloud Run environment variables).
- Automatically deletes stale subscription docs when `web-push` returns HTTP `404` or `410`.

### 6.3 Crossing & Wave Calculation
- **Crossing:** Pure domain function `computeCrossingProgress(totalMeters, milestones)` in `src/lib/domain/crossing.ts`. Milestones live in a versioned static config array so adding new crossings requires no database migration.
- **Wave:** Pure domain function `computeWeeklyWave(swims, pauses, members, now)` in `src/lib/domain/wave.ts` using ISO Monday–Sunday week boundaries in each Swimmer's respective timezone (`Europe/Berlin` vs. `Asia/Nicosia`).

---

## 7. Security & Privacy Model

1. **Firestore Security Rules (`firestore.rules`):**
   - Helper function `isLaneMember(laneId)` checks `request.auth != null && request.auth.uid in get(/databases/$(database)/documents/lanes/$(laneId)).data.memberIds`.
   - Every subcollection under `lanes/{laneId}/**` requires `isLaneMember(laneId)` for reads and writes.
   - Destructive/edit operations on `swims` and `comments` additionally enforce `resource.data.userId == request.auth.uid`.
   - `invites/{token}` denies all direct client reads/writes; invite creation and redemption happen exclusively through authenticated SvelteKit server endpoints using `firebase-admin`.
2. **Cloud Storage Security Rules (`storage.rules`):**
   - Path: `lanes/{laneId}/swims/{fileName}`.
   - Enforces `isLaneMember(laneId)` via Firestore cross-service rules (`firestore.get(...)`), content-type `image/*`, and max file size `2 MB`.
3. **Server Endpoint Auth:**
   - Every `/api/*` endpoint verifies the `Authorization: Bearer <Firebase ID Token>` header (or HTTP-only session cookie) via `firebase-admin/auth` before performing any action.

---

## 8. Recommended Project Structure

```text
lanemate/
├── docs/
│   ├── product-vision.md
│   ├── architecture.md
│   └── design-guideline.md
├── firebase/
│   ├── firestore.rules
│   ├── firestore.indexes.json
│   └── storage.rules
├── static/
│   ├── icons/                 # PWA icons (192, 512, maskable, apple-touch)
│   └── manifest.webmanifest
├── src/
│   ├── app.html
│   ├── app.css                # Tailwind v4 + CSS custom property design tokens
│   ├── service-worker.ts      # Native SvelteKit offline cache + Web Push handler
│   ├── routes/
│   │   ├── +layout.svelte     # Auth listener + PWA shell (bottom nav + FAB)
│   │   ├── +page.svelte       # Home: Lane Header, Crossing strip, Splashes, Feed
│   │   ├── login/+page.svelte
│   │   ├── invite/[token]/+page.svelte
│   │   ├── goals/+page.svelte # Crossing ladder, Weekly Wave, Challenges
│   │   ├── pools/+page.svelte # Poolbook (Germany & Cyprus spots)
│   │   ├── profile/+page.svelte # Preferences, quiet hours, notifications, invite
│   │   └── api/
│   │       ├── weather/+server.ts
│   │       ├── notify/+server.ts
│   │       └── invites/+server.ts
│   └── lib/
│       ├── domain/            # Pure, framework-free business logic (unit-tested)
│       │   ├── crossing.ts
│       │   ├── wave.ts
│       │   ├── pace.ts
│       │   ├── weather.ts     # WMO code → label & icon mapping
│       │   └── schemas.ts     # Shared Zod schemas
│       ├── firebase/
│       │   ├── client.ts      # Browser Firebase SDK (Auth, Firestore offline, Storage)
│       │   └── admin.server.ts # Server-only firebase-admin singleton
│       ├── offline/
│       │   └── photo-queue.ts # IndexedDB photo blob queue + compression
│       ├── server/
│       │   └── push.ts        # web-push helper + quiet hours filter
│       └── components/
│           ├── ui/            # Button, Sheet, Chip, Card primitives
│           ├── lane/          # DualLocationHeader, SplashBar, SwimPostcard
│           ├── logger/        # QuickLogSheet, DistanceStepper, PhotoPicker
│           └── progress/      # CrossingTrack, WaveBadge, ChallengeCard
├── Dockerfile                 # Multi-stage minimal Node 22 Alpine image for Cloud Run
├── svelte.config.js           # @sveltejs/adapter-node
├── vite.config.ts
└── package.json
```

---

## 9. Google Cloud Deployment & Cost Controls ($0/month Target)

1. **Cloud Run Service Configuration:**
   - Region: `europe-west3` (Frankfurt) or `europe-west1` (Belgium) — low latency for both Germany and Cyprus (`europe-west1` is also an Always-Free Tier eligible region, or `us-central1` if maximizing free tier; check current GCP Always-Free Cloud Run regions during setup).
   - `--min-instances=0`, `--max-instances=2`, `--memory=256Mi`, `--cpu=1`, `--cpu-throttling` (scale to zero when idle).
2. **Artifact Registry Hygiene:**
   - Configure an Artifact Registry cleanup policy to keep only the **2 most recent container images** so storage stays well below the 0.5 GB free tier.
3. **Secrets & Budget Guardrail:**
   - Store VAPID keys and Firebase Admin credentials in GCP Secret Manager (or Workload Identity / default Cloud Run service account so no JSON key file is even needed!).
   - Set a **$1/month GCP Billing Budget Alert** on the project as a safety net.
4. **CI/CD (GitHub Actions):**
   - On PR/push: `svelte-check && eslint && vitest run && npm run build`.
   - On merge to `main`: deploy Firestore/Storage rules via Firebase CLI, build container, push to Artifact Registry, and deploy to Cloud Run via Workload Identity Federation (no long-lived service account keys).

---

## 10. Testing & Quality Strategy

- **Unit Tests (Vitest):** 100% coverage target on `src/lib/domain/*` (Crossing milestones, Wave week-boundary math across `Europe/Berlin` and `Asia/Nicosia`, pace formatting, quiet-hours logic).
- **Security Rules Tests:** `@firebase/rules-unit-testing` with the Firestore & Storage Emulators confirming non-members cannot read or write another Lane's swims, pools, or photos.
- **End-to-End Smoke Tests (Playwright):** Critical flows against Firebase Emulators—sign-in, 15-second Swim logging, offline save + reconnect sync, Splash creation, and Challenge creation.

---

## 11. Implementation Guidelines for Future AI Agents

When implementing features in this codebase, AI agents MUST adhere to these invariants:
1. **Keep `src/lib/domain/` pure:** No Svelte, SvelteKit, or Firebase imports inside `src/lib/domain/`. All date/distance/wave/pace logic belongs here and must have Vitest unit tests.
2. **Use Svelte 5 Runes consistently:** Prefer `$state`, `$derived`, `$effect`, and `$props` over legacy Svelte 4 stores/exports.
3. **Enforce Security Rules as the primary gate:** Never rely on client-side checks alone; every collection and storage path must have explicit rules in `firebase/firestore.rules` and `firebase/storage.rules`.
4. **Preserve offline idempotency:** Always generate Swim IDs client-side (`crypto.randomUUID()`) so offline Firestore writes and photo uploads link cleanly without duplicates.
5. **Respect design tokens:** Never hardcode hex colors or ad-hoc spacing in components; consume the CSS variables and Tailwind theme tokens specified in [Design Guideline](./design-guideline.md).
