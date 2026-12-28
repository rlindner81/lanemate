# Pacemate

*Different cities, same rhythm. Swim, run, and ride together.*

**Pacemate** is an intimate, mobile-first web app (PWA) that helps close friends separated by distance keep their shared **swimming**, **running**, and **cycling** habits alive—through 15-second logging, local weather postcards, shared distance crossings, forgiving weekly rhythm, and playful one-tap nudges.

Each sport lives in its own dedicated private **Circle** with the friends you share it with—whether that's swimming lanes across Heidelberg & Paphos, running between Heidelberg, Frankfurt & Eindhoven, or cycling between Heidelberg & Karlsruhe.

## Project Documentation (Source of Truth for AI & Human Builders)

1. **[Product Vision](./docs/product-vision.md)** — Story, guiding principles, three-sport domain glossary, MVP vs. v2 scope, user flows, and acceptance criteria.
2. **[Technical Architecture](./docs/architecture.md)** — Tech stack (SvelteKit 2 + Svelte 5, TypeScript, Tailwind CSS v4, Google Cloud Run, Cloud Firestore, Firebase Auth, Cloud Storage), multi-circle Firestore schema & Security Rules, offline-first PWA, Open-Meteo weather, Web Push, and engineering invariants.
3. **[Design Guideline](./docs/design-guideline.md)** — "Sunlit Outdoors & Editorial Postcards" visual system, sport-native color tokens, typography, mobile ergonomics, signature components, motion, and tone of voice.

## Working Order for Future AI Sessions

1. Read `docs/product-vision.md` to align on domain vocabulary (`Member`, `Circle`, `Sport`, `Spot`, `Session`, `Ping`, `Crossing`, `Rhythm`, `Challenge`).
2. Follow `docs/architecture.md` for Firestore schema/Security Rules, Cloud Run deployment, and pure `src/lib/domain/` logic.
3. Implement UI components strictly using the tokens and patterns in `docs/design-guideline.md`.
