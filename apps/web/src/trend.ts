import {
  type CategoryPayload,
  type CategoryReport,
  monthlyReport,
  type TransactionPayload,
} from '@household-budget/core';

/**
 * The `n` calendar months ending with `month`, oldest first: `('2025-09', 3)` →
 * `['2025-07', '2025-08', '2025-09']`. Calendar months, not the months that have data — a
 * trend with the empty months left out would hide exactly the gap it should show.
 */
export function trailingMonths(month: string, n: number): readonly string[] {
  const [year, monthOfYear] = month.split('-').map(Number);
  if (year === undefined || monthOfYear === undefined || Number.isNaN(year + monthOfYear)) {
    return [];
  }
  const out: string[] = [];
  for (let back = n - 1; back >= 0; back -= 1) {
    // Months since year 0, so the subtraction crosses a year boundary by itself.
    const index = year * 12 + (monthOfYear - 1) - back;
    const y = Math.floor(index / 12);
    const m = (index % 12) + 1;
    out.push(`${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}`);
  }
  return out;
}

export interface MonthTotal {
  readonly month: string;
  /** Money out, booked — the same number the month's hero shows. */
  readonly bookedCents: number;
}

/**
 * Each month's booked spending, through the same `monthlyReport` the month itself is read
 * with, so the month bars and the hero can never disagree about a month.
 */
export function monthTotals(
  transactions: readonly TransactionPayload[],
  categories: readonly CategoryPayload[],
  months: readonly string[],
): readonly MonthTotal[] {
  return months.map((month) => ({
    month,
    bookedCents: monthlyReport(transactions, [], categories, month).totalBookedCents,
  }));
}

/** How a category stands against its limit. `none`: it has no limit to stand against. */
export type BudgetTone = 'none' | 'ok' | 'near' | 'over';

/** From 85 % of a limit on, a category is close enough to it to say so (DESIGN.md §2.1). */
const NEAR_SHARE = 0.85;

/**
 * The tone of a category's row. Measured on booked **and** vorgemerkt against the limit —
 * the same comparison `monthlyReport`'s `isOver` makes (plan 08, decision 6) — so the bar's
 * colour and the word „über“ beside it cannot disagree.
 */
export function budgetTone(entry: CategoryReport): BudgetTone {
  if (entry.budgetCents === null) {
    return 'none';
  }
  if (entry.isOver) {
    return 'over';
  }
  const spent = entry.bookedCents + entry.pendingCents;
  if (entry.budgetCents === 0) {
    return 'ok';
  }
  return spent / entry.budgetCents >= NEAR_SHARE ? 'near' : 'ok';
}

/** Where today is in `month`, or `undefined` when `month` is not the current one. */
export function paceOf(
  month: string,
  today: Date = new Date(),
): { readonly day: number; readonly days: number } | undefined {
  const current = `${String(today.getFullYear())}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  if (current !== month) {
    return undefined;
  }
  // Day 0 of the next month is the last day of this one.
  const days = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  return { day: today.getDate(), days };
}

/** An overspend is drawn to scale up to twice the limit; past that its end is cut open. */
export const SHOWN_AT_MOST = 2;

/**
 * Where the limit stands on every bar of a list, in percent of its length. The same place in
 * every row, so the rows compare: the end, unless one of them is over and needs the room.
 */
export function limitPosition(entries: readonly CategoryReport[]): number {
  const furthest = Math.max(1, ...entries.map(usedShare));
  return 100 / Math.min(furthest, SHOWN_AT_MOST);
}

/** Booked and vorgemerkt against the limit: 1.13 is 13 % over. */
export function usedShare({ bookedCents, pendingCents, budgetCents }: CategoryReport): number {
  const cents = Math.max(bookedCents + pendingCents, 0);
  if (budgetCents === null || cents === 0) {
    return 0;
  }
  return budgetCents === 0 ? Number.POSITIVE_INFINITY : cents / budgetCents;
}
