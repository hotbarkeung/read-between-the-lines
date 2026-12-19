import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BottomSheets } from './components/BottomSheets';
import { PollCard } from './components/PollCard';
import { SetupCard } from './components/SetupCard';
import { ShareCard } from './components/ShareCard';
import { StepBar } from './components/StepBar';
import { TopBar, type ActiveSheet } from './components/TopBar';
import { loadDailyBundle } from './lib/dailyLoader';
import {
  getIssueSession,
  getStreakRecord,
  getThemePreferences,
  recordDailyCompletion,
  saveIssueSession,
  saveThemePreferences,
} from './lib/storage';
import type {
  DailyBundle,
  DailyIssue,
  GagSetup,
  IssueSessionState,
  RoundOutcome,
  SetupProgress,
  StreakRecord,
  ThemePreferences,
} from './types';

const DEFAULT_SETUP_PROGRESS: SetupProgress = {
  attempts: [],
  hintOpen: false,
  hintUsed: false,
  resolved: false,
};

function sanitizeSessionForIssue(
  saved: IssueSessionState,
  issue: DailyIssue
): IssueSessionState {
  const savedKeys = Object.keys(saved.setups);
  const hasMatchingSetup = issue.setups.some((s) => s.id in saved.setups);

  // If the issue for this date was regenerated with new setup IDs, start a clean session
  if (savedKeys.length > 0 && !hasMatchingSetup) {
    return {
      date: issue.date,
      currentStep: 0,
      setups: {},
      pollChoice: null,
      completedAt: null,
    };
  }

  let furthestUnlocked = 0;
  for (let i = 0; i < issue.setups.length; i += 1) {
    if (saved.setups[issue.setups[i].id]?.resolved) {
      furthestUnlocked = i + 1;
    } else {
      break;
    }
  }

  const allSetupsResolved = furthestUnlocked === issue.setups.length;
  const pollChoice = allSetupsResolved ? saved.pollChoice : null;
  if (allSetupsResolved && pollChoice !== null) {
    furthestUnlocked = issue.setups.length + 1;
  }

  return {
    ...saved,
    pollChoice,
    completedAt: allSetupsResolved && pollChoice !== null ? saved.completedAt : null,
    currentStep: Math.min(Math.max(0, saved.currentStep), furthestUnlocked),
  };
}

export const App: React.FC = () => {
  const [bundle, setBundle] = useState<DailyBundle | null>(null);
  const [activeIssue, setActiveIssue] = useState<DailyIssue | null>(null);
  const [isPractice, setIsPractice] = useState(false);
  const [session, setSession] = useState<IssueSessionState | null>(null);
  const [streak, setStreak] = useState<StreakRecord>(() => getStreakRecord());
  const [theme, setTheme] = useState<ThemePreferences>(() => getThemePreferences());
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Sync theme attributes & mobile browser chrome theme-color
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme.darkMode ? 'dark' : 'light';
    root.dataset.contrast = theme.highContrast ? 'high' : 'normal';

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      const color = theme.highContrast
        ? theme.darkMode
          ? '#000000'
          : '#FFFFFF'
        : theme.darkMode
          ? '#161514'
          : '#FAF9F6';
      metaTheme.setAttribute('content', color);
    }
  }, [theme]);

  // Load /daily.json with graceful fallback
  useEffect(() => {
    let cancelled = false;
    loadDailyBundle().then((loaded) => {
      if (cancelled) return;
      setBundle(loaded);
      setActiveIssue(loaded.current);
      setIsPractice(false);

      const saved = getIssueSession(loaded.current.date, false);
      setSession(sanitizeSessionForIssue(saved, loaded.current));
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2400);
  }, []);

  const handleUpdateTheme = useCallback((next: ThemePreferences) => {
    setTheme(next);
    saveThemePreferences(next);
  }, []);

  const handleSwitchIssue = useCallback((issue: DailyIssue, practiceMode: boolean) => {
    setActiveIssue(issue);
    setIsPractice(practiceMode);
    const saved = getIssueSession(issue.date, practiceMode);
    setSession(sanitizeSessionForIssue(saved, issue));
  }, []);

  const updateAndPersistSession = useCallback(
    (updater: (prev: IssueSessionState) => IssueSessionState) => {
      setSession((prev) => {
        if (!prev) return prev;
        const next = updater(prev);
        saveIssueSession(next, isPractice);
        return next;
      });
    },
    [isPractice]
  );

  const handleSelectStep = useCallback(
    (step: number) => {
      updateAndPersistSession((prev) => ({
        ...prev,
        currentStep: step,
      }));
    },
    [updateAndPersistSession]
  );

  const handleToggleHint = useCallback(
    (setupId: string) => {
      updateAndPersistSession((prev) => {
        const existing = prev.setups[setupId] ?? DEFAULT_SETUP_PROGRESS;
        return {
          ...prev,
          setups: {
            ...prev.setups,
            [setupId]: {
              ...existing,
              hintOpen: !existing.hintOpen,
              hintUsed: true,
            },
          },
        };
      });
    },
    [updateAndPersistSession]
  );

  const handleSelectOption = useCallback(
    (setup: GagSetup, optionIndex: number) => {
      updateAndPersistSession((prev) => {
        const existing = prev.setups[setup.id] ?? DEFAULT_SETUP_PROGRESS;
        if (existing.resolved || existing.attempts.includes(optionIndex)) {
          return prev;
        }

        const nextAttempts = [...existing.attempts, optionIndex];
        const isCorrect = optionIndex === setup.answerIndex;
        let resolved = false;
        let outcome: RoundOutcome | undefined = existing.outcome;

        if (isCorrect) {
          resolved = true;
          outcome = nextAttempts.length === 1 ? 'first_try' : 'second_try';
        } else if (nextAttempts.length >= 2) {
          resolved = true;
          outcome = 'missed';
        }

        return {
          ...prev,
          setups: {
            ...prev.setups,
            [setup.id]: {
              ...existing,
              attempts: nextAttempts,
              resolved,
              outcome,
            },
          },
        };
      });
    },
    [updateAndPersistSession]
  );

  const handleNextStep = useCallback(() => {
    if (!activeIssue) return;
    const maxStep = activeIssue.setups.length + 1;
    updateAndPersistSession((prev) => ({
      ...prev,
      currentStep: Math.min(prev.currentStep + 1, maxStep),
    }));
  }, [activeIssue, updateAndPersistSession]);

  const handleVotePoll = useCallback(
    (choiceIndex: number) => {
      if (!activeIssue || !session) return;

      const completedAt = session.completedAt ?? new Date().toISOString();
      const nextSession: IssueSessionState = {
        ...session,
        pollChoice: choiceIndex,
        completedAt,
      };

      setSession(nextSession);
      saveIssueSession(nextSession, isPractice);

      if (!isPractice) {
        const outcomes: RoundOutcome[] = activeIssue.setups.map(
          (s) => nextSession.setups[s.id]?.outcome ?? 'missed'
        );
        const updatedStreak = recordDailyCompletion(activeIssue.date, outcomes);
        setStreak(updatedStreak);
      }
    },
    [activeIssue, session, isPractice]
  );

  // Quiet editorial loading state
  if (!bundle || !activeIssue || !session) {
    return (
      <div className="w-full h-[100dvh] overflow-hidden">
        <div className="w-full max-w-[420px] h-full mx-auto flex flex-col justify-center items-center safe-shell-padding">
          <p className="font-editorial text-base text-[var(--muted)]">
            Typesetting today’s edition…
          </p>
        </div>
      </div>
    );
  }

  const totalSetups = activeIssue.setups.length;
  const isSetupStep = session.currentStep < totalSetups;
  const isPollStep = session.currentStep === totalSetups;
  const currentSetup = isSetupStep ? activeIssue.setups[session.currentStep] : null;

  return (
    <div className="w-full h-[100dvh] overflow-hidden">
      <div className="w-full max-w-[420px] h-full mx-auto flex flex-col safe-shell-padding">
        {/* Zone 1: Minimal Editorial Top Bar */}
        <TopBar
          issueNumber={activeIssue.issueNumber}
          dateLabel={activeIssue.dateLabel}
          streakCount={streak.currentStreak}
          isPractice={isPractice}
          usedFallback={bundle.usedFallback}
          onOpenSheet={(sheet) => setActiveSheet(sheet)}
          onExitPractice={() => handleSwitchIssue(bundle.current, false)}
        />

        {/* Zone 2: Segmented Step Bar */}
        <StepBar
          setups={activeIssue.setups}
          session={session}
          onSelectStep={handleSelectStep}
        />

        {/* Zone 3: Single Centered Stage Card */}
        <main className="flex-1 min-h-0 flex flex-col justify-center py-1">
          {isSetupStep && currentSetup && (
            <SetupCard
              setup={currentSetup}
              index={session.currentStep}
              totalSetups={totalSetups}
              progress={session.setups[currentSetup.id] ?? DEFAULT_SETUP_PROGRESS}
              onToggleHint={() => handleToggleHint(currentSetup.id)}
              onSelectOption={(optIdx) => handleSelectOption(currentSetup, optIdx)}
              onNext={handleNextStep}
            />
          )}

          {isPollStep && (
            <PollCard
              poll={activeIssue.poll}
              selectedChoice={session.pollChoice}
              onVote={handleVotePoll}
              onViewSummary={handleNextStep}
            />
          )}

          {!isSetupStep && !isPollStep && (
            <ShareCard
              issue={activeIssue}
              session={session}
              highContrast={theme.highContrast}
              streakCount={streak.currentStreak}
              isPractice={isPractice}
              onShowToast={showToast}
              onOpenArchive={() => setActiveSheet('archive')}
              onExitPractice={() => handleSwitchIssue(bundle.current, false)}
            />
          )}
        </main>
      </div>

      {/* Copy-to-Clipboard Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-lg text-xs font-medium shadow-sm animate-editorial-in pointer-events-none"
          style={{
            bottom: 'max(20px, calc(env(safe-area-inset-bottom) + 12px))',
            backgroundColor: 'var(--ink)',
            color: 'var(--canvas)',
          }}
        >
          {toastMessage}
        </div>
      )}

      {/* Navigation Bottom Sheets */}
      <BottomSheets
        activeSheet={activeSheet}
        onClose={() => setActiveSheet(null)}
        streak={streak}
        currentIssue={bundle.current}
        archiveIssues={bundle.archive}
        activeIssueDate={activeIssue.date}
        isPractice={isPractice}
        onSelectIssue={handleSwitchIssue}
        theme={theme}
        onUpdateTheme={handleUpdateTheme}
      />
    </div>
  );
};

export default App;
