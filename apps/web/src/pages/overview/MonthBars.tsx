import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';

import { monthsOf } from '../../filter';
import { formatAmount, formatEuros, formatMonth, formatShortMonth } from '../../format';
import { useHousehold } from '../../household/context';
import { toLocale } from '../../locales/messages';
import { monthTotals, trailingMonths } from '../../trend';
import { MONTH_PARAM, newestBegun } from '../../shell/useMonth';

/** How many months the panel shows. */
const SHOWN_MONTHS = 6;

/** The highest bar. */
const BAR_HEIGHT = 60;

/**
 * What went out in each of the last six months (DESIGN.md §6), each bar a link to its month.
 * They stay where they are when one is chosen; only an older month moves the window back.
 */
export function MonthBars() {
  const { t, i18n } = useTranslation();
  const locale = toLocale(i18n.resolvedLanguage);
  const { transactions, categories } = useHousehold();
  const { search } = useLocation();
  const available = useMemo(() => monthsOf(transactions ?? []), [transactions]);
  const newest = newestBegun(available);
  const asked = new URLSearchParams(search).get(MONTH_PARAM);
  const chosen = asked !== null && available.includes(asked) ? asked : newest;
  const inWindow = trailingMonths(newest, SHOWN_MONTHS).includes(chosen);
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

  const longest = Math.max(...totals.map((total) => formatEuros(total.bookedCents).length));

  const heightOf = (cents: number) => Math.round((cents / highest) * BAR_HEIGHT);

  function hrefTo(month: string): { readonly pathname: string; readonly search: string } {
    const params = new URLSearchParams(search);
    params.set(MONTH_PARAM, month);
    return { pathname: '/', search: `?${params.toString()}` };
  }

  return (
    <Box component="figure" aria-label={t('overview.trend')} sx={{ m: 0 }}>
      <Stack
        direction="row"
        useFlexGap
        sx={{ flexWrap: 'wrap', alignItems: 'baseline', columnGap: 2, mb: 1.5 }}
      >
        <Typography variant="h2" sx={{ mr: 'auto' }}>
          {t('overview.trend')}
        </Typography>
        <Typography variant="body2" color="textSecondary">
          {t('overview.average', { amount: formatAmount(average) })}
        </Typography>
      </Stack>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: `repeat(${String(SHOWN_MONTHS)}, minmax(0, 1fr))`,
          gap: { xs: 0.75, md: 1.5 },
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
                typography: 'caption',
                // Six share the width: past that the figures cannot grow, the longer the less.
                fontSize: `min(0.875rem, ${String(Math.min(4.2, 25 / longest))}vw)`,
                minWidth: 0,
                fontWeight: current ? 700 : 400,
                color: current ? 'text.primary' : 'text.secondary',
                textAlign: 'center',
                textDecoration: 'none',
                'a&:hover': { color: 'text.primary' },
                'a&:hover > :nth-of-type(2)': {
                  backgroundColor: current ? 'text.primary' : 'bar.hover',
                },
              }}
            >
              <Box
                component="span"
                sx={{ alignSelf: 'end', pt: `${String(BAR_HEIGHT - heightOf(bookedCents))}px` }}
              >
                {formatEuros(bookedCents)}
              </Box>
              <Box
                component="span"
                sx={{
                  height: heightOf(bookedCents),
                  borderRadius: '2px 2px 0 0',
                  backgroundColor: current ? 'text.primary' : 'bar.past',
                  '@media (forced-colors: active)': {
                    forcedColorAdjust: 'none',
                    backgroundColor: current ? 'Highlight' : 'CanvasText',
                  },
                }}
              />
              <span>{formatShortMonth(month, locale)}</span>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
