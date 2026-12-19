import type {
  IssueSessionState,
  RoundOutcome,
  StreakRecord,
  ThemePreferences,
} from '../types';

const STORAGE_KEYS = {
  LIVE_SESSIONS: 'rbtl_live_sessions_v1',
  PRACTICE_SESSIONS: 'rbtl_practice_sessions_v1',
  STREAK: 'rbtl_streak_v1',
  THEME: 'rbtl_theme_v1',
} as const;

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode restrictions gracefully
  }
}

export function createEmptySession(date: string): IssueSessionState {
  return {
    date,
    currentStep: 0,
    setups: {},
    pollChoice: null,
    completedAt: null,
  };
}

export function getIssueSession(date: string, isPractice = false): IssueSessionState {
  const key = isPractice ? STORAGE_KEYS.PRACTICE_SESSIONS : STORAGE_KEYS.LIVE_SESSIONS;
  const map = safeReadJson<Record<string, IssueSessionState>>(key, {});
  return map[date] ?? createEmptySession(date);
}

export function saveIssueSession(session: IssueSessionState, isPractice = false): void {
  const key = isPractice ? STORAGE_KEYS.PRACTICE_SESSIONS : STORAGE_KEYS.LIVE_SESSIONS;
  const map = safeReadJson<Record<string, IssueSessionState>>(key, {});
  map[session.date] = session;
  safeWriteJson(key, map);
}

export function hasCompletedIssue(date: string, isPractice = false): boolean {
  const session = getIssueSession(date, isPractice);
  return Boolean(session.completedAt);
}

export function getStreakRecord(): StreakRecord {
  return safeReadJson<StreakRecord>(STORAGE_KEYS.STREAK, {
    currentStreak: 0,
    maxStreak: 0,
    lastCompletedDate: null,
    completedDates: [],
    firstReadCount: 0,
    secondLookCount: 0,
    missedCount: 0,
  });
}

function parseIsoDayUTC(isoDate: string): number | null {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  return Date.UTC(parts[0], parts[1] - 1, parts[2]);
}

function daysBetweenIsoDates(earlier: string, later: string): number | null {
  const a = parseIsoDayUTC(earlier);
  const b = parseIsoDayUTC(later);
  if (a === null || b === null) return null;
  return Math.round((b - a) / 86_400_000);
}

export function recordDailyCompletion(
  date: string,
  outcomes: RoundOutcome[]
): StreakRecord {
  const record = getStreakRecord();

  if (record.completedDates.includes(date)) {
    return record;
  }

  let nextStreak = 1;
  if (record.lastCompletedDate) {
    const diff = daysBetweenIsoDates(record.lastCompletedDate, date);
    if (diff === 1) {
      nextStreak = record.currentStreak + 1;
    } else if (diff !== null && diff < 0) {
      // Out-of-order completion preserves existing current streak
      nextStreak = Math.max(1, record.currentStreak);
    }
  }

  let firstAdds = 0;
  let secondAdds = 0;
  let missedAdds = 0;
  for (const outcome of outcomes) {
    if (outcome === 'first_try') firstAdds += 1;
    else if (outcome === 'second_try') secondAdds += 1;
    else missedAdds += 1;
  }

  const updated: StreakRecord = {
    currentStreak: nextStreak,
    maxStreak: Math.max(record.maxStreak, nextStreak),
    lastCompletedDate:
      !record.lastCompletedDate || date >= record.lastCompletedDate
        ? date
        : record.lastCompletedDate,
    completedDates: [...record.completedDates, date],
    firstReadCount: record.firstReadCount + firstAdds,
    secondLookCount: record.secondLookCount + secondAdds,
    missedCount: record.missedCount + missedAdds,
  };

  safeWriteJson(STORAGE_KEYS.STREAK, updated);
  return updated;
}

export function getThemePreferences(): ThemePreferences {
  return safeReadJson<ThemePreferences>(STORAGE_KEYS.THEME, {
    darkMode: false,
    highContrast: false,
  });
}

export function saveThemePreferences(prefs: ThemePreferences): void {
  safeWriteJson(STORAGE_KEYS.THEME, prefs);
}
