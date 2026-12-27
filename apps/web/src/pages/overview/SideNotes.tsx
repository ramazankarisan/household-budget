import { type CategoryPayload, type TransactionPayload } from '@household-budget/core';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import { formatMonth } from '../../format';
import { toLocale } from '../../locales/messages';
import { AmountText } from '../../ui/AmountText';
import { CategorySwatch } from '../../ui/CategoryPill';

/** The words that say where a link of several lines leads. */
const LINKED = {
  color: 'primary.main',
  textDecoration: 'underline',
  textDecorationThickness: 1,
  textUnderlineOffset: '0.2em',
  'a:hover > &': { textDecorationThickness: 2 },
} as const;

/**
 * „Ohne Kategorie: 7 · im September · 12 insgesamt“ — the work left in the chosen month first,
 * and where it leads. A finished month says so and points at the rest.
 */
export function SortCallout({
  total,
  inMonth,
  month,
  href,
}: {
  readonly total: number;
  readonly inMonth: number;
  readonly month: string;
  readonly href: string;
}) {
  const { t, i18n } = useTranslation();
  const monthName = formatMonth(month, toLocale(i18n.resolvedLanguage));

  if (total === 0) {
    return (
      <Typography variant="body1" color="textSecondary">
        {t('overview.allSorted')}
      </Typography>
    );
  }

  return (
    <Box
      component={Link}
      to={href}
      sx={{ display: 'block', color: 'inherit', textDecoration: 'none' }}
    >
      <Typography variant="h2" component="p" sx={inMonth > 0 ? LINKED : undefined}>
        {inMonth > 0
          ? t('overview.toSort', { count: inMonth })
          : t('overview.monthSorted', { month: monthName })}
      </Typography>
      {/* A finished month is news; what is left in the others is where the link leads. */}
      <Typography variant="body2" color="textSecondary" sx={inMonth > 0 ? undefined : LINKED}>
        {inMonth === 0
          ? t('overview.toSortElsewhere', { count: total })
          : total > inMonth
            ? t('overview.toSortMonthOfTotal', { month: monthName, total })
            : t('overview.toSortMonth', { month: monthName })}
      </Typography>
    </Box>
  );
}

const LINE = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 1.5,
  minHeight: 44,
  borderTop: '1px solid',
  borderColor: 'divider',
} as const;

/** Money in, and what is left of it after the booked spending. */
export function IncomeLines({
  incomeCents,
  surplusCents,
}: {
  readonly incomeCents: number;
  readonly surplusCents: number;
}) {
  const { t } = useTranslation();

  return (
    <Box component="section" aria-label={t('overview.incomeAndSurplus')}>
      <Typography variant="h2" component="h2" sx={{ mb: 1 }}>
        {t('overview.incomeAndSurplus')}
      </Typography>
      <Box sx={LINE}>
        <span>{t('overview.income')}</span>
        <AmountText cents={incomeCents} tone="auto" sx={{ fontWeight: 600 }} />
      </Box>
      <Box sx={LINE}>
        <span>{t('overview.surplus')}</span>
        <AmountText cents={surplusCents} tone="auto" sx={{ fontWeight: 600 }} />
      </Box>
    </Box>
  );
}

/** The month's largest booked outflows — where most of the money went, by name. */
export function TopSpends({
  rows,
  categories,
}: {
  readonly rows: readonly TransactionPayload[];
  readonly categories: readonly CategoryPayload[];
}) {
  const { t } = useTranslation();
  if (rows.length === 0) {
    return null;
  }
  const byId = new Map(categories.map((category) => [category.id, category]));

  return (
    <Box component="section" aria-label={t('overview.topSpends')} sx={{ minWidth: 0 }}>
      <Typography variant="h2" component="h2" sx={{ mb: 1 }}>
        {t('overview.topSpends')}
      </Typography>
      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
        {rows.map((row) => {
          const category = row.categoryId === null ? undefined : byId.get(row.categoryId);
          return (
            <Box
              component="li"
              key={row.id}
              sx={{
                ...LINE,
                display: 'grid',
                py: 1,
                gridTemplateColumns: {
                  xs: 'minmax(0, 1fr) minmax(6rem, max-content)',
                  lg: 'minmax(0, 1.2fr) minmax(0, 1fr) minmax(6rem, max-content)',
                },
                rowGap: 0.25,
              }}
            >
              <Typography noWrap sx={{ fontWeight: 600 }}>
                {row.counterpartyName ?? '—'}
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  minWidth: 0,
                  // Under the name where the column is narrow.
                  gridRow: { xs: 2, lg: 1 },
                  gridColumn: { xs: 1, lg: 2 },
                  color: 'text.secondary',
                }}
              >
                {category !== undefined && <CategorySwatch colorIndex={category.colorIndex} />}
                <Typography variant="body2" noWrap>
                  {category?.name ?? t('common.uncategorized')}
                </Typography>
              </Box>
              <AmountText cents={row.amountCents} sx={{ textAlign: 'right' }} />
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
