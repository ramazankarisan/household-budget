import {
  type CategoryPayload,
  type CategoryReport,
  type MonthlyReport,
} from '@household-budget/core';
import ChevronRightRounded from '@mui/icons-material/ChevronRightRounded';
import EditRounded from '@mui/icons-material/EditRounded';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { type ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import { formatAmount } from '../../format';
import { describeBudgetBar } from '../../locales/sentences';
import { budgetTone, limitPosition, paceOf } from '../../trend';
import { AmountText } from '../../ui/AmountText';
import { BudgetBar } from '../../ui/BudgetBar';
import { CategorySwatch } from '../../ui/CategoryPill';
import { PriceTag } from '../../ui/PriceTag';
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
  /** What still needs sorting, beside the heading. */
  readonly callout?: ReactNode;
}

/**
 * Categories most used first; the ones without a limit after them, largest first; the uncategorized bucket always last. Used = booked + vorgemerkt against the limit.
 */
function ordered(entries: readonly CategoryReport[]): readonly CategoryReport[] {
  const use = (entry: CategoryReport) =>
    entry.budgetCents === null || entry.budgetCents === 0
      ? -1
      : (entry.bookedCents + entry.pendingCents) / entry.budgetCents;
  const spent = (entry: CategoryReport) => entry.bookedCents + entry.pendingCents;
  const categorized = entries.filter((entry) => entry.categoryId !== null);
  const bucket = entries.filter((entry) => entry.categoryId === null);
  return [...[...categorized].sort((a, b) => use(b) - use(a) || spent(b) - spent(a)), ...bucket];
}

/** A phone with its text enlarged: one thing under the other. */
const NARROW = '@media (max-width: 19em)';

/**
 * One row of the panel. From 900 px the rows share the list's own columns, so prices, bars and
 * figures line up whatever the names are; below that name and price stand over the bar.
 */
const ROW = {
  display: 'grid',
  gridColumn: '1 / -1',
  gridTemplateColumns: { xs: 'minmax(0, 1fr) auto', md: 'subgrid' },
  gridTemplateAreas: {
    xs: '"name price" "amount price" "bar bar"',
    md: '"name price price bar amount"',
  },
  [NARROW]: { gridTemplateAreas: '"name name" "price price" "amount amount" "bar bar"' },
  alignItems: 'center',
  columnGap: { xs: 2, md: 3 },
  rowGap: { xs: 0.25, md: 0 },
  minHeight: { md: 68 },
  py: { xs: 2, md: 1 },
  boxSizing: 'border-box',
  'li + &': { borderTop: '1px solid', borderColor: 'divider' },
} as const;

/** On a phone the limit's field needs the row's full width. */
const EDITED = {
  gridTemplateAreas: {
    xs: '"name price" "amount amount" "bar bar"',
    md: '"name price price bar amount"',
  },
  [NARROW]: { gridTemplateAreas: '"name name" "price price" "amount amount" "bar bar"' },
} as const;

/** A row with no price on it needs no price's height. */
const QUIET = { minHeight: { md: 52 }, py: { xs: 1.5, md: 1 } } as const;

const FIGURES = {
  gridArea: 'amount',
  color: 'text.secondary',
  textAlign: { md: 'right' },
} as const;

/** Without a single limit the amounts are the answer, not what stands behind it. */
const SPENT = { color: 'text.primary', fontWeight: 600 } as const;

/** A long name takes a second line; past that its title says the rest. */
const TWO_LINES = {
  display: '-webkit-box',
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
  overflowWrap: 'anywhere',
  hyphens: 'auto',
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
 * One month, one label per category (DESIGN.md §5): what is left of its limit as a price, how
 * far the limit is spent as a bar, and the two figures behind both. In edit mode the limit
 * among them is a field, written by the page.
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
  callout,
}: BudgetRowsProps) {
  const { t } = useTranslation();
  const byId = new Map(categories.map((category) => [category.id, category]));

  // The order the rows had when editing began. A changed limit re-sorts them only afterwards:
  // a row that moved now would put another category's field under the pointer.
  const [held, setHeld] = useState<ReadonlyMap<string | null, number> | undefined>(undefined);

  const pace = paceOf(report.month);
  const sorted = ordered(report.categories);
  const place = (entry: CategoryReport) => held?.get(entry.categoryId) ?? sorted.length;
  const rows =
    editing && held !== undefined ? [...sorted].sort((a, b) => place(a) - place(b)) : sorted;
  // Income has no spending to measure: without a limit it would read „0,00 €“ beside a salary.
  const shown = rows.filter(
    (entry) =>
      editing ||
      limitsLoading ||
      entry.budgetCents !== null ||
      entry.bookedCents !== 0 ||
      entry.pendingCents !== 0,
  );
  const noLimits =
    !limitsLoading && !editing && report.categories.every((entry) => entry.budgetCents === null);
  const limitAt = limitPosition(rows);
  // The mark for today is named once, on the first bar it stands on.
  const firstBar = rows.find((entry) => entry.budgetCents !== null)?.categoryId;
  const pending = report.categories.some(
    (entry) => entry.budgetCents !== null && entry.pendingCents > 0,
  );

  return (
    <Box component="section" aria-label={t('overview.byCategory')}>
      <Stack
        direction="row"
        useFlexGap
        sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 1.5, minHeight: 40, mb: 2 }}
      >
        <Typography variant="h2" sx={{ mr: { xs: 'auto', sm: 0 } }}>
          {t('overview.byCategory')}
        </Typography>
        <Button
          size="small"
          variant={editing ? 'contained' : 'outlined'}
          startIcon={editing ? undefined : <EditRounded />}
          onClick={() => {
            setHeld(new Map(rows.map((entry, index) => [entry.categoryId, index])));
            onToggleEditing();
          }}
          disabled={limitsLoading}
          aria-label={editing || noLimits ? undefined : t('overview.edit')}
        >
          {editing
            ? t('overview.done')
            : t(noLimits ? 'overview.setBudgets' : 'overview.editShort')}
        </Button>
        <Box sx={{ ml: { sm: 'auto' } }}>{callout}</Box>
      </Stack>

      <Box
        component="ul"
        aria-label={t('overview.byCategory')}
        sx={{
          listStyle: 'none',
          m: 0,
          px: { xs: 2, sm: 3 },
          py: 0.5,
          borderRadius: '8px',
          backgroundColor: 'background.paper',
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr) auto',
            md: 'minmax(6.5rem, max-content) auto auto minmax(6rem, 1fr) auto',
          },
          columnGap: { xs: 2, md: 3 },
        }}
      >
        {shown.map((entry) => {
          if (entry.categoryId === null) {
            return (
              <Box component="li" key="uncategorized" sx={[ROW, QUIET]}>
                <Typography sx={{ gridArea: 'name', fontWeight: 700 }}>
                  {t('common.uncategorized')}
                </Typography>
                <Box sx={[FIGURES, noLimits && SPENT]}>
                  <AmountText cents={entry.bookedCents} />
                  {entry.pendingCents > 0 && <PendingAmount cents={entry.pendingCents} />}
                </Box>
                <Button
                  size="small"
                  component={Link}
                  to={uncategorizedHref}
                  title={t('budgets.showUncategorized')}
                  endIcon={<ChevronRightRounded />}
                  sx={{ gridArea: 'price', justifySelf: 'start', ml: { md: -1.5 } }}
                >
                  {t('overview.showUncategorized')}
                </Button>
              </Box>
            );
          }

          const categoryId = entry.categoryId;
          const category = byId.get(categoryId);
          const name = category?.name ?? categoryId;
          const over = budgetTone(entry) === 'over';
          // Nothing is a price until its limit is known: what is left depends on it.
          const remainingCents = limitsLoading ? null : entry.remainingCents;

          return (
            <Box
              component="li"
              key={categoryId}
              sx={[
                ROW,
                editing && EDITED,
                remainingCents === null && !limitsLoading && !editing && QUIET,
              ]}
            >
              <Box
                sx={{
                  gridArea: 'name',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.25,
                  minWidth: 0,
                  maxWidth: { md: '12rem' },
                }}
              >
                <CategorySwatch colorIndex={category?.colorIndex ?? 0} />
                <Typography component="span" title={name} sx={{ fontWeight: 700, ...TWO_LINES }}>
                  {name}
                </Typography>
              </Box>

              <Box sx={[FIGURES, noLimits && SPENT]}>
                <Box
                  sx={{
                    display: { xs: editing ? 'flex' : 'block', md: 'flex' },
                    flexWrap: { xs: 'wrap', sm: 'nowrap' },
                    justifyContent: { md: 'flex-end' },
                    alignItems: 'center',
                    gap: { xs: 0.5, md: editing ? 0.5 : 0 },
                  }}
                >
                  <AmountText cents={entry.bookedCents} />
                  {(limitsLoading || editing || entry.budgetCents !== null) && (
                    <Box
                      component="span"
                      sx={{ whiteSpace: { md: 'pre' } }}
                    >{` ${t('overview.of')} `}</Box>
                  )}
                  {limitsLoading ? (
                    <Pending label={t('budgets.loadingLimits')} />
                  ) : editing ? (
                    <BudgetField
                      // Remounted when a refused write is discarded, so the field shows what is
                      // stored rather than what was typed. Not on a saved one: the field already
                      // shows it, and the focus in it would be lost.
                      key={`${report.month}:${String(revisions.get(categoryId) ?? 0)}`}
                      budgetCents={entry.budgetCents}
                      categoryName={name}
                      month={report.month}
                      categoryId={categoryId}
                      disabled={savingIds.has(categoryId)}
                      onSave={(amountCents) => {
                        onSave(categoryId, amountCents);
                      }}
                      onClear={() => {
                        onClear(categoryId);
                      }}
                    />
                  ) : (
                    entry.budgetCents !== null && <AmountText cents={entry.budgetCents} />
                  )}
                </Box>
                {entry.pendingCents > 0 && <PendingAmount cents={entry.pendingCents} />}
              </Box>

              <Box
                sx={{
                  gridArea: 'price',
                  textAlign: { xs: 'right', md: 'left' },
                  [NARROW]: { textAlign: 'left' },
                  display: { md: 'grid' },
                  gridTemplateColumns: 'subgrid',
                  columnGap: { md: 1 },
                  color: over && !limitsLoading ? 'status.over.main' : 'text.primary',
                }}
              >
                {limitsLoading ? (
                  <Pending label={t('budgets.loadingLimits')} />
                ) : noLimits ? null : remainingCents === null ? (
                  <Typography component="span" color="textSecondary" sx={{ gridColumn: '1 / -1' }}>
                    {t('overview.noBudget')}
                  </Typography>
                ) : (
                  <PriceTag
                    cents={remainingCents}
                    word={remainingCents < 0 ? t('budgets.over') : t('budgets.left')}
                    size={{ xs: 'clamp(2.5rem, 13vw, 3.25rem)', md: '3.375rem' }}
                    columns
                  />
                )}
              </Box>

              {!limitsLoading && entry.budgetCents !== null && (
                <Box
                  sx={{
                    gridArea: 'bar',
                    mt: {
                      xs: pace !== undefined && categoryId === firstBar ? '1.75rem' : 1.5,
                      md: 0,
                    },
                  }}
                >
                  <BudgetBar
                    entry={entry}
                    label={describeBudgetBar(t, name, entry)}
                    limitAt={limitAt}
                    elapsed={pace === undefined ? undefined : pace.day / pace.days}
                    today={categoryId === firstBar ? t('overview.today') : undefined}
                  />
                </Box>
              )}
            </Box>
          );
        })}
      </Box>

      {pending && !limitsLoading && (
        <Typography
          variant="caption"
          component="p"
          color="textSecondary"
          sx={{ mt: 1.25, px: { xs: 2, sm: 3 } }}
        >
          {t('overview.keyPending')}
        </Typography>
      )}
    </Box>
  );
}

/** Under the booked amount, never added to it. */
function PendingAmount({ cents }: { readonly cents: number }) {
  const { t } = useTranslation();
  return (
    <Box sx={{ typography: 'caption', whiteSpace: 'nowrap' }}>
      {`+ ${formatAmount(cents)} ${t('common.pending')}`}
    </Box>
  );
}
