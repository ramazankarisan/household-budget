import Box from '@mui/material/Box';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';

import { monthsOf } from '../filter';
import { formatAmount, formatMonth, formatShortMonth } from '../format';
import { useHousehold } from '../household/context';
import { toLocale } from '../locales/messages';
import { monthTotals, trailingMonths } from '../trend';
import { ACCOUNT_PARAM, MONTH_PARAM, newestBegun } from './useMonth';

/** How many months the panel shows. */
const SHOWN_MONTHS = 6;

/**
 * What went out in each of the last six months (DESIGN.md §6), and a way to each: a bar is a
 * link to its month, on this page if the page shows months, on Überblick otherwise. The bars
 * stay where they are when one is chosen; only an older month moves the window back.
 */
export function MonthBars({ barHeight = 92 }: { readonly barHeight?: number }) {
  const { t, i18n } = useTranslation();
  const locale = toLocale(i18n.resolvedLanguage);
  const household = useHousehold();
  const { categories } = household;
  const { pathname, search } = useLocation();
  // Umsätze narrowed to one account: its months and its spending, or a bar could lead to a
  // month the list does not have.
  const account =
    pathname === '/transactions' ? new URLSearchParams(search).get(ACCOUNT_PARAM) : null;
  const transactions =
    (account === null ? undefined : household.rowsByAccount.get(account)) ?? household.transactions;

  const available = useMemo(() => monthsOf(transactions ?? []), [transactions]);
  const newest = newestBegun(available);
  const asked = new URLSearchParams(search).get(MONTH_PARAM);
  // What the page itself falls back to: the newest month on Überblick, every month elsewhere.
  const fallback = pathname === '/' ? newest : undefined;
  const chosen = asked !== null && available.includes(asked) ? asked : fallback;
  const inWindow = chosen === undefined || trailingMonths(newest, SHOWN_MONTHS).includes(chosen);
  const last = inWindow ? newest : chosen;

  const totals = useMemo(
    () => monthTotals(transactions ?? [], categories, trailingMonths(last, SHOWN_MONTHS)),
    [transactions, categories, last],
  );
  if (available.length === 0) {
    return null;
  }

  // Of the months that have spending: an empty one is a gap, not a zero to average in.
  const spending = totals.filter((total) => total.bookedCents > 0);
  const sum = spending.reduce((cents, total) => cents + total.bookedCents, 0);
  const average = Math.round(sum / Math.max(1, spending.length));
  const highest = Math.max(1, ...totals.map((total) => total.bookedCents));

  function hrefTo(month: string): { readonly pathname: string; readonly search: string } {
    const stays = pathname === '/' || pathname === '/transactions';
    const params = new URLSearchParams(stays ? search : '');
    params.set(MONTH_PARAM, month);
    return { pathname: stays ? pathname : '/', search: `?${params.toString()}` };
  }

  return (
    <Box component="figure" aria-label={t('overview.trend')} sx={{ m: 0 }}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: `repeat(${String(SHOWN_MONTHS)}, minmax(0, 1fr))`,
          gap: 0.75,
        }}
      >
        {totals.map(({ month, bookedCents }) => {
          const current = month === chosen;
          const says = `${formatMonth(month, locale)}: ${formatAmount(bookedCents)}`;
          // A calendar month without rows keeps its place, and leads nowhere.
          const link = available.includes(month)
            ? {
                component: Link,
                to: hrefTo(month),
                'aria-label': says,
                'aria-current': current ? ('true' as const) : undefined,
              }
            : {};
          return (
            <Box
              key={month}
              {...link}
              title={says}
              sx={{
                display: 'grid',
                gap: 0.5,
                color: 'panel.text',
                textAlign: 'center',
                textDecoration: 'none',
                // Outside the bar: on it, the white of the chosen month would hide the ring.
                '&&:focus-visible': { outlineOffset: '2px', borderRadius: 0.5 },
              }}
            >
              <Box
                sx={{
                  height: barHeight,
                  display: 'flex',
                  alignItems: 'flex-end',
                  borderRadius: 0.5,
                  overflow: 'hidden',
                  backgroundColor: 'panel.track',
                }}
              >
                <Box
                  sx={{
                    width: '100%',
                    height: `${String((bookedCents / highest) * 92)}%`,
                    backgroundColor: current ? 'panel.text' : 'panel.bar',
                  }}
                />
              </Box>
              <Box
                component="span"
                sx={{
                  typography: 'caption',
                  fontWeight: current ? 700 : 400,
                  color: current ? 'panel.text' : 'panel.muted',
                }}
              >
                {formatShortMonth(month, locale)}
              </Box>
            </Box>
          );
        })}
      </Box>
      <Box
        component="figcaption"
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          mt: 0.75,
          typography: 'caption',
          color: 'panel.muted',
        }}
      >
        <span>{t('overview.average')}</span>
        <span>{formatAmount(average)}</span>
      </Box>
    </Box>
  );
}
