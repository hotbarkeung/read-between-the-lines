import React, { useMemo, useState } from 'react';
import { computePollStats } from '../lib/pollMath';
import type { DailyIssue, IssueSessionState, RoundOutcome } from '../types';

interface ShareCardProps {
  issue: DailyIssue;
  session: IssueSessionState;
  highContrast: boolean;
  streakCount: number;
  isPractice: boolean;
  onShowToast: (message: string) => void;
  onOpenArchive: () => void;
  onExitPractice: () => void;
}

function getEmojiForOutcome(outcome: RoundOutcome | undefined, highContrast: boolean): string {
  if (outcome === 'first_try') return highContrast ? '🟦' : '⬛';
  if (outcome === 'second_try') return highContrast ? '🟧' : '🟨';
  return '⬜';
}

function getGlyphForOutcome(outcome: RoundOutcome | undefined): string {
  if (outcome === 'first_try') return '●';
  if (outcome === 'second_try') return '◐';
  return '○';
}

function computeDeadpanRank(points: number, maxPoints: number): {
  title: string;
  caption: string;
} {
  if (points >= maxPoints) {
    return {
      title: 'Certified Subtext Coroner',
      caption: 'Every euphemism was dissected on first contact.',
    };
  }
  if (points >= Math.ceil(maxPoints * 0.62)) {
    return {
      title: 'Fluently Passive-Aggressive',
      caption: 'You hear the sigh hidden inside every polite calendar invite.',
    };
  }
  if (points >= Math.ceil(maxPoints * 0.25)) {
    return {
      title: 'Took the Email at Face Value',
      caption: 'Still dangerously willing to believe “no rush” means no rush.',
    };
  }
  return {
    title: 'Dangerously Sincere',
    caption: 'A rare soul who thinks “let’s stay in touch” is a legally binding treaty.',
  };
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy textarea copy
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', 'true');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export const ShareCard: React.FC<ShareCardProps> = ({
  issue,
  session,
  highContrast,
  streakCount,
  isPractice,
  onShowToast,
  onOpenArchive,
  onExitPractice,
}) => {
  const [copiedRecently, setCopiedRecently] = useState(false);

  const summary = useMemo(() => {
    const outcomes: (RoundOutcome | undefined)[] = issue.setups.map(
      (s) => session.setups[s.id]?.outcome
    );

    let points = 0;
    for (const outcome of outcomes) {
      if (outcome === 'first_try') points += 2;
      else if (outcome === 'second_try') points += 1;
    }
    const maxPoints = issue.setups.length * 2;
    const rank = computeDeadpanRank(points, maxPoints);

    const emojiGrid = outcomes
      .map((outcome) => getEmojiForOutcome(outcome, highContrast))
      .join('');

    // Compute poll camp % using shared Largest-Remainder math
    let pollPct = 0;
    if (session.pollChoice !== null) {
      const pollStats = computePollStats(issue.poll, session.pollChoice);
      pollPct = pollStats.percentages[session.pollChoice] ?? 0;
    }

    const formattedIssue = String(issue.issueNumber).padStart(3, '0');
    const shareText = [
      `Read Between the Lines · No. ${formattedIssue} (${issue.dateLabel})`,
      `${emojiGrid} · 📊 ${pollPct}% camp`,
      `Rank: ${rank.title}`,
    ].join('\n');

    return {
      outcomes,
      points,
      maxPoints,
      rank,
      emojiGrid,
      pollPct,
      formattedIssue,
      shareText,
    };
  }, [issue, session, highContrast]);

  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleCopy = async () => {
    const success = await copyTextToClipboard(summary.shareText);
    if (success) {
      setCopiedRecently(true);
      onShowToast('Clipping copied to clipboard.');
      window.setTimeout(() => setCopiedRecently(false), 2400);
    } else {
      onShowToast('Unable to access clipboard automatically.');
    }
  };

  const handleNativeShare = async () => {
    try {
      await navigator.share({
        title: `Read Between the Lines · No. ${summary.formattedIssue}`,
        text: summary.shareText,
      });
    } catch {
      // User cancelled share sheet
    }
  };

  return (
    <section
      aria-labelledby="clipping-heading"
      className="editorial-card rounded-xl p-4 sm:p-5 flex flex-col max-h-full overflow-y-auto overscroll-contain animate-editorial-in"
    >
      {/* Newspaper Clipping Header */}
      <div className="flex items-center justify-between gap-2 pb-3 editorial-hairline-b">
        <span className="text-[11px] font-tabular uppercase tracking-[0.08em] text-[var(--muted)] font-medium">
          TODAY’S CLIPPING · NO. {summary.formattedIssue}
        </span>
        <span className="text-[11px] font-tabular text-[var(--muted)]">
          {isPractice ? 'Practice Edition' : `Streak: ${streakCount}d`}
        </span>
      </div>

      {/* Deadpan Rank Title */}
      <div className="py-4 editorial-hairline-b text-center">
        <p className="text-[11px] font-tabular uppercase tracking-[0.1em] text-[var(--muted)] mb-1">
          Editorial Assessment ({summary.points}/{summary.maxPoints} pts)
        </p>
        <h2
          id="clipping-heading"
          className="font-editorial text-[1.45rem] sm:text-[1.55rem] leading-tight font-semibold text-[var(--ink)]"
        >
          {summary.rank.title}
        </h2>
        <p className="mt-1.5 text-xs text-[var(--muted)] leading-relaxed max-w-[32ch] mx-auto">
          {summary.rank.caption}
        </p>
      </div>

      {/* Visual Emoji + Glyph Grid */}
      <div className="py-3.5 editorial-hairline-b">
        <div className="grid grid-cols-4 gap-2">
          {issue.setups.map((setup, idx) => {
            const outcome = summary.outcomes[idx];
            const emoji = getEmojiForOutcome(outcome, highContrast);
            const glyph = getGlyphForOutcome(outcome);
            const outcomeLabel =
              outcome === 'first_try'
                ? 'First read'
                : outcome === 'second_try'
                  ? 'Second look'
                  : 'Missed';
            return (
              <div
                key={setup.id}
                aria-label={`Setup ${idx + 1}: ${outcomeLabel}`}
                className="rounded-lg py-2 px-1.5 flex flex-col items-center justify-center gap-1"
                style={{
                  backgroundColor: 'var(--surface-subtle)',
                  border: 'var(--border-width) solid var(--border)',
                }}
              >
                <span className="text-lg leading-none" aria-hidden="true">
                  {emoji}
                </span>
                <span className="text-[10px] font-tabular text-[var(--muted)]">
                  0{idx + 1} {glyph}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-2.5 flex items-center justify-center gap-3 text-[11px] font-tabular text-[var(--muted)]">
          <span>{highContrast ? '🟦' : '⬛'} ● 1st read</span>
          <span>{highContrast ? '🟧' : '🟨'} ◐ 2nd look</span>
          <span>⬜ ○ missed</span>
        </div>
      </div>

      {/* Plain-Text Share Receipt Preview */}
      <div className="my-3.5">
        <pre
          className="p-3 rounded-lg text-xs font-tabular leading-relaxed whitespace-pre-wrap select-all overflow-x-auto"
          style={{
            backgroundColor: 'var(--surface-subtle)',
            border: 'var(--border-width) solid var(--border)',
            color: 'var(--ink)',
          }}
        >
          {summary.shareText}
        </pre>
      </div>

      {/* Primary Copy & Share Actions */}
      <div className="flex flex-col gap-2">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 min-h-[48px] px-4 py-3 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-transform active:scale-[0.99]"
            style={{
              backgroundColor: copiedRecently ? 'var(--hit)' : 'var(--ink)',
              color: copiedRecently ? 'var(--hit-ink)' : 'var(--canvas)',
            }}
          >
            <span>{copiedRecently ? 'Copied to Clipboard ✓' : 'Copy Result'}</span>
          </button>

          {canNativeShare && (
            <button
              type="button"
              onClick={handleNativeShare}
              aria-label="Share result via system share sheet"
              className="min-h-[48px] px-4 py-3 rounded-lg font-medium text-sm flex items-center justify-center transition-transform active:scale-[0.99]"
              style={{
                backgroundColor: 'var(--surface-subtle)',
                border: 'var(--border-width) solid var(--border)',
                color: 'var(--ink)',
              }}
            >
              Share…
            </button>
          )}
        </div>

        {isPractice ? (
          <button
            type="button"
            onClick={onExitPractice}
            className="w-full min-h-[44px] px-3 py-2.5 rounded-lg text-xs font-medium transition-colors active:scale-[0.99]"
            style={{
              backgroundColor: 'var(--surface-subtle)',
              border: 'var(--border-width) solid var(--border)',
              color: 'var(--ink)',
            }}
          >
            Return to Today’s Live Edition →
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenArchive}
            className="w-full min-h-[44px] px-3 py-2.5 rounded-lg text-xs font-medium transition-colors active:scale-[0.99]"
            style={{
              backgroundColor: 'var(--surface-subtle)',
              border: 'var(--border-width) solid var(--border)',
              color: 'var(--muted)',
            }}
          >
            Play a Past Edition from the Archive →
          </button>
        )}
      </div>
    </section>
  );
};
