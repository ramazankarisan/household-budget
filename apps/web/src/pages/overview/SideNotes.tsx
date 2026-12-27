import { type CategoryPayload, type TransactionPayload } from '@household-budget/core';
import ChevronRightRounded from '@mui/icons-material/ChevronRightRounded';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import { AmountText } from '../../ui/AmountText';
import { CategorySwatch } from '../../ui/CategoryPill';

/**
 * „2 Umsätze ohne Kategorie“ — the work left in the chosen month, on the label's yellow, and
 * the way to it. With the month done it leads to what is left in the others, without the
 * yellow: that is about the month on screen.
 */
export function SortCallout({
  total,
  inMonth,
  href,
}: {
  readonly total: number;
  readonly inMonth: number;
  readonly href: string;
}) {
  const { t } = useTranslation();

  if (total === 0) {
    return <Typography color="textSecondary">{t('overview.allSorted')}</Typography>;
  }

  return (
    <Button
      component={Link}
      to={href}
      size="small"
      variant={inMonth > 0 ? 'contained' : 'text'}
      endIcon={<ChevronRightRounded />}
      sx={
        inMonth > 0
          ? {
              color: 'accent.ink',
              backgroundColor: 'accent.main',
              '&:hover': { backgroundColor: 'accent.hover' },
            }
          : // Its text stands on the page's edge, not its hover ground.
            { ml: { xs: -1.5, sm: 0 }, mr: { xs: 0, sm: -1.5 } }
      }
    >
      {inMonth > 0
        ? t('overview.toSort', { count: inMonth })
        : t('overview.toSortElsewhere', { count: total })}
    </Button>
  );
}

const LINE = {
  display: 'flex',
  alignItems: 'baseline',
  justifyContent: 'space-between',
  gap: 1.5,
  '@media (max-width: 19em)': { flexWrap: 'wrap', columnGap: 1.5, rowGap: 0 },
  py: 1.25,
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
      <Typography variant="h2" sx={{ mb: 1 }}>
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
      <Typography variant="h2" sx={{ mb: 1 }}>
        {t('overview.topSpends')}
      </Typography>
      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
        {rows.map((row) => {
          const category = row.categoryId === null ? undefined : byId.get(row.categoryId);
          return (
            <Box component="li" key={row.id} sx={LINE}>
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>
                  {row.counterpartyName ?? '—'}
                </Typography>
                <Typography
                  variant="caption"
                  component="div"
                  sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'text.secondary' }}
                >
                  {category !== undefined && <CategorySwatch colorIndex={category.colorIndex} />}
                  <Box component="span" sx={{ overflowWrap: 'anywhere', hyphens: 'auto' }}>
                    {category?.name ?? t('common.uncategorized')}
                  </Box>
                </Typography>
              </Box>
              <AmountText cents={row.amountCents} sx={{ fontWeight: 600 }} />
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
