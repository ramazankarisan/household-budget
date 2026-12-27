import { type CategoryPayload, type TransactionPayload } from '@household-budget/core';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { formatMinus } from '../../format';
import { toLocale } from '../../locales/messages';
import { AmountText } from '../../ui/AmountText';
import { CategoryMenu } from '../../ui/CategoryMenu';
import { CategoryPill } from '../../ui/CategoryPill';
import { PANEL } from '../../ui/panel';
import { StatusIcon } from '../../ui/StatusIcon';
import { visuallyHidden } from '../../ui/visuallyHidden';
import { byDay, formatDay, formatShortDay } from './days';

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

/**
 * The table's columns from 900 px: the day, and beside it payee, purpose, category, amount.
 * In rem, so they grow with the text; the header and every row repeat them.
 */
const DAY_COLUMN = { md: '8.5rem minmax(0, 1fr)' } as const;
const ROW_COLUMNS = 'minmax(0, 1.1fr) minmax(0, 1.2fr) 13rem 7.5rem';
/** Rows stand 44 px apart, a finger or a pointer each. */
const ROW_PADDING = 1;
const GAP = { xs: 1.5, md: 3 } as const;

/** The step still open, as the one coloured button in the row. */
const CHOOSE = {
  color: 'accent.ink',
  backgroundColor: 'accent.main',
  border: 'none',
  borderRadius: 1,
  '&:hover': { backgroundColor: 'accent.hover' },
} as const;

/**
 * The statement, read the way a statement is (plan 08, phase 5): one group per day, its date
 * said once with what went out that day, and per row the counterparty, what the bank wrote
 * about it, the category and the amount. A row without a category asks for one, in yellow.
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
    <Box sx={{ ...PANEL, pb: 1 }}>
      <ColumnHeads />
      {byDay(transactions).map(({ day, rows }) => {
        const spent = rows.filter((row) => row.amountCents < 0);
        const short = formatShortDay(day, locale);
        return (
          <Box
            component="section"
            key={day}
            aria-label={formatDay(day, locale)}
            sx={{
              display: 'grid',
              gridTemplateColumns: DAY_COLUMN,
              columnGap: GAP,
              py: { xs: 1, md: 0.5 },
              '&:not(:last-of-type)': { borderBottom: '1px solid', borderColor: 'divider' },
            }}
          >
            <Box
              sx={{
                display: { xs: 'flex', md: 'block' },
                alignItems: 'baseline',
                justifyContent: 'space-between',
                gap: 2,
                // On the first row's own line, which its category button makes taller.
                pt: { xs: 0.5, md: '11px' },
              }}
            >
              <Box component="h2" sx={visuallyHidden}>
                {formatDay(day, locale)}
              </Box>
              <Typography aria-hidden noWrap sx={{ fontWeight: 600 }}>
                <Box
                  component="span"
                  sx={{
                    display: 'inline-block',
                    minWidth: '2rem',
                    fontWeight: 400,
                    color: 'text.secondary',
                  }}
                >
                  {short.weekday}
                </Box>
                {short.date}
              </Typography>
              {/* With one payment the total would only repeat it. */}
              {spent.length > 1 && (
                <Typography variant="caption" component="p" color="textSecondary" noWrap>
                  {t('transactions.dayTotal', {
                    amount: formatMinus(spent.reduce((sum, row) => sum + row.amountCents, 0)),
                  })}
                </Typography>
              )}
            </Box>
            <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, minWidth: 0 }}>
              {rows.map((row) => {
                const category =
                  row.categoryId === null ? undefined : categoryOf.get(row.categoryId);
                const pending = row.status === 'pending';
                const locked = row.categoryLockedAt !== null;
                const name = row.counterpartyName ?? '—';
                const accountName = accountNames?.get(row.id);
                return (
                  <Box
                    component="li"
                    key={row.id}
                    aria-label={name}
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: 'minmax(0, 1fr) auto', md: ROW_COLUMNS },
                      gridTemplateAreas: {
                        xs: '"name amount" "purpose category"',
                        md: '"name purpose category amount"',
                      },
                      alignItems: 'baseline',
                      columnGap: GAP,
                      rowGap: 0.5,
                      py: { xs: 1, md: ROW_PADDING },
                    }}
                  >
                    <Box sx={{ gridArea: 'name', minWidth: 0 }}>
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
                    </Box>
                    <Typography
                      variant="body2"
                      color="textSecondary"
                      component="div"
                      title={row.purpose ?? undefined}
                      sx={{
                        gridArea: 'purpose',
                        minWidth: 0,
                        whiteSpace: 'pre-line',
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {row.purpose ?? '—'}
                      {accountName === undefined ? '' : ` · ${accountName}`}
                    </Typography>
                    <Box
                      sx={{
                        gridArea: 'category',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        minWidth: 0,
                        maxWidth: { xs: '11rem', md: 'none' },
                        // The label's text, not its hover ground, stands on the column.
                        mr: { xs: category === undefined && !pending ? 0 : -1, md: 0 },
                        ml: { md: -1 },
                      }}
                    >
                      {pending ? (
                        <CategoryPill category={category ?? null} title={t('rules.pendingHint')} />
                      ) : (
                        <CategoryPill
                          category={category ?? null}
                          emptyLabel={t('categoryMenu.choose')}
                          aria-label={
                            category === undefined
                              ? t('categoryMenu.choose')
                              : t('transactions.categoryOf', { name: category.name })
                          }
                          disabled={savingIds.has(row.id)}
                          onClick={(event) => {
                            setMenu({ anchor: event.currentTarget, row });
                          }}
                          sx={category === undefined ? CHOOSE : {}}
                        />
                      )}
                      {locked && (
                        <StatusIcon
                          kind="locked"
                          label={t('rules.lockedHint')}
                          sx={{ flexShrink: 0, color: 'text.secondary' }}
                        />
                      )}
                    </Box>
                    <Box sx={{ gridArea: 'amount', textAlign: 'right' }}>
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

/**
 * The columns' names, kept in view under the header. For the eye only: the list reads out
 * payee, purpose, category and amount in that order, row by row.
 */
function ColumnHeads() {
  const { t } = useTranslation();
  return (
    <Box
      aria-hidden
      sx={{
        display: { xs: 'none', md: 'grid' },
        gridTemplateColumns: DAY_COLUMN,
        columnGap: GAP,
        position: 'sticky',
        // Below the header where that stays in view.
        top: { md: 0, lg: 68 },
        zIndex: 1,
        pt: 1.75,
        pb: 1,
        backgroundColor: 'background.paper',
        borderBottom: '1px solid',
        borderColor: 'divider',
        borderRadius: '8px 8px 0 0',
        typography: 'caption',
        color: 'text.secondary',
      }}
    >
      <span>{t('transactions.columns.date')}</span>
      <Box sx={{ display: 'grid', gridTemplateColumns: ROW_COLUMNS, columnGap: GAP }}>
        <span>{t('transactions.columns.counterparty')}</span>
        <span>{t('transactions.columns.purpose')}</span>
        <span>{t('transactions.columns.category')}</span>
        <Box component="span" sx={{ textAlign: 'right' }}>
          {t('transactions.columns.amount')}
        </Box>
      </Box>
    </Box>
  );
}
