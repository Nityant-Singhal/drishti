/* ==========================================================================
   Drishti — Application Bootstrap, Router, Modals & Keyboard Shortcuts
   ========================================================================== */

import {
  loadState,
  getSettings,
  updateSettings,
  getTodayStats,
  formatClock,
  formatDurationCompact,
  exportStateJSON,
  importStateJSON,
  clearAllData,
  getLocalDateKey,
} from './storage.js';
import {
  setAudioSettings,
  setSessionMuted,
  isSessionMuted,
  unlockAudio,
  playChime,
  testChimeAndVoice,
} from './audio.js';
import { GAMES, GAME_MAP, ROUTINES, getNextRecommendedGameId } from './games.js';
import { SessionEngine } from './engine.js';
import {
  renderPlayTab,
  renderRoutinesTab,
  renderActivityTab,
  renderSettingsTab,
  renderTodayPillHTML,
} from './ui.js';

const THEME_COLORS = {
  'warm-forest': '#101514',
  'deep-midnight': '#080a0a',
  'soft-paper': '#f5f1e8',
};

let activeTab = 'play';
let customFlowSelection = ['lotus-blink', 'horizon-shift'];
let clearConfirmArmed = false;
let clearConfirmTimer = null;
let hudFadeTimer = null;
let pendingLaunch = null; // { type: 'single' | 'routine', name, games }
let lastCompletedGameId = null;

// DOM refs
const els = {};
let engine = null;

function cacheElements() {
  els.navTodaySlot = document.getElementById('nav-today-pill-slot');
  els.metaTheme = document.getElementById('meta-theme-color');
  els.panels = {
    play: document.getElementById('panel-play'),
    routines: document.getElementById('panel-routines'),
    activity: document.getElementById('panel-activity'),
    settings: document.getElementById('panel-settings'),
  };
  els.gameOverlay = document.getElementById('game-overlay');
  els.gameCanvas = document.getElementById('game-canvas');
  els.edgeGlow = document.getElementById('edge-glow-aura');
  els.gameHud = document.getElementById('game-hud');
  els.hudTitle = document.getElementById('hud-game-title');
  els.hudPhase = document.getElementById('hud-phase-pill');
  els.hudRoutine = document.getElementById('hud-routine-badge');
  els.hudTimer = document.getElementById('hud-timer');
  els.hudMuteBtn = document.getElementById('hud-mute-btn');
  els.hudMuteIcon = document.getElementById('hud-mute-icon');
  els.hudPauseBtn = document.getElementById('hud-pause-btn');
  els.hudExitBtn = document.getElementById('hud-exit-btn');
  els.captionMain = document.getElementById('game-caption-main');
  els.captionSub = document.getElementById('game-caption-sub');

  els.readyOverlay = document.getElementById('ready-overlay');
  els.readyLabel = document.getElementById('ready-label');
  els.readySub = document.getElementById('ready-sub');
  els.readyNumber = document.getElementById('ready-number');
  els.readyGameName = document.getElementById('ready-game-name');

  els.toneKeyOverlay = document.getElementById('tone-key-overlay');
  els.toneKeyTitle = document.getElementById('tone-key-title');
  els.toneKeyList = document.getElementById('tone-key-list');
  els.toneSkipCheckbox = document.getElementById('tone-skip-checkbox');
  els.toneBeginBtn = document.getElementById('tone-key-begin-btn');
  els.toneCancelBtn = document.getElementById('tone-key-cancel-btn');

  els.pausedOverlay = document.getElementById('paused-overlay');
  els.pausedReason = document.getElementById('paused-reason');
  els.pausedGameTitle = document.getElementById('paused-game-title');
  els.pausedProgress = document.getElementById('paused-progress');
  els.pausedResumeBtn = document.getElementById('paused-resume-btn');
  els.pausedFinishBtn = document.getElementById('paused-finish-btn');
  els.pausedExitBtn = document.getElementById('paused-exit-btn');

  els.exitConfirmOverlay = document.getElementById('exit-confirm-overlay');
  els.exitConfirmDesc = document.getElementById('exit-confirm-desc');
  els.exitSaveBtn = document.getElementById('exit-save-btn');
  els.exitDiscardBtn = document.getElementById('exit-discard-btn');
  els.exitCancelBtn = document.getElementById('exit-cancel-btn');

  els.breatherOverlay = document.getElementById('breather-overlay');
  els.breatherProgress = document.getElementById('breather-progress');
  els.breatherCount = document.getElementById('breather-count');
  els.breatherNextTitle = document.getElementById('breather-next-title');
  els.breatherNextDesc = document.getElementById('breather-next-desc');
  els.breatherSkipBtn = document.getElementById('breather-skip-btn');
  els.breatherExitBtn = document.getElementById('breather-exit-btn');

  els.completeOverlay = document.getElementById('complete-overlay');
  els.completeBadge = document.getElementById('complete-badge');
  els.completeTitle = document.getElementById('complete-title');
  els.completeSubtitle = document.getElementById('complete-subtitle');
  els.completeActiveTime = document.getElementById('complete-active-time');
  els.completeTodayTotal = document.getElementById('complete-today-total');
  els.completeStreak = document.getElementById('complete-streak');
  els.completeNextBtn = document.getElementById('complete-next-btn');
  els.completeReplayBtn = document.getElementById('complete-replay-btn');
  els.completeHomeBtn = document.getElementById('complete-home-btn');

  els.tooltip = document.getElementById('heatmap-tooltip');
  els.toastRegion = document.getElementById('toast-region');
  els.importInput = document.getElementById('import-file-input');
}

function showToast(message) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  els.toastRegion.appendChild(el);
  window.setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s ease';
    window.setTimeout(() => el.remove(), 260);
  }, 2600);
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  if (els.metaTheme) {
    els.metaTheme.content = THEME_COLORS[theme] || THEME_COLORS['warm-forest'];
  }
}

function refreshHeaderPill() {
  els.navTodaySlot.innerHTML = renderTodayPillHTML();
}

function renderAllTabs() {
  refreshHeaderPill();
  renderPlayTab(els.panels.play);
  renderRoutinesTab(els.panels.routines, customFlowSelection);
  renderActivityTab(els.panels.activity);
  renderSettingsTab(els.panels.settings, clearConfirmArmed);
}

function switchTab(tab) {
  if (!els.panels[tab]) return;
  activeTab = tab;
  hideTooltip();

  Object.entries(els.panels).forEach(([key, panel]) => {
    panel.classList.toggle('active', key === tab);
  });

  document.querySelectorAll('.nav-tab, .mobile-nav-tab').forEach((btn) => {
    const isActive = btn.dataset.tab === tab;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', String(isActive));
  });

  if (tab === 'activity') renderActivityTab(els.panels.activity);
  if (tab === 'play') renderPlayTab(els.panels.play);
  if (tab === 'routines') renderRoutinesTab(els.panels.routines, customFlowSelection);
  if (tab === 'settings') renderSettingsTab(els.panels.settings, clearConfirmArmed);

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateMuteIcon() {
  const muted = isSessionMuted() || getSettings().cueMode === 'visual-only';
  els.hudMuteBtn.classList.toggle('is-muted', muted);
  els.hudMuteBtn.setAttribute('aria-label', muted ? 'Unmute audio' : 'Mute audio');
  els.hudMuteIcon.innerHTML = muted
    ? `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>`
    : `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>`;
}

function wakeHud() {
  els.gameHud.classList.remove('faded');
  if (hudFadeTimer !== null) {
    window.clearTimeout(hudFadeTimer);
    hudFadeTimer = null;
  }
  if (engine && engine.state === 'running') {
    hudFadeTimer = window.setTimeout(() => {
      if (engine.state === 'running') {
        els.gameHud.classList.add('faded');
      }
    }, 3000);
  }
}

function openOverlayShell() {
  els.gameOverlay.hidden = false;
  document.body.classList.add('no-scroll');
  hideTooltip();
  setSessionMuted(false);
  updateMuteIcon();
  els.gameOverlay.classList.toggle('visual-only-mode', getSettings().cueMode === 'visual-only');
  wakeHud();
}

function closeOverlayShell() {
  els.gameOverlay.hidden = true;
  els.gameOverlay.classList.remove('palming-dark', 'visual-only-mode');
  els.edgeGlow.dataset.glow = 'none';
  document.body.classList.remove('no-scroll');
  [
    els.readyOverlay,
    els.toneKeyOverlay,
    els.pausedOverlay,
    els.exitConfirmOverlay,
    els.breatherOverlay,
    els.completeOverlay,
  ].forEach((m) => {
    m.hidden = true;
  });
  if (hudFadeTimer !== null) {
    window.clearTimeout(hudFadeTimer);
    hudFadeTimer = null;
  }
}

function getToneKeyItemsForLaunch(gameDefs) {
  const seen = new Set();
  const items = [];
  for (const g of gameDefs) {
    if (!g.toneKeys) continue;
    for (const tk of g.toneKeys) {
      if (!seen.has(tk.chime)) {
        seen.add(tk.chime);
        items.push(tk);
      }
    }
  }
  return items;
}

function beginLaunch(launchSpec) {
  unlockAudio();
  const settings = getSettings();
  const hasEyesOff = launchSpec.games.some((g) => g.isEyesOff);

  if (settings.cueMode === 'chimes-only' && hasEyesOff && !settings.skipChimePreview) {
    const toneItems = getToneKeyItemsForLaunch(launchSpec.games);
    if (toneItems.length > 0) {
      pendingLaunch = launchSpec;
      openOverlayShell();
      els.readyOverlay.hidden = true;
      els.pausedOverlay.hidden = true;
      els.completeOverlay.hidden = true;
      els.breatherOverlay.hidden = true;
      els.exitConfirmOverlay.hidden = true;
      els.toneKeyOverlay.hidden = false;
      els.toneKeyTitle.textContent = launchSpec.type === 'routine' ? `${launchSpec.name} — Tone Guide` : `${launchSpec.games[0].name} — Tone Guide`;
      els.toneSkipCheckbox.checked = false;
      els.toneKeyList.innerHTML = toneItems
        .map(
          (tk) => `
          <button type="button" class="tone-key-btn" data-preview-chime="${tk.chime}">
            <span>${tk.label}</span>
            <span class="tone-key-play">Tap to hear</span>
          </button>
        `
        )
        .join('');
      return;
    }
  }

  executeLaunch(launchSpec);
}

function executeLaunch(launchSpec) {
  openOverlayShell();
  els.toneKeyOverlay.hidden = true;
  if (launchSpec.type === 'routine') {
    engine.startRoutine(launchSpec.name, launchSpec.games);
  } else {
    engine.startSingle(launchSpec.games[0]);
  }
}

function renderEngineSnapshot(snap) {
  if (snap.state === 'idle') {
    closeOverlayShell();
    renderAllTabs();
    return;
  }

  const cueMode = getSettings().cueMode;
  const isVisualOnly = cueMode === 'visual-only';

  els.gameOverlay.classList.toggle('visual-only-mode', isVisualOnly);
  els.gameOverlay.classList.toggle('palming-dark', Boolean(snap.phaseInfo.palmingDark) && snap.state === 'running');

  if (snap.game) {
    els.hudTitle.textContent = snap.game.name;
    els.hudPhase.textContent = snap.phaseInfo.label || 'Ready';
    els.hudTimer.textContent = formatClock(snap.remainingMs / 1000);
    els.captionMain.textContent = snap.state === 'running' || snap.state === 'paused' ? snap.phaseInfo.caption : '';
    els.captionSub.textContent = snap.state === 'running' || snap.state === 'paused' ? snap.phaseInfo.subCaption : '';
  }

  if (snap.isRoutine) {
    els.hudRoutine.hidden = false;
    els.hudRoutine.textContent = `${snap.playlistIndex + 1} / ${snap.playlistTotal}`;
  } else {
    els.hudRoutine.hidden = true;
  }

  // Visual-Only Peripheral Edge-Glow Aura
  if (isVisualOnly && snap.state === 'running') {
    els.edgeGlow.dataset.glow = snap.phaseInfo.edgeGlow || 'sage';
  } else {
    els.edgeGlow.dataset.glow = 'none';
  }

  // Toggle modals strictly by engine state
  els.readyOverlay.hidden = snap.state !== 'ready';
  els.pausedOverlay.hidden = snap.state !== 'paused';
  els.breatherOverlay.hidden = snap.state !== 'breather';
  els.completeOverlay.hidden = snap.state !== 'complete';
  if (snap.state !== 'paused') {
    els.exitConfirmOverlay.hidden = true;
  }

  if (snap.state === 'ready') {
    els.readyLabel.textContent = snap.isResumeBeat ? 'Welcome back' : 'Get comfortable';
    els.readySub.textContent = snap.isResumeBeat ? 'Picking up right where you paused' : 'Relax your shoulders & jaw';
    els.readyNumber.textContent = String(snap.readyRemainingSec);
    els.readyGameName.textContent = snap.game ? snap.game.name : '';
  }

  if (snap.state === 'paused') {
    wakeHud();
    els.pausedReason.textContent = snap.pauseReason || 'Paused';
    els.pausedGameTitle.textContent = snap.game ? snap.game.name : 'Session paused';
    const done = formatDurationCompact(snap.activeElapsedMs / 1000);
    const total = formatDurationCompact(snap.durationMs / 1000);
    els.pausedProgress.textContent = `${done} / ${total} completed`;
    els.pausedFinishBtn.hidden = !snap.canFinishAndSave;
  }

  if (snap.state === 'breather' && snap.nextInPlaylist) {
    els.breatherProgress.textContent = `Up next · ${snap.playlistIndex + 2} of ${snap.playlistTotal}`;
    els.breatherCount.textContent = String(snap.breatherRemainingSec);
    els.breatherNextTitle.textContent = snap.nextInPlaylist.name;
    els.breatherNextDesc.textContent = `Take one slow breath. ${snap.nextInPlaylist.description}`;
  }

  if (snap.state === 'complete') {
    wakeHud();
    const today = getTodayStats();
    const loggedSecs = snap.lastLoggedEntry ? snap.lastLoggedEntry.activeSeconds : Math.round(snap.activeElapsedMs / 1000);
    const wasLogged = loggedSecs >= 20;
    lastCompletedGameId = snap.game?.id || GAMES[0].id;

    els.completeBadge.textContent = snap.lastLoggedEntry?.completed === false
      ? 'Session Saved'
      : snap.isRoutine
        ? `${snap.routineName} Complete`
        : 'Session Complete';
    els.completeTitle.textContent = wasLogged ? 'Well rested' : 'Short pause ended';
    els.completeSubtitle.textContent = wasLogged
      ? `Logged ${formatDurationCompact(loggedSecs)} to your eye-care journal.`
      : 'Sessions under 20 seconds are not logged — come back anytime.';
    els.completeActiveTime.textContent = formatDurationCompact(loggedSecs);
    els.completeTodayTotal.textContent = `${today.minutes.toFixed(1)} min`;
    els.completeStreak.textContent = `${today.currentStreak} ${today.currentStreak === 1 ? 'day' : 'days'}`;

    const nextId = getNextRecommendedGameId(lastCompletedGameId);
    const nextGame = GAME_MAP.get(nextId);
    els.completeNextBtn.textContent = `Next: ${nextGame.name}`;
    els.completeNextBtn.dataset.nextGameId = nextId;
  }
}

function handleExitAttempt() {
  if (!engine || engine.state === 'idle') return;
  if (engine.state === 'complete' || engine.state === 'breather') {
    engine.exit();
    return;
  }
  if (engine.activeElapsedMs >= 20000) {
    if (engine.state !== 'paused') {
      engine.pause('Paused');
    }
    els.pausedOverlay.hidden = true;
    els.exitConfirmOverlay.hidden = false;
    els.exitConfirmDesc.textContent = `You have practiced for ${formatDurationCompact(engine.activeElapsedMs / 1000)} so far.`;
  } else {
    engine.exit();
  }
}

/* Tooltip helpers for 12-week heatmap */
function showTooltipForCell(cell) {
  if (!cell || cell.classList.contains('is-future')) return;
  const dateLabel = cell.dataset.date;
  const mins = cell.dataset.minutes;
  const sessions = Number(cell.dataset.sessions || 0);
  const sWord = sessions === 1 ? 'session' : 'sessions';
  els.tooltip.innerHTML = `<strong>${dateLabel}</strong>${mins} min · ${sessions} ${sWord}`;
  els.tooltip.hidden = false;

  const rect = cell.getBoundingClientRect();
  const ttRect = els.tooltip.getBoundingClientRect();
  let left = rect.left + rect.width / 2 - ttRect.width / 2;
  left = Math.max(10, Math.min(window.innerWidth - ttRect.width - 10, left));
  let top = rect.top - ttRect.height - 10;
  if (top < 10) {
    top = rect.bottom + 10;
  }
  els.tooltip.style.left = `${left}px`;
  els.tooltip.style.top = `${top}px`;
}

function hideTooltip() {
  if (els.tooltip) els.tooltip.hidden = true;
}

function exportBackup() {
  const json = exportStateJSON();
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `drishti-activity-${getLocalDateKey()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('Exported Drishti activity backup.');
}

function bindEvents() {
  // Delegated click handler for tabs, cards, settings, routines, tone preview
  document.addEventListener('click', (e) => {
    const target = e.target.closest('button, .accordion-trigger');

    // Close heatmap tooltip when tapping outside a heat cell
    if (!e.target.closest('.heat-cell')) {
      hideTooltip();
    }

    if (!target) return;

    // Navigation tabs
    if (target.dataset.tab) {
      switchTab(target.dataset.tab);
      return;
    }
    if (target.dataset.nav) {
      switchTab(target.dataset.nav);
      return;
    }

    // Cue mode segmented buttons (synced between Play and Settings in-place)
    if (target.dataset.cueMode) {
      const nextMode = target.dataset.cueMode;
      const settings = updateSettings({ cueMode: nextMode });
      setAudioSettings(settings);
      renderPlayTab(els.panels.play);
      els.panels.settings.querySelectorAll('[data-cue-mode]').forEach((btn) => {
        const active = btn.dataset.cueMode === settings.cueMode;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-checked', String(active));
      });
      updateMuteIcon();
      return;
    }

    // Launch single game
    if (target.dataset.startGame) {
      const g = GAME_MAP.get(target.dataset.startGame);
      if (g) beginLaunch({ type: 'single', name: g.name, games: [g] });
      return;
    }

    // Launch curated routine
    if (target.dataset.startRoutine) {
      const r = ROUTINES.find((item) => item.id === target.dataset.startRoutine);
      if (r) {
        const gameDefs = r.gameIds.map((id) => GAME_MAP.get(id)).filter(Boolean);
        beginLaunch({ type: 'routine', name: r.name, games: gameDefs });
      }
      return;
    }

    // Custom Flow Builder toggles
    if (target.dataset.toggleCustom) {
      const id = target.dataset.toggleCustom;
      const idx = customFlowSelection.indexOf(id);
      if (idx !== -1) {
        customFlowSelection.splice(idx, 1);
      } else if (customFlowSelection.length < 5) {
        customFlowSelection.push(id);
      } else {
        showToast('Custom flows can hold up to 5 games.');
        return;
      }
      renderRoutinesTab(els.panels.routines, customFlowSelection);
      return;
    }

    if (target.id === 'custom-clear-btn') {
      customFlowSelection = [];
      renderRoutinesTab(els.panels.routines, customFlowSelection);
      return;
    }

    if (target.id === 'custom-start-btn') {
      if (customFlowSelection.length >= 2) {
        const gameDefs = customFlowSelection.map((id) => GAME_MAP.get(id)).filter(Boolean);
        beginLaunch({ type: 'routine', name: 'Custom Flow', games: gameDefs });
      }
      return;
    }

    // Tone Key preview buttons
    if (target.dataset.previewChime) {
      unlockAudio();
      playChime(target.dataset.previewChime, { forcePlay: true });
      return;
    }

    // Heatmap cell tap (mobile)
    if (target.classList.contains('heat-cell')) {
      showTooltipForCell(target);
      return;
    }

    // Settings theme choice (in-place update keeps accordions open)
    if (target.dataset.themeChoice) {
      const settings = updateSettings({ theme: target.dataset.themeChoice });
      applyTheme(settings.theme);
      els.panels.settings.querySelectorAll('[data-theme-choice]').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.themeChoice === settings.theme);
      });
      return;
    }

    // Settings duration choice (in-place update keeps accordions open)
    if (target.dataset.durationChoice) {
      const settings = updateSettings({ durationSec: Number(target.dataset.durationChoice) });
      renderPlayTab(els.panels.play);
      renderRoutinesTab(els.panels.routines, customFlowSelection);
      els.panels.settings.querySelectorAll('[data-duration-choice]').forEach((btn) => {
        btn.classList.toggle('active', Number(btn.dataset.durationChoice) === settings.durationSec);
      });
      return;
    }

    // Test Audio button
    if (target.id === 'test-audio-btn') {
      testChimeAndVoice();
      showToast('Playing test chime and voice…');
      return;
    }

    // Export / Import / 2-step Clear
    if (target.id === 'export-json-btn') {
      exportBackup();
      return;
    }
    if (target.id === 'import-json-btn') {
      els.importInput.value = '';
      els.importInput.click();
      return;
    }
    if (target.id === 'clear-data-btn') {
      if (!clearConfirmArmed) {
        clearConfirmArmed = true;
        renderSettingsTab(els.panels.settings, true);
        if (clearConfirmTimer) window.clearTimeout(clearConfirmTimer);
        clearConfirmTimer = window.setTimeout(() => {
          clearConfirmArmed = false;
          if (activeTab === 'settings') renderSettingsTab(els.panels.settings, false);
        }, 5000);
      } else {
        clearConfirmArmed = false;
        if (clearConfirmTimer) window.clearTimeout(clearConfirmTimer);
        const fresh = clearAllData();
        applyTheme(fresh.settings.theme);
        setAudioSettings(fresh.settings);
        renderAllTabs();
        showToast('All Drishti data cleared.');
      }
      return;
    }

    // Accordion guide toggle
    if (target.classList.contains('accordion-trigger')) {
      const item = target.closest('.accordion-item');
      const isOpen = item.classList.toggle('open');
      target.setAttribute('aria-expanded', String(isOpen));
    }
  });

  // Hover / keyboard focus tooltip on desktop heatmap cells
  els.panels.activity.addEventListener('pointerover', (e) => {
    const cell = e.target.closest('.heat-cell');
    if (cell && e.pointerType !== 'touch') {
      showTooltipForCell(cell);
    }
  });
  els.panels.activity.addEventListener('pointerout', (e) => {
    const cell = e.target.closest('.heat-cell');
    if (cell && e.pointerType !== 'touch') {
      hideTooltip();
    }
  });
  els.panels.activity.addEventListener('focusin', (e) => {
    const cell = e.target.closest('.heat-cell');
    if (cell) showTooltipForCell(cell);
  });
  els.panels.activity.addEventListener('focusout', (e) => {
    const cell = e.target.closest('.heat-cell');
    if (cell) hideTooltip();
  });

  // Settings range/select/checkbox changes
  els.panels.settings.addEventListener('input', (e) => {
    if (e.target.id === 'setting-volume') {
      const pct = Number(e.target.value);
      const valEl = document.getElementById('setting-volume-val');
      if (valEl) valEl.textContent = `${pct}%`;
      const s = updateSettings({ volume: pct / 100 });
      setAudioSettings(s);
    } else if (e.target.id === 'setting-voice-rate') {
      const rate = Number(e.target.value);
      const valEl = document.getElementById('setting-voice-rate-val');
      if (valEl) valEl.textContent = `${rate.toFixed(2)}x`;
      const s = updateSettings({ voiceRate: rate });
      setAudioSettings(s);
    }
  });

  els.panels.settings.addEventListener('change', (e) => {
    if (e.target.id === 'setting-voice') {
      const s = updateSettings({ voiceURI: e.target.value });
      setAudioSettings(s);
    } else if (e.target.id === 'setting-reduced-motion') {
      updateSettings({ reducedMotion: e.target.checked });
    } else if (e.target.id === 'setting-pause-blur') {
      updateSettings({ pauseOnBlur: e.target.checked });
    }
  });

  // JSON Import file handler
  els.importInput.addEventListener('change', () => {
    const file = els.importInput.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const result = importStateJSON(String(reader.result || ''));
        const s = getSettings();
        applyTheme(s.theme);
        setAudioSettings(s);
        renderAllTabs();
        showToast(`Imported ${result.added} new session${result.added === 1 ? '' : 's'} (${result.total} total).`);
      } catch (err) {
        showToast(err.message || 'Could not import backup file.');
      }
    };
    reader.readAsText(file);
  });

  // Overlay controls
  els.toneBeginBtn.addEventListener('click', () => {
    if (els.toneSkipCheckbox.checked) {
      updateSettings({ skipChimePreview: true });
    }
    if (pendingLaunch) {
      const spec = pendingLaunch;
      pendingLaunch = null;
      executeLaunch(spec);
    }
  });
  els.toneCancelBtn.addEventListener('click', () => {
    pendingLaunch = null;
    closeOverlayShell();
  });

  els.hudMuteBtn.addEventListener('click', () => {
    unlockAudio();
    if (getSettings().cueMode === 'visual-only') {
      showToast('Visual Only mode is active (silent).');
      return;
    }
    const next = !isSessionMuted();
    setSessionMuted(next);
    updateMuteIcon();
    wakeHud();
  });
  els.hudPauseBtn.addEventListener('click', () => engine.togglePause());
  els.hudExitBtn.addEventListener('click', handleExitAttempt);

  els.pausedResumeBtn.addEventListener('click', () => engine.resume());
  els.pausedFinishBtn.addEventListener('click', () => engine.finishAndSave());
  els.pausedExitBtn.addEventListener('click', () => engine.exit());

  els.exitSaveBtn.addEventListener('click', () => engine.finishAndSave());
  els.exitDiscardBtn.addEventListener('click', () => engine.exit());
  els.exitCancelBtn.addEventListener('click', () => {
    els.exitConfirmOverlay.hidden = true;
    els.pausedOverlay.hidden = false;
  });

  els.breatherSkipBtn.addEventListener('click', () => engine.skipBreather());
  els.breatherExitBtn.addEventListener('click', () => engine.exit());

  els.completeNextBtn.addEventListener('click', () => {
    const nextId = els.completeNextBtn.dataset.nextGameId || GAMES[0].id;
    const g = GAME_MAP.get(nextId) || GAMES[0];
    engine.exit();
    beginLaunch({ type: 'single', name: g.name, games: [g] });
  });
  els.completeReplayBtn.addEventListener('click', () => {
    const g = GAME_MAP.get(lastCompletedGameId) || GAMES[0];
    engine.exit();
    beginLaunch({ type: 'single', name: g.name, games: [g] });
  });
  els.completeHomeBtn.addEventListener('click', () => {
    engine.exit();
    switchTab('play');
  });

  // Wake auto-faded HUD on pointer / touch activity inside game overlay
  ['mousemove', 'touchstart', 'pointerdown'].forEach((evt) => {
    els.gameOverlay.addEventListener(evt, wakeHud, { passive: true });
  });

  // Global keyboard shortcuts: Space = Pause/Resume, Esc = Exit, M = Mute
  document.addEventListener('keydown', (e) => {
    const tag = (e.target.tagName || '').toLowerCase();
    const isTyping = tag === 'input' || tag === 'select' || tag === 'textarea';
    if (isTyping) return;

    if (!els.gameOverlay.hidden) {
      if (e.code === 'Space' && els.toneKeyOverlay.hidden && els.exitConfirmOverlay.hidden && engine.state !== 'complete') {
        e.preventDefault();
        engine.togglePause();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        if (!els.toneKeyOverlay.hidden) {
          pendingLaunch = null;
          closeOverlayShell();
        } else if (!els.exitConfirmOverlay.hidden) {
          els.exitConfirmOverlay.hidden = true;
          els.pausedOverlay.hidden = false;
        } else {
          handleExitAttempt();
        }
      } else if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        if (getSettings().cueMode !== 'visual-only') {
          setSessionMuted(!isSessionMuted());
          updateMuteIcon();
          wakeHud();
        }
      }
    }
  });

  // Repopulate voice list once browser loads speechSynthesis voices asynchronously
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.addEventListener('voiceschanged', () => {
        if (activeTab === 'settings') {
          renderSettingsTab(els.panels.settings, clearConfirmArmed);
        }
      });
    } catch {
      // Ignore older Safari without addEventListener on speechSynthesis
    }
  }
}

function init() {
  cacheElements();
  const state = loadState();
  applyTheme(state.settings.theme);
  setAudioSettings(state.settings);

  engine = new SessionEngine({
    canvas: els.gameCanvas,
    onUIUpdate: renderEngineSnapshot,
    onStateChange: (nextState) => {
      if (nextState === 'running') {
        wakeHud();
      }
    },
    onSessionLogged: () => {
      refreshHeaderPill();
    },
  });

  renderAllTabs();
  bindEvents();
}

init();
