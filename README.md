<p align="center">
  <img src="screenshots/banner.svg" alt="Drishti — Calm Eye Sanctuary" width="100%" />
</p>

<p align="center">
  <a href="https://nityant-singhal.github.io/drishti/"><img src="https://img.shields.io/badge/▶_Open_Sanctuary-7EC4A8?style=for-the-badge&logoColor=101514" alt="Open Sanctuary" /></a>
  <img src="https://img.shields.io/badge/7_Guided_Exercises-18201E?style=for-the-badge" alt="7 Guided Exercises" />
  <img src="https://img.shields.io/badge/Zero_Dependencies-18201E?style=for-the-badge" alt="Zero Dependencies" />
  <img src="https://img.shields.io/badge/No_Scores_•_No_Guilt-18201E?style=for-the-badge" alt="No Scores No Guilt" />
</p>

<p align="center">
  A calm, static web app for short, restorative <strong>90-second post-study eye-care breaks</strong> on desktop and mobile. No scores, no coins, no win/loss states — just gentle exercises to relax near-focus eye strain.
</p>

---

## Gallery

<p align="center">
  <img src="screenshots/drishti-home.png" alt="Drishti Home — Warm Forest Night Theme" width="96%" />
  <br/><sub><strong>Play Sanctuary</strong> · Pre-game cue selector, featured quick break &amp; 7 guided exercises</sub>
</p>

<table>
  <tr>
    <td width="50%" align="center">
      <img src="screenshots/drishti-exercise.png" alt="Drishti — Firefly Drift Live Guided Exercise" width="100%" />
      <br/><sub><strong>Firefly Drift (Live Session)</strong> · Smooth pursuit animation &amp; calm guidance</sub>
    </td>
    <td width="50%" align="center">
      <img src="screenshots/drishti-routines.png" alt="Drishti Routines & Custom Flow Builder" width="100%" />
      <br/><sub><strong>Routines &amp; Custom Flows</strong> · Chain 2–5 exercises with breathing waits</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="screenshots/drishti-activity.png" alt="Drishti Activity Journal & 12-Week Heatmap" width="100%" />
      <br/><sub><strong>Activity Journal</strong> · Local 12-week heatmap, streaks &amp; JSON backup</sub>
    </td>
    <td width="50%" align="center">
      <img src="screenshots/drishti-settings.png" alt="Drishti Settings — Voice, Auto-Pause & JSON Backup" width="100%" />
      <br/><sub><strong>Settings &amp; Portability</strong> · Voice pace, auto-pause, JSON backup &amp; care guide</sub>
    </td>
  </tr>
</table>

---

## The 7 Guided Exercises *(60s / 90s / 120s)*

| Exercise | Focus | Style | What You Do |
| :--- | :--- | :--- | :--- |
| **Horizon Shift** | Far Focus | Eyes-Off | 20-20-20 distance reset alternating near anchors with far window gazes |
| **Firefly Drift** | Smooth Pursuit | Screen Follow | Follow figure-8s, orbits, diagonals, ribbons &amp; inward spirals |
| **Lotus Blink** | Dry-Eye Relief | Eyes-Off | Full slow blinks, butterfly flutters &amp; breath-synced deep blinks |
| **Starlight Compass** | Eye Agility | Screen Follow | Gentle guided hops across 8 compass stars with pentatonic chimes |
| **Depth Weaver** | Focus Agility | Eyes-Off | Near-mid-far accommodative rock across thumb, screen &amp; far distance |
| **Peripheral Bloom** | Soft Gaze | Screen Follow | Relaxed center gaze releasing tunnel-vision fatigue via edge petals |
| **Warm Palming** | Deep Rest | Eyes Closed | Cupped-palm darkness sanctuary with 4–6 breathing &amp; singing bowls |

---

## Highlights & Controls

- **3 Cue Modes** — `Chimes + Voice`, `Chimes Only` (with Tone Key preview), or silent `Visual Only` peripheral edge-glow cues.
- **Auto-Pause & Wake Lock** — Pauses, freezes the canvas, silences Web Speech/Audio, and releases Wake Lock automatically when switching tabs or locking your phone.
- **Shortcuts (Desktop)** — `Space` Pause/Resume · `M` Mute · `Esc` Exit session *(Save & Exit offered after 20s)*.
- **Strictly Local** — Zero build step, zero npm packages, zero external CDNs; all progress lives in `localStorage` (`drishti_state_v1`) with JSON export/import.

```bash
npx serve .
# or
python -m http.server 8000
```

> **Note:** Eye exercises help ease strain, dryness, and focusing stiffness — they do not replace professional eye exams, outdoor daylight breaks, or prescription care.

---

<p align="center"><sub>© 2026 <strong>Nityant Singhal</strong> · Served from <code>main</code> on GitHub Pages.</sub></p>
