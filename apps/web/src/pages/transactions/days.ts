import { type TransactionPayload } from '@household-budget/core';

import { type Locale } from '../../locales/messages';

const DAY: Record<Locale, Intl.DateTimeFormat> = {
  de: new Intl.DateTimeFormat('de-DE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }),
  en: new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }),
};

/**
 * `'2025-09-18'` → `Donnerstag, 18. September 2025`, split by hand for the zone reason
 * `format.ts` gives. Weekday and month are words, so they follow the language — like
 * `formatMonth`; numeric dates stay `de-DE` (apps/web/CLAUDE.md).
 */
export function formatDay(isoDate: string, locale: Locale): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  if (year === undefined || month === undefined || day === undefined) {
    return isoDate;
  }
  return DAY[locale].format(new Date(year, month - 1, day));
}

const SHORT = { day: 'numeric', month: 'short' } as const;
const SHORT_DAY: Record<
  Locale,
  Readonly<Record<'weekday' | 'date' | 'dated', Intl.DateTimeFormat>>
> = {
  de: {
    weekday: new Intl.DateTimeFormat('de-DE', { weekday: 'short' }),
    date: new Intl.DateTimeFormat('de-DE', SHORT),
    dated: new Intl.DateTimeFormat('de-DE', { ...SHORT, year: 'numeric' }),
  },
  en: {
    weekday: new Intl.DateTimeFormat('en-GB', { weekday: 'short' }),
    date: new Intl.DateTimeFormat('en-GB', SHORT),
    dated: new Intl.DateTimeFormat('en-GB', { ...SHORT, year: 'numeric' }),
  },
};

/**
 * The same day as the list's first column says it: `Do` and `18. Sept.`. The year is said
 * only where it is not this one.
 */
export function formatShortDay(
  isoDate: string,
  locale: Locale,
): { readonly weekday: string; readonly date: string } {
  const [year, month, day] = isoDate.split('-').map(Number);
  if (year === undefined || month === undefined || day === undefined) {
    return { weekday: '', date: isoDate };
  }
  const date = new Date(year, month - 1, day);
  const format = SHORT_DAY[locale];
  const thisYear = year === new Date().getFullYear();
  return {
    weekday: format.weekday.format(date),
    date: (thisYear ? format.date : format.dated).format(date),
  };
}

/** Rows grouped by booking day, newest day first, each day in the order given. */
export function byDay(
  rows: readonly TransactionPayload[],
): readonly { readonly day: string; readonly rows: readonly TransactionPayload[] }[] {
  const days = new Map<string, TransactionPayload[]>();
  for (const row of rows) {
    const list = days.get(row.bookingDate) ?? [];
    list.push(row);
    days.set(row.bookingDate, list);
  }
  return [...days.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([day, dayRows]) => ({ day, rows: dayRows }));
}
