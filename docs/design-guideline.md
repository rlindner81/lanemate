# Pacemate — Design Guideline

> **Persona:** Senior Web-App Designer
> **Document Purpose:** Visual, interaction, and ergonomic design system for **Pacemate**, uniting Swimming, Running, and Cycling under one cohesive, sunlit editorial aesthetic.
> **Companion Docs:** [Product Vision](./product-vision.md) · [Technical Architecture](./architecture.md)

---

## 1. Design Philosophy: "Sunlit Outdoors & Editorial Postcards"

Most fitness apps look like dark, neon-lit telemetry cockpits. **Pacemate is the opposite.**

Pacemate feels like stepping outdoors on a clear morning—warm limestone paper surfaces, crisp high-contrast ink, subtle hairline borders, and a calm, sport-native accent that adapts as you switch between your **Swimming**, **Running**, and **Cycling** Circles.

### Four Visual Pillars
1. **Sunlit Clarity (Light Mode First):** High-contrast ink on warm matte stone (`#F7F6F2`) designed to stay legible in bright outdoor glare. Optional dark mode (*Evening Glow*) for twilight sessions.
2. **Sport-Native Identity Without Visual Noise:** All three sports share the same calm editorial architecture, while each sport carries its own grounded natural accent:
   - **Swimming:** Freibad Turquoise (`#0E7C94`)
   - **Running:** Trail Pine (`#247858`)
   - **Cycling:** Road Terracotta (`#C95B2B`)
3. **One-Thumb Outdoor Ergonomics:** Minimum `44×44px` touch targets (`48×48px` in the Quick-Log Sheet), tactile stepper chips, and zero fiddly inputs—whether your fingers are wet from the pool, sweaty from a run, or cold from a ride.
4. **Editorial Postcard Warmth:** Sessions read like postcards from friends in other cities—clean typography, weather badges, breathing room around photos, and restrained warmth.

---

## 2. Color System & Design Tokens

Defined as CSS custom properties in `src/app.css`. Setting `data-sport="swimming" | "running" | "cycling"` on the app shell maps `--brand-active`, `--brand-active-hover`, and `--brand-active-soft` automatically.

### 2.1 Light Mode (Default — "Sunlit Morning")

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#F7F6F2` | Warm limestone canvas |
| `--bg-surface` | `#FFFFFF` | Postcards, sheets, elevated cards |
| `--bg-subtle` | `#EFECE4` | Inactive chips, secondary containers |
| `--border-subtle` | `#E3DFD5` | Hairline card borders and dividers |
| `--ink-primary` | `#122026` | Primary text (>13:1 contrast) |
| `--ink-secondary` | `#4A5D66` | Metadata, timestamps, secondary labels |
| `--ink-muted` | `#7A8D96` | Placeholders, subtle hints |
| `--sport-swim` | `#0E7C94` | Swimming accent (Freibad Turquoise), soft `#E3F4F7` |
| `--sport-run` | `#247858` | Running accent (Trail Pine), soft `#E3F3EC` |
| `--sport-ride` | `#C95B2B` | Cycling accent (Road Terracotta), soft `#FCEDE6` |
| `--accent-buoy` | `#E86A33` | Nudge banners, duel accents, highlights |
| `--member-a` | `#0E7C94` | Member 1 identity color |
| `--member-b` | `#D97724` | Member 2 identity color |
| `--member-c` | `#2B825F` | Member 3 identity color (e.g., 3-person running crew) |
| `--member-d` | `#7358B8` | Member 4 identity color |

### 2.2 Dark Mode (Optional — "Evening Glow")

- `--bg-canvas: #0D171C`, `--bg-surface: #14232A`, `--bg-subtle: #1D313B`, `--border-subtle: #263E4A`
- Luminous sport accents: `--sport-swim: #34B3CE`, `--sport-run: #3DB888`, `--sport-ride: #F28452`

---

## 3. Typography

Loaded via `@fontsource`:
- **UI & Body (`--font-sans`):** `Plus Jakarta Sans`
- **Editorial Moments (`--font-serif`):** `Fraunces` (Crossing titles, editorial headers)
- **Metrics & Data (`--font-mono`):** `JetBrains Mono` (`tabular-nums` for distances, paces, speeds, temperatures, and clocks)

---

## 4. Navigation & Signature Components

- **Top Bar:** Brand mark + **1-Tap Circle/Sport Switcher** (`Swim`, `Run`, `Ride` pills with sport icons) + compact demo perspective switcher.
- **Bottom Navigation Bar (`height: 64px` + safe area):**
  1. **Circle** (Sport icon: `Waves` / `Footprints` / `Bike`) — Home feed, Presence Header, Crossing Strip, Ping Bar.
  2. **Goals** (`Compass`) — Crossing Ladder, Weekly Rhythm, Friendly Challenges.
  3. **Center `+` FAB** (Colored in `--brand-active`) — Opens the sport-native Quick-Log Bottom Sheet.
  4. **Spots** (`MapPin`) — Poolbook / Run Routes / Bike Routes (label adapts to active sport).
  5. **Profile** (`User`) — Perspective switcher, offline simulator, theme toggle, quiet hours, invite link.
- **Multi-City Presence Header:** Adapts gracefully from a 2-friend split card with center dashed route & timezone offset (`+1h`) to a clean 3-friend card grid (e.g., Heidelberg · Frankfurt · Eindhoven).
- **Icons:** `lucide-svelte` exclusively (`1.75px` stroke width).
