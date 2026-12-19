import React from 'react';
import type { GagSetup, SetupProgress } from '../types';

interface SetupCardProps {
  setup: GagSetup;
  index: number;
  totalSetups: number;
  progress: SetupProgress;
  onToggleHint: () => void;
  onSelectOption: (optionIndex: number) => void;
  onNext: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const SetupCard: React.FC<SetupCardProps> = ({
  setup,
  index,
  totalSetups,
  progress,
  onToggleHint,
  onSelectOption,
  onNext,
}) => {
  const { attempts, hintOpen, resolved, outcome } = progress;
  const wrongFirstAttempt = attempts.length === 1 && !resolved;
  const isFinalSetup = index === totalSetups - 1;

  return (
    <section
      key={setup.id}
      aria-labelledby={`setup-heading-${setup.id}`}
      className="editorial-card rounded-xl p-4 sm:p-5 flex flex-col max-h-full overflow-hidden animate-editorial-in"
    >
      {/* Pinned Meta Row */}
      <div className="shrink-0 flex items-center justify-between gap-2 pb-2.5 editorial-hairline-b">
        <span className="text-[11px] font-tabular uppercase tracking-[0.08em] text-[var(--muted)] font-medium">
          {setup.category ?? 'OBSERVATIONAL SUBTEXT'}
        </span>

        {!resolved ? (
          <span
            className="text-[11px] font-tabular px-2 py-0.5 rounded"
            style={{
              backgroundColor: wrongFirstAttempt ? 'var(--nudge-bg)' : 'var(--surface-subtle)',
              color: wrongFirstAttempt ? 'var(--nudge)' : 'var(--muted)',
            }}
          >
            {wrongFirstAttempt ? 'Last Try (2/2)' : 'Try 1 of 2'}
          </span>
        ) : (
          <span
            className="text-[11px] font-tabular font-semibold px-2 py-0.5 rounded"
            style={{
              backgroundColor:
                outcome === 'first_try'
                  ? 'var(--hit-bg)'
                  : outcome === 'second_try'
                    ? 'var(--nudge-bg)'
                    : 'var(--miss-bg)',
              color:
                outcome === 'first_try'
                  ? 'var(--hit)'
                  : outcome === 'second_try'
                    ? 'var(--nudge)'
                    : 'var(--miss)',
            }}
          >
            {outcome === 'first_try'
              ? '● First Read'
              : outcome === 'second_try'
                ? '◐ Second Look'
                : '○ Missed Subtext'}
          </span>
        )}
      </div>

      {/* Scrollable Middle Body (keeps bottom Next CTA permanently pinned above fold) */}
      <div
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain pr-0.5"
        style={{ scrollbarWidth: 'thin' }}
      >
        {/* Observational Setup */}
        <div className="pt-3.5 pb-2.5">
          <h2
            id={`setup-heading-${setup.id}`}
            className="font-editorial text-[1.16rem] sm:text-[1.24rem] leading-[1.36] font-normal text-[var(--ink)]"
          >
            {setup.setup}
          </h2>
        </div>

        {/* Hint Toggle + Collapsible Hint Drawer */}
        <div className="mb-2.5">
          <button
            type="button"
            onClick={onToggleHint}
            aria-expanded={hintOpen}
            className="min-h-[44px] px-3 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-2 transition-colors active:scale-[0.99]"
            style={{
              backgroundColor: hintOpen ? 'var(--nudge-bg)' : 'var(--surface-subtle)',
              color: hintOpen ? 'var(--nudge)' : 'var(--muted)',
              border: 'var(--border-width) solid var(--border)',
            }}
          >
            <span aria-hidden="true" className="font-tabular">
              {hintOpen ? '−' : '+'}
            </span>
            <span>{hintOpen ? 'Hide subtext hint' : 'Read between the lines (Hint)'}</span>
          </button>

          {hintOpen && (
            <div
              className="mt-2 px-3.5 py-2.5 rounded-lg text-xs leading-relaxed animate-editorial-in"
              style={{
                backgroundColor: 'var(--nudge-bg)',
                color: 'var(--ink)',
                borderLeft: '3px solid var(--nudge)',
              }}
            >
              <span className="font-tabular uppercase tracking-wider text-[10px] font-semibold block mb-0.5 text-[var(--nudge)]">
                Editorial Hint
              </span>
              {setup.hint}
            </div>
          )}

          {wrongFirstAttempt && !hintOpen && (
            <p
              className="mt-2 text-xs leading-snug font-medium animate-editorial-in"
              style={{ color: 'var(--nudge)' }}
              role="status"
            >
              Not quite that literal. Read slightly colder—or tap Hint above for a nudge.
            </p>
          )}
        </div>

        {/* 4 Answer Choices */}
        <div className="flex flex-col gap-2 pb-1" role="group" aria-label="Subtext interpretations">
          {setup.options.map((optionText, optIdx) => {
            const wasTapped = attempts.includes(optIdx);
            const isAnswer = optIdx === setup.answerIndex;
            const isWrongTap = wasTapped && !isAnswer;
            const isDisabled = resolved || isWrongTap;

            let bg = 'var(--card)';
            let borderColor = 'var(--border)';
            let textColor = 'var(--ink)';
            let badgeBg = 'var(--surface-subtle)';
            let badgeColor = 'var(--muted)';

            if (resolved && isAnswer) {
              if (outcome === 'first_try') {
                bg = 'var(--hit-bg)';
                borderColor = 'var(--hit)';
                badgeBg = 'var(--hit)';
                badgeColor = 'var(--hit-ink)';
              } else if (outcome === 'second_try') {
                bg = 'var(--nudge-bg)';
                borderColor = 'var(--nudge)';
                badgeBg = 'var(--nudge)';
                badgeColor = '#FFFFFF';
              } else {
                bg = 'var(--hit-bg)';
                borderColor = 'var(--hit)';
                badgeBg = 'var(--hit)';
                badgeColor = 'var(--hit-ink)';
              }
            } else if (isWrongTap) {
              bg = 'var(--surface-subtle)';
              borderColor = 'var(--border)';
              textColor = 'var(--muted)';
              badgeBg = 'var(--miss-bg)';
              badgeColor = 'var(--miss)';
            }

            return (
              <button
                key={optIdx}
                type="button"
                disabled={isDisabled}
                onClick={() => onSelectOption(optIdx)}
                className={`w-full min-h-[48px] px-3 py-2 rounded-lg text-left flex items-center gap-3 transition-all active:scale-[0.99] ${
                  isWrongTap ? 'opacity-65' : ''
                }`}
                style={{
                  backgroundColor: bg,
                  border: `var(--border-width) solid ${borderColor}`,
                  color: textColor,
                }}
              >
                <span
                  className="w-6 h-6 rounded text-xs font-tabular font-semibold flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: badgeBg,
                    color: badgeColor,
                  }}
                >
                  {isWrongTap ? '✕' : resolved && isAnswer ? '✓' : OPTION_LETTERS[optIdx]}
                </span>
                <span
                  className={`text-[0.9rem] leading-snug ${
                    isWrongTap ? 'line-through' : resolved && isAnswer ? 'font-medium' : ''
                  }`}
                >
                  {optionText}
                </span>
              </button>
            );
          })}
        </div>

        {/* Deadpan Reaction Footnote */}
        {resolved && (
          <div
            className="mt-3 px-3.5 py-2.5 rounded-lg animate-editorial-in"
            style={{
              backgroundColor: 'var(--surface-subtle)',
              borderLeft: '3px solid var(--ink)',
            }}
          >
            <span className="font-tabular uppercase tracking-[0.08em] text-[10px] font-semibold block mb-0.5 text-[var(--muted)]">
              Subtext Footnote
            </span>
            <p className="text-[0.85rem] leading-relaxed text-[var(--ink)]">{setup.reaction}</p>
          </div>
        )}
      </div>

      {/* Pinned Bottom Next CTA */}
      {resolved && (
        <div className="shrink-0 mt-3 pt-3 editorial-hairline-t animate-editorial-in">
          <button
            type="button"
            onClick={onNext}
            className="w-full min-h-[48px] px-4 py-2.5 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-transform active:scale-[0.99]"
            style={{
              backgroundColor: 'var(--ink)',
              color: 'var(--canvas)',
            }}
          >
            <span>
              {isFinalSetup ? 'To the Daily Poll' : `Next Setup (${index + 2}/${totalSetups})`}
            </span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      )}
    </section>
  );
};
