/* ==========================================================================
   Drishti — High-Precision rAF Engine, Auto-Pause, Wake Lock & Routine Runner
   Tracks activeElapsedMs via performance.now() delta accumulation only.
   ========================================================================== */

import { unlockAudio, stopAllAudio, playChime, speak, cue, isSessionMuted } from './audio.js';
import { getSettings, logSession } from './storage.js';

export class SessionEngine {
  constructor({ canvas, onUIUpdate, onStateChange, onSessionLogged }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onUIUpdate = onUIUpdate || (() => {});
    this.onStateChange = onStateChange || (() => {});
    this.onSessionLogged = onSessionLogged || (() => {});

    this.state = 'idle'; // 'idle' | 'ready' | 'running' | 'paused' | 'breather' | 'complete'
    this.pausedFromState = 'running';
    this.pauseReason = '';

    this.game = null;
    this.gameState = null;
    this.durationMs = 90000;
    this.activeElapsedMs = 0;
    this.readyRemainingMs = 0;
    this.breatherRemainingMs = 0;
    this.runToken = '';
    this.loggedCurrent = false;

    this.playlist = []; // Array of game definitions when in a routine
    this.playlistIndex = 0;
    this.isRoutine = false;
    this.routineName = '';

    this.rafId = null;
    this.lastTickTime = 0;
    this.wakeLock = null;
    this.blurTimerId = null;

    this.viewport = { width: 1, height: 1, dpr: 1 };

    this._handleVisibility = this._handleVisibility.bind(this);
    this._handleBlur = this._handleBlur.bind(this);
    this._handleFocus = this._handleFocus.bind(this);
    this._handlePageHide = this._handlePageHide.bind(this);
    this._handleResize = this._handleResize.bind(this);
    this._loop = this._loop.bind(this);
  }

  _bindListeners() {
    document.addEventListener('visibilitychange', this._handleVisibility);
    window.addEventListener('blur', this._handleBlur);
    window.addEventListener('focus', this._handleFocus);
    window.addEventListener('pagehide', this._handlePageHide);
    window.addEventListener('resize', this._handleResize);
    window.addEventListener('orientationchange', this._handleResize);
  }

  _unbindListeners() {
    document.removeEventListener('visibilitychange', this._handleVisibility);
    window.removeEventListener('blur', this._handleBlur);
    window.removeEventListener('focus', this._handleFocus);
    window.removeEventListener('pagehide', this._handlePageHide);
    window.removeEventListener('resize', this._handleResize);
    window.removeEventListener('orientationchange', this._handleResize);
    if (this.blurTimerId !== null) {
      window.clearTimeout(this.blurTimerId);
      this.blurTimerId = null;
    }
  }

  _handleVisibility() {
    if (document.hidden && this._isPauseableState()) {
      this.pause('Tab switched');
    } else if (!document.hidden && this.state === 'running' && !this.wakeLock) {
      this._requestWakeLock();
    }
  }

  _handleBlur() {
    const settings = getSettings();
    if (!settings.pauseOnBlur || !this._isPauseableState()) return;
    if (this.blurTimerId !== null) {
      window.clearTimeout(this.blurTimerId);
    }
    this.blurTimerId = window.setTimeout(() => {
      this.blurTimerId = null;
      if (!document.hasFocus() && this._isPauseableState()) {
        this.pause('Window inactive');
      }
    }, 150);
  }

  _handleFocus() {
    if (this.blurTimerId !== null) {
      window.clearTimeout(this.blurTimerId);
      this.blurTimerId = null;
    }
  }

  _handlePageHide() {
    if (this._isPauseableState()) {
      this.pause('Page hidden');
    }
  }

  _handleResize() {
    this.resizeCanvas();
    if (this.game && (this.state === 'paused' || this.state === 'running' || this.state === 'ready')) {
      this._renderCurrentFrame();
    }
  }

  _isPauseableState() {
    return this.state === 'running' || this.state === 'ready' || this.state === 'breather';
  }

  resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    this.viewport = { width, height, dpr };
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  async _requestWakeLock() {
    if (!('wakeLock' in navigator) || !navigator.wakeLock?.request) return;
    try {
      if (this.wakeLock) return;
      const lock = await navigator.wakeLock.request('screen');
      this.wakeLock = lock;
      lock.addEventListener('release', () => {
        if (this.wakeLock === lock) {
          this.wakeLock = null;
        }
      });
    } catch {
      // Ignored on unsupported/low-battery browsers.
    }
  }

  _releaseWakeLock() {
    if (!this.wakeLock) return;
    const lock = this.wakeLock;
    this.wakeLock = null;
    try {
      lock.release().catch(() => {});
    } catch {
      // Ignore release errors
    }
  }

  startSingle(gameDef) {
    this.playlist = [gameDef];
    this.playlistIndex = 0;
    this.isRoutine = false;
    this.routineName = '';
    this._launchCurrentInPlaylist();
  }

  startRoutine(routineName, gameDefs) {
    if (!gameDefs || gameDefs.length === 0) return;
    this.playlist = [...gameDefs];
    this.playlistIndex = 0;
    this.isRoutine = gameDefs.length > 1;
    this.routineName = routineName || 'Guided Flow';
    this._launchCurrentInPlaylist();
  }

  _launchCurrentInPlaylist() {
    unlockAudio();
    const settings = getSettings();
    this.game = this.playlist[this.playlistIndex];
    this.durationMs = (settings.durationSec || 90) * 1000;
    this.activeElapsedMs = 0;
    this.readyRemainingMs = 3000;
    this.breatherRemainingMs = 0;
    this.runToken = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    this.loggedCurrent = false;
    this.pauseReason = '';
    this.pausedFromState = 'ready';

    this.gameState = this.game.createState({
      durationSec: this.durationMs / 1000,
      reducedMotion: settings.reducedMotion,
    });

    this.resizeCanvas();
    this._bindListeners();
    this._setState('ready');
    this._renderCurrentFrame();
    this._requestWakeLock();

    this._cancelLoop();
    this.lastTickTime = performance.now();
    this.rafId = window.requestAnimationFrame(this._loop);

    this.onUIUpdate(this.getSnapshot());
  }

  _setState(next) {
    this.state = next;
    this.onStateChange(next, this.getSnapshot());
  }

  _cancelLoop() {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  _makeCueHelper() {
    return {
      chime: (name, opts) => playChime(name, opts),
      speak: (text, opts) => speak(text, opts),
      cue: (name, text, opts) => cue(name, text, opts),
      isMuted: () => isSessionMuted(),
    };
  }

  _renderCurrentFrame() {
    if (!this.game || !this.gameState) return;
    const settings = getSettings();
    const isLight = settings.theme === 'soft-paper';
    const progress = Math.min(1, this.activeElapsedMs / this.durationMs);
    this.game.render({
      ctx: this.ctx,
      width: this.viewport.width,
      height: this.viewport.height,
      elapsedSec: this.activeElapsedMs / 1000,
      durationSec: this.durationMs / 1000,
      progress,
      state: this.gameState,
      isLight,
      reducedMotion: settings.reducedMotion,
    });
  }

  _loop(now) {
    if (!this._isPauseableState()) {
      this.rafId = null;
      return;
    }

    const rawDelta = now - this.lastTickTime;
    this.lastTickTime = now;
    const delta = Math.max(0, Math.min(rawDelta, 100));

    if (this.state === 'ready') {
      this.readyRemainingMs -= delta;
      this._renderCurrentFrame();
      if (this.readyRemainingMs <= 0) {
        this.readyRemainingMs = 0;
        const wasResume = this.activeElapsedMs > 0;
        this._setState('running');
        if (!wasResume) {
          playChime('chimeStart');
          const info = this.game.onStart?.({
            state: this.gameState,
            durationSec: this.durationMs / 1000,
            audio: this._makeCueHelper(),
          });
          if (info === undefined) {
            this.game.update({
              dt: 0,
              elapsedSec: 0,
              durationSec: this.durationMs / 1000,
              state: this.gameState,
              audio: this._makeCueHelper(),
              reducedMotion: getSettings().reducedMotion,
            });
          }
        }
      }
      this.onUIUpdate(this.getSnapshot());
      this.rafId = window.requestAnimationFrame(this._loop);
      return;
    }

    if (this.state === 'breather') {
      this.breatherRemainingMs -= delta;
      if (this.breatherRemainingMs <= 0) {
        this.breatherRemainingMs = 0;
        this.playlistIndex += 1;
        this._launchCurrentInPlaylist();
        return;
      }
      this.onUIUpdate(this.getSnapshot());
      this.rafId = window.requestAnimationFrame(this._loop);
      return;
    }

    if (this.state === 'running') {
      this.activeElapsedMs = Math.min(this.durationMs, this.activeElapsedMs + delta);
      const elapsedSec = this.activeElapsedMs / 1000;
      const durationSec = this.durationMs / 1000;
      const settings = getSettings();

      this.game.update({
        dt: delta / 1000,
        elapsedSec,
        durationSec,
        state: this.gameState,
        audio: this._makeCueHelper(),
        reducedMotion: settings.reducedMotion,
      });

      this._renderCurrentFrame();

      if (this.activeElapsedMs >= this.durationMs) {
        this._handleGameComplete();
        return;
      }

      this.onUIUpdate(this.getSnapshot());
      this.rafId = window.requestAnimationFrame(this._loop);
    }
  }

  _handleGameComplete() {
    this._cancelLoop();
    const entry = this._recordOnce(true);
    playChime('chimeComplete');

    const hasNext = this.isRoutine && this.playlistIndex < this.playlist.length - 1;
    if (hasNext) {
      this.breatherRemainingMs = 8000;
      this.pausedFromState = 'breather';
      this._setState('breather');
      this.lastTickTime = performance.now();
      this.onUIUpdate(this.getSnapshot(entry));
      this.rafId = window.requestAnimationFrame(this._loop);
    } else {
      this._releaseWakeLock();
      this._unbindListeners();
      this._setState('complete');
      this.onUIUpdate(this.getSnapshot(entry));
    }
  }

  _recordOnce(completed) {
    if (this.loggedCurrent || !this.game) return null;
    const secs = Math.round(this.activeElapsedMs / 1000);
    if (secs < 20) return null;
    this.loggedCurrent = true;
    const entry = logSession({
      runToken: this.runToken,
      gameId: this.game.id,
      category: this.game.category,
      activeSeconds: secs,
      completed,
      cueMode: getSettings().cueMode,
    });
    if (entry) {
      this.onSessionLogged(entry);
    }
    return entry;
  }

  pause(reason = 'Paused') {
    if (!this._isPauseableState()) return;
    this.pausedFromState = this.state;
    this.pauseReason = reason;
    this._cancelLoop();
    stopAllAudio();
    this._releaseWakeLock();
    this._setState('paused');
    // Keep exact frozen canvas visible behind frosted-glass overlay.
    this._renderCurrentFrame();
    this.onUIUpdate(this.getSnapshot());
  }

  resume() {
    if (this.state !== 'paused') return;
    unlockAudio();
    this._requestWakeLock();

    if (this.pausedFromState === 'breather') {
      this._setState('breather');
    } else if (this.pausedFromState === 'ready') {
      this._setState('ready');
    } else {
      // Crisp 2-second ready beat before resuming from exact paused millisecond.
      this.readyRemainingMs = 2000;
      this._setState('ready');
    }

    this.lastTickTime = performance.now();
    this.rafId = window.requestAnimationFrame(this._loop);
    this.onUIUpdate(this.getSnapshot());
  }

  togglePause() {
    if (this.state === 'running' || this.state === 'ready' || this.state === 'breather') {
      this.pause('Paused');
    } else if (this.state === 'paused') {
      this.resume();
    }
  }

  skipBreather() {
    if (this.state !== 'breather') return;
    this._cancelLoop();
    this.playlistIndex += 1;
    this._launchCurrentInPlaylist();
  }

  finishAndSave() {
    this._cancelLoop();
    stopAllAudio();
    this._releaseWakeLock();
    this._unbindListeners();
    const entry = this._recordOnce(false);
    this._setState('complete');
    this.onUIUpdate(this.getSnapshot(entry));
  }

  exit() {
    this._cancelLoop();
    stopAllAudio();
    this._releaseWakeLock();
    this._unbindListeners();
    this.game = null;
    this.gameState = null;
    this.isRoutine = false;
    this.playlist = [];
    this.playlistIndex = 0;
    this._setState('idle');
    this.onUIUpdate(this.getSnapshot());
  }

  getSnapshot(lastLoggedEntry = null) {
    const phaseInfo = this.game && this.gameState
      ? this.game.getPhaseInfo({
          elapsedSec: this.activeElapsedMs / 1000,
          durationSec: this.durationMs / 1000,
          state: this.gameState,
        })
      : { label: 'Ready', caption: '', subCaption: '', edgeGlow: 'none', palmingDark: false };

    const nextInPlaylist =
      this.isRoutine && this.playlistIndex < this.playlist.length - 1
        ? this.playlist[this.playlistIndex + 1]
        : null;

    return {
      state: this.state,
      pausedFromState: this.pausedFromState,
      pauseReason: this.pauseReason,
      game: this.game,
      durationMs: this.durationMs,
      activeElapsedMs: this.activeElapsedMs,
      remainingMs: Math.max(0, this.durationMs - this.activeElapsedMs),
      readyRemainingSec: Math.max(1, Math.ceil(this.readyRemainingMs / 1000)),
      breatherRemainingSec: Math.max(1, Math.ceil(this.breatherRemainingMs / 1000)),
      isResumeBeat: this.state === 'ready' && this.activeElapsedMs > 0,
      isRoutine: this.isRoutine,
      routineName: this.routineName,
      playlistIndex: this.playlistIndex,
      playlistTotal: this.playlist.length,
      nextInPlaylist,
      canFinishAndSave: this.activeElapsedMs >= 20000,
      phaseInfo,
      lastLoggedEntry,
    };
  }
}
