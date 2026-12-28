# Pacemate — Product Vision

> **Document Purpose:** Source-of-truth product specification for **Pacemate**, written to guide human builders and future AI engineering/design agents.
> **Status:** v2.0 — Three-Sport Vision (Swimming, Running, Cycling)
> **Companion Docs:** [Technical Architecture](./architecture.md) · [Design Guideline](./design-guideline.md)

---

## 1. The Story & Problem

Good movement habits thrive on companionship—meeting a friend at the local *Freibad* for morning 50m sets, lacing up for a Sunday riverside run, or rolling out into the hills for a Saturday coffee ride.

Then life spreads friends across cities and countries:
- **Swimming:** Richard in **Heidelberg** and Paolo in **Paphos, Cyprus** (+1 hour).
- **Running:** Richard in **Heidelberg**, Ben in **Frankfurt**, and Hendrik in **Eindhoven**.
- **Cycling:** Richard in **Heidelberg** and Ines in **Karlsruhe**.

Distance breaks the natural glue of a shared ritual:
- Generic fitness apps (Strava, Garmin Connect, Apple Fitness) optimize for public broadcasts, global leaderboards, KOM segments, and dense telemetry—not for the quiet camaraderie of close friends keeping a habit alive apart.
- Chat apps (WhatsApp, Signal) bury updates under everyday messages and provide no sense of shared momentum, cumulative distance, or playful accountability.

**The core question Pacemate answers:**
*How do close friends swimming, running, or cycling in different cities, climates, and time zones still feel like they are moving side by side?*

---

## 2. Product Vision & Principles

**Vision:** Different cities, same rhythm. Swim, run, and ride together.

**Pacemate** is an intimate, mobile-first PWA built around private, sport-dedicated **Circles** (2–6 friends each). Each of the three core sports—**Swimming**, **Running**, and **Cycling**—is a first-class experience with its own native units, pace/speed calculations, saved spots & routes, atmosphere tags, reactions, nudges, and geographic distance crossings.

### Guiding Product Principles
1. **Intimate, Never Broadcast:** Dedicated private **Circles** of 2–6 friends per sport. No public feeds, no follower counts, no strangers, no algorithmic noise.
2. **15-Second Outdoor Logging:** Whether with wet hands on a pool deck, sweaty thumbs after a run, or cycling gloves at a café stop, logging a session must take under 15 seconds—and work offline.
3. **First-Class Across All Three Sports:** Swimming isn't bolted onto running, and cycling isn't an afterthought. Every sport has native distance controls (lanes/meters vs. km), native pace/speed (`/100m`, `/km`, `km/h`), native context (water temp vs. elevation gain), and calibrated milestone ladders.
4. **Atmosphere Over Telemetry:** Distance and pace matter, *and* so does the fact that it was 11°C and raining in Heidelberg while Paolo swam in 27°C Paphos sun, or that Hendrik caught a crisp Dutch morning in Eindhoven while Ben ran along the Main in Frankfurt.
5. **Warm Accountability, Zero Guilt:** Motivate through shared weekly **Rhythm** (with travel/rest week pauses) and playful 1-tap **Pings**, never punishing broken daily streaks.
6. **Co-op First, Friendly Rivalry Second:** The default frame is *us together* (combined Crossing distance, shared weekly Rhythm), accented by lighthearted challenges.

---

## 3. Core Domain Glossary

Future AI agents and contributors must use these exact domain terms consistently across code, copy, and UI:

- **Sport:** `'swimming' | 'running' | 'cycling'`. Each Circle belongs to one Sport, which configures its visual accent, metrics, spots, vibes, reactions, nudges, and crossings.
- **Member (Pacemate):** An authenticated user with a display name, home city, country code, IANA timezone, and personal weekly target / quiet hours.
- **Circle:** A private, invite-only space for 2–6 Members dedicated to a single Sport (e.g., *Heidelberg ↔ Paphos* for Swimming, *Heidelberg · Frankfurt · Eindhoven* for Running, *Heidelberg ↔ Karlsruhe* for Cycling).
- **Spot:** A saved location or favorite route in a Circle's Spotbook:
  - *Swimming ("Poolbook"):* `outdoor_pool`, `indoor_pool`, or `open_water`, with optional lane length (`25m` / `50m`).
  - *Running ("Run Routes"):* `road`, `trail`, `track`, or `park`, with optional typical distance and elevation gain.
  - *Cycling ("Bike Routes"):* `road_ride`, `gravel`, `commute`, or `climb`, with optional typical distance and elevation gain.
- **Session (Postcard):** A single logged swim, run, or ride with distance (stored in meters), optional duration, sport-native metadata (lanes & water temp for swimming; elevation gain for running/cycling), local weather snapshot, vibe tag, optional short note, and optional photo.
- **Ping:** A lightweight, single-tap asynchronous nudge active for 12 hours, styled natively per sport (*Splash* for swimming, *Stride Ping* for running, *Wheel Ping* for cycling).
- **Crossing:** A long-term cooperative distance journey that sums all Members' distance in a Circle against sport-calibrated geographic milestones.
- **Rhythm:** The Circle's shared weekly consistency streak (every Member meets their weekly target or activates a forgiving Travel/Rest Pause).
- **Challenge:** An optional, time-boxed mini-event (3 days, 1 week, or 1 month) in either **Co-op** mode or **Friendly Duel** mode.

---

## 4. Feature Architecture

### 4.1 MVP Scope (v1.0)

#### 1. 1-Tap Circle & Sport Switcher + Multi-City Presence Header
- A compact top switcher lets a Member jump between their **Swim**, **Run**, and **Ride** Circles in one tap, smoothly adapting the active sport's accent color and native vocabulary.
- The **Circle Presence Header** shows every friend in the active Circle (2-column split for pairs, balanced 3-up strip for trios) with their home city, local clock (highlighting timezone offsets like `+1h`), live weather/temperature, and last-session recency on tap.

#### 2. 15-Second Sport-Native Quick-Log Sheet
- Accessible from the central `+` button anywhere in the app.
- Pre-fills smart defaults from the active Member's last session in the current Circle:
  - **Swimming:** Pool selector, `Lanes | Meters` toggle, `-4 / +2 / +4 / +10` lanes or `-100 / +100 / +250 / +500` m steppers, live `/100m` pace, water temp °C, vibes (`Smooth`, `Sun-drenched`, `Tough`, `Freezing`, `Fast`, `Meditative`).
  - **Running:** Route selector, `km` hero display with `-1 / +1 / +2 / +5 km` steppers and quick distance chips (`5k`, `10k`, `15k`), live `/km` pace, optional elevation gain (m), vibes (`Easy`, `Runner's High`, `Tempo`, `Gritty`, `Rainy`, `Scenic`).
  - **Cycling:** Route selector, `km` hero display with `-5 / +5 / +10 / +25 km` steppers and quick distance chips (`30k`, `50k`, `80k`), live `km/h` average speed, optional elevation gain (m), vibes (`Tailwind`, `Headwind`, `Climby`, `Coffee Spin`, `Fast`, `Golden Hour`).
- Auto-snapshots local weather and works offline with IndexedDB photo queueing.

#### 3. Postcards Feed
- Chronological feed of Sessions inside the active Circle.
- Each postcard shows Member, city & spot, weather pill, sport-native hero metric (`1,500 m · 2:16 /100m`, `10.2 km · 5:06 /km`, `48.5 km · 26.5 km/h`), optional elevation or water temp, vibe pill, optional photo, note, sport-tailored 1-tap reactions, and lightweight replies.

#### 4. One-Tap Pings & Quiet Hours
- Sport-native 1-tap nudges (`🥽 Going in` / `🌊 Your turn` for swimming; `👟 Lacing up` / `🏃 Your turn` for running; `🚴 Rolling out` / `☕ Café spin?` for cycling) plus custom short messages (max 80 chars).
- Respects each recipient's local quiet hours across time zones.

#### 5. Shared Crossings, Weekly Rhythm & Challenges
- **Crossings:** Proportional multi-member progress track calibrated to each sport:
  - *Swimming:* Warm-Up Lap (10 km) → Crossing Lake Constance (63 km) → Cyprus Coastline Loop (150 km) → Across the Alps (350 km) → The Adriatic Hop (800 km) → Germany to Cyprus (2,500 km).
  - *Running:* Park Loop Warm-Up (50 km) → Heidelberg to Frankfurt (90 km) → Rhine–Main Trail (200 km) → Frankfurt to Eindhoven (330 km) → Three-City Triangle (720 km) → Across Europe (1,500 km).
  - *Cycling:* Sunday Spin (100 km) → Kraichgau Loop (250 km) → Heidelberg ↔ Karlsruhe × 5 (550 km) → Black Forest Grand Tour (1,000 km) → Rhine Valley Source to Sea (1,320 km) → Tour of the Alps (2,500 km).
- **Weekly Rhythm:** Consecutive weeks where every Member in the Circle meets their weekly target or toggles a forgiving Travel/Rest Pause.
- **Friendly Challenges:** Co-op or Duel mini-events with distance or session count goals across 2 or more Circle members.

#### 6. Spotbook (Pools & Routes)
- Saved directory of pools, running routes, and cycling loops per Circle, showing cumulative distance logged, session count, and sport-specific stats (average water temp for pools; typical distance & elevation gain for routes).

---

### 4.2 Explicit Non-Goals (Out of Scope)

- Public profiles, global leaderboards, KOM segments, or stranger discovery.
- Dense biomechanical telemetry (SWOLF, power meters, cadence zones, lactate thresholds, heart-rate zone charts).
- Monetization, ads, or guilt-inducing daily streaks.
