import {
  FALLBACK_ARCHIVE_ISSUES,
  FALLBACK_CURRENT_ISSUE,
} from '../data/fallbackDaily';
import type { DailyBundle, DailyIssue, DailyPoll, GagSetup } from '../types';

function formatDateLabel(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return isoDate;
  }
  const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
  return dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function normalizeSetup(raw: unknown, index: number, datePrefix: string): GagSetup | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const setupText =
    typeof obj.setup === 'string'
      ? obj.setup
      : typeof obj.prompt === 'string'
        ? obj.prompt
        : null;

  if (!setupText || !Array.isArray(obj.options) || obj.options.length !== 4) {
    return null;
  }

  const options = obj.options.map((item) => (typeof item === 'string' ? item : String(item))) as [
    string,
    string,
    string,
    string,
  ];

  const answerIndex =
    typeof obj.answerIndex === 'number'
      ? obj.answerIndex
      : typeof obj.correctIndex === 'number'
        ? obj.correctIndex
        : -1;

  if (answerIndex < 0 || answerIndex > 3) return null;

  const hint =
    typeof obj.hint === 'string'
      ? obj.hint
      : typeof obj.nudge === 'string'
        ? obj.nudge
        : 'Look past the literal politeness and read the colder subtext.';

  const reaction =
    typeof obj.reaction === 'string'
      ? obj.reaction
      : typeof obj.footnote === 'string'
        ? obj.footnote
        : 'Subtext noted for the permanent record.';

  return {
    id: typeof obj.id === 'string' && obj.id.trim() ? obj.id : `${datePrefix}-s${index + 1}`,
    category:
      typeof obj.category === 'string' && obj.category.trim()
        ? obj.category
        : 'OBSERVATIONAL SUBTEXT',
    setup: setupText,
    options,
    answerIndex,
    hint,
    reaction,
  };
}

function normalizePoll(raw: unknown, datePrefix: string): DailyPoll | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.question !== 'string' || !Array.isArray(obj.options) || obj.options.length < 2) {
    return null;
  }

  const labels: string[] = [];
  const extractedVotes: number[] = [];

  for (let i = 0; i < obj.options.length; i += 1) {
    const entry = obj.options[i];
    if (typeof entry === 'string') {
      labels.push(entry);
    } else if (entry && typeof entry === 'object') {
      const entryObj = entry as Record<string, unknown>;
      if (typeof entryObj.label === 'string') {
        labels.push(entryObj.label);
        if (typeof entryObj.baseVotes === 'number') {
          extractedVotes.push(entryObj.baseVotes);
        }
      }
    }
  }

  if (labels.length < 2) return null;

  const explicitVotes =
    Array.isArray(obj.baseVotes) && obj.baseVotes.length === labels.length
      ? obj.baseVotes.map((n) => (typeof n === 'number' && n >= 0 ? n : 120))
      : extractedVotes.length === labels.length
        ? extractedVotes
        : labels.map((_, idx) => 240 + ((idx * 173 + 97) % 410));

  return {
    id: typeof obj.id === 'string' ? obj.id : `${datePrefix}-poll`,
    question: obj.question,
    options: labels,
    baseVotes: explicitVotes,
    verdict:
      typeof obj.verdict === 'string'
        ? obj.verdict
        : 'The readership remains quietly divided along predictable defensive lines.',
  };
}

function normalizeIssue(raw: unknown, fallbackIssueNumber = 1): DailyIssue | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const date =
    typeof obj.date === 'string' && obj.date.trim()
      ? obj.date.trim()
      : typeof obj.id === 'string' && obj.id.trim()
        ? obj.id.trim()
        : null;

  if (!date) return null;

  const rawSetups = Array.isArray(obj.setups)
    ? obj.setups
    : Array.isArray(obj.gags)
      ? obj.gags
      : null;

  if (!rawSetups || rawSetups.length === 0) return null;

  const setups: GagSetup[] = [];
  for (let i = 0; i < rawSetups.length; i += 1) {
    const parsed = normalizeSetup(rawSetups[i], i, date);
    if (!parsed) return null;
    setups.push(parsed);
  }

  const poll = normalizePoll(obj.poll, date);
  if (!poll) return null;

  return {
    date,
    issueNumber:
      typeof obj.issueNumber === 'number' && obj.issueNumber > 0
        ? obj.issueNumber
        : fallbackIssueNumber,
    dateLabel:
      typeof obj.dateLabel === 'string' && obj.dateLabel.trim()
        ? obj.dateLabel
        : formatDateLabel(date),
    setups,
    poll,
  };
}

export async function loadDailyBundle(): Promise<DailyBundle> {
  try {
    const baseUrl = import.meta.env.BASE_URL || '/';
    const jsonUrl = `${baseUrl.replace(/\/$/, '')}/daily.json`;
    const response = await fetch(jsonUrl, { cache: 'no-cache' });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const payload: unknown = await response.json();
    if (!payload || typeof payload !== 'object') {
      throw new Error('Invalid daily.json root payload');
    }

    const root = payload as Record<string, unknown>;
    const currentCandidate = root.current ? root.current : root;
    const current = normalizeIssue(currentCandidate, 42);
    if (!current) {
      throw new Error('Invalid current daily issue schema');
    }

    const archiveList: DailyIssue[] = [];
    if (Array.isArray(root.archive)) {
      root.archive.forEach((item, idx) => {
        const parsed = normalizeIssue(item, Math.max(1, current.issueNumber - idx - 1));
        if (parsed && parsed.date !== current.date) {
          archiveList.push(parsed);
        }
      });
    }

    return {
      current,
      archive: archiveList,
      usedFallback: false,
    };
  } catch {
    return {
      current: FALLBACK_CURRENT_ISSUE,
      archive: FALLBACK_ARCHIVE_ISSUES,
      usedFallback: true,
    };
  }
}
