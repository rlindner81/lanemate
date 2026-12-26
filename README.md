# Lanemate

**Lanemate** is an intimate, mobile-first web app (PWA) that helps two swim buddies separated by distance (Germany ↔ Cyprus) keep their shared lane-swimming habit alive through quick poolside logging, local weather postcards, shared distance crossings, and playful nudges.

## Project Documentation (Source of Truth for AI & Human Builders)

1. **[Product Vision](./docs/product-vision.md)** — Problem, guiding principles, domain glossary, MVP vs. v2 feature scope, user flows, and acceptance criteria.
2. **[Technical Architecture](./docs/architecture.md)** — Tech stack (SvelteKit 2 + Svelte 5, TypeScript, Tailwind, Google Cloud Run, Cloud Firestore, Firebase Auth, Cloud Storage), Firestore data model & Security Rules, offline-first PWA, Open-Meteo weather, Web Push, and engineering invariants.
3. **[Design Guideline](./docs/design-guideline.md)** — "Sunlit Poolside & Mediterranean Salt" visual system, color/typography tokens, wet-finger mobile ergonomics, signature components, motion, and tone of voice.

## Working Order for Future AI Sessions

1. Read `docs/product-vision.md` to align on domain vocabulary (`Swimmer`, `Lane`, `Pool`, `Swim`, `Splash`, `Crossing`, `Wave`, `Challenge`).
2. Follow `docs/architecture.md` for scaffolding, Firestore schema/Security Rules, Cloud Run deployment, and pure `src/lib/domain/` logic.
3. Implement UI components strictly using the tokens and patterns in `docs/design-guideline.md`.
