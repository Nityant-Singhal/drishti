# Drishti — Calm Eye Sanctuary

**Drishti** is a zero-dependency, static web app designed for short, enjoyable post-study eye-care breaks on both desktop and mobile browsers. It has **no scores, no coins, no win/loss states, and no guilt** — just restorative 90-second guided exercises that break up long near-focus sessions within 50 cm.

**Live App:** https://nityant-singhal.github.io/drishti/

## Features

- **7 Guided Eye-Exercise Games** *(90s default, configurable to 60s / 90s / 120s)*:
  1. **Horizon Shift** (`Far Focus` · `Eyes-Off`) — 20-20-20 distance reset alternating near anchors with far window gazes.
  2. **Firefly Drift** (`Smooth Pursuit` · `Screen Follow`) — smoothly interpolated figure-8s, orbits, diagonals, vertical ribbons, and inward spirals.
  3. **Lotus Blink** (`Dry-Eye Relief` · `Eyes-Off`) — full slow blinks, butterfly flutters, and breath-synced deep blinks synced to a blooming canvas lotus.
  4. **Starlight Compass** (`Eye Agility` · `Screen Follow`) — gentle guided hops across 8 compass stars with pentatonic tone mapping.
  5. **Depth Weaver** (`Focus Agility` · `Eyes-Off`) — near-mid-far accommodative rock across thumb (20 cm), screen glyph, and far distance (3–6+ m).
  6. **Peripheral Bloom** (`Soft Gaze` · `Screen Follow`) — relaxed center gaze releasing tunnel-vision fatigue via blooming edge petals.
  7. **Warm Palming** (`Deep Rest` · `Eyes Closed`) — warm cupped-palm darkness sanctuary with 4–6 breathing and singing bowl harmonics.
- **4 Guided Routines + Custom Flow Builder** — seamlessly chains 2–5 games with 8-second breathing transitions (and a `Skip Wait` button).
- **Pre-Game Cue Selector** — choose `Chimes + Voice`, `Chimes Only` (with tappable Tone Key preview for eyes-off games), or `Visual Only` (100% silent with 16 px peripheral edge-glow cues).
- **Bulletproof Auto-Pause & Wake Lock** — tracks active time via `performance.now()` delta accumulation and instantly pauses, freezes the canvas, silences Web Speech/Audio, and releases Wake Lock whenever the tab switches, the window blurs, or the phone locks.
- **Activity Journal & 12-Week Heatmap** — strictly local calendar dates (`drishti_state_v1` in `localStorage`), streaks, category balance chart, daily history log, and JSON Export/Import backup.
- **3 Eye-Friendly Themes** — *Warm Forest Night* (default), *Deep Midnight* (OLED), and *Soft Paper* (warm cream).

## Keyboard Shortcuts (Desktop)

| Key | Action |
|-----|--------|
| `Space` | Pause / Resume active session |
| `M` | Toggle mute without leaving the session |
| `Esc` | Exit session (offers Save & Exit after 20s) |

## Running Locally

Because Drishti uses native ES Modules (`<script type="module" src="./js/app.js">`), serve the root folder with any static server:

```bash
npx serve .
# or
python -m http.server 8000
```

Zero build step, zero npm packages, zero external CDNs — all icons are inline SVG and all chimes are synthesized in real time using the Web Audio API.

## Deployment

Served directly from the `main` branch root (`/`) on GitHub Pages using relative `./` paths so it works seamlessly at `https://<username>.github.io/<repo-name>/`.

> **Note:** Eye exercises help ease strain, dryness, and focusing stiffness — they do not replace professional eye exams, outdoor daylight breaks, or prescription care.
