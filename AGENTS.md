# AGENTS.md — Pacemate

Instructions and invariants for AI coding and design agents working in this repository.

## 1. Project Context

**Pacemate** is an intimate, mobile-first PWA built for close friends keeping **swimming**, **running**, and **cycling** habits alive across cities and time zones—each sport in its own dedicated private **Circle** (e.g., Swimming: Heidelberg ↔ Paphos; Running: Heidelberg · Frankfurt · Eindhoven; Cycling: Heidelberg ↔ Karlsruhe). It focuses on 15-second logging, local weather postcards, one-tap nudges (**Pings**), shared geographic distance journeys (**Crossings**), and guilt-free weekly **Rhythm**.

**Before writing code or UI**, read the source-of-truth docs:
- [docs/product-vision.md](./docs/product-vision.md) — Features, three-sport design, MVP vs. v2 scope, non-goals, user flows.
- [docs/architecture.md](./docs/architecture.md) — SvelteKit + Google Cloud stack, multi-circle Firestore schema, Security Rules, offline sync.
- [docs/design-guideline.md](./docs/design-guideline.md) — Visual tokens, sport accents, typography, mobile ergonomics, components, tone of voice.

---

## 2. Domain Vocabulary (Use Consistently)

Use these exact terms across TypeScript types, Firestore collections, routes, and UI copy:
- **Sport**: `'swimming' | 'running' | 'cycling'` — every sport is a first-class use case with native units, pace/speed formatting, spots/routes, vibes, reactions, nudges, and crossing ladders.
- **Member (Pacemate)**: Authenticated user (`users/{userId}`) with home city, country code, IANA timezone, and accent key.
- **Circle**: Private shared space for 2–6 friends dedicated to a sport (`circles/{circleId}`), acting as the tenancy boundary.
- **Spot**: Saved place or route in a Circle's Spotbook (`pools`, `run routes`, or `bike routes`), typed per sport (`outdoor_pool` | `indoor_pool` | `open_water` | `road` | `trail` | `track` | `park` | `road_ride` | `gravel` | `commute` | `climb`).
- **Session (Postcard)**: Logged swim, run, or ride with distance, optional duration, sport-native metrics (lanes & water temp for swimming; elevation gain for running/cycling), vibe, optional photo/note, and snapshotted weather.
- **Ping**: Lightweight 1-tap nudge active for 12 hours (rendered with sport-native flavor: *Splash* for swimming, *Stride Ping* for running, *Wheel Ping* for cycling).
- **Crossing**: Co-op cumulative distance milestone ladder tailored to each sport's distance scale.
- **Rhythm**: Forgiving weekly consistency streak across all Circle members (with travel/rest pauses).
- **Challenge**: Time-boxed `coop` or `duel` mini-event scoped to a Circle.

---

## 3. Tech Stack & Hosting Constraints

- **Framework:** SvelteKit 2 + **Svelte 5 (Runes)** + TypeScript + Tailwind CSS v4.
- **Runtime / Hosting:** `@sveltejs/adapter-node` on **Google Cloud Run** (`min-instances=0`, scale to zero).
- **Backend Services (Single GCP Project):**
  - **Cloud Firestore (Native Mode)** — realtime sync + built-in offline persistence.
  - **Firebase Auth** — Magic Link / Google sign-in.
  - **Cloud Storage for Firebase** — compressed session photos.
  - **GCP Secret Manager** — VAPID keys for Web Push (`web-push`).
- **Weather:** Open-Meteo API (free, no API key) via cached SvelteKit endpoint `/api/weather`.
- **PWA:** SvelteKit native `src/service-worker.ts` (`$service-worker`) + `idb-keyval` for offline photo queue.
- **Cost Constraint ($0/month):** Stay strictly within Google Cloud / Firebase Always-Free tiers. Do not introduce paid third-party SaaS, always-on compute, or databases that pause on inactivity.

---

## 4. Engineering Invariants

1. **Svelte 5 Runes Only:** Use `$state`, `$derived`, `$effect`, and `$props`. Do not write legacy Svelte 4 `export let` or `$:` reactive statements.
2. **Pure Domain Layer (`src/lib/domain/`):** Keep all Sport config, Crossing, Rhythm, pace/speed, weather-code, and quiet-hours logic pure TypeScript with **zero** Svelte, SvelteKit, or Firebase imports. Every module in `src/lib/domain/` must have Vitest unit tests (including `Europe/Berlin`, `Europe/Amsterdam`, and `Asia/Nicosia` timezone and DST edge cases).
3. **Offline-First Reliability:**
   - Generate Session IDs client-side (`crypto.randomUUID()`) for idempotent offline sync.
   - Enable Firestore persistent local cache.
   - Compress photos client-side (max `1600px`, WebP/JPEG ~150–300 KB) and queue uploads in IndexedDB when offline.
4. **Security Rules & Server Auth:**
   - All Firestore reads/writes and Storage objects under `circles/{circleId}/**` must be gated by `memberIds` in `firebase/firestore.rules` and `firebase/storage.rules`.
   - `invites/{token}` is server-only (`firebase-admin`).
   - Verify Firebase ID tokens on every `/api/*` endpoint.
   - Validate payloads and document shapes with Zod (`src/lib/domain/schemas.ts`).
5. **Respect Quiet Hours:** Never send a Web Push notification if the recipient's local time (in their IANA `timezone`) falls within their `[quietHoursStart, quietHoursEnd)` window.

---

## 5. Design & UX Invariants

1. **Theme:** *"Sunlit Outdoors & Editorial Postcards"* — **Light Mode is the primary default** (designed for outdoor glare), with optional dark mode (*Evening Glow*).
2. **Strict Token Usage:** Never hardcode hex colors, ad-hoc shadows, or extra font families in components. Use the CSS custom properties in `src/app.css` and Tailwind theme tokens (`--brand-active`, `--sport-swim`, `--sport-run`, `--sport-ride`, `--member-a..d`) defined in [docs/design-guideline.md](./docs/design-guideline.md).
3. **Thumb-Friendly Outdoor Ergonomics:**
   - Mobile-first PWA shell (`max-w-[520px]` centered on desktop), respecting `env(safe-area-inset-*)`.
   - Minimum `44×44px` touch targets (`48×48px` in the Quick-Log Bottom Sheet).
   - Keep session logging under 15 seconds for all three sports (smart defaults, stepper/chip inputs, optional details collapsed by default).
4. **Icons & Fonts:** Use `lucide-svelte` exclusively (`1.75px` stroke width). Load `Plus Jakarta Sans`, `Fraunces`, and `JetBrains Mono` via `@fontsource`.
5. **Tone & Scope Guardrail:** Keep copy warm, grounded, and understated. Never add public feeds, leaderboards, ads, complex biomechanical telemetry, or guilt-inducing daily streaks (see Non-Goals in `docs/product-vision.md`).

---

## 6. Git, Quality & Workflow Rules

- **Identity & Signing:** This is a personal repository (`https://github.com/rlindner81/pacemate`). Local `.git/config` is configured with `Richard Lindner <rlindner81@gmail.com>`.
  - **Never** modify global or system git config.
  - **Never** disable commit signing (`commit.gpgsign`); commits must remain SSH-signed using the user's configured key.
- **Quality Gate:** Run `npm run check` (`svelte-check`), `npm run lint`, `npm run test` (`vitest run`), and `npm run build` before committing or pushing.
- **Keep Docs in Sync:** If you change the data model, stack, or design tokens, update the corresponding doc in `docs/` in the same commit.
