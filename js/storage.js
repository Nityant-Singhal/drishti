/* ==========================================================================
   Drishti — Storage, Local Date Keys, Streaks, Heatmap & Portability
   Single versioned localStorage key: drishti_state_v1
   ========================================================================== */

export const STORAGE_KEY = 'drishti_state_v1';
export const MIN_LOG_SECONDS = 20;

export const DEFAULT_SETTINGS = {
  cueMode: 'chimes-voice', // 'chimes-voice' | 'chimes-only' | 'visual-only'
  volume: 0.75,
  voiceRate: 0.95,
  voiceURI: '',
  theme: 'warm-forest', // 'warm-forest' | 'deep-midnight' | 'soft-paper'
  durationSec: 90, // 60 | 90 | 120
  reducedMotion: false,
  pauseOnBlur: true,
  skipChimePreview: false,
};

export const VALID_CUE_MODES = ['chimes-voice', 'chimes-only', 'visual-only'];
export const VALID_THEMES = ['warm-forest', 'deep-midnight', 'soft-paper'];
export const VALID_DURATIONS = [60, 90, 120];
export const CATEGORY_ORDER = ['far-focus', 'smooth-movement', 'blinking', 'deep-rest'];

/**
 * Strictly local calendar date key (YYYY-MM-DD).
 * NEVER uses toISOString() to avoid UTC midnight drift in timezones like IST.
 */
export function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseLocalDateKey(dateKey) {
  const [y, m, d] = String(dateKey).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function addLocalDays(date, days) {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, 12, 0, 0, 0);
  return next;
}

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function sanitizeSettings(raw = {}) {
  return {
    cueMode: VALID_CUE_MODES.includes(raw.cueMode) ? raw.cueMode : DEFAULT_SETTINGS.cueMode,
    volume: clampNumber(raw.volume, 0, 1, DEFAULT_SETTINGS.volume),
    voiceRate: clampNumber(raw.voiceRate, 0.8, 1.15, DEFAULT_SETTINGS.voiceRate),
    voiceURI: typeof raw.voiceURI === 'string' ? raw.voiceURI : '',
    theme: VALID_THEMES.includes(raw.theme) ? raw.theme : DEFAULT_SETTINGS.theme,
    durationSec: VALID_DURATIONS.includes(Number(raw.durationSec))
      ? Number(raw.durationSec)
      : DEFAULT_SETTINGS.durationSec,
    reducedMotion: Boolean(raw.reducedMotion),
    pauseOnBlur: raw.pauseOnBlur === undefined ? DEFAULT_SETTINGS.pauseOnBlur : Boolean(raw.pauseOnBlur),
    skipChimePreview: Boolean(raw.skipChimePreview),
  };
}

function isValidDateKey(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function sanitizeSession(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const activeSeconds = Math.round(clampNumber(raw.activeSeconds, 0, 3600, 0));
  if (activeSeconds < MIN_LOG_SECONDS) return null;
  const timestamp = Number.isFinite(Number(raw.timestamp)) ? Number(raw.timestamp) : Date.now();
  const dateKey = isValidDateKey(raw.dateKey) ? raw.dateKey : getLocalDateKey(new Date(timestamp));
  const gameId = typeof raw.gameId === 'string' && raw.gameId ? raw.gameId : 'horizon-shift';
  const category = CATEGORY_ORDER.includes(raw.category) ? raw.category : 'far-focus';
  const cueMode = VALID_CUE_MODES.includes(raw.cueMode) ? raw.cueMode : DEFAULT_SETTINGS.cueMode;
  const id = typeof raw.id === 'string' && raw.id ? raw.id : `${timestamp}_${gameId}`;
  return {
    id,
    dateKey,
    timestamp,
    gameId,
    category,
    activeSeconds,
    completed: Boolean(raw.completed),
    cueMode,
  };
}

function createFreshState() {
  return {
    version: 1,
    settings: { ...DEFAULT_SETTINGS },
    sessions: [],
  };
}

let memoryState = createFreshState();
let loggedIdsInRuntime = new Set();

function persist(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private browsing or quota errors degrade gracefully to in-memory state.
  }
}

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      memoryState = createFreshState();
      return memoryState;
    }
    const parsed = JSON.parse(raw);
    const sessions = Array.isArray(parsed.sessions)
      ? parsed.sessions.map(sanitizeSession).filter(Boolean)
      : [];
    // Deduplicate by id just in case.
    const seen = new Set();
    const deduped = [];
    for (const s of sessions) {
      if (!seen.has(s.id)) {
        seen.add(s.id);
        deduped.push(s);
      }
    }
    deduped.sort((a, b) => b.timestamp - a.timestamp);
    memoryState = {
      version: 1,
      settings: sanitizeSettings(parsed.settings),
      sessions: deduped,
    };
    return memoryState;
  } catch {
    memoryState = createFreshState();
    return memoryState;
  }
}

export function getState() {
  return memoryState;
}

export function getSettings() {
  return memoryState.settings;
}

export function updateSettings(patch) {
  memoryState = {
    ...memoryState,
    settings: sanitizeSettings({ ...memoryState.settings, ...patch }),
  };
  persist(memoryState);
  return memoryState.settings;
}

export function logSession({ runToken, gameId, category, activeSeconds, completed, cueMode }) {
  const secs = Math.round(Number(activeSeconds) || 0);
  if (secs < MIN_LOG_SECONDS) return null;

  if (runToken && loggedIdsInRuntime.has(runToken)) {
    return null;
  }

  const now = new Date();
  const timestamp = now.getTime();
  const dateKey = getLocalDateKey(now);
  const shortGame = String(gameId || 'session').split('-')[0];
  const id = runToken ? `${timestamp}_${shortGame}_${runToken.slice(-6)}` : `${timestamp}_${shortGame}`;

  const entry = sanitizeSession({
    id,
    dateKey,
    timestamp,
    gameId,
    category,
    activeSeconds: secs,
    completed,
    cueMode: cueMode || memoryState.settings.cueMode,
  });
  if (!entry) return null;

  if (runToken) loggedIdsInRuntime.add(runToken);

  memoryState = {
    ...memoryState,
    sessions: [entry, ...memoryState.sessions],
  };
  persist(memoryState);
  return entry;
}

export function getStreaks(referenceDate = new Date()) {
  const uniqueDates = new Set();
  for (const s of memoryState.sessions) {
    if (s.activeSeconds >= MIN_LOG_SECONDS && isValidDateKey(s.dateKey)) {
      uniqueDates.add(s.dateKey);
    }
  }

  const daysPracticed = uniqueDates.size;
  if (daysPracticed === 0) {
    return { currentStreak: 0, bestStreak: 0, daysPracticed: 0 };
  }

  // Current streak: start from today if practiced today, else yesterday.
  const todayKey = getLocalDateKey(referenceDate);
  const yesterdayKey = getLocalDateKey(addLocalDays(referenceDate, -1));
  let currentStreak = 0;
  let cursor = null;

  if (uniqueDates.has(todayKey)) {
    cursor = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate(), 12, 0, 0, 0);
  } else if (uniqueDates.has(yesterdayKey)) {
    cursor = addLocalDays(referenceDate, -1);
  }

  while (cursor && uniqueDates.has(getLocalDateKey(cursor))) {
    currentStreak += 1;
    cursor = addLocalDays(cursor, -1);
  }

  // Best streak across sorted unique local calendar keys.
  const sortedKeys = Array.from(uniqueDates).sort();
  let bestStreak = 1;
  let run = 1;
  for (let i = 1; i < sortedKeys.length; i += 1) {
    const prevDate = parseLocalDateKey(sortedKeys[i - 1]);
    const expectedNext = getLocalDateKey(addLocalDays(prevDate, 1));
    if (sortedKeys[i] === expectedNext) {
      run += 1;
      if (run > bestStreak) bestStreak = run;
    } else {
      run = 1;
    }
  }

  return { currentStreak, bestStreak, daysPracticed };
}

export function getTodayStats(referenceDate = new Date()) {
  const todayKey = getLocalDateKey(referenceDate);
  let activeSeconds = 0;
  let sessionsCount = 0;
  for (const s of memoryState.sessions) {
    if (s.dateKey === todayKey) {
      activeSeconds += s.activeSeconds;
      sessionsCount += 1;
    }
  }
  const { currentStreak } = getStreaks(referenceDate);
  return {
    dateKey: todayKey,
    activeSeconds,
    minutes: activeSeconds / 60,
    sessionsCount,
    currentStreak,
  };
}

export function getTotalStats() {
  let totalSeconds = 0;
  for (const s of memoryState.sessions) {
    totalSeconds += s.activeSeconds;
  }
  const streaks = getStreaks();
  return {
    totalSeconds,
    totalMinutes: totalSeconds / 60,
    totalSessions: memoryState.sessions.length,
    ...streaks,
  };
}

function getHeatLevel(seconds) {
  if (seconds <= 0) return 0;
  const mins = seconds / 60;
  if (mins < 2) return 1;
  if (mins < 5) return 2;
  if (mins < 9) return 3;
  return 4;
}

/**
 * Generates an 84-day (12 weeks x 7 rows, Sun-Sat) calendar heatmap grid
 * aligned to the local calendar week containing today.
 */
export function getHeatmapData(referenceDate = new Date()) {
  const byDate = new Map();
  for (const s of memoryState.sessions) {
    const prev = byDate.get(s.dateKey) || { seconds: 0, count: 0 };
    prev.seconds += s.activeSeconds;
    prev.count += 1;
    byDate.set(s.dateKey, prev);
  }

  const todayMid = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
    12,
    0,
    0,
    0
  );
  const todayKey = getLocalDateKey(todayMid);
  const currentWeekStart = addLocalDays(todayMid, -todayMid.getDay()); // Sunday
  const gridStart = addLocalDays(currentWeekStart, -11 * 7); // 12 columns total

  const cells = [];
  const monthLabels = [];
  let lastMonthSeen = -1;

  for (let col = 0; col < 12; col += 1) {
    const colSunday = addLocalDays(gridStart, col * 7);
    const m = colSunday.getMonth();
    if (m !== lastMonthSeen) {
      monthLabels.push(colSunday.toLocaleString(undefined, { month: 'short' }));
      lastMonthSeen = m;
    } else {
      monthLabels.push('');
    }

    for (let row = 0; row < 7; row += 1) {
      const cellDate = addLocalDays(gridStart, col * 7 + row);
      const dateKey = getLocalDateKey(cellDate);
      const isFuture = cellDate > todayMid;
      const stats = byDate.get(dateKey) || { seconds: 0, count: 0 };
      cells.push({
        dateKey,
        dateLabel: cellDate.toLocaleDateString(undefined, {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        seconds: isFuture ? 0 : stats.seconds,
        minutes: isFuture ? 0 : stats.seconds / 60,
        sessions: isFuture ? 0 : stats.count,
        level: isFuture ? 0 : getHeatLevel(stats.seconds),
        isToday: dateKey === todayKey,
        isFuture,
      });
    }
  }

  return { cells, monthLabels };
}

export function getCategoryBreakdown() {
  const totals = {
    'far-focus': 0,
    'smooth-movement': 0,
    blinking: 0,
    'deep-rest': 0,
  };
  let grandTotal = 0;
  for (const s of memoryState.sessions) {
    if (totals[s.category] !== undefined) {
      totals[s.category] += s.activeSeconds;
      grandTotal += s.activeSeconds;
    }
  }
  return CATEGORY_ORDER.map((id) => ({
    id,
    seconds: totals[id],
    minutes: totals[id] / 60,
    pct: grandTotal > 0 ? Math.round((totals[id] / grandTotal) * 100) : 0,
  }));
}

export function getGroupedHistory(referenceDate = new Date()) {
  const todayKey = getLocalDateKey(referenceDate);
  const yesterdayKey = getLocalDateKey(addLocalDays(referenceDate, -1));
  const currentYear = referenceDate.getFullYear();

  const groupsMap = new Map();
  const sorted = [...memoryState.sessions].sort((a, b) => b.timestamp - a.timestamp);

  for (const session of sorted) {
    if (!groupsMap.has(session.dateKey)) {
      const dateObj = parseLocalDateKey(session.dateKey);
      let label;
      if (session.dateKey === todayKey) {
        label = 'Today';
      } else if (session.dateKey === yesterdayKey) {
        label = 'Yesterday';
      } else if (dateObj.getFullYear() === currentYear) {
        label = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      } else {
        label = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
      }
      groupsMap.set(session.dateKey, {
        dateKey: session.dateKey,
        label,
        totalSeconds: 0,
        items: [],
      });
    }
    const group = groupsMap.get(session.dateKey);
    group.totalSeconds += session.activeSeconds;
    group.items.push(session);
  }

  return Array.from(groupsMap.values());
}

export function formatDurationCompact(totalSeconds) {
  const secs = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  if (m === 0) return `${s}s`;
  if (s === 0) return `${m}m`;
  return `${m}m ${s}s`;
}

export function formatClock(totalSeconds) {
  const secs = Math.max(0, Math.ceil(totalSeconds));
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function exportStateJSON() {
  return JSON.stringify(
    {
      app: 'Drishti',
      exportedAt: new Date().toISOString(),
      ...memoryState,
    },
    null,
    2
  );
}

export function importStateJSON(rawText) {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('Could not parse JSON file.');
  }
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid backup format.');
  }
  if (!Array.isArray(parsed.sessions) && !parsed.settings) {
    throw new Error('Backup does not contain Drishti activity or settings.');
  }

  const incomingSessions = Array.isArray(parsed.sessions)
    ? parsed.sessions.map(sanitizeSession).filter(Boolean)
    : [];

  const existingIds = new Set(memoryState.sessions.map((s) => s.id));
  let added = 0;
  const merged = [...memoryState.sessions];
  for (const s of incomingSessions) {
    if (!existingIds.has(s.id)) {
      existingIds.add(s.id);
      merged.push(s);
      added += 1;
    }
  }
  merged.sort((a, b) => b.timestamp - a.timestamp);

  const nextSettings = parsed.settings
    ? sanitizeSettings({ ...memoryState.settings, ...parsed.settings })
    : memoryState.settings;

  memoryState = {
    version: 1,
    settings: nextSettings,
    sessions: merged,
  };
  persist(memoryState);
  return { added, total: merged.length };
}

export function clearAllData() {
  memoryState = createFreshState();
  loggedIdsInRuntime = new Set();
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return memoryState;
}
