# Lanemate — Design Guideline

> **Persona:** Senior Web-App Designer
> **Document Purpose:** Comprehensive visual, interaction, and ergonomic design system for **Lanemate**, authored so future AI coding and design agents can build a cohesive, unmistakably crafted UI without guesswork.
> **Companion Docs:** [Product Vision](./product-vision.md) · [Technical Architecture](./architecture.md)

---

## 1. Design Philosophy: "Sunlit Poolside & Mediterranean Salt"

Most fitness apps look like dark, neon-lit telemetry cockpits. **Lanemate is the opposite.**

Lanemate feels like a crisp summer morning on a sunlit pool deck—combining the clean, architectural geometry of a German *Freibad* (turquoise 50m tiles, taut lane lines, warm concrete, buoy-orange markers) with the relaxed warmth of Cyprus (sun-bleached limestone, terracotta accents, deep Aegean blue).

### Four Visual Pillars
1. **Sunlit Clarity (Light Mode First):** Built primarily to be read outdoors in bright sunlight with high-contrast ink on warm, matte stone surfaces. (A calm "Evening Hallenbad" dark mode is supported as a secondary theme.)
2. **Wet-Finger Ergonomics:** Generous touch targets (`>= 48px`), bottom-sheet thumb-zone interactions, and tactile stepper/chip controls instead of fiddly text inputs.
3. **Editorial Postcard Warmth:** Swim logs aren't database rows—they are tactile postcards with clean typography, crisp weather badges, and breathing room around poolside photography.
4. **Quiet Confidence:** Restrained use of color. Let water blues, sun-warm accents, and real poolside photos carry the emotion. No clutter, no badges screaming for attention.

---

## 2. Color System & Design Tokens

All colors MUST be implemented as CSS custom properties in `src/app.css` and mapped to Tailwind utilities. Never hardcode raw hex values inside components.

### 2.1 Light Mode (Default — "Freibad Morning")

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#F7F6F2` | Warm limestone page background (reduces harsh outdoor glare vs. pure white) |
| `--bg-surface` | `#FFFFFF` | Postcards, sheets, elevated cards |
| `--bg-subtle` | `#EFECE4` | Input fills, inactive chips, secondary containers |
| `--border-subtle` | `#E3DFD5` | Hairline card borders and dividers |
| `--ink-primary` | `#122026` | Primary text (deep pool-shadow navy-charcoal; >13:1 contrast on surface) |
| `--ink-secondary` | `#4A5D66` | Metadata, timestamps, secondary labels (>6:1 contrast) |
| `--ink-muted` | `#7A8D96` | Placeholders, subtle hints |
| `--brand-pool` | `#0E7C94` | Primary action buttons, active nav, lane progress (Freibad turquoise-blue) |
| `--brand-pool-hover` | `#0A6276` | Pressed/hover primary state |
| `--brand-pool-soft` | `#E3F4F7` | Soft tint for active chips, pool badges, highlights |
| `--accent-buoy` | `#E86A33` | Warm buoy-orange / Cyprus terracotta — Splash nudges, milestones, celebratory accents |
| `--accent-buoy-soft` | `#FDEEE7` | Soft tint for Splash pills and active challenges |
| `--swimmer-a` | `#0E7C94` | Visual identity color for Swimmer 1 (e.g., Germany — Pool Blue) |
| `--swimmer-b` | `#D97724` | Visual identity color for Swimmer 2 (e.g., Cyprus — Sun Amber) |
| `--semantic-success` | `#1E8E68` | Synced state, completed goal, active Wave |
| `--semantic-warning` | `#C77D1A` | Offline pending sync badge |
| `--semantic-danger` | `#C93B3B` | Destructive actions (delete swim) |

### 2.2 Dark Mode (Optional — "Evening Hallenbad")

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#0D171C` | Deep twilight water canvas |
| `--bg-surface` | `#14232A` | Cards and bottom sheets |
| `--bg-subtle` | `#1D313B` | Inputs and secondary chips |
| `--border-subtle` | `#263E4A` | Hairline dividers |
| `--ink-primary` | `#F2F6F7` | Primary text |
| `--ink-secondary` | `#9FB3BD` | Secondary labels |
| `--brand-pool` | `#34B3CE` | High-contrast luminous turquoise |
| `--accent-buoy` | `#F28452` | Warm coral-orange |

---

## 3. Typography

A refined 3-voice pairing loaded via `@fontsource` (self-hosted for instant offline PWA rendering) or `src/app.html`:
- **UI & Body (`--font-sans`):** `Plus Jakarta Sans` — geometric, friendly, highly legible at small sizes in sunlight.
- **Editorial Moments (`--font-serif`):** `Fraunces` (optical soft serif, weights 500–600) — used sparingly for Crossing milestone titles, Lane header greeting, and seasonal recaps to give the app a warm Mediterranean postcard feel without feeling cramped or overly condensed.
- **Metrics & Data (`--font-mono`):** `JetBrains Mono` (or `Plus Jakarta Sans` with `font-variant-numeric: tabular-nums`) — used for distances (`1,500 m`), paces (`1:52 /100m`), temperatures (`21°C`), and local clocks (`18:45`) so numbers align cleanly.

### Type Scale

| Role | Size / Line-Height | Weight | Notes |
| :--- | :--- | :--- | :--- |
| **Display / Crossing Title** | `24px / 30px` | 600 (Serif, `-0.015em`) | Used on Crossing hero & milestone celebrations |
| **Page Title** | `22px / 28px` | 700 (Sans) | Tight tracking (`-0.02em`) |
| **Metric Hero (Distance)** | `28px / 32px` | 700 (Sans, `tabular-nums`) | Swim Postcard primary distance |
| **Card Title** | `16px / 22px` | 600 (Sans) | Pool names, Challenge titles |
| **Body / Postcard Note** | `15px / 22px` | 400 (Sans) | Comfortable reading width |
| **Label / Metadata** | `13px / 18px` | 500 (Sans) | Weather badges, timestamps, vibes |
| **Micro / Tab Label** | `11px / 14px` | 600 (Sans) | Bottom nav labels, uppercase eyebrows (`+0.04em`) |

---

## 4. Layout, Grid & Spacing

### Mobile-First PWA Shell
- **Primary Target:** Mobile portrait (`375px–430px` viewport).
- **Desktop Adaptation:** Centered single-column reading lane (`max-w-[520px]` for feed/logger, `max-w-[680px]` for Challenges/Pools) resting on `--bg-canvas` with subtle breathing room—never stretched into awkward wide tables.
- **Safe Areas:** Respect `env(safe-area-inset-top)` and `env(safe-area-inset-bottom)` for iOS standalone PWA mode.

### Spacing & Radii
- **Base Unit:** `4px` (`0.25rem`).
- **Page Horizontal Padding:** `16px` (`px-4`).
- **Card Internal Padding:** `16px` (`p-4`), `20px` (`p-5`) for hero cards.
- **Vertical Stack Gap:** `12px` between feed cards, `20px` between major sections.
- **Border Radii:**
  - Cards & Postcards: `20px` (`rounded-[20px]`)
  - Bottom Sheets: `24px` top corners (`rounded-t-3xl`)
  - Buttons & Inputs: `14px` (`rounded-[14px]`)
  - Chips, Vibe Pills, Weather Badges: `9999px` (`rounded-full`)
- **Elevation:** Prefer crisp `1px solid var(--border-subtle)` borders over heavy drop shadows. Use subtle, tinted shadows (`0 8px 24px -8px rgba(18, 32, 38, 0.08)`) only for floating elements (FAB, Bottom Sheets, Sticky Nav).

---

## 5. Navigation & Information Architecture

A calm, thumb-reachable **Bottom Navigation Bar** (`height: 64px` + safe area) with a central elevated **Log Swim** button:

| Slot | Label | Icon (Lucide) | Destination |
| :--- | :--- | :--- | :--- |
| 1 | **Lane** | `Waves` | Home: Dual-Location Header, Crossing Strip, Splash Bar, Postcard Feed |
| 2 | **Goals** | `Compass` | Crossing Map/Ladder, Weekly Wave, Active & Past Challenges |
| **Center** | **+ Log** | `Plus` (Elevated pill/circle in `--brand-pool`) | Opens the **Quick-Log Bottom Sheet** from anywhere |
| 3 | **Pools** | `MapPin` | Saved Germany & Cyprus Poolbook + spot stats |
| 4 | **Profile** | `User` | Preferences, Quiet Hours, Invite Link, Theme toggle |

---

## 6. Signature Components & Interaction Patterns

### 6.1 Dual-Location Lane Header (Germany ↔ Cyprus)
- A compact, split horizontal card at the top of the **Lane** screen.
- Left side: Swimmer A (e.g., `Munich · 18:15 · 21°C ⛅`), accented with a `3px` `--swimmer-a` indicator dot.
- Center: Subtle dashed lane line (`--- 🏊 ---`) symbolizing the connection across distance.
- Right side: Swimmer B (e.g., `Limassol · 19:15 · 28°C ☀️`), accented with a `--swimmer-b` dot.
- Tapping either side reveals when they last swam.

### 6.2 The Quick-Log Bottom Sheet (15-Second Ergonomics)
Designed to be completed entirely with one thumb:
1. **Pool Selector Strip:** Horizontal scrollable pill strip of saved pools (most recent pre-selected).
2. **Distance Control (Hero Input):**
   - Segmented toggle: `Lanes` | `Meters`.
   - Large tabular readout (e.g., `1,500 m` with subtitle `30 × 50m`).
   - Quick-tap preset/stepper chips below: `-100`, `+100`, `+250`, `+500` (minimum `48px` height).
3. **Vibe Pills:** Single-row scrollable chips (`Smooth`, `Tough`, `Freezing`, `Sun-drenched`, `Fast`, `Meditative`).
4. **Optional Expandable Row ("Add details"):** Duration, Water Temp, Note (single-line expanding input), and Camera/Photo button. Keeps the default sheet uncluttered while making details 1 tap away.
5. **Primary CTA:** Full-width `52px`-tall button: **`Post to Lane`**.

### 6.3 The Swim Postcard
Every feed item is a crisp, structured card:
- **Header:** Swimmer avatar/initial + name, relative time (*"2h ago"*), Pool name + city, and a compact **Weather Pill** (`28°C ☀️`).
- **Hero Metric Row:** Large Distance (`1,500 m`), subtle dot separator, optional Duration (`34 min`), optional Pace (`2:16 /100m`), and Water Temp pill (`24°C water`) if logged.
- **Media (if present):** Full-bleed-within-card `4:3` or `16:10` rounded (`14px`) photo with subtle inner border.
- **Note & Vibe:** Warm 1–2 line note + tinted Vibe pill.
- **Footer:** Curated reaction pills (`🏊 1`, `🍟 1`) + a `+` reaction trigger + subtle comment count link.

### 6.4 The Shared Crossing Bar
- Visualized like a **swimming lane line** with floating buoys:
  - A sleek horizontal track (`10px` height, rounded-full) showing two contiguous color segments: `--swimmer-a` (Pool Blue) + `--swimmer-b` (Sun Amber) combining toward the current milestone target (e.g., `42.5 / 63 km — Crossing Lake Constance`).
  - No "winner/loser" framing—both colors visibly push the buoy forward together.

### 6.5 Splash Bar
- A lightweight horizontal strip below the Crossing card:
  - If a friend sent a Splash in the last 12 hours, display it as a warm `--accent-buoy-soft` banner (*"Paolo: Packing my goggles 🥽 · 14m ago"*) with a 1-tap reply/acknowledge.
  - Otherwise, show compact 1-tap Splash trigger pills (`🥽 Going in`, `🌊 Your turn`, `👀 Pool check?`).

---

## 7. Motion & Micro-Interactions

Motion should feel like **buoyant water**—smooth, decelerating, never jarring or bouncy-cartoonish.
- **Standard Easing:** `cubic-bezier(0.22, 1, 0.36, 1)` (smooth ease-out), durations `180ms–280ms`.
- **Bottom Sheet:** Spring-like slide-up (`260ms`), swipe-down to dismiss.
- **Post-Swim Celebration:** When a Swim is posted, trigger a brief, tasteful ripple animation on the Crossing progress bar as the meters smoothly count up (no loud full-screen confetti unless an entire Crossing milestone is completed).
- **Reduced Motion:** Always respect `@media (prefers-reduced-motion: reduce)` by disabling transforms/ripples and falling back to simple opacity fades.

---

## 8. Voice, Tone & Empty States

- **Tone:** Warm, grounded, understated, lightly playful—like a good friend sitting next to you on a pool bench. Never preachy, corporate, or overly hyped ("CRUSHED IT!! 🔥🔥🔥" is banned).
- **Good microcopy examples:**
  - Empty feed: *"The lane is quiet. Log your first swim to get the water moving."*
  - Offline save: *"Saved poolside — will sync when you're back online."*
  - Wave paused: *"Wave paused for travel. Jump back in whenever you're ready."*
  - Challenge won: *"Paolo edged ahead by 400m this week. Rematch?"*
- **Language:** Clean English UI copy, with full UTF-8/emoji support for personal notes and pool names in German, Greek, Italian, or English.

---

## 9. Accessibility & AI Implementation Rules

1. **Contrast:** All text must meet WCAG AA (`>= 4.5:1` for body, `>= 3:1` for large text/icons) in both Light and Dark modes, prioritizing outdoor readability.
2. **Touch Targets:** Every interactive element (buttons, reaction pills, close icons, nav items) must have a minimum hit area of `44×44px` (`48×48px` preferred in the Quick-Log Sheet).
3. **Icons:** Use **Lucide (`lucide-svelte`)** exclusively with a consistent `1.75px` stroke width. Never mix icon packs.
4. **No Arbitrary Styling:** Future AI agents MUST NOT introduce new colors, font families, or heavy shadows outside this specification. When in doubt, use `--bg-surface`, `1px solid var(--border-subtle)`, and generous whitespace.
5. **Loading & Offline States:** Every async view must include calm skeleton placeholders (matching card geometry, warm `--bg-subtle` pulse) rather than blocking spinners.
