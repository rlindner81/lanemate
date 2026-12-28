# Pacemate — Technical Architecture

> **Persona:** Senior Web-App Developer
> **Document Purpose:** Pragmatic engineering blueprint for **Pacemate** on **SvelteKit + Google Cloud**, supporting Swimming, Running, and Cycling Circles at $0/month personal hosting with offline-first reliability.
> **Companion Docs:** [Product Vision](./product-vision.md) · [Design Guideline](./design-guideline.md)

---

## 1. Architectural Philosophy

Pacemate is a **personal, low-traffic, high-reliability PWA** serving close-knit friend Circles (2–6 members each) across three endurance sports: **Swimming**, **Running**, and **Cycling**.
- **$0/month always-free Google Cloud hosting:** Cloud Run + Cloud Firestore + Firebase Auth + Cloud Storage inside a single GCP project—no database pausing on inactivity.
- **Offline-resilient mobile UX:** Works seamlessly in concrete indoor pools, forest trails, and rural cycling climbs via SvelteKit `$service-worker`, Firestore offline persistence, and IndexedDB photo queueing.
- **Pure, sport-polymorphic domain layer:** All sport configurations, pace/speed formatting, Crossing ladders, Weekly Rhythm calculations, and Zod schemas live in `src/lib/domain/` with zero framework or Firebase imports.

---

## 2. Tech Stack

| Layer | Choice | Rationale |
| :--- | :--- | :--- |
| **Framework** | **SvelteKit 2 + Svelte 5 (Runes) + TypeScript** | Minimal JS bundle, native `$service-worker`, clean SSR & API routes. |
| **Adapter & Compute** | **`@sveltejs/adapter-node` on Google Cloud Run** | Always-free tier, scale-to-zero (`min-instances=0`). |
| **Styling** | **Tailwind CSS v4** + CSS Custom Properties | Maps 1:1 to sport-aware tokens in `design-guideline.md`. |
| **Database** | **Cloud Firestore (Native Mode)** | Always-free tier, realtime `onSnapshot`, built-in offline cache. |
| **Authentication** | **Firebase Auth (Magic Link / Google)** | Passwordless mobile-friendly auth verified via `firebase-admin`. |
| **Media Storage** | **Cloud Storage for Firebase** | Scoped strictly to Circle members via Storage Security Rules. |
| **PWA & Offline** | **SvelteKit `$service-worker`** + **Firestore Offline** + **`idb-keyval`** | Precaches shell; queues writes and compressed photos offline. |
| **Push Notifications** | **Web Push (`web-push` + VAPID)** | Dispatched via Cloud Run with per-member quiet hours. |
| **Weather Data** | **Open-Meteo API** | Free, no API key, cached `/api/weather` proxy. |
| **Validation** | **Zod** | Shared schemas across client, API routes, and Firestore docs. |

---

## 3. Data Model & Firestore Collections

Firestore is structured around `circles/{circleId}` as the primary tenancy boundary so Security Rules remain simple, fast, and auditable. A user can belong to multiple Circles (e.g., one for Swimming, one for Running, one for Cycling).

```text
users/{userId}
  displayName: string
  initials: string
  homeCity: string                 # e.g., "Heidelberg", "Paphos", "Frankfurt", "Eindhoven", "Karlsruhe"
  countryCode: string              # e.g., "DE", "CY", "NL"
  homeLat: number | null
  homeLng: number | null
  timezone: string                 # IANA, e.g., "Europe/Berlin", "Asia/Nicosia", "Europe/Amsterdam"
  quietHoursStart: number | null   # 0-23 local hour
  quietHoursEnd: number | null     # 0-23 local hour
  circleIds: string[]              # Circles this user belongs to
  createdAt: Timestamp

  /pushSubscriptions/{subId}       # Private subcollection (owner + server admin only)
    endpoint: string
    p256dh: string
    auth: string
    createdAt: Timestamp

invites/{token}                    # Server-only (redeemed via Cloud Run + firebase-admin)
  circleId: string
  createdBy: string
  expiresAt: Timestamp
  redeemedBy: string | null

circles/{circleId}
  name: string                     # e.g., "Heidelberg ↔ Paphos", "Heidelberg · Frankfurt · Eindhoven"
  sport: 'swimming' | 'running' | 'cycling'
  createdBy: string
  memberIds: string[]              # Array of userIds (used directly by Security Rules)
  members: Record<string, {        # Denormalized summary for fast Presence Header rendering
    displayName: string
    initials: string
    homeCity: string
    countryCode: string
    timezone: string
    accentKey: 'a' | 'b' | 'c' | 'd'
    weeklyTargetSessions: number
    quietHoursStart: number | null
    quietHoursEnd: number | null
    lastSessionAt: Timestamp | null
  }>
  createdAt: Timestamp

  /spots/{spotId}
    name: string                   # Pool or route name
    city: string
    countryCode: string
    spotType:
      | 'outdoor_pool' | 'indoor_pool' | 'open_water'
      | 'road' | 'trail' | 'track' | 'park'
      | 'road_ride' | 'gravel' | 'commute' | 'climb'
    lengthMeters: number | null    # Swimming pools: 25 or 50
    defaultDistanceMeters: number | null # Running/Cycling routes: typical distance
    elevationGainMeters: number | null   # Running/Cycling routes: typical climbing
    notes: string | null
    createdBy: string
    createdAt: Timestamp

  /sessions/{sessionId}            # sessionId generated client-side (UUID) for offline idempotency
    userId: string
    sport: 'swimming' | 'running' | 'cycling'
    spotId: string | null
    spotNameSnapshot: string | null
    citySnapshot: string | null
    occurredAt: Timestamp
    distanceMeters: number         # Canonical unit across all 3 sports (swimming: 25..50000, running: 500..100000, cycling: 1000..400000)
    lanesCount: number | null      # Swimming only
    durationMinutes: number | null
    waterTempC: number | null      # Swimming only
    elevationGainMeters: number | null # Running & Cycling
    airTempC: number | null        # Snapshotted from Open-Meteo
    weatherCode: number | null     # WMO weather code
    vibe: string | null            # Sport-specific VibeKey
    note: string | null            # max 280 chars
    photoPath: string | null       # Cloud Storage path: circles/{circleId}/sessions/{sessionId}.webp
    reactions: Record<string, string[]>
    commentCount: number
    createdAt: Timestamp

    /comments/{commentId}
      userId: string
      body: string                 # max 500 chars
      createdAt: Timestamp

  /pings/{pingId}
    userId: string
    presetKey: string
    message: string                # max 80 chars
    acknowledgedBy: string[]
    expiresAt: Timestamp           # default +12 hours
    createdAt: Timestamp

  /challenges/{challengeId}
    createdBy: string
    title: string
    mode: 'coop' | 'duel'
    metric: 'distance_meters' | 'session_count'
    targetValue: number | null
    startsAt: Timestamp
    endsAt: Timestamp
    createdAt: Timestamp

  /rhythmPauses/{pauseId}
    userId: string
    weekStart: string              # ISO Monday YYYY-MM-DD
    reason: string | null
    createdAt: Timestamp
```

---

## 4. Security & Privacy Model

1. **Firestore Security Rules (`firebase/firestore.rules`):**
   - Helper `isCircleMember(circleId)` verifies `request.auth != null && request.auth.uid in get(/databases/$(database)/documents/circles/$(circleId)).data.memberIds`.
   - All subcollections under `circles/{circleId}/**` require `isCircleMember(circleId)`.
   - Destructive/edit operations on `sessions` and `comments` additionally require `resource.data.userId == request.auth.uid`.
2. **Cloud Storage Rules (`firebase/storage.rules`):**
   - Path `circles/{circleId}/sessions/{fileName}` gated by `isCircleMember(circleId)`, `image/*`, max `2 MB`.
3. **Server Endpoint Auth:**
   - Every `/api/*` endpoint verifies the Firebase ID token via `firebase-admin/auth`.

---

## 5. Pure Domain Layer (`src/lib/domain/`)

- `types.ts` — Core types (`Sport`, `Member`, `Circle`, `Spot`, `Session`, `Ping`, `Challenge`, `RhythmPause`).
- `sports.ts` — First-class configuration map for `swimming`, `running`, and `cycling`: labels, units, stepper increments, vibes, reactions, ping presets, spot types, and crossing ladders.
- `pace.ts` — Sport-aware formatting (`formatDistanceForSport`, `formatPerformanceMetric` → `/100m`, `/km`, or `km/h`, plus `formatLocalClock` and `formatRelativeTime`).
- `crossing.ts` — `computeCrossingProgress(sessions, members, milestones)` supporting 2–6 members proportionally.
- `wave.ts` — `computeWeeklyRhythm(sessions, pauses, members, now)` with IANA timezone and DST handling across `Europe/Berlin`, `Europe/Amsterdam`, and `Asia/Nicosia`.
- `challenges.ts` — `computeChallengeProgress(challenge, sessions, members, now)` for 2+ member co-op and duel events.
- `weather.ts` — Open-Meteo WMO code mapping and quiet-hours checks.
- `schemas.ts` — Zod validation schemas with sport-appropriate distance bounds.
