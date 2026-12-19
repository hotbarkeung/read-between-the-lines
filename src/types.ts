export interface GagSetup {
  id: string;
  category?: string;
  setup: string;
  options: [string, string, string, string];
  answerIndex: number;
  hint: string;
  reaction: string;
}

export interface DailyPoll {
  id?: string;
  question: string;
  options: string[];
  baseVotes?: number[];
  verdict?: string;
}

export interface DailyIssue {
  date: string;
  issueNumber: number;
  dateLabel: string;
  setups: GagSetup[];
  poll: DailyPoll;
}

export interface DailyBundle {
  current: DailyIssue;
  archive: DailyIssue[];
  usedFallback: boolean;
}

export type RoundOutcome = 'first_try' | 'second_try' | 'missed';

export interface SetupProgress {
  attempts: number[];
  hintOpen: boolean;
  hintUsed: boolean;
  resolved: boolean;
  outcome?: RoundOutcome;
}

export interface IssueSessionState {
  date: string;
  currentStep: number; // 0..(setups.length - 1) = setup cards, setups.length = poll, setups.length + 1 = clipping summary
  setups: Record<string, SetupProgress>;
  pollChoice: number | null;
  completedAt: string | null;
}

export interface StreakRecord {
  currentStreak: number;
  maxStreak: number;
  lastCompletedDate: string | null;
  completedDates: string[];
  firstReadCount: number;
  secondLookCount: number;
  missedCount: number;
}

export interface ThemePreferences {
  darkMode: boolean;
  highContrast: boolean;
}
