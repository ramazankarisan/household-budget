import { type CategoryPayload, type MonthlyReport } from '@household-budget/core';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

import { formatMonthName } from '../../format';
import { toLocale } from '../../locales/messages';
import { describeMonthTotal, describeVerdict } from '../../locales/sentences';
import { paceOf } from '../../trend';
import { priceParts } from '../../ui/priceParts';
import { PriceTag } from '../../ui/PriceTag';

interface HeroProps {
  readonly report: MonthlyReport;
  readonly categories: readonly CategoryPayload[];
  readonly limitsLoading: boolean;
}

/**
 * The month's price tag (DESIGN.md §1): what is left of the budget, or what was spent where
 * nothing is budgeted. Yellow while there is something left, red once there is not, plain paper
 * where there is no budget to measure against. The lines
 * below it say how the number came about.
 *
 * Booked only, exactly as `describeMonthTotal` measures it (plan 08, decision 6):
 * vorgemerkt is said beside the number, never inside it. The next import replaces it
 * wholesale, and a headline that silently includes it can fall with no explanation.
 */
export function Hero({ report, categories, limitsLoading }: HeroProps) {
  const { t, i18n } = useTranslation();
  const locale = toLocale(i18n.resolvedLanguage);
  const limit = limitsLoading ? null : report.totalBudgetCents;
  const leftCents = limit === null ? null : limit - report.totalBookedCents;
  const over = leftCents !== null && leftCents < 0;
  const someOver = !limitsLoading && report.categories.some((entry) => entry.isOver);
  const shownCents = leftCents ?? report.totalBookedCents;
  const pace = paceOf(report.month);
  const share = limit === null || limit === 0 ? null : report.totalBookedCents / limit;
  const percent = share === null ? 0 : Math.round(share * 100);
  const month = formatMonthName(report.month, locale);
  // Yellow means money left. A month without budgets has no such answer, only a sum.
  const plain = !limitsLoading && limit === null;

  return (
    <Box
      component="section"
      aria-labelledby="month-answer"
      sx={{
        containerType: 'inline-size',
        // Until the condensed numerals have loaded, wider ones stand in for them.
        overflow: 'clip',
        borderRadius: '8px',
        color: plain ? 'text.primary' : over ? 'status.over.ink' : 'accent.ink',
        backgroundColor: plain ? 'background.paper' : over ? 'status.over.field' : 'accent.main',
        '@media (forced-colors: active)': { border: '1px solid CanvasText' },
      }}
    >
      <Box sx={{ px: { xs: 2.5, sm: 3.25 }, py: { xs: 2, sm: 2.75 } }}>
        <Typography variant="h2" id="month-answer" sx={{ fontSize: '1.375rem' }}>
          {leftCents === null
            ? t('overview.spentIn', { month })
            : over
              ? t('overview.overIn', { month })
              : t('overview.leftIn', { month })}
        </Typography>
        <Box sx={{ mt: { xs: 2, sm: 2.25 }, mb: { xs: 1.5, sm: 2.5 } }}>
          <PriceTag
            cents={shownCents}
            // As large as the tag allows; a price with more digits is set smaller, never cut.
            size={`min(12.25rem, calc((100cqi - 3.5rem) / ${priceParts(shownCents).widthEm.toFixed(2)}))`}
          />
        </Box>
        {/* The two lines the limits will bring, so the tag does not grow under the reader. */}
        {limitsLoading && <Box aria-hidden sx={{ height: '2.9em' }} />}
        {limit !== null && (
          <Typography
            sx={[
              { fontWeight: 700, textWrap: 'balance' },
              // Money left, but not everywhere: said in the colour the rows say it in.
              someOver &&
                !over && {
                  width: 'fit-content',
                  mb: 0.75,
                  mx: -1,
                  px: 1,
                  py: 0.25,
                  borderRadius: '4px',
                  color: 'status.over.ink',
                  backgroundColor: 'status.over.field',
                },
            ]}
          >
            {describeVerdict(t, report, categories, locale)}
          </Typography>
        )}
        {share !== null && (
          <Typography>
            {pace === undefined
              ? t('overview.share', { percent })
              : t('overview.pace', { percent, elapsed: Math.round((pace.day / pace.days) * 100) })}
          </Typography>
        )}
        <Typography>{describeMonthTotal(t, report, { limitsLoading, priced: plain })}</Typography>
      </Box>
    </Box>
  );
}
