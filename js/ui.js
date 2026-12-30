/* ==========================================================================
   Drishti — UI Renderers for All 4 Tabs
   Clean, decluttered DOM rendering with inline SVGs and zero external deps.
   ========================================================================== */

import {
  getSettings,
  getTodayStats,
  getTotalStats,
  getHeatmapData,
  getCategoryBreakdown,
  getGroupedHistory,
  formatDurationCompact,
  formatClock,
} from './storage.js';
import { GAMES, GAME_MAP, ROUTINES, CATEGORIES } from './games.js';
import { getAvailableVoices } from './audio.js';

const CUE_META = {
  'chimes-voice': {
    short: 'Chimes + Voice',
    caption: 'Soft chimes with short spoken commands — ideal when looking away or closing your eyes.',
  },
  'chimes-only': {
    short: 'Chimes Only',
    caption: 'Gentle tones only. Eyes-off games show a quick tappable tone guide before starting.',
  },
  'visual-only': {
    short: 'Visual Only',
    caption: '100% silent for libraries or quiet rooms. Uses soft edge-glow cues and bold prompts.',
  },
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  if (hour >= 17 && hour < 22) return 'Good evening';
  return 'Quiet night break';
}

function formatMinutesOneDec(seconds) {
  const mins = seconds / 60;
  return `${mins.toFixed(1)} min`;
}

function getModeBadgeClass(screenMode) {
  if (screenMode === 'Eyes-Off') return 'badge-accent';
  if (screenMode === 'Eyes Closed') return 'badge-lavender';
  return 'badge-neutral';
}

function getBenefitBadgeClass(category) {
  if (category === 'far-focus') return 'badge-accent';
  if (category === 'deep-rest') return 'badge-lavender';
  return 'badge-primary';
}

export function renderTodayPillHTML() {
  const today = getTodayStats();
  const sessLabel = today.sessionsCount === 1 ? '1 session' : `${today.sessionsCount} sessions`;
  const streakLabel = today.currentStreak === 1 ? '1-day streak' : `${today.currentStreak}-day streak`;
  return `
    <button class="today-pill" data-nav="activity" aria-label="View daily activity">
      <span class="today-pill-dot" aria-hidden="true"></span>
      <span>Today: <strong>${formatMinutesOneDec(today.activeSeconds)}</strong></span>
      <span class="sep">·</span>
      <span>${sessLabel}</span>
      <span class="sep">·</span>
      <span>${streakLabel}</span>
    </button>
  `;
}

function renderCueSegmentedHTML(activeMode, contextPrefix = 'home') {
  const opts = [
    {
      id: 'chimes-voice',
      label: 'Chimes + Voice',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a9.5 9.5 0 0 1 0 14"/></svg>`,
    },
    {
      id: 'chimes-only',
      label: 'Chimes Only',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>`,
    },
    {
      id: 'visual-only',
      label: 'Visual Only',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.8"/></svg>`,
    },
  ];
  return `
    <div class="segmented" role="radiogroup" aria-label="Cue mode">
      ${opts
        .map(
          (o) => `
          <button
            type="button"
            class="segmented-btn ${activeMode === o.id ? 'active' : ''}"
            role="radio"
            aria-checked="${activeMode === o.id}"
            data-cue-mode="${o.id}"
            data-cue-ctx="${contextPrefix}"
          >
            ${o.icon}
            <span>${o.label}</span>
          </button>
        `
        )
        .join('')}
    </div>
  `;
}

export function renderPlayTab(container) {
  const settings = getSettings();
  const durClock = formatClock(settings.durationSec);
  const featMin = ((settings.durationSec * 3) / 60).toFixed(1);
  const cueInfo = CUE_META[settings.cueMode] || CUE_META['chimes-voice'];

  container.innerHTML = `
    <div class="play-header">
      <div class="play-header-left">
        <span class="play-logo-mobile" aria-hidden="true">
          <svg viewBox="0 0 40 40" fill="none">
            <path d="M20 5C25 11 27 16 27 20C27 24 25 29 20 35C15 29 13 24 13 20C13 16 15 11 20 5Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.5"/>
            <path d="M4 20C9 12.5 14.5 9.5 20 9.5C25.5 9.5 31 12.5 36 20C31 27.5 25.5 30.5 20 30.5C14.5 30.5 9 27.5 4 20Z" fill="var(--bg)" stroke="var(--text)" stroke-width="1.9" stroke-linejoin="round"/>
            <circle cx="20" cy="20" r="5.2" fill="var(--primary)"/>
            <circle cx="20" cy="20" r="2.2" fill="var(--bg)"/>
            <circle cx="21.6" cy="18.3" r="1.2" fill="var(--accent)"/>
          </svg>
        </span>
        <div>
          <h1 class="play-greeting">${getGreeting()}</h1>
          <p class="play-subgreeting">Short, calm eye resets for post-study breaks — no scores, no rush.</p>
        </div>
      </div>
      <div class="mobile-today-pill-wrap">
        ${renderTodayPillHTML()}
      </div>
    </div>

    <div class="cue-selector-section">
      <div class="cue-selector-row">
        <span class="cue-selector-label">Pre-game cue style</span>
        ${renderCueSegmentedHTML(settings.cueMode, 'home')}
      </div>
      <p class="cue-helper-caption">${escapeHtml(cueInfo.caption)}</p>
    </div>

    <div class="featured-banner">
      <div class="featured-copy">
        <span class="featured-eyebrow">Featured Quick Break · ${featMin} min</span>
        <h2 class="featured-title">Post-Study Break (${featMin} min)</h2>
        <p class="featured-seq">
          <strong>Lotus Blink</strong> → <strong>Horizon Shift</strong> → <strong>Warm Palming</strong>
        </p>
      </div>
      <button class="btn btn-primary featured-cta" data-start-routine="post-study-reset">
        <span>Start Break</span>
        <span aria-hidden="true">→</span>
      </button>
    </div>

    <div class="section-heading-row">
      <h2 class="section-heading">7 Eye-Exercise Games</h2>
      <span class="section-note">${durClock} each · auto-pauses in background</span>
    </div>

    <div class="games-grid">
      ${GAMES.map(
        (g) => `
          <article class="game-card cat-${g.category}">
            <div class="game-card-top">
              <div class="game-icon-box" aria-hidden="true">${g.icon}</div>
              <div class="game-badges">
                <span class="pill-badge ${getBenefitBadgeClass(g.category)}">${escapeHtml(g.benefitLabel)}</span>
                <span class="pill-badge ${getModeBadgeClass(g.screenMode)}">${escapeHtml(g.screenMode)}</span>
              </div>
            </div>
            <div class="game-card-body">
              <h3 class="game-card-title">${escapeHtml(g.name)}</h3>
              <p class="game-card-desc">${escapeHtml(g.description)}</p>
            </div>
            <button class="btn btn-secondary btn-sm game-card-btn" data-start-game="${g.id}">
              Start · ${durClock}
            </button>
          </article>
        `
      ).join('')}
    </div>
  `;
}

export function renderRoutinesTab(container, customSelection = []) {
  const settings = getSettings();
  const gameDur = settings.durationSec;

  const customTotalMin = ((customSelection.length * gameDur) / 60).toFixed(1);
  const canStartCustom = customSelection.length >= 2 && customSelection.length <= 5;

  container.innerHTML = `
    <div class="page-intro">
      <h1 class="page-title">Guided Flows</h1>
      <p class="page-subtitle">Curated playlists that chain exercises seamlessly with an 8-second breathing pause between each game.</p>
    </div>

    <div class="routines-grid">
      ${ROUTINES.map((r) => {
        const mins = ((r.gameIds.length * gameDur) / 60).toFixed(1);
        const steps = r.gameIds
          .map((id) => GAME_MAP.get(id)?.name || id)
          .map((name) => `<span class="routine-step-chip">${escapeHtml(name)}</span>`)
          .join('<span class="routine-arrow" aria-hidden="true">→</span>');
        return `
          <article class="routine-card">
            <div class="routine-card-header">
              <div>
                <h2 class="routine-title">${escapeHtml(r.name)}</h2>
                <p class="routine-desc">${escapeHtml(r.description)}</p>
              </div>
              <span class="pill-badge badge-primary">${mins} min</span>
            </div>
            <div class="routine-steps">${steps}</div>
            <div>
              <button class="btn btn-primary btn-sm" data-start-routine="${r.id}">
                Start Flow · ${r.gameIds.length} games
              </button>
            </div>
          </article>
        `;
      }).join('')}
    </div>

    <div class="builder-card">
      <div class="builder-header">
        <div>
          <h2 class="card-block-title">Custom Flow Builder</h2>
          <p class="card-block-subtitle">Tap 2 to 5 games in the order you want to play them.</p>
        </div>
        <span class="pill-badge ${canStartCustom ? 'badge-primary' : 'badge-neutral'}">
          ${customSelection.length} / 5 selected${customSelection.length > 0 ? ` · ${customTotalMin} min` : ''}
        </span>
      </div>

      <div class="builder-games-grid">
        ${GAMES.map((g) => {
          const orderIdx = customSelection.indexOf(g.id);
          const isSelected = orderIdx !== -1;
          return `
            <button
              type="button"
              class="builder-toggle ${isSelected ? 'selected' : ''}"
              data-toggle-custom="${g.id}"
              aria-pressed="${isSelected}"
            >
              <span class="builder-order-num">${isSelected ? orderIdx + 1 : '+'}</span>
              <span class="builder-toggle-meta">
                <span class="builder-toggle-name">${escapeHtml(g.name)}</span>
                <span class="builder-toggle-cat">${escapeHtml(g.screenMode)} · ${escapeHtml(g.benefitLabel)}</span>
              </span>
            </button>
          `;
        }).join('')}
      </div>

      <div class="builder-footer">
        <div class="builder-selected-summary">
          ${
            customSelection.length === 0
              ? 'Select at least 2 exercises to build your own break.'
              : customSelection.map((id) => escapeHtml(GAME_MAP.get(id)?.name || id)).join(' → ')
          }
        </div>
        <div class="builder-actions">
          ${customSelection.length > 0 ? '<button type="button" class="btn btn-ghost btn-sm" id="custom-clear-btn">Clear</button>' : ''}
          <button type="button" class="btn btn-primary btn-sm" id="custom-start-btn" ${canStartCustom ? '' : 'disabled'}>
            Start Custom Flow
          </button>
        </div>
      </div>
    </div>
  `;
}

export function renderActivityTab(container) {
  const stats = getTotalStats();
  const heatmap = getHeatmapData();
  const breakdown = getCategoryBreakdown();
  const groups = getGroupedHistory();

  const dayLabels = ['Sun', '', 'Tue', '', 'Thu', '', 'Sat'];

  container.innerHTML = `
    <div class="page-intro">
      <h1 class="page-title">Activity &amp; Streak</h1>
      <p class="page-subtitle">Saved locally in your browser. Missed days simply stay quiet — no pressure, no lost points.</p>
    </div>

    <div class="stats-grid">
      <div class="stat-card highlight">
        <span class="stat-value">${stats.currentStreak} ${stats.currentStreak === 1 ? 'day' : 'days'}</span>
        <span class="stat-label">Current Streak</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">${stats.bestStreak} ${stats.bestStreak === 1 ? 'day' : 'days'}</span>
        <span class="stat-label">Best Streak</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">${stats.totalMinutes.toFixed(1)}</span>
        <span class="stat-label">Total Minutes</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">${stats.daysPracticed}</span>
        <span class="stat-label">Days Practiced</span>
      </div>
    </div>

    <div class="card-block">
      <div class="card-block-header">
        <div>
          <h2 class="card-block-title">12-Week Activity Heatmap</h2>
          <p class="card-block-subtitle">Hover or tap any day to inspect minutes and sessions.</p>
        </div>
      </div>
      <div class="heatmap-scroll">
        <div class="heatmap-inner">
          <div class="heatmap-months">
            ${heatmap.monthLabels.map((m) => `<span>${escapeHtml(m)}</span>`).join('')}
          </div>
          <div class="heatmap-days">
            ${dayLabels.map((d) => `<span>${d}</span>`).join('')}
          </div>
          <div class="heatmap-grid" role="grid" aria-label="12-week activity calendar">
            ${heatmap.cells
              .map(
                (c) => `
                <button
                  type="button"
                  class="heat-cell ${c.isToday ? 'is-today' : ''} ${c.isFuture ? 'is-future' : ''}"
                  data-level="${c.level}"
                  data-date="${escapeHtml(c.dateLabel)}"
                  data-minutes="${c.minutes.toFixed(1)}"
                  data-sessions="${c.sessions}"
                  aria-label="${escapeHtml(c.dateLabel)}: ${c.minutes.toFixed(1)} minutes, ${c.sessions} sessions"
                  ${c.isFuture ? 'tabindex="-1" disabled' : ''}
                ></button>
              `
              )
              .join('')}
          </div>
        </div>
      </div>
      <div class="heatmap-legend" aria-hidden="true">
        <span>Less</span>
        <span class="legend-swatch" data-level="0"></span>
        <span class="legend-swatch" data-level="1"></span>
        <span class="legend-swatch" data-level="2"></span>
        <span class="legend-swatch" data-level="3"></span>
        <span class="legend-swatch" data-level="4"></span>
        <span>More (9+ min)</span>
      </div>
    </div>

    <div class="card-block">
      <div class="card-block-header">
        <div>
          <h2 class="card-block-title">Eye-Care Balance</h2>
          <p class="card-block-subtitle">Total active time across all four pillars.</p>
        </div>
      </div>
      <div class="balance-list">
        ${breakdown
          .map((item) => {
            const label = CATEGORIES[item.id]?.label || item.id;
            return `
              <div class="balance-item">
                <div class="balance-meta">
                  <span class="balance-name">${escapeHtml(label)}</span>
                  <span class="balance-value">${item.minutes.toFixed(1)} min · ${item.pct}%</span>
                </div>
                <div class="balance-track">
                  <div class="balance-fill cat-${item.id}" style="width: ${item.pct}%"></div>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    </div>

    <div class="card-block">
      <div class="card-block-header">
        <div>
          <h2 class="card-block-title">Daily History Log</h2>
          <p class="card-block-subtitle">Every completed game (or saved session of 20+ seconds).</p>
        </div>
      </div>
      ${
        groups.length === 0
          ? `
            <div class="empty-state">
              <p>No sessions logged yet. Take your first gentle 90-second break to start your journal.</p>
              <button class="btn btn-primary btn-sm" data-nav="play">Go to Play</button>
            </div>
          `
          : `
            <div class="history-scroll">
              ${groups
                .map(
                  (grp) => `
                  <div class="history-group">
                    <div class="history-date-label">
                      <span>${escapeHtml(grp.label)}</span>
                      <span>${formatDurationCompact(grp.totalSeconds)}</span>
                    </div>
                    ${grp.items
                      .map((s) => {
                        const gName = GAME_MAP.get(s.gameId)?.name || s.gameId;
                        const timeStr = new Date(s.timestamp).toLocaleTimeString(undefined, {
                          hour: 'numeric',
                          minute: '2-digit',
                        });
                        const cueStr = CUE_META[s.cueMode]?.short || s.cueMode;
                        return `
                          <div class="history-row">
                            <div class="history-row-main">
                              <span class="history-game">${escapeHtml(gName)}${s.completed ? '' : ' (Partial)'}</span>
                              <span class="history-sub">${escapeHtml(timeStr)} · ${escapeHtml(cueStr)}</span>
                            </div>
                            <div class="history-row-right">
                              <span class="history-duration">${formatDurationCompact(s.activeSeconds)}</span>
                            </div>
                          </div>
                        `;
                      })
                      .join('')}
                  </div>
                `
                )
                .join('')}
            </div>
          `
      }
    </div>
  `;
}

export function renderSettingsTab(container, clearConfirmArmed = false) {
  const settings = getSettings();
  const voices = getAvailableVoices();
  const volPct = Math.round(settings.volume * 100);

  const guideItems = [
    {
      title: 'Arm’s length & posture',
      body: 'Keep your laptop screen roughly an arm’s length away (50–70 cm) with the top edge near or slightly below eye level. Relax your jaw and shoulders when reading.',
    },
    {
      title: 'Breaking the 50 cm near-lock',
      body: 'Alternating between a phone and a laptop still keeps your focusing lens inside 50 cm. Use Horizon Shift, Depth Weaver, or a window glance every 20 minutes to let ciliary muscles fully relax.',
    },
    {
      title: 'Outdoor daylight & natural blinking',
      body: 'Spending time outdoors in natural daylight supports healthy distance vision and circadian rest. Blink rates drop sharply on screens — slow, complete blinks replenish your tear film.',
    },
    {
      title: 'Gentle comfort, never strain',
      body: 'Eye exercises help ease visual fatigue, dryness, and focusing stiffness — they do not replace professional eye exams or prescription care. Never force corners or press on your eyeballs during palming.',
    },
  ];

  container.innerHTML = `
    <div class="page-intro">
      <h1 class="page-title">Settings &amp; Guide</h1>
      <p class="page-subtitle">Personalize cues, pacing, theme, and local backups. Changes save automatically.</p>
    </div>

    <div class="settings-grid">
      <!-- Audio & Voice -->
      <div class="settings-card">
        <h3>Audio &amp; Voice</h3>

        <div class="field-group">
          <span class="field-label-row">Default Cue Mode</span>
          ${renderCueSegmentedHTML(settings.cueMode, 'settings')}
        </div>

        <div class="field-group">
          <label class="field-label-row" for="setting-volume">
            <span>Master Volume</span>
            <span class="field-value" id="setting-volume-val">${volPct}%</span>
          </label>
          <input class="range-input" id="setting-volume" type="range" min="0" max="100" step="1" value="${volPct}">
        </div>

        <div class="field-group">
          <label class="field-label-row" for="setting-voice-rate">
            <span>Voice Speed</span>
            <span class="field-value" id="setting-voice-rate-val">${settings.voiceRate.toFixed(2)}x</span>
          </label>
          <input class="range-input" id="setting-voice-rate" type="range" min="0.8" max="1.15" step="0.05" value="${settings.voiceRate}">
        </div>

        <div class="field-group">
          <label class="field-label-row" for="setting-voice">Voice</label>
          <select class="select-input" id="setting-voice">
            <option value="">Auto (calm English preferred)</option>
            ${voices
              .map(
                (v) => `
                <option value="${escapeHtml(v.voiceURI)}" ${settings.voiceURI === v.voiceURI ? 'selected' : ''}>
                  ${escapeHtml(v.name)} (${escapeHtml(v.lang)})
                </option>
              `
              )
              .join('')}
          </select>
        </div>

        <div>
          <button type="button" class="btn btn-secondary btn-sm" id="test-audio-btn">
            Test Chime &amp; Voice
          </button>
        </div>
      </div>

      <!-- Session & Visual Preferences -->
      <div class="settings-card">
        <h3>Session &amp; Visual Preferences</h3>

        <div class="field-group">
          <span class="field-label-row">Theme</span>
          <div class="theme-picker" role="radiogroup" aria-label="Color theme">
            <button type="button" class="theme-chip ${settings.theme === 'warm-forest' ? 'active' : ''}" data-theme-choice="warm-forest">
              <span class="theme-swatch swatch-warm-forest" aria-hidden="true"></span>
              <span>Warm Forest Night</span>
            </button>
            <button type="button" class="theme-chip ${settings.theme === 'deep-midnight' ? 'active' : ''}" data-theme-choice="deep-midnight">
              <span class="theme-swatch swatch-deep-midnight" aria-hidden="true"></span>
              <span>Deep Midnight</span>
            </button>
            <button type="button" class="theme-chip ${settings.theme === 'soft-paper' ? 'active' : ''}" data-theme-choice="soft-paper">
              <span class="theme-swatch swatch-soft-paper" aria-hidden="true"></span>
              <span>Soft Paper</span>
            </button>
          </div>
        </div>

        <div class="field-group">
          <span class="field-label-row">Default Game Duration</span>
          <div class="duration-picker" role="radiogroup" aria-label="Default game duration">
            <button type="button" class="dur-chip ${settings.durationSec === 60 ? 'active' : ''}" data-duration-choice="60">60s</button>
            <button type="button" class="dur-chip ${settings.durationSec === 90 ? 'active' : ''}" data-duration-choice="90">90s (Default)</button>
            <button type="button" class="dur-chip ${settings.durationSec === 120 ? 'active' : ''}" data-duration-choice="120">120s</button>
          </div>
        </div>

        <div class="toggle-row">
          <div class="toggle-copy">
            <span class="toggle-title">Gentle Pace (Reduced Motion)</span>
            <span class="toggle-desc">Slows Firefly Drift &amp; Starlight Compass by 30% for tired eyes.</span>
          </div>
          <label class="switch">
            <input type="checkbox" id="setting-reduced-motion" ${settings.reducedMotion ? 'checked' : ''}>
            <span class="switch-slider"></span>
          </label>
        </div>

        <div class="toggle-row">
          <div class="toggle-copy">
            <span class="toggle-title">Pause on Window Blur</span>
            <span class="toggle-desc">Auto-pauses when switching apps even if the browser stays visible.</span>
          </div>
          <label class="switch">
            <input type="checkbox" id="setting-pause-blur" ${settings.pauseOnBlur ? 'checked' : ''}>
            <span class="switch-slider"></span>
          </label>
        </div>
      </div>
    </div>

    <!-- Data Portability -->
    <div class="card-block">
      <div class="card-block-header">
        <div>
          <h2 class="card-block-title">Data Portability</h2>
          <p class="card-block-subtitle">Move your activity journal cleanly between laptop and phone.</p>
        </div>
      </div>
      <div class="portability-row">
        <button type="button" class="btn btn-secondary btn-sm" id="export-json-btn">Export Activity JSON</button>
        <button type="button" class="btn btn-secondary btn-sm" id="import-json-btn">Import Activity JSON</button>
        <button type="button" class="btn ${clearConfirmArmed ? 'btn-danger' : 'btn-ghost'} btn-sm" id="clear-data-btn">
          ${clearConfirmArmed ? 'Tap Again to Clear All Data' : 'Clear All Data'}
        </button>
      </div>
    </div>

    <!-- Grounded Eye-Care Guide Accordion -->
    <div class="card-block">
      <div class="card-block-header">
        <div>
          <h2 class="card-block-title">Grounded Eye-Care Guide</h2>
          <p class="card-block-subtitle">Simple, practical habits alongside your Drishti breaks.</p>
        </div>
      </div>
      <div class="accordion">
        ${guideItems
          .map(
            (item) => `
            <div class="accordion-item">
              <button type="button" class="accordion-trigger" aria-expanded="false">
                <span>${escapeHtml(item.title)}</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
              </button>
              <div class="accordion-body">
                <p>${escapeHtml(item.body)}</p>
              </div>
            </div>
          `
          )
          .join('')}
      </div>
    </div>
  `;
}
