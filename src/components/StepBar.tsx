import React from 'react';
import type { GagSetup, IssueSessionState, RoundOutcome } from '../types';

interface StepBarProps {
  setups: GagSetup[];
  session: IssueSessionState;
  onSelectStep: (step: number) => void;
}

function outcomeGlyph(outcome?: RoundOutcome): string {
  if (outcome === 'first_try') return '●';
  if (outcome === 'second_try') return '◐';
  if (outcome === 'missed') return '○';
  return '';
}

export const StepBar: React.FC<StepBarProps> = ({ setups, session, onSelectStep }) => {
  const pollStepIndex = setups.length;
  const summaryStepIndex = setups.length + 1;
  const isSummaryView = session.currentStep >= summaryStepIndex;

  // Determine the furthest unlocked step so players can revisit completed cards freely
  let furthestUnlocked = 0;
  for (let i = 0; i < setups.length; i += 1) {
    if (session.setups[setups[i].id]?.resolved) {
      furthestUnlocked = i + 1;
    } else {
      break;
    }
  }
  if (session.pollChoice !== null) {
    furthestUnlocked = summaryStepIndex;
  }

  return (
    <div className="shrink-0 py-2" role="navigation" aria-label="Daily steps">
      <div className="flex items-center gap-1.5">
        {setups.map((setup, idx) => {
          const progress = session.setups[setup.id];
          const isCurrent = session.currentStep === idx;
          const isResolved = Boolean(progress?.resolved);
          const canNavigate = idx <= furthestUnlocked;
          const glyph = outcomeGlyph(progress?.outcome);

          let barColor = 'var(--border)';
          if (isCurrent) {
            barColor = 'var(--ink)';
          } else if (progress?.outcome === 'first_try') {
            barColor = 'var(--hit)';
          } else if (progress?.outcome === 'second_try') {
            barColor = 'var(--nudge)';
          } else if (progress?.outcome === 'missed') {
            barColor = 'var(--miss)';
          }

          return (
            <button
              key={setup.id}
              type="button"
              disabled={!canNavigate}
              onClick={() => onSelectStep(idx)}
              aria-current={isCurrent ? 'step' : undefined}
              aria-label={`Setup ${idx + 1}${isResolved ? `, ${progress?.outcome?.replace('_', ' ')}` : ''}`}
              className="flex-1 min-h-[44px] flex flex-col justify-center gap-1 px-0.5 text-left transition-opacity disabled:opacity-50"
            >
              <div className="flex items-center justify-between text-[11px] font-tabular leading-none">
                <span className={isCurrent ? 'font-semibold text-[var(--ink)]' : 'text-[var(--muted)]'}>
                  {String(idx + 1).padStart(2, '0')}
                </span>
                {glyph && (
                  <span
                    className="text-[10px]"
                    style={{
                      color:
                        progress?.outcome === 'first_try'
                          ? 'var(--hit)'
                          : progress?.outcome === 'second_try'
                            ? 'var(--nudge)'
                            : 'var(--miss)',
                    }}
                    aria-hidden="true"
                  >
                    {glyph}
                  </span>
                )}
              </div>
              <div
                className="w-full h-[3px] rounded-full transition-colors duration-200"
                style={{ backgroundColor: barColor }}
              />
            </button>
          );
        })}

        {/* Poll Segment */}
        <button
          type="button"
          disabled={pollStepIndex > furthestUnlocked}
          onClick={() => onSelectStep(pollStepIndex)}
          aria-current={session.currentStep === pollStepIndex ? 'step' : undefined}
          aria-label={`Daily Poll${session.pollChoice !== null ? ', answered' : ''}`}
          className="flex-1 min-h-[44px] flex flex-col justify-center gap-1 px-0.5 text-left transition-opacity disabled:opacity-50"
        >
          <div className="flex items-center justify-between text-[11px] font-tabular leading-none">
            <span
              className={
                session.currentStep === pollStepIndex
                  ? 'font-semibold text-[var(--ink)]'
                  : 'text-[var(--muted)]'
              }
            >
              Poll
            </span>
            {session.pollChoice !== null && (
              <span className="text-[10px]" style={{ color: 'var(--hit)' }} aria-hidden="true">
                ✓
              </span>
            )}
          </div>
          <div
            className="w-full h-[3px] rounded-full transition-colors duration-200"
            style={{
              backgroundColor:
                session.currentStep === pollStepIndex
                  ? 'var(--ink)'
                  : session.pollChoice !== null
                    ? 'var(--hit)'
                    : 'var(--border)',
            }}
          />
        </button>

        {/* Clipping tab pill once completed */}
        {session.pollChoice !== null && (
          <button
            type="button"
            onClick={() => onSelectStep(summaryStepIndex)}
            aria-current={isSummaryView ? 'step' : undefined}
            aria-label="Today's Clipping summary"
            className="shrink-0 min-h-[44px] px-2 flex flex-col justify-center gap-1 text-left"
          >
            <span
              className={`text-[11px] font-tabular leading-none ${
                isSummaryView ? 'font-semibold text-[var(--ink)]' : 'text-[var(--muted)]'
              }`}
            >
              Card
            </span>
            <div
              className="w-full h-[3px] rounded-full transition-colors duration-200"
              style={{ backgroundColor: isSummaryView ? 'var(--ink)' : 'var(--hit)' }}
            />
          </button>
        )}
      </div>
    </div>
  );
};
