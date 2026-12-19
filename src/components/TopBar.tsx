import React from 'react';

export type ActiveSheet = 'streak' | 'archive' | 'settings' | null;

interface TopBarProps {
  issueNumber: number;
  dateLabel: string;
  streakCount: number;
  isPractice: boolean;
  usedFallback: boolean;
  onOpenSheet: (sheet: Exclude<ActiveSheet, null>) => void;
  onExitPractice: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  issueNumber,
  dateLabel,
  streakCount,
  isPractice,
  usedFallback,
  onOpenSheet,
  onExitPractice,
}) => {
  const formattedIssue = String(issueNumber).padStart(3, '0');

  return (
    <header className="shrink-0 pb-2.5 editorial-hairline-b">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h1 className="font-editorial text-[1.06rem] sm:text-[1.24rem] font-semibold tracking-[-0.02em] leading-tight whitespace-nowrap">
            Read Between the Lines
          </h1>
          <div className="flex flex-wrap items-center gap-1.5 mt-0.5 text-xs font-tabular text-[var(--muted)]">
            <span>
              No. {formattedIssue} · {dateLabel}
            </span>
            {isPractice && (
              <span
                className="px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider"
                style={{
                  backgroundColor: 'var(--nudge-bg)',
                  color: 'var(--nudge)',
                  border: '1px solid var(--border)',
                }}
              >
                Practice
              </span>
            )}
            {usedFallback && !isPractice && (
              <span className="text-[11px] opacity-80">· Bundled Edition</span>
            )}
          </div>
        </div>

        <nav className="flex items-center gap-1 shrink-0" aria-label="Utility navigation">
          <button
            type="button"
            onClick={() => onOpenSheet('streak')}
            aria-label={`Streak and stats, current streak ${streakCount}`}
            className="min-h-[44px] min-w-[44px] px-2.5 rounded-lg flex items-center justify-center gap-1 text-sm font-tabular transition-colors active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--surface-subtle)',
              border: 'var(--border-width) solid var(--border)',
            }}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 2c.5 4.5-3 6.5-3 11a5 5 0 0 0 10 0c0-3-1.5-5.5-3-7-.5 2-2 3-2 3s-1-2.5-2-7Z" />
            </svg>
            <span className="font-semibold text-xs">{streakCount}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenSheet('archive')}
            aria-label="Open past issues archive"
            className="min-h-[44px] min-w-[44px] rounded-lg flex items-center justify-center transition-colors active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--surface-subtle)',
              border: 'var(--border-width) solid var(--border)',
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="4" width="18" height="17" rx="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => onOpenSheet('settings')}
            aria-label="How to play and display settings"
            className="min-h-[44px] min-w-[44px] rounded-lg flex items-center justify-center transition-colors active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--surface-subtle)',
              border: 'var(--border-width) solid var(--border)',
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M9.5 9a2.5 2.5 0 0 1 4.8.8c0 1.7-2.3 2.2-2.3 3.7" />
              <circle cx="12" cy="17" r="0.6" fill="currentColor" />
            </svg>
          </button>
        </nav>
      </div>

      {isPractice && (
        <div className="mt-2">
          <button
            type="button"
            onClick={onExitPractice}
            className="min-h-[44px] w-full px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between transition-colors active:scale-[0.99]"
            style={{
              backgroundColor: 'var(--surface-subtle)',
              border: 'var(--border-width) solid var(--border)',
            }}
          >
            <span>Viewing Archive edition (today’s streak is protected)</span>
            <span className="font-semibold underline underline-offset-2">Back to Today →</span>
          </button>
        </div>
      )}
    </header>
  );
};
