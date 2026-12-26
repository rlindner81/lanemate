# AGENTS.md — Lanemate

Instructions and invariants for AI coding and design agents working in this repository.

## 1. Project Context

**Lanemate** is an intimate, mobile-first PWA built for two friends swimming lanes apart—one in **Germany** (`Europe/Berlin`) and Paolo in **Cyprus** (`Asia/Nicosia`, +1 hour). It focuses on 15-second poolside logging, local weather postcards, one-tap nudges ("Splashes"), shared geographic distance goals ("Crossings"), and guilt-free weekly rhythm ("Wave").

**Before writing code or UI**, read the source-of-truth docs:
- [docs/product-vision.md](./docs/product-vision.md) — Features, MVP vs. v2 scope, non-goals, user flows.
- [docs/architecture.md](./docs/architecture.md) — SvelteKit + Google Cloud stack, Firestore schema, Security Rules, offline sync.
- [docs/design-guideline.md](./docs/design-guideline.md) — Visual tokens, typography, mobile ergonomics, components, tone of voice.

---

## 2. Domain Vocabulary (Use Consistently)

Use these exact terms across TypeScript types, Firestore collections, routes, and UI copy:
- **Swimmer**: Authenticated user (`users/{userId}`).
- **Lane**: Private shared space for 2 friends (up to ~6), tenancy boundary (`lanes/{laneId}`).
- **Pool**: Saved swimming spot (`outdoor_pool` | `indoor_pool` | `open_water`, `25m` | `50m` | `null`).
- **Swim (Postcard)**: Logged swim session with distance, optional duration/water temp/photo/note, and snapshotted weather.
- **Splash**: Lightweight 1-tap nudge active for 12 hours.
- **Crossing**: Co-op cumulative distance milestone ladder (e.g., *Bodensee*, *Germany to Cyprus*).
- **Wave**: Forgiving weekly consistency streak (with travel/illness pauses).
- **Challenge**: Time-boxed `coop` or `duel` mini-event.

---

## 3. Tech Stack & Hosting Constraints

- **Framework:** SvelteKit 2 + **Svelte 5 (Runes)** + TypeScript + Tailwind CSS v4.
- **Runtime / Hosting:** `@sveltejs/adapter-node` on **Google Cloud Run** (`min-instances=0`, scale to zero).
- **Backend Services (Single GCP Project):**
  - **Cloud Firestore (Native Mode)** — realtime sync + built-in offline persistence.
  - **Firebase Auth** — Magic Link / Google sign-in.
  - **Cloud Storage for Firebase** — compressed poolside photos.
  - **GCP Secret Manager** — VAPID keys for Web Push (`web-push`).
- **Weather:** Open-Meteo API (free, no API key) via cached SvelteKit endpoint `/api/weather`.
- **PWA:** SvelteKit native `src/service-worker.ts` (`$service-worker`) + `idb-keyval` for offline photo queue.
- **Cost Constraint ($0/month):** Stay strictly within Google Cloud / Firebase Always-Free tiers. Do not introduce paid third-party SaaS, always-on compute, or databases that pause on inactivity.

---

## 4. Engineering Invariants

1. **Svelte 5 Runes Only:** Use `$state`, `$derived`, `$effect`, and `$props`. Do not write legacy Svelte 4 `export let` or `$:` reactive statements.
2. **Pure Domain Layer (`src/lib/domain/`):** Keep all Crossing, Wave, pace, weather-code, and quiet-hours logic pure TypeScript with **zero** Svelte, SvelteKit, or Firebase imports. Every module in `src/lib/domain/` must have Vitest unit tests (including `Europe/Berlin` vs. `Asia/Nicosia` timezone and DST edge cases).
3. **Offline-First Poolside Reliability:**
   - Generate Swim IDs client-side (`crypto.randomUUID()`) for idempotent offline sync.
   - Enable Firestore persistent local cache.
   - Compress photos client-side (max `1600px`, WebP/JPEG ~150–300 KB) and queue uploads in IndexedDB when offline.
4. **Security Rules & Server Auth:**
   - All Firestore reads/writes and Storage objects under `lanes/{laneId}/**` must be gated by `memberIds` in `firebase/firestore.rules` and `firebase/storage.rules`.
   - `invites/{token}` is server-only (`firebase-admin`).
   - Verify Firebase ID tokens on every `/api/*` endpoint.
   - Validate payloads and document shapes with Zod (`src/lib/domain/schemas.ts`).
5. **Respect Quiet Hours:** Never send a Web Push notification if the recipient's local time (in their IANA `timezone`) falls within their `[quietHoursStart, quietHoursEnd)` window.

---

## 5. Design & UX Invariants

1. **Theme:** *"Sunlit Poolside & Mediterranean Salt"* — **Light Mode is the primary default** (designed for outdoor glare), with optional dark mode (*Evening Hallenbad*).
2. **Strict Token Usage:** Never hardcode hex colors, ad-hoc shadows, or extra font families in components. Use the CSS custom properties in `src/app.css` and Tailwind theme tokens defined in [docs/design-guideline.md](./docs/design-guideline.md).
3. **Wet-Finger Mobile Ergonomics:**
   - Mobile-first PWA shell (`max-w-[520px]` centered on desktop), respecting `env(safe-area-inset-*)`.
   - Minimum `44×44px` touch targets (`48×48px` in the Quick-Log Bottom Sheet).
   - Keep swim logging under 15 seconds (smart defaults, stepper/chip inputs, optional details collapsed by default).
4. **Icons & Fonts:** Use `lucide-svelte` exclusively (`1.75px` stroke width). Load `Plus Jakarta Sans`, `Instrument Serif`, and `JetBrains Mono` via `@fontsource`.
5. **Tone & Scope Guardrail:** Keep copy warm, grounded, and understated. Never add public feeds, leaderboards, ads, complex stroke biomechanics, or guilt-inducing daily streaks (see Non-Goals in `docs/product-vision.md`).

---

## 6. Git, Quality & Workflow Rules

- **Identity & Signing:** This is a personal repository (`git@github.com:rlindner81/lanemate.git`). Local `.git/config` is configured with `Richard Lindner <rlindner81@gmail.com>`.
  - **Never** modify global or system git config.
  - **Never** disable commit signing (`commit.gpgsign`); commits must remain SSH-signed using the user's configured key.
- **Quality Gate (once app is scaffolded):** Run `npm run check` (`svelte-check`), `npm run lint`, `npm run test` (`vitest run`), and `npm run build` before committing or pushing.
- **Keep Docs in Sync:** If you change the data model, stack, or design tokens, update the corresponding doc in `docs/` in the same commit.
