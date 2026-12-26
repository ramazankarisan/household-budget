import { type MonthlyReport } from '@household-budget/core';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

import { describeMonthTotal } from '../../locales/sentences';
import { paceOf } from '../../trend';
import { AmountText } from '../../ui/AmountText';

interface HeroProps {
  readonly report: MonthlyReport;
  readonly limitsLoading: boolean;
}

/**
 * The answer first (DESIGN.md §1): what is left of the month's budget, or what was spent
 * where nothing is budgeted. The sentence below it says how the number came about.
 *
 * Booked only, exactly as `describeMonthTotal` measures it (plan 08, decision 6):
 * vorgemerkt is said beside the number, never inside it. The next import replaces it
 * wholesale, and a headline that silently includes it can fall with no explanation.
 */
export function Hero({ report, limitsLoading }: HeroProps) {
  const { t } = useTranslation();
  const limit = limitsLoading ? null : report.totalBudgetCents;
  const leftCents = limit === null ? null : limit - report.totalBookedCents;
  const over = leftCents !== null && leftCents < 0;
  const pace = paceOf(report.month);
  const share = limit === null || limit === 0 ? null : report.totalBookedCents / limit;
  const percent = share === null ? 0 : Math.round(share * 100);

  return (
    <Box>
      <Typography
        component="p"
        variant="display"
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'baseline',
          columnGap: '0.25em',
          fontSize: { xs: '2.75rem', sm: '3.625rem' },
          color: over ? 'status.over.main' : 'text.primary',
        }}
      >
        <AmountText cents={leftCents === null ? report.totalBookedCents : Math.abs(leftCents)} />
        <Box component="span" sx={{ typography: 'h1' }}>
          {leftCents === null
            ? t('budgets.monthTotal.spent')
            : over
              ? t('budgets.over')
              : t('budgets.left')}
        </Box>
      </Typography>
      <Typography variant="body1" color="textSecondary" sx={{ mt: 1.25, maxWidth: '44rem' }}>
        {describeMonthTotal(t, report, { limitsLoading })}
      </Typography>
      {share !== null && (
        <Typography variant="body1" color="textSecondary">
          {pace === undefined
            ? t('overview.share', { percent })
            : t('overview.pace', { percent, elapsed: Math.round((pace.day / pace.days) * 100) })}
        </Typography>
      )}
    </Box>
  );
}
