import React, { useEffect } from 'react';
import { hasCompletedIssue } from '../lib/storage';
import type { DailyIssue, StreakRecord, ThemePreferences } from '../types';
import type { ActiveSheet } from './TopBar';

interface BottomSheetsProps {
  activeSheet: ActiveSheet;
  onClose: () => void;
  streak: StreakRecord;
  currentIssue: DailyIssue;
  archiveIssues: DailyIssue[];
  activeIssueDate: string;
  isPractice: boolean;
  onSelectIssue: (issue: DailyIssue, practice: boolean) => void;
  theme: ThemePreferences;
  onUpdateTheme: (next: ThemePreferences) => void;
}

export const BottomSheets: React.FC<BottomSheetsProps> = ({
  activeSheet,
  onClose,
  streak,
  currentIssue,
  archiveIssues,
  activeIssueDate,
  isPractice,
  onSelectIssue,
  theme,
  onUpdateTheme,
}) => {
  useEffect(() => {
    if (!activeSheet) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeSheet, onClose]);

  if (!activeSheet) return null;

  const sheetTitle =
    activeSheet === 'streak'
      ? 'Reading Record & Streak'
      : activeSheet === 'archive'
        ? 'Edition Archive'
        : 'How to Play & Display';

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center"
      style={{ backgroundColor: 'var(--scrim)' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="bottom-sheet-title"
    >
      <div
        className="w-full max-w-[420px] rounded-t-2xl p-5 safe-sheet-padding max-h-[82dvh] overflow-y-auto overscroll-contain animate-sheet-in"
        style={{
          backgroundColor: 'var(--card)',
          borderTop: 'var(--border-width) solid var(--border)',
          borderLeft: 'var(--border-width) solid var(--border)',
          borderRight: 'var(--border-width) solid var(--border)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sheet Header */}
        <div className="flex items-center justify-between gap-2 pb-3 editorial-hairline-b">
          <h2 id="bottom-sheet-title" className="font-editorial text-lg font-semibold">
            {sheetTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="min-h-[44px] min-w-[44px] rounded-lg flex items-center justify-center text-sm font-tabular"
            style={{
              backgroundColor: 'var(--surface-subtle)',
              border: 'var(--border-width) solid var(--border)',
            }}
          >
            ✕
          </button>
        </div>

        {/* STREAK & STATS SHEET */}
        {activeSheet === 'streak' && (
          <div className="pt-4 space-y-4">
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div
                className="p-3 rounded-lg"
                style={{
                  backgroundColor: 'var(--surface-subtle)',
                  border: 'var(--border-width) solid var(--border)',
                }}
              >
                <div className="font-tabular text-2xl font-semibold">{streak.currentStreak}</div>
                <div className="text-[11px] text-[var(--muted)] mt-0.5">Current Streak</div>
              </div>
              <div
                className="p-3 rounded-lg"
                style={{
                  backgroundColor: 'var(--surface-subtle)',
                  border: 'var(--border-width) solid var(--border)',
                }}
              >
                <div className="font-tabular text-2xl font-semibold">{streak.maxStreak}</div>
                <div className="text-[11px] text-[var(--muted)] mt-0.5">Best Streak</div>
              </div>
              <div
                className="p-3 rounded-lg"
                style={{
                  backgroundColor: 'var(--surface-subtle)',
                  border: 'var(--border-width) solid var(--border)',
                }}
              >
                <div className="font-tabular text-2xl font-semibold">
                  {streak.completedDates.length}
                </div>
                <div className="text-[11px] text-[var(--muted)] mt-0.5">Issues Read</div>
              </div>
            </div>

            <div
              className="p-3.5 rounded-lg space-y-2 text-xs"
              style={{
                backgroundColor: 'var(--surface-subtle)',
                border: 'var(--border-width) solid var(--border)',
              }}
            >
              <div className="font-tabular uppercase tracking-wider text-[10px] font-semibold text-[var(--muted)]">
                Lifetime Subtext Accuracy
              </div>
              <div className="flex items-center justify-between">
                <span>● First Read (2 pts)</span>
                <span className="font-tabular font-semibold">{streak.firstReadCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>◐ Second Look (1 pt)</span>
                <span className="font-tabular font-semibold">{streak.secondLookCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>○ Missed the Subtext</span>
                <span className="font-tabular font-semibold">{streak.missedCount}</span>
              </div>
            </div>
          </div>
        )}

        {/* ARCHIVE SHEET */}
        {activeSheet === 'archive' && (
          <div className="pt-4 space-y-2.5">
            <p className="text-xs text-[var(--muted)] leading-relaxed mb-2">
              Past editions open in <strong>Practice Mode</strong> so your live daily streak is
              never overwritten.
            </p>

            {/* Today's Live Issue */}
            <button
              type="button"
              onClick={() => {
                onSelectIssue(currentIssue, false);
                onClose();
              }}
              className="w-full min-h-[52px] px-3.5 py-2.5 rounded-lg flex items-center justify-between text-left transition-colors active:scale-[0.99]"
              style={{
                backgroundColor: !isPractice ? 'var(--hit-bg)' : 'var(--surface-subtle)',
                border: `var(--border-width) solid ${!isPractice ? 'var(--hit)' : 'var(--border)'}`,
              }}
            >
              <div>
                <div className="text-sm font-medium">
                  No. {String(currentIssue.issueNumber).padStart(3, '0')} · {currentIssue.dateLabel}{' '}
                  <span className="text-xs font-normal text-[var(--muted)]">(Today)</span>
                </div>
                <div className="text-[11px] font-tabular text-[var(--muted)]">
                  {currentIssue.setups.length} setups + Daily Poll
                </div>
              </div>
              <span className="text-xs font-tabular font-semibold">
                {hasCompletedIssue(currentIssue.date, false) ? 'Completed ✓' : 'Live →'}
              </span>
            </button>

            {archiveIssues.length === 0 ? (
              <p className="text-xs text-[var(--muted)] py-3 text-center">
                No past archive issues bundled yet.
              </p>
            ) : (
              archiveIssues.map((issue) => {
                const isSelected = isPractice && activeIssueDate === issue.date;
                const done = hasCompletedIssue(issue.date, true);
                return (
                  <button
                    key={issue.date}
                    type="button"
                    onClick={() => {
                      onSelectIssue(issue, true);
                      onClose();
                    }}
                    className="w-full min-h-[52px] px-3.5 py-2.5 rounded-lg flex items-center justify-between text-left transition-colors active:scale-[0.99]"
                    style={{
                      backgroundColor: isSelected ? 'var(--nudge-bg)' : 'var(--surface-subtle)',
                      border: `var(--border-width) solid ${
                        isSelected ? 'var(--nudge)' : 'var(--border)'
                      }`,
                    }}
                  >
                    <div>
                      <div className="text-sm font-medium">
                        No. {String(issue.issueNumber).padStart(3, '0')} · {issue.dateLabel}
                      </div>
                      <div className="text-[11px] font-tabular text-[var(--muted)]">
                        Practice Edition
                      </div>
                    </div>
                    <span className="text-xs font-tabular font-medium text-[var(--muted)]">
                      {done ? 'Played ✓' : 'Practice →'}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        )}

        {/* HELP & SETTINGS SHEET */}
        {activeSheet === 'settings' && (
          <div className="pt-4 space-y-4">
            <div
              className="p-3.5 rounded-lg space-y-2 text-xs leading-relaxed"
              style={{
                backgroundColor: 'var(--surface-subtle)',
                border: 'var(--border-width) solid var(--border)',
              }}
            >
              <div className="font-tabular uppercase tracking-wider text-[10px] font-semibold text-[var(--muted)]">
                How to Read Between the Lines
              </div>
              <p>
                <strong>1. Four Daily Setups:</strong> Translate polite euphemisms, dry observations,
                and word-play into what was actually meant.
              </p>
              <p>
                <strong>2. Two Tries & Hints:</strong> Nail it on the 1st read for 2 points, or take
                a 2nd look (with an optional editorial hint) for 1 point.
              </p>
              <p>
                <strong>3. The Daily Pulse:</strong> Cast one anonymous tap in the closing reader
                poll to unlock today’s shareable newspaper clipping.
              </p>
            </div>

            {/* Theme Toggles */}
            <div className="space-y-2">
              <button
                type="button"
                role="switch"
                aria-checked={theme.darkMode}
                onClick={() =>
                  onUpdateTheme({
                    ...theme,
                    darkMode: !theme.darkMode,
                  })
                }
                className="w-full min-h-[52px] px-3.5 py-2.5 rounded-lg flex items-center justify-between gap-3 text-left"
                style={{
                  backgroundColor: 'var(--surface-subtle)',
                  border: 'var(--border-width) solid var(--border)',
                }}
              >
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium">Warm Dark Mode</div>
                  <div className="text-[11px] text-[var(--muted)] leading-snug">
                    Evening newsprint palette (#161514)
                  </div>
                </div>
                <span
                  className="shrink-0 px-2.5 py-1 rounded text-xs font-tabular font-semibold"
                  style={{
                    backgroundColor: theme.darkMode ? 'var(--hit)' : 'var(--card)',
                    color: theme.darkMode ? 'var(--hit-ink)' : 'var(--muted)',
                    border: '1px solid var(--border)',
                  }}
                >
                  {theme.darkMode ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                role="switch"
                aria-checked={theme.highContrast}
                onClick={() =>
                  onUpdateTheme({
                    ...theme,
                    highContrast: !theme.highContrast,
                  })
                }
                className="w-full min-h-[52px] px-3.5 py-2.5 rounded-lg flex items-center justify-between gap-3 text-left"
                style={{
                  backgroundColor: 'var(--surface-subtle)',
                  border: 'var(--border-width) solid var(--border)',
                }}
              >
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium">High-Contrast Mode</div>
                  <div className="text-[11px] text-[var(--muted)] leading-snug">
                    2px crisp borders & colorblind-safe 🟦/🟧 share grid
                  </div>
                </div>
                <span
                  className="shrink-0 px-2.5 py-1 rounded text-xs font-tabular font-semibold"
                  style={{
                    backgroundColor: theme.highContrast ? 'var(--hit)' : 'var(--card)',
                    color: theme.highContrast ? 'var(--hit-ink)' : 'var(--muted)',
                    border: '1px solid var(--border)',
                  }}
                >
                  {theme.highContrast ? 'ON' : 'OFF'}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
