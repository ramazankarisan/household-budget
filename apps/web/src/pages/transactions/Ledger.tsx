import { type CategoryPayload, type TransactionPayload } from '@household-budget/core';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { formatAmount } from '../../format';
import { toLocale } from '../../locales/messages';
import { BLEED, GUTTER } from '../../shell/layout';
import { AmountText } from '../../ui/AmountText';
import { CategoryMenu } from '../../ui/CategoryMenu';
import { CategoryPill } from '../../ui/CategoryPill';
import { categoryColor } from '../../ui/categoryColor';
import { StatusIcon } from '../../ui/StatusIcon';
import { byDay, formatDay } from './days';

interface LedgerProps {
  readonly transactions: readonly TransactionPayload[];
  readonly categories: readonly CategoryPayload[];
  /**
   * Each row's account name, by row id — given when rows of more than one account are on
   * screen, where the account is worth saying; omitted otherwise.
   */
  readonly accountNames?: ReadonlyMap<string, string> | undefined;
  /** `null` clears the category and its lock. */
  readonly onCategoryChange: (transactionId: string, categoryId: string | null) => void;
  /** Creates a category by name and gives it to the row. */
  readonly onCreateCategory: (transactionId: string, name: string) => void;
  readonly savingIds: ReadonlySet<string>;
}

/** A category label grown into the row's first column, from the page's edge. */
const TAB = {
  typography: { xs: 'caption', md: 'body2' },
  '&&': { fontWeight: 600 },
  width: '100%',
  borderRadius: 0,
  border: 'none',
  pl: GUTTER,
  pr: { xs: 0.5, md: 1 },
  // A long name takes a second line; there is room for it.
  '& > span:first-of-type': { whiteSpace: 'normal', overflowWrap: 'anywhere' },
  // Inside the edge: outside it, the neighbouring rows would cover the ring.
  '&.Mui-focusVisible': { outlineColor: 'currentColor', outlineOffset: '-3px' },
} as const;

/** Still waiting for its colour: the tab's outline, dashed. */
const EMPTY_TAB = { ...TAB, border: '1.5px dashed', borderColor: 'border.strong', borderLeft: 0 };

/**
 * The statement, read the way a statement is (plan 08, phase 5): one group per day with
 * what went out that day, and per row its category as a coloured tab, the
 * counterparty, what the bank wrote about it and the amount. Income is marked with its `+`; spending stays text colour.
 *
 * A vorgemerkt row is shown and marked, with its category read-only: the next import
 * replaces it wholesale, and the API refuses a category on it (`TRANSACTION_PENDING`).
 */
export function Ledger({
  transactions,
  categories,
  accountNames,
  onCategoryChange,
  onCreateCategory,
  savingIds,
}: LedgerProps) {
  const { t, i18n } = useTranslation();
  const locale = toLocale(i18n.resolvedLanguage);
  const [menu, setMenu] = useState<
    { readonly anchor: HTMLElement; readonly row: TransactionPayload } | undefined
  >(undefined);
  const categoryOf = new Map(categories.map((category) => [category.id, category]));

  return (
    <Box sx={{ mx: BLEED }}>
      {byDay(transactions).map(({ day, rows }) => {
        const out = rows
          .filter((row) => row.amountCents < 0)
          .reduce((sum, row) => sum + row.amountCents, 0);
        return (
          <Box component="section" key={day} aria-label={formatDay(day, locale)} sx={{ mb: 2 }}>
            <Stack
              direction="row"
              sx={{
                justifyContent: 'space-between',
                alignItems: 'center',
                minHeight: 40,
                px: GUTTER,
                backgroundColor: 'background.default',
                position: 'sticky',
                // Below the header where that stays in view.
                top: { xs: 0, lg: 68 },
                zIndex: 1,
              }}
            >
              <Typography variant="h3" component="h2">
                {formatDay(day, locale)}
              </Typography>
              {out < 0 && (
                <Typography
                  variant="body2"
                  color="textSecondary"
                  noWrap
                  sx={{ flexShrink: 0, ml: 1.5 }}
                >
                  {t('transactions.dayTotal', { amount: formatAmount(out) })}
                </Typography>
              )}
            </Stack>
            <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: '3px' }}>
              {rows.map((row) => {
                const category =
                  row.categoryId === null ? undefined : categoryOf.get(row.categoryId);
                const pending = row.status === 'pending';
                const locked = row.categoryLockedAt !== null;
                const name = row.counterpartyName ?? '—';
                const label = category?.name ?? t('common.uncategorized');
                const accountName = accountNames?.get(row.id);
                return (
                  <Box
                    component="li"
                    key={row.id}
                    aria-label={name}
                    sx={(theme) => ({
                      display: 'grid',
                      gridTemplateColumns: {
                        xs: '140px minmax(0, 1fr) auto',
                        md: '184px minmax(0, 1.2fr) minmax(0, 1fr) 120px',
                      },
                      gridTemplateAreas: {
                        xs: '"category name amount" "category purpose purpose"',
                        md: '"category name purpose amount"',
                      },
                      alignItems: 'center',
                      columnGap: { xs: 1.5, md: 2.5 },
                      minHeight: { xs: 60, md: 48 },
                      pr: GUTTER,
                      backgroundColor:
                        category === undefined
                          ? 'background.subtle'
                          : `color-mix(in srgb, ${categoryColor(theme, category.colorIndex)} 14%, ${theme.palette.background.default})`,
                    })}
                  >
                    {/* The row's register tab: its category, on the category's own colour. */}
                    <Box
                      sx={{
                        gridArea: 'category',
                        alignSelf: 'stretch',
                        display: 'grid',
                        gridTemplateColumns: 'minmax(0, 1fr)',
                        minWidth: 0,
                      }}
                    >
                      {pending ? (
                        <CategoryPill
                          category={category ?? null}
                          title={t('rules.pendingHint')}
                          sx={category === undefined ? EMPTY_TAB : TAB}
                        />
                      ) : (
                        <CategoryPill
                          category={category ?? null}
                          aria-label={t('transactions.categoryOf', { name: label })}
                          disabled={savingIds.has(row.id)}
                          onClick={(event) => {
                            setMenu({ anchor: event.currentTarget, row });
                          }}
                          sx={category === undefined ? EMPTY_TAB : TAB}
                        />
                      )}
                    </Box>
                    <Box sx={{ gridArea: 'name', minWidth: 0, pt: { xs: 0.75, md: 0 } }}>
                      <Typography
                        component="span"
                        sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}
                      >
                        {name}
                      </Typography>
                      {pending && (
                        <Typography
                          component="span"
                          variant="body2"
                          sx={{ ml: 1, color: 'status.pending.main', whiteSpace: 'nowrap' }}
                        >
                          <StatusIcon kind="pending" /> {t('common.pending')}
                        </Typography>
                      )}
                      {locked && (
                        <StatusIcon
                          kind="locked"
                          label={t('rules.lockedHint')}
                          sx={{ ml: 0.75, color: 'text.secondary' }}
                        />
                      )}
                    </Box>
                    <Typography
                      variant="body2"
                      color="textSecondary"
                      component="div"
                      title={row.purpose ?? undefined}
                      sx={{
                        gridArea: 'purpose',
                        minWidth: 0,
                        pt: { xs: 0, md: 0.75 },
                        pb: 0.75,
                        whiteSpace: 'pre-line',
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {row.purpose ?? '—'}
                      {accountName === undefined ? '' : ` · ${accountName}`}
                    </Typography>
                    <Box sx={{ gridArea: 'amount', textAlign: 'right', pt: { xs: 0.75, md: 0 } }}>
                      <AmountText cents={row.amountCents} tone="auto" sx={{ fontWeight: 600 }} />
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </Box>
        );
      })}
      <CategoryMenu
        anchorEl={menu?.anchor ?? null}
        onClose={() => {
          setMenu(undefined);
        }}
        categories={categories}
        currentId={menu?.row.categoryId ?? null}
        onPick={(categoryId) => {
          if (menu !== undefined) {
            onCategoryChange(menu.row.id, categoryId);
          }
        }}
        onCreate={(name) => {
          if (menu !== undefined) {
            onCreateCategory(menu.row.id, name);
          }
        }}
      />
    </Box>
  );
}
