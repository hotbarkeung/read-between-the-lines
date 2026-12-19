import React, { useEffect, useMemo, useState } from 'react';
import { computePollStats } from '../lib/pollMath';
import type { DailyPoll } from '../types';

interface PollCardProps {
  poll: DailyPoll;
  selectedChoice: number | null;
  onVote: (choiceIndex: number) => void;
  onViewSummary: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;

export const PollCard: React.FC<PollCardProps> = ({
  poll,
  selectedChoice,
  onVote,
  onViewSummary,
}) => {
  const hasVoted = selectedChoice !== null;
  const [animateBars, setAnimateBars] = useState(false);
  const [countProgress, setCountProgress] = useState(0);

  const stats = useMemo(
    () => computePollStats(poll, selectedChoice),
    [poll, selectedChoice]
  );

  useEffect(() => {
    if (!hasVoted) {
      setAnimateBars(false);
      setCountProgress(0);
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setAnimateBars(true);
      setCountProgress(1);
      return;
    }

    let rafId = 0;
    const durationMs = 380;
    const startTime = performance.now();

    rafId = requestAnimationFrame(() => {
      setAnimateBars(true);
      const tick = (now: number) => {
        const elapsed = now - startTime;
        const ratio = Math.min(1, elapsed / durationMs);
        const eased = 1 - Math.pow(1 - ratio, 3);
        setCountProgress(eased);
        if (ratio < 1) {
          rafId = requestAnimationFrame(tick);
        }
      };
      rafId = requestAnimationFrame(tick);
    });

    return () => cancelAnimationFrame(rafId);
  }, [hasVoted, selectedChoice]);

  return (
    <section
      aria-labelledby="daily-poll-heading"
      className="editorial-card rounded-xl p-4 sm:p-5 flex flex-col max-h-full overflow-hidden animate-editorial-in"
    >
      <div className="shrink-0 flex items-center justify-between gap-2 pb-2.5 editorial-hairline-b">
        <span className="text-[11px] font-tabular uppercase tracking-[0.08em] text-[var(--muted)] font-medium">
          THE DAILY PULSE · POLL
        </span>
        <span
          className="text-[11px] font-tabular px-2 py-0.5 rounded"
          style={{
            backgroundColor: hasVoted ? 'var(--hit-bg)' : 'var(--surface-subtle)',
            color: hasVoted ? 'var(--hit)' : 'var(--muted)',
          }}
        >
          {hasVoted ? `${stats.total.toLocaleString()} readers` : '1 Tap Vote'}
        </span>
      </div>

      <div
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain pr-0.5"
        style={{ scrollbarWidth: 'thin' }}
      >
        <div className="pt-3.5 pb-3.5">
          <h2
            id="daily-poll-heading"
            className="font-editorial text-[1.16rem] sm:text-[1.24rem] leading-[1.36] font-normal text-[var(--ink)]"
          >
            {poll.question}
          </h2>
        </div>

        <div className="flex flex-col gap-2 pb-1" role="group" aria-label="Daily poll options">
          {poll.options.map((label, idx) => {
            const isPicked = selectedChoice === idx;
            const targetPct = stats.percentages[idx] ?? 0;
            const displayedPct = Math.round(targetPct * countProgress);

            if (!hasVoted) {
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onVote(idx)}
                  className="w-full min-h-[48px] px-3 py-2 rounded-lg text-left flex items-center gap-3 transition-all active:scale-[0.99]"
                  style={{
                    backgroundColor: 'var(--card)',
                    border: 'var(--border-width) solid var(--border)',
                    color: 'var(--ink)',
                  }}
                >
                  <span
                    className="w-6 h-6 rounded text-xs font-tabular font-semibold flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: 'var(--surface-subtle)',
                      color: 'var(--muted)',
                    }}
                  >
                    {OPTION_LETTERS[idx] ?? idx + 1}
                  </span>
                  <span className="text-[0.9rem] leading-snug">{label}</span>
                </button>
              );
            }

            return (
              <div
                key={idx}
                className="relative w-full min-h-[50px] rounded-lg overflow-hidden px-3.5 py-2 flex items-center justify-between gap-3"
                style={{
                  backgroundColor: 'var(--card)',
                  border: `var(--border-width) solid ${isPicked ? 'var(--hit)' : 'var(--border)'}`,
                }}
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 transition-[width] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{
                    width: animateBars ? `${targetPct}%` : '0%',
                    backgroundColor: isPicked ? 'var(--hit-bg)' : 'var(--surface-subtle)',
                  }}
                />

                <div className="relative z-10 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`text-[0.88rem] leading-snug ${isPicked ? 'font-semibold' : ''}`}
                    >
                      {label}
                    </span>
                    {isPicked && (
                      <span
                        className="text-[10px] font-tabular uppercase tracking-wider px-1.5 py-0.5 rounded font-semibold"
                        style={{
                          backgroundColor: 'var(--hit)',
                          color: 'var(--hit-ink)',
                        }}
                      >
                        Your camp
                      </span>
                    )}
                  </div>
                </div>

                <span className="relative z-10 font-tabular text-sm font-semibold shrink-0">
                  {displayedPct}%
                </span>
              </div>
            );
          })}
        </div>

        {hasVoted && poll.verdict && (
          <div
            className="mt-3 px-3.5 py-2.5 rounded-lg animate-editorial-in"
            style={{
              backgroundColor: 'var(--surface-subtle)',
              borderLeft: '3px solid var(--hit)',
            }}
          >
            <span className="font-tabular uppercase tracking-[0.08em] text-[10px] font-semibold block mb-0.5 text-[var(--muted)]">
              Reader Consensus
            </span>
            <p className="text-[0.85rem] leading-relaxed text-[var(--ink)]">{poll.verdict}</p>
          </div>
        )}
      </div>

      {hasVoted && (
        <div className="shrink-0 mt-3 pt-3 editorial-hairline-t animate-editorial-in">
          <button
            type="button"
            onClick={onViewSummary}
            className="w-full min-h-[48px] px-4 py-2.5 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-transform active:scale-[0.99]"
            style={{
              backgroundColor: 'var(--ink)',
              color: 'var(--canvas)',
            }}
          >
            <span>See Today’s Clipping</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      )}
    </section>
  );
};
