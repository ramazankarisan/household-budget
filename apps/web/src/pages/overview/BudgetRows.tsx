import {
  type CategoryPayload,
  type CategoryReport,
  type MonthlyReport,
} from '@household-budget/core';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import { formatAmount } from '../../format';
import { describeBudgetBar, describeRemaining } from '../../locales/sentences';
import { BLEED, GUTTER } from '../../shell/layout';
import { budgetTone, paceOf } from '../../trend';
import { AmountText } from '../../ui/AmountText';
import { BudgetBar } from '../../ui/BudgetBar';
import { categoryColor } from '../../ui/categoryColor';
import { BudgetField } from '../BudgetField';

interface BudgetRowsProps {
  readonly report: MonthlyReport;
  /** Names and colours. The report carries ids only. */
  readonly categories: readonly CategoryPayload[];
  /** The limits become fields; otherwise they are read. */
  readonly editing: boolean;
  readonly onToggleEditing: () => void;
  /** Category ids whose own write for this month is in flight. */
  readonly savingIds: ReadonlySet<string>;
  /** Bumped per category when its write was refused, remounting that one field. */
  readonly revisions: ReadonlyMap<string, number>;
  /** The month's limits have not arrived: the limit and what is left of it show `…`. */
  readonly limitsLoading: boolean;
  readonly onSave: (categoryId: string, amountCents: number) => void;
  readonly onClear: (categoryId: string) => void;
  /** Where the „Ohne Kategorie“ row leads. */
  readonly uncategorizedHref: string;
}

/**
 * Categories most used first; the ones without a limit after them, in the order they
 * came; the uncategorized bucket always last. Used = booked + vorgemerkt against the limit.
 */
function ordered(entries: readonly CategoryReport[]): readonly CategoryReport[] {
  const use = (entry: CategoryReport) =>
    entry.budgetCents === null || entry.budgetCents === 0
      ? -1
      : (entry.bookedCents + entry.pendingCents) / entry.budgetCents;
  const categorized = entries.filter((entry) => entry.categoryId !== null);
  const bucket = entries.filter((entry) => entry.categoryId === null);
  return [...[...categorized].sort((a, b) => use(b) - use(a)), ...bucket];
}

/** The columns every row shares, band or plain. A band is the row plus its colour. */
const ROW = {
  position: 'relative',
  display: 'grid',
  gridTemplateColumns: { xs: 'minmax(0, 1fr) auto', md: '190px minmax(0, 1fr) auto' },
  gridTemplateAreas: { xs: '"name status" "amount status"', md: '"name amount status"' },
  alignItems: 'center',
  alignContent: 'center',
  columnGap: 2.5,
  minHeight: { xs: 66, md: 62 },
  px: GUTTER,
  py: 1,
} as const;

/** `…` where a number depends on limits not loaded yet — never `0,00 €`, never a blank. */
function Pending({ label }: { readonly label: string }) {
  return (
    <Box component="span" aria-label={label} title={label}>
      …
    </Box>
  );
}

/**
 * One month, one band per category (DESIGN.md §5): its colour fills as the limit is spent,
 * and on it stand the name, what was booked, and what is left — or, in edit mode, the limit as a field (the `BudgetField` the table used, with the
 * same parser and the same write guards in the page).
 */
export function BudgetRows({
  report,
  categories,
  editing,
  onToggleEditing,
  savingIds,
  revisions,
  limitsLoading,
  onSave,
  onClear,
  uncategorizedHref,
}: BudgetRowsProps) {
  const { t } = useTranslation();
  const byId = new Map(categories.map((category) => [category.id, category]));

  const pace = paceOf(report.month);
  const today = pace === undefined ? null : `${String((pace.day / pace.days) * 100)}%`;
  const banded = !limitsLoading && report.categories.some((entry) => entry.budgetCents !== null);
  const pending = report.categories.some(
    (entry) => entry.budgetCents !== null && entry.pendingCents > 0,
  );

  return (
    <Box>
      <Stack
        direction="row"
        spacing={2}
        sx={{ alignItems: 'baseline', justifyContent: 'space-between', mb: 1 }}
      >
        <Typography variant="h2" component="h2">
          {t('overview.byCategory')}
        </Typography>
        <Button
          size="small"
          onClick={onToggleEditing}
          disabled={limitsLoading}
          sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}
        >
          {editing ? t('overview.done') : t('overview.edit')}
        </Button>
      </Stack>

      <Box
        component="ul"
        aria-label={t('overview.byCategory')}
        sx={{ listStyle: 'none', m: 0, mx: BLEED, p: 0, display: 'grid', gap: '3px' }}
      >
        {ordered(report.categories).map((entry) => {
          if (entry.categoryId === null) {
            return (
              <Box component="li" key="uncategorized" sx={ROW}>
                <Typography variant="h6" component="span" sx={{ gridArea: 'name' }}>
                  {t('common.uncategorized')}
                </Typography>
                <Box sx={{ gridArea: 'amount' }}>
                  <AmountText cents={entry.bookedCents} />
                  {entry.pendingCents > 0 && <PendingAmount cents={entry.pendingCents} />}
                </Box>
                <Button
                  size="small"
                  component={Link}
                  to={uncategorizedHref}
                  title={t('budgets.showUncategorized')}
                  sx={{ gridArea: 'status', justifySelf: 'end' }}
                >
                  {t('overview.showUncategorized')}
                </Button>
              </Box>
            );
          }

          const category = byId.get(entry.categoryId);
          const name = category?.name ?? entry.categoryId;
          const colorIndex = category?.colorIndex ?? 0;
          const over = budgetTone(entry) === 'over';
          // Nothing is a band until its limit is known: the colour's extent means the limit.
          const limited = !limitsLoading && entry.budgetCents !== null;

          return (
            <Box
              component="li"
              key={entry.categoryId}
              sx={[
                ROW,
                limited &&
                  ((theme) => ({
                    color: 'stock.ink',
                    // The dark scheme keeps the unspent part light enough for the same ink.
                    backgroundColor: `color-mix(in srgb, ${categoryColor(theme, colorIndex)} ${theme.palette.mode === 'dark' ? '75%' : '34%'}, ${theme.palette.background.default})`,
                  })),
              ]}
            >
              {limited && (
                <>
                  <BudgetBar
                    entry={entry}
                    colorIndex={colorIndex}
                    label={describeBudgetBar(t, name, entry)}
                  />
                  {today !== null && (
                    <Box
                      aria-hidden
                      sx={{
                        position: 'absolute',
                        inset: 0,
                        // On the month's last day it stops at the edge, not a pixel past it.
                        left: `min(calc(${today} - 1px), calc(100% - 2px))`,
                        right: 'auto',
                        width: 2,
                        // Two ticks, never a line through the words between them. A phone's
                        // band holds two lines of words, and has room for the lower one only.
                        '&::before, &::after': {
                          content: '""',
                          position: 'absolute',
                          width: '100%',
                          height: 10,
                          backgroundColor: 'stock.ink',
                        },
                        '&::before': { top: 0, display: { xs: 'none', md: 'block' } },
                        '&::after': { bottom: 0 },
                      }}
                    />
                  )}
                </>
              )}
              <Typography
                variant="h6"
                component="span"
                noWrap
                title={name}
                sx={{ gridArea: 'name', position: 'relative' }}
              >
                {name}
              </Typography>

              <Box sx={{ gridArea: 'amount', position: 'relative' }}>
                <AmountText cents={entry.bookedCents} />
                {limitsLoading ? (
                  <>
                    {' / '}
                    <Pending label={t('budgets.loadingLimits')} />
                  </>
                ) : (
                  entry.budgetCents !== null && (
                    <>
                      {' / '}
                      <AmountText cents={entry.budgetCents} />
                    </>
                  )
                )}
                {entry.pendingCents > 0 && <PendingAmount cents={entry.pendingCents} />}
              </Box>

              <Box sx={{ gridArea: 'status', position: 'relative', textAlign: 'right' }}>
                {limitsLoading ? (
                  <Pending label={t('budgets.loadingLimits')} />
                ) : editing ? (
                  <BudgetField
                    // Remounted when the stored number changes or a refused write is
                    // discarded, so the field shows what is stored rather than what was typed.
                    key={`${report.month}:${String(entry.budgetCents)}:${String(revisions.get(entry.categoryId) ?? 0)}`}
                    budgetCents={entry.budgetCents}
                    categoryName={name}
                    month={report.month}
                    categoryId={entry.categoryId}
                    disabled={savingIds.has(entry.categoryId)}
                    onSave={(amountCents) => {
                      if (entry.categoryId !== null) {
                        onSave(entry.categoryId, amountCents);
                      }
                    }}
                    onClear={() => {
                      if (entry.categoryId !== null) {
                        onClear(entry.categoryId);
                      }
                    }}
                  />
                ) : limited ? (
                  <Typography
                    component="span"
                    variant="h6"
                    sx={[
                      { whiteSpace: 'nowrap' },
                      over && {
                        display: 'inline-block',
                        px: 1,
                        mr: -1,
                        borderRadius: 0.5,
                        backgroundColor: 'stock.over',
                        color: 'stock.onOver',
                      },
                    ]}
                  >
                    {describeRemaining(t, entry.remainingCents)}
                  </Typography>
                ) : (
                  <Typography component="span" color="textSecondary">
                    {t('overview.noBudget')}
                  </Typography>
                )}
              </Box>
            </Box>
          );
        })}
      </Box>

      {banded && (
        <Stack
          direction="row"
          useFlexGap
          sx={{
            flexWrap: 'wrap',
            columnGap: 3,
            mt: 1.25,
            typography: 'caption',
            color: 'text.secondary',
          }}
        >
          <span>{t('overview.keyWidth')}</span>
          {pace !== undefined && (
            <span>{t('overview.keyToday', { day: pace.day, days: pace.days })}</span>
          )}
          {pending && <span>{t('overview.keyPending')}</span>}
        </Stack>
      )}
    </Box>
  );
}

/**
 * Under the booked amount, never added to it. A line of its own, so the figures stay clear of
 * an overspend's dark block at any width.
 */
function PendingAmount({ cents }: { readonly cents: number }) {
  const { t } = useTranslation();
  return (
    <Box sx={{ typography: 'body2', whiteSpace: 'nowrap' }}>
      {`+ ${formatAmount(cents)} ${t('common.pending')}`}
    </Box>
  );
}
