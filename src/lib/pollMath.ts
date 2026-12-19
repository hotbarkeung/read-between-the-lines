import type { DailyPoll } from '../types';

export function computePollStats(
  poll: DailyPoll,
  selectedChoice: number | null
): { total: number; percentages: number[] } {
  const base =
    poll.baseVotes && poll.baseVotes.length === poll.options.length
      ? poll.baseVotes
      : poll.options.map((_, idx) => 220 + idx * 95);

  const adjusted = base.map((count, idx) =>
    selectedChoice === idx ? count + 1 : count
  );
  const total = adjusted.reduce((acc, val) => acc + val, 0) || 1;

  // Largest Remainder Method so displayed percentages always sum to 100%
  const rawQuotas = adjusted.map((count) => (count / total) * 100);
  const floors = rawQuotas.map((q) => Math.floor(q));
  let remainderToDistribute = 100 - floors.reduce((a, b) => a + b, 0);

  const orderByRemainder = rawQuotas
    .map((q, idx) => ({ idx, rem: q - floors[idx] }))
    .sort((a, b) => b.rem - a.rem);

  const percentages = [...floors];
  for (let i = 0; i < orderByRemainder.length && remainderToDistribute > 0; i += 1) {
    percentages[orderByRemainder[i].idx] += 1;
    remainderToDistribute -= 1;
  }

  return { total, percentages };
}
