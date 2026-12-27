import { type TransactionPayload } from '@household-budget/core';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';

import { alwaysRuleFor } from '../alwaysRule';
import { createCategory } from '../api/client';
import {
  filterTransactions,
  hasFilters,
  monthsOf,
  NO_FILTERS,
  searchableOf,
  type TransactionFilterState,
  UNCATEGORIZED,
  uncategorizedRows,
} from '../filter';
import { useHousehold } from '../household/context';
import { useCategorize } from '../household/useCategorize';
import { describeFailure } from '../locales/sentences';
import { useImport } from '../shell/importContext';
import { TopBar } from '../shell/TopBar';
import { ACCOUNT_PARAM, CATEGORY_PARAM, useMonth } from '../shell/useMonth';
import { DelayedSkeleton } from '../ui/DelayedSkeleton';
import { EmptyState } from '../ui/EmptyState';
import { type AlwaysOffer, AlwaysRuleSnackbar } from './transactions/AlwaysRuleSnackbar';
import { FilterBar } from './transactions/FilterBar';
import { Ledger } from './transactions/Ledger';

const EMPTY_ROWS: readonly TransactionPayload[] = [];

/**
 * `/transactions` — Umsätze (plan 08, phase 5): every account's rows by default, as a
 * statement is read — by day — narrowed by account, category and search, in the month the
 * top bar shows.
 *
 * Everything is derived during render from the household's one copy of the rows. Nothing
 * here is a second copy, which is what lets a category set by hand drop a row out of an
 * active filter the moment it stops matching.
 */
export function TransactionsPage() {
  const { t } = useTranslation();
  const household = useHousehold();
  const {
    accounts,
    rowsByAccount,
    transactions: all,
    categories,
    rules,
    setCategories,
  } = household;
  const { openImport } = useImport();
  // Category and search are read once, on mount: another page may have sent the user here
  // already narrowed (`?a=…&c=uncategorized`). A later change of filter is the user's.
  const [params, setParams] = useSearchParams();
  const [chosen, setChosen] = useState<TransactionFilterState>(() => ({
    ...NO_FILTERS,
    categoryId: params.get(CATEGORY_PARAM) ?? '',
  }));
  // The account is only ever the URL's: the panel's month bars read the same one, and a
  // copy here would keep the old account after a link or the back button.
  const askedAccount = params.get(ACCOUNT_PARAM) ?? '';
  const filters = useMemo<TransactionFilterState>(
    () => ({ ...chosen, accountId: askedAccount }),
    [chosen, askedAccount],
  );
  function changeFilters(next: TransactionFilterState): void {
    setChosen(next);
    if (next.accountId !== filters.accountId) {
      setParams(
        (current) => {
          const copy = new URLSearchParams(current);
          if (next.accountId === '') {
            copy.delete(ACCOUNT_PARAM);
          } else {
            copy.set(ACCOUNT_PARAM, next.accountId);
          }
          return copy;
        },
        { replace: true },
      );
    }
  }
  // The cause, not its sentence: worded at render, so it follows a language switch.
  const [error, setError] = useState<{ readonly cause: unknown } | undefined>(undefined);
  const fail = useCallback((cause: unknown) => {
    setError({ cause });
  }, []);
  const { changeCategory, savingIds } = useCategorize(fail);
  // „Immer so“: the rule offered after the last category set by hand, if there is one.
  const [always, setAlways] = useState<AlwaysOffer | undefined>(undefined);
  const alwaysSeq = useRef(0);

  // An account that is not there (a stale link) means every account.
  const accountId = accounts?.some((account) => account.id === filters.accountId)
    ? filters.accountId
    : '';
  // One account's rows as soon as they arrive; all accounts' once all have.
  const rows =
    accountId === '' ? (all ?? EMPTY_ROWS) : (rowsByAccount.get(accountId) ?? EMPTY_ROWS);

  const months = useMemo(() => monthsOf(rows), [rows]);
  // The URL's month. A month these rows do not have falls back to all of them.
  const monthState = useMonth(months, { defaultTo: 'all' });
  const { month } = monthState;
  // Normalized per loaded list rather than per keystroke — typing is the frequent event.
  const searchable = useMemo(() => searchableOf(rows), [rows]);
  const visible = useMemo(
    () => filterTransactions(searchable, filters, month),
    [searchable, filters, month],
  );
  // The chosen accounts and month, not the view: the number answers "how much is left to
  // do" in what the user is looking at, and search or a category filter do not move it.
  const uncategorized = useMemo(() => uncategorizedRows(rows, { month }).length, [rows, month]);
  // Nothing left of what the filter asks for: done, not a search that found nothing.
  const sorting = filters.categoryId === UNCATEGORIZED;
  const allSorted = sorting && uncategorized === 0 && filters.search.trim() === '';
  const filtering = hasFilters({ ...filters, accountId });

  // Each row's account, said on the row only while more than one account is on screen.
  const accountNames = useMemo(() => {
    if (accountId !== '' || accounts === undefined || accounts.length < 2) {
      return undefined;
    }
    const names = new Map<string, string>();
    for (const account of accounts) {
      for (const row of rowsByAccount.get(account.id) ?? []) {
        names.set(row.id, account.name);
      }
    }
    return names;
  }, [accountId, accounts, rowsByAccount]);

  /**
   * Sets a category by hand, and once it is saved offers the rule that would set it every
   * time — unless there is none worth offering (`alwaysRuleFor`). A refused save offers
   * nothing: the row did not change.
   */
  function categorize(transactionId: string, categoryId: string | null): void {
    const row = rows.find((candidate) => candidate.id === transactionId);
    const rule = row === undefined ? undefined : alwaysRuleFor(row, categoryId, rules);
    void changeCategory(transactionId, categoryId).then((saved) => {
      if (saved && rule !== undefined) {
        alwaysSeq.current += 1;
        setAlways({ key: alwaysSeq.current, rule });
      }
    });
  }

  function createAndAssign(transactionId: string, name: string): void {
    createCategory(name)
      .then((created) => {
        setCategories((current) =>
          [...current, created].sort((a, b) => a.name.localeCompare(b.name)),
        );
        categorize(transactionId, created.id);
      })
      .catch(fail);
  }

  const loading =
    accounts === undefined ||
    (accountId === '' ? all === undefined : !rowsByAccount.has(accountId));

  return (
    <>
      <Stack spacing={3}>
        <TopBar
          title={t('common.pages.transactions')}
          month={
            rows.length > 0 ? { state: monthState, available: months, allowAll: true } : undefined
          }
        />

        {household.error !== undefined && (
          <Alert severity="error">{describeFailure(t, household.error.cause)}</Alert>
        )}
        {error !== undefined && <Alert severity="error">{describeFailure(t, error.cause)}</Alert>}

        {accounts?.length === 0 ? (
          <EmptyState
            message={t('common.accounts.none')}
            hint={t('common.accounts.noneHint')}
            action={
              <Button
                variant="contained"
                size="small"
                onClick={() => {
                  openImport({ newAccount: true });
                }}
              >
                {t('common.accounts.add')}
              </Button>
            }
          />
        ) : loading ? (
          // After a failed load nothing is on its way; the alert has said so.
          household.error === undefined && <DelayedSkeleton rows={6} label={t('common.loading')} />
        ) : rows.length === 0 ? (
          <EmptyState
            message={t('transactions.noTransactions')}
            hint={t('transactions.noTransactionsHint')}
            action={
              <Button
                variant="contained"
                size="small"
                onClick={() => {
                  openImport();
                }}
              >
                {t('common.import.title')}
              </Button>
            }
          />
        ) : (
          <Stack spacing={2}>
            <FilterBar
              filters={{ ...filters, accountId }}
              categories={categories}
              accounts={accounts ?? []}
              uncategorized={uncategorized}
              onChange={changeFilters}
            />
            {visible.length === 0 ? (
              <EmptyState
                message={
                  allSorted
                    ? t('overview.allSorted')
                    : !filtering
                      ? t('transactions.noTransactions')
                      : filters.search.trim() === ''
                        ? t('transactions.noMatches')
                        : t('transactions.noMatchesFor', { term: filters.search.trim() })
                }
                action={
                  filtering ? (
                    <Button
                      size="small"
                      variant="outlined"
                      // The last row went with the button that sorted it.
                      ref={takeLostFocus}
                      onClick={() => {
                        changeFilters(NO_FILTERS);
                      }}
                    >
                      {t(allSorted ? 'transactions.showAll' : 'transactions.resetFilters')}
                    </Button>
                  ) : undefined
                }
              />
            ) : (
              // The box takes the stack's own margins, and leaves the ledger its bleed.
              <Box>
                <Ledger
                  transactions={visible}
                  categories={categories}
                  accountNames={accountNames}
                  savingIds={savingIds}
                  sorting={sorting}
                  onCategoryChange={categorize}
                  onCreateCategory={createAndAssign}
                />
              </Box>
            )}
          </Stack>
        )}
      </Stack>

      {always !== undefined && (
        <AlwaysRuleSnackbar key={always.key} offer={always} onError={fail} />
      )}
    </>
  );
}

/** Takes the focus if nothing on the page has it any more. */
function takeLostFocus(element: HTMLElement | null): void {
  if (document.activeElement === document.body) {
    element?.focus();
  }
}
