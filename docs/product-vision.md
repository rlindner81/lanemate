# Lanemate — Product Vision

> **Document Purpose:** Source-of-truth product specification for **Lanemate**, written to guide human builders and future AI engineering/design agents.
> **Status:** v1.0 — Foundational Vision
> **Companion Docs:** [Technical Architecture](./architecture.md) · [Design Guideline](./design-guideline.md)

---

## 1. The Story & Problem

Two friends used to swim lanes together every summer in Germany—meeting at the local *Freibad*, pushing through 50-meter sets side by side, complaining about cold water, and catching up on the pool deck afterward.

Now, **Paolo is moving to Cyprus** while his swim partner stays in **Germany**.

Distance breaks the natural glue of a shared habit:
- There is no longer a shared physical meeting time or poolside deck.
- Generic fitness apps (Strava, Garmin Connect, Apple Fitness) optimize for public performance, leaderboards, and biomechanical metrics—not for the quiet, personal camaraderie of two friends keeping a ritual alive across 2,500 kilometers.
- Chat apps (WhatsApp, Telegram) bury swim updates under everyday messages and provide no sense of shared momentum, cumulative distance, or playful accountability.

**The core question Lanemate answers:**
*How do two friends swimming in different countries, climates, and time zones still feel like they are sharing a lane?*

---

## 2. Product Vision & Principles

**Vision:** Make swimming apart feel like swimming together.

**Lanemate** is an intimate, mobile-first web app (PWA) for a pair of swim buddies (with optional room for a tiny circle of close friends) to log swims effortlessly from the poolside, share the atmosphere of where they swam, nudge each other into the water, and build a shared distance story over seasons and years.

### Guiding Product Principles
1. **Intimate, Never Broadcast:** Built for 2 people first (extensible to a private "Lane" of up to 6 friends). No public feeds, no follower counts, no strangers, no algorithmic noise.
2. **Poolside-First (15-Second Logging):** A swimmer with wet hands in bright sunlight must be able to log a swim in under 15 seconds. Friction kills habits; speed preserves them.
3. **Atmosphere Over Telemetry:** Meters and duration matter, *and* so does the fact that it was 19°C and raining in Germany while Paolo swam in 28°C Mediterranean sun in Cyprus. Context creates connection.
4. **Warm Accountability, Zero Guilt:** Motivate through shared momentum ("Keep the Wave") and playful nudges, never punishing broken daily streaks. Real life, travel, and winter happen.
5. **Co-op First, Friendly Rivalry Second:** The default frame is *us together* (combined distance, shared milestones), accented by lighthearted weekly duels and banter.

---

## 3. Target Users & Context of Use

### Primary Personas
- **The Germany Swimmer (CET/CEST):** Swims outdoors during *Freibad* season (May–September) and transitions to *Hallenbad* (indoor 25m/50m pools) in cooler months. Faces variable weather and needs extra motivation on grey days.
- **Paolo in Cyprus (EET/EEST, +1 hour):** Enjoys a much longer outdoor season, switching between lap pools and Mediterranean open-water swims. Wants to stay anchored to his friend back in Germany and share the Cyprus poolside vibe.

### Real-World Usage Moments
| Moment | User Need | App Role |
| :--- | :--- | :--- |
| **Pre-swim hesitation** | Needs a gentle push to pack the swim bag. | See that the other friend just swam, or tap a **"Splash"** nudge (*"Going in 20 min, join me?"*). |
| **Poolside (post-swim)** | Wet hands, bright glare, spotty signal in an indoor pool. | Open PWA, log lanes/meters + vibe + optional photo in <15s (works offline). |
| **Evening wind-down** | Curious how the other friend's swim went. | Read the friend's **Swim Postcard**, see their local weather/temp, drop a reaction or short reply. |
| **Weekly / Seasonal check-in** | Wants to feel long-term progress. | Check the shared **Crossing** distance, weekly **Wave** rhythm, or start a playful weekend challenge. |

---

## 4. Core Domain Glossary

Future AI agents and contributors must use these exact domain terms consistently across code, copy, and UI:

- **Swimmer:** An authenticated user with a display name, home city, timezone, and default pool/unit preferences.
- **Lane:** A private, invite-only shared space (default: 2 Swimmers; soft cap: 6) that scopes all swims, goals, splashes, and pools.
- **Pool:** A saved swimming location belonging to a Swimmer (or shared in the Lane), categorized as `outdoor_pool`, `indoor_pool`, or `open_water`, with a default length (`25m`, `50m`, or `open`) and optional coordinates for automatic weather lookup.
- **Swim (Postcard):** A single logged swim session containing distance (meters), optional lane count, optional duration, pool reference, local weather/temperature snapshot, vibe tag, optional short note, and optional photo.
- **Splash:** A lightweight, single-tap asynchronous nudge sent to the Lane (e.g., *"Heading to the pool"*, *"Your turn!"*, *"Freezing water today"*), triggering a push notification.
- **Crossing:** A long-term cooperative distance journey that sums all Swimmers' meters in the Lane against meaningful geographic milestones (e.g., *Bodensee*, *Across the Alps*, *Germany to Cyprus*).
- **Wave:** The Lane's shared weekly rhythm indicator (e.g., both Swimmers completing at least 1–2 swims in a week keeps the Wave rolling—forgiving of rest days, celebrating consistency).
- **Challenge:** An optional, time-boxed mini-event (3 days, 1 week, or 1 month) in either **Co-op** mode (e.g., *"Swim 10 km together this week"*) or **Friendly Duel** mode (e.g., *"Most meters this weekend"*).

---

## 5. Feature Architecture

### 5.1 MVP Scope (v1.0 — Ship First)

#### 1. The Dual-Location Lane Header (Germany ↔ Cyprus Presence)
- Always visible at the top of the Home (**Lane**) view.
- Displays both Swimmers side-by-side: local time (highlighting the 1-hour offset), live local weather & air temperature at their home city or favorite pool, and last swim recency (*"Swam 3h ago"*).
- Visually bridges the physical distance every time the app opens.

#### 2. 15-Second Poolside Swim Logger
- Accessible via a prominent center action button from any screen.
- **Inputs (smart defaults pre-filled from last swim):**
  - **Pool:** Quick-select chip from saved Pools (e.g., *Nordbad 50m*, *Limassol Olympic 50m*, *Lady's Mile Sea*).
  - **Distance:** Either tap **Lanes** (auto-multiplied by pool length: e.g., `30 × 50m = 1,500m`) or enter **Meters** directly, with quick-increment chips (`+100m`, `+250m`, `+500m`).
  - **Duration (optional):** Simple minutes input (auto-calculates pace per 100m if entered).
  - **Vibe Tag (1 tap):** e.g., `Smooth`, `Tough`, `Freezing`, `Sun-drenched`, `Fast`, `Meditative`.
  - **Water Temp (optional):** Quick slider/pill (e.g., `22°C`).
  - **Postcard Note & Photo (optional):** One-line note + 1 photo of the pool, sea, or post-swim coffee/fries.
- **Auto-enriched:** Automatically snapshots current local weather and air temp via coordinates when logged.
- **Offline-capable:** Saves locally if the swimmer is inside a concrete *Hallenbad* with no signal and syncs automatically once back online.

#### 3. Swim Postcards Feed
- A clean, chronological feed of logged Swims from both friends.
- Each card feels like a **digital postcard from the pool**: Swimmer name, Pool & city, Weather badge, Distance & pace, Vibe pill, optional photo, and note.
- **Reactions:** One-tap tailored reactions (`🏊` Nice set, `🥶` Respect for cold water, `☀️` Jealous of that sun, `🍟` Earned the Freibad fries, `🌊` Great vibe, `🔥` Strong swim) plus lightweight single-thread comments.

#### 4. "Splash" Nudges & Push Notifications
- One-tap quick pings on the Home view to break inertia:
  - *"Packing my goggles 🥽"* (pre-swim signal)
  - *"Just finished — your turn! 🌊"* (post-swim baton pass)
  - *"Pool check — you swimming this week? 👀"* (gentle nudge)
  - Custom short splash (max 80 chars).
- Delivered via Web Push Notifications (with quiet-hours respect so a 7:00 AM Cyprus swim doesn't wake Germany at 6:00 AM if quiet hours are enabled).

#### 5. Shared "Crossing" & Weekly "Wave"
- **The Crossing (Co-op Distance Tracker):** Combines both Swimmers' meters toward a shared visual journey.
  - Default milestone ladder (unlockable sequentially, all-time or seasonal):
    1. *Warm-Up Lap* — 10 km
    2. *Crossing Lake Constance (Bodensee)* — 63 km
    3. *Cyprus Coastline Loop (Limassol → Paphos)* — 150 km
    4. *Across the Alps* — 350 km
    5. *The Adriatic Hop* — 800 km
    6. *Germany to Cyprus* — 2,500 km (ultimate lifetime badge)
  - Shows each Swimmer's contribution proportionally on the progress track without turning it into a stressful competition.
- **The Wave (Weekly Rhythm):** Tracks consecutive weeks where *both* Swimmers logged at least their personal weekly target (default: 1 swim/week, configurable). Includes a "Pause / Travel Week" toggle so vacations or illness don't unfairly kill morale.

#### 6. Friendly Challenges
- Create a lightweight challenge in 2 taps:
  - **Co-op:** *"Swim 10 km together this month"*
  - **Duel:** *"Most meters this week"* or *"Most sessions in May"*
- Live progress bar showing both Swimmers, plus a celebratory summary card when a challenge concludes.

#### 7. Poolbook (Saved Spots)
- A personal & shared directory of pools and open-water spots in Germany and Cyprus.
- Tracks total meters swum at each pool, average water temp reported, and quick notes (*"Lane 3 is usually empty after 18:30"*).

---

### 5.2 Future Enhancements (v2.0 — Post-MVP)

- **Watch & Health Imports:** One-tap import of `.gpx` / `.fit` files or Strava / Apple Health / Garmin sync so watch wearers don't even have to type meters.
- **Seasonal Wrap-Up ("Summer Postcard"):** End-of-summer and end-of-year visual recap comparing Germany vs. Cyprus weather, total shared km, favorite pools, and funniest notes.
- **Live "Swim Together" Timer:** Optional synchronized countdown when both happen to be at their pools at the same time (*"Paolo is in the water right now"*).
- **Small Crew Expansion:** Smooth invite flow for adding 1–4 more swim friends to a Lane without cluttering the 2-person default layout.

---

### 5.3 Explicit Non-Goals (Out of Scope)

To protect simplicity and prevent feature bloat, Lanemate will **not** include:
- Public profiles, global leaderboards, or friend discovery.
- Complex stroke-by-stroke analytics (SWOLF, stroke rate, heart-rate zones, split-by-split interval builders).
- Monetization, ads, subscriptions, or gamified loot boxes.
- Native iOS/Android app-store builds (a well-crafted installable PWA covers both phones cleanly with zero app-store friction).

---

## 6. Key User Flows & Acceptance Criteria

### Flow A: Invite & Onboarding (Under 2 Minutes)
1. Creator signs up with email (Magic Link), sets name, home city (*Germany*), and creates a Lane (*"Germany ↔ Cyprus"*).
2. App generates a single-use invite link to send to Paolo via WhatsApp/Signal.
3. Paolo opens the link, signs in via Magic Link, sets his name & home city (*Cyprus*), adds his first Pool, and is immediately inside the shared Lane.
4. Prompt encourages installing the PWA to the Home Screen and enabling Push Notifications.

### Flow B: Logging a Swim Poolside
- **Given** an authenticated Swimmer taps the central `+ Log Swim` button,
- **When** they accept their default Pool, tap `30 lanes` (auto-computing `1,500m`), pick vibe `Sun-drenched`, and tap `Post to Lane`,
- **Then** the Swim appears immediately in the feed (optimistic UI), updates the Crossing & Wave totals, snapshots local weather, and sends a push notification to their Lanemate.
- **Offline fallback:** If offline, the swim is queued locally, clearly marked *"Saved offline — will sync"*, and synced automatically upon reconnection.

### Flow C: Sending a Splash
- **Given** a Swimmer is on the Home screen,
- **When** they tap a Splash chip (e.g., *"Heading to the pool"*),
- **Then** a subtle confirmation appears, the Splash shows in the Lane activity strip for 12 hours, and the other Swimmer receives a push notification (respecting quiet hours).

---

## 7. Success Metrics (Qualitative & Quantitative)

Because Lanemate is a personal companion app, success is measured by sustained real-world habit retention, not growth vanity metrics:
- **Weekly Wave Continuity:** Both friends log at least 1 swim/week during active swimming months.
- **Logging Speed:** Median time from opening the Log sheet to saving a Swim is **< 15 seconds**.
- **Reciprocity Rate:** > 60% of Swim Postcards receive a reaction, comment, or a reciprocal swim within 72 hours.
- **Zero-Friction Reliability:** Zero lost swim logs when logging from low-connectivity indoor pools.
