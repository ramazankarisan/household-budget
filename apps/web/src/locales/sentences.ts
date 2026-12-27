import {
  type ApplySummary,
  type ImportBatchPayload,
  type ImportSummary,
  type BudgetInputError,
  type CategoryPayload,
  type MonthlyReport,
  type RowError,
  type RuleInputError,
} from '@household-budget/core';
import { type TFunction } from 'i18next';

import { ApiError } from '../api/client';
import { formatAmount } from '../format';
import { de } from './de';
import { type Locale } from './messages';

/*
 * Sentences that combine values with words. Functions rather than fragments a page
 * concatenates: zero, loading and unknown codes are different sentences, not the same
 * sentence with a blank in it — and a page assembling the German half is how the English
 * half goes missing. Each takes the caller's `t`, so it speaks whatever language that is.
 */

// ── transactions ──────────────────────────────────────────────────────────────────────

/**
 * How much of the account still has no category, in one chip. "0 ohne Kategorie" is a
 * number to read; "Alle kategorisiert" is an answer.
 */
export function describeUncategorized(t: TFunction, count: number): string {
  return count === 0
    ? t('transactions.allCategorized')
    : t('transactions.uncategorizedCount', { uncategorized: count });
}

// ── import errors ─────────────────────────────────────────────────────────────────────

/** `Zeile 88: Betrag nicht lesbar — Betrag "12,3,4"` */
export function describeRowError(t: TFunction, error: RowError): string {
  const head = `${t('errors.lineLabel')} ${String(error.line)}: ${t(`errors.row.${error.code}`)}`;
  if (error.field === undefined) {
    return head;
  }
  const value = error.value === undefined ? '' : ` "${error.value}"`;
  return `${head} — ${error.field}${value}`;
}

type KnownFileErrorCode = keyof typeof de.errors.file;

function isKnownFileErrorCode(code: string): code is KnownFileErrorCode {
  return Object.hasOwn(de.errors.file, code);
}

/**
 * A file that was rejected whole. Three sources of code: core's own
 * `ImportFileErrorCode`, the upload checks in the API's import controller, and the
 * `CSV_`-prefixed codes csv-parse raises for a structurally broken file. The last set is
 * open-ended, so an unknown one still reaches the user as its code rather than as silence.
 *
 * `Pflichtspalte fehlt: Betrag, Buchungstag`
 */
export function describeFileError(
  t: TFunction,
  code: string,
  columns: readonly string[] = [],
): string {
  const head = isKnownFileErrorCode(code)
    ? t(`errors.file.${code}`)
    : t('errors.unknownFile', { code });
  return columns.length > 0 ? `${head}: ${columns.join(', ')}` : head;
}

/**
 * What an import did, counts of zero left out — "0 wiederhergestellt · 0 fehlerhaft" is
 * four numbers to read for one fact. What was imported is always said, nothing included.
 */
export function describeImportSummary(t: TFunction, summary: ImportSummary): string {
  const parts = [t('common.import.result.imported', { count: summary.imported })];
  if (summary.categorized > 0) {
    parts.push(t('common.import.result.categorized', { count: summary.categorized }));
  }
  if (summary.skipped > 0) {
    parts.push(t('common.import.result.skipped', { count: summary.skipped }));
  }
  if (summary.restored > 0) {
    parts.push(t('common.import.result.restored', { count: summary.restored }));
  }
  if (summary.failedCount > 0) {
    parts.push(t('common.import.result.failed', { count: summary.failedCount }));
  }
  return parts.join(' · ');
}

/** `0 neu · 8 übersprungen`, each count but the first only where it is not zero. */
export function describeImportCounts(t: TFunction, batch: ImportBatchPayload): string {
  const parts = [t('imports.imported', { count: batch.rowsImported })];
  if (batch.rowsSkipped > 0) {
    parts.push(t('imports.skipped', { count: batch.rowsSkipped }));
  }
  if (batch.rowsRestored > 0) {
    parts.push(t('imports.restored', { count: batch.rowsRestored }));
  }
  if (batch.rowsFailed > 0) {
    parts.push(t('imports.failed', { count: batch.rowsFailed }));
  }
  return parts.join(' · ');
}

// ── rules ─────────────────────────────────────────────────────────────────────────────

/** One sentence per rejected field, in the order core reported them. */
export function describeRuleError(t: TFunction, error: RuleInputError): string {
  return t(`errors.rule.${error.code}`);
}

/**
 * One sentence per bad form field, keyed by the field: the first error core reported for
 * it wins. Shared by the rule form and the budget writes, so the two cannot drift.
 */
function markFields<E extends { readonly field: string }>(
  errors: readonly E[],
  describe: (error: E) => string,
): Readonly<Record<string, string>> {
  const marked: Record<string, string> = {};
  for (const error of errors) {
    marked[error.field] ??= describe(error);
  }
  return marked;
}

/** `{ value: 'Suchbegriff fehlt' }` — what a form marks each field with. */
export function describeRuleErrors(
  t: TFunction,
  errors: readonly RuleInputError[],
): Readonly<Record<string, string>> {
  return markFields(errors, (error) => describeRuleError(t, error));
}

/** What points at a category: the three counts a refused delete carries. */
export interface CategoryUse {
  readonly rules: number;
  readonly transactions: number;
  readonly budgets: number;
}

/**
 * The refusal that deleting a category in use earns, with the counts that explain it.
 *
 * An object rather than three positional numbers: the third arrived with budgets, and
 * three adjacent `number` parameters are two transpositions the compiler cannot see.
 */
export function describeCategoryInUse(t: TFunction, use: CategoryUse): string {
  return t('rules.categoryInUse', {
    rules: t('rules.ruleCount', { count: use.rules }),
    transactions: t('rules.rowCount', { count: use.transactions }),
    budgets: t('rules.budgetCount', { count: use.budgets }),
  });
}

/** The counts a `CATEGORY_IN_USE` refusal carries, read defensively: it is JSON. */
export function categoryUseOf(details: Readonly<Record<string, unknown>>): CategoryUse {
  const count = (value: unknown) => (typeof value === 'number' ? value : 0);
  return {
    rules: count(details['rules']),
    transactions: count(details['transactions']),
    budgets: count(details['budgets']),
  };
}

/** The snackbar after a category is deleted, next to the button that brings it back. */
export function describeCategoryDeleted(t: TFunction, name: string): string {
  return t('rules.categoryDeleted', { name });
}

/** The same snackbar for a rule, named by its search term — what the table shows for it. */
export function describeRuleDeleted(t: TFunction, label: string): string {
  return t('rules.ruleDeleted', { label });
}

/**
 * What an apply just did, in one line. The four counts only mean anything together, and a
 * page assembling them is how the German once ended up hard-coded in `RulesPage`.
 */
export function describeApplySummary(t: TFunction, summary: ApplySummary): string {
  const { evaluated, assigned, cleared, locked } = summary;
  const parts = [t('rules.applied.evaluated', { count: evaluated })];
  if (assigned === 0 && cleared === 0) {
    parts.push(t('rules.applied.unchanged'));
  }
  if (assigned > 0) {
    parts.push(t('rules.applied.assigned', { count: assigned }));
  }
  if (cleared > 0) {
    parts.push(t('rules.applied.cleared', { count: cleared }));
  }
  if (locked > 0) {
    parts.push(t('rules.applied.locked', { count: locked }));
  }
  return parts.join(' · ');
}

// ── budgets ───────────────────────────────────────────────────────────────────────────

/** `175,07 € über`. The word is the signal; the colour only repeats it. */
export function describeOverBy(t: TFunction, cents: number): string {
  return `${formatAmount(cents)} ${t('budgets.over')}`;
}

/** `400,00 € übrig`. */
export function describeLeft(t: TFunction, cents: number): string {
  return `${formatAmount(cents)} ${t('budgets.left')}`;
}

/**
 * The remainder a row shows: over, left, or nothing to compare against.
 *
 * `remainingCents` is signed — negative means over — and the sentence is not: "−175,07 €
 * übrig" is a sign error the reader has to undo, which is what decision 5 of plan 04
 * keeps out of the arithmetic and this keeps out of the words.
 */
export function describeRemaining(t: TFunction, remainingCents: number | null): string {
  if (remainingCents === null) {
    return '—';
  }
  return remainingCents < 0 ? describeOverBy(t, -remainingCents) : describeLeft(t, remainingCents);
}

/**
 * A category's bar, said out loud: `Wohnen: 875,07 € von 700,00 €, 175,07 € über`. The
 * spent part is booked and vorgemerkt together — what the limit is measured against.
 */
export function describeBudgetBar(
  t: TFunction,
  name: string,
  entry: {
    readonly bookedCents: number;
    readonly pendingCents: number;
    readonly budgetCents: number | null;
    readonly remainingCents: number | null;
  },
): string {
  return t('overview.barLabel', {
    name,
    spent: formatAmount(entry.bookedCents + entry.pendingCents),
    limit: entry.budgetCents === null ? '—' : formatAmount(entry.budgetCents),
    remaining: describeRemaining(t, entry.remainingCents),
  });
}

/**
 * What a proposed rule would reach: `5 Umsätze passen, 4 davon ohne Kategorie · 1 von
 * Hand gesetzt, unverändert`. The last two parts only when they are not zero — a clause about nothing is noise.
 */
export function describeRulePreview(
  t: TFunction,
  preview: {
    readonly matches: number;
    readonly uncategorized: number;
    readonly locked: number;
    readonly claimedEarlier: number;
  },
): string {
  const parts = [
    t('rulePreview.preview', {
      matches: t('rules.rowCount', { count: preview.matches }),
      uncategorized: preview.uncategorized,
    }),
  ];
  if (preview.locked > 0) {
    parts.push(t('rulePreview.previewLocked', { count: preview.locked }));
  }
  if (preview.claimedEarlier > 0) {
    parts.push(t('rulePreview.previewClaimed', { count: preview.claimedEarlier }));
  }
  return parts.join(' · ');
}

export interface MonthTotalOptions {
  /**
   * The month's limits have not arrived yet. The spending is known — the rows are already
   * loaded — so it is said; what it is measured against is not, so nothing is said about
   * that rather than "kein Budget gesetzt", which would be a claim.
   */
  readonly limitsLoading?: boolean;
  /** The spending already stands above as the price, and is not said twice. */
  readonly priced?: boolean;
}

/**
 * The month's spending in one line: `2.385,74 € von 700,00 € ausgegeben`. What is left of it
 * is the headline above, so it is not said again here.
 *
 * The figure is what is **booked**, across every row including the uncategorized ones, set
 * against the sum of the limits actually set. Pending money is named after it rather than
 * folded in, for the reason the report keeps the two apart: it is a snapshot the next
 * import replaces, and a figure that silently contains it can fall overnight.
 *
 * "No budget set" is a different sentence, not the same sentence with a dash in it.
 */
export function describeMonthTotal(
  t: TFunction,
  report: MonthlyReport,
  { limitsLoading = false, priced = false }: MonthTotalOptions = {},
): string {
  const booked = formatAmount(report.totalBookedCents);
  const spent = t('budgets.monthTotal.spent');
  const parts =
    limitsLoading || report.totalBudgetCents === null
      ? priced
        ? []
        : [`${booked} ${spent}`]
      : [
          `${booked} ${t('budgets.monthTotal.of')} ${formatAmount(report.totalBudgetCents)} ${spent}`,
        ];

  if (!limitsLoading && report.totalBudgetCents === null) {
    parts.push(t('budgets.noBudgets'));
  }
  if (report.totalPendingCents > 0) {
    parts.push(t('overview.pendingNotCounted', { amount: formatAmount(report.totalPendingCents) }));
  }
  return parts.join(' · ');
}

/** Names go in the sentence up to here; past it, how many there are says more. */
const NAMED_OVER = 2;

/**
 * Which categories are over their limit: „Lebensmittel und Gesundheit über dem Budget“. The
 * month can have money left while one of them is over, so the headline alone would mislead.
 */
export function describeVerdict(
  t: TFunction,
  report: MonthlyReport,
  categories: readonly CategoryPayload[],
  locale: Locale,
): string {
  // Furthest over first, as a reader would say it.
  const over = report.categories
    .filter((entry) => entry.isOver)
    .sort((a, b) => (a.remainingCents ?? 0) - (b.remainingCents ?? 0));
  if (over.length === 0) {
    // Over in total while every category keeps its limit: the rest has none, and says so.
    const unbudgeted = report.categories
      .filter((entry) => entry.budgetCents === null)
      .reduce((sum, entry) => sum + entry.bookedCents, 0);
    const totalOver =
      report.totalBudgetCents !== null && report.totalBookedCents > report.totalBudgetCents;
    return totalOver && unbudgeted > 0
      ? t('overview.unbudgeted', { amount: formatAmount(unbudgeted) })
      : t('overview.noneOver');
  }
  if (over.length > NAMED_OVER) {
    return t('overview.countOver', { count: over.length });
  }
  const names = over.map(
    (entry) => categories.find((category) => category.id === entry.categoryId)?.name ?? '—',
  );
  return t('overview.namedOver', { names: new Intl.ListFormat(locale).format(names) });
}

export function describeBudgetError(t: TFunction, error: BudgetInputError): string {
  return t(`errors.budget.${error.code}`);
}

/** `{ amountCents: 'Budget ist zu groß' }` — the shape `describeRuleErrors` returns. */
export function describeBudgetErrors(
  t: TFunction,
  errors: readonly BudgetInputError[],
): Readonly<Record<string, string>> {
  return markFields(errors, (error) => describeBudgetError(t, error));
}

// ── failures ──────────────────────────────────────────────────────────────────────────

type ApiRefusalCode = keyof typeof de.errors.api;

function isApiRefusalCode(code: string): code is ApiRefusalCode {
  return Object.hasOwn(de.errors.api, code);
}

/** The per-field errors a `RULE_INVALID` / `BUDGET_INVALID` refusal carries. */
function fieldErrorsOf<E>(cause: ApiError): readonly E[] {
  const { errors } = cause.details as { errors?: unknown };
  return Array.isArray(errors) ? (errors as E[]) : [];
}

/**
 * Any failed request, in words — the one place a caught `unknown` becomes a sentence.
 *
 * Called at render, not when the failure happens: pages keep the cause in state, so an
 * alert already on screen switches language with everything around it rather than
 * staying half in the old one.
 *
 * Coded refusals get the UI's wording; one this UI has no sentence for still shows its
 * code. A failure with no code — the network, a 500 — shows what the browser or the
 * server said, which is the only detail there is.
 */
export function describeFailure(t: TFunction, cause: unknown): string {
  if (cause instanceof ApiError) {
    switch (cause.code) {
      case 'CATEGORY_IN_USE':
        return describeCategoryInUse(t, categoryUseOf(cause.details));
      case 'RULE_INVALID': {
        const sentences = Object.values(describeRuleErrors(t, fieldErrorsOf(cause)));
        if (sentences.length > 0) {
          return sentences.join(' · ');
        }
        break;
      }
      case 'BUDGET_INVALID': {
        const sentences = Object.values(describeBudgetErrors(t, fieldErrorsOf(cause)));
        if (sentences.length > 0) {
          return sentences.join(' · ');
        }
        break;
      }
    }
    if (isApiRefusalCode(cause.code)) {
      return t(`errors.api.${cause.code}`);
    }
    if (isKnownFileErrorCode(cause.code)) {
      return describeFileError(t, cause.code, cause.columns);
    }
    return t('errors.unknownApi', { code: cause.code });
  }
  const detail = cause instanceof Error ? cause.message : String(cause);
  return t('errors.requestFailed', { detail });
}

/**
 * A failed upload. Every code there is about the file, so an unknown one — csv-parse's
 * list is open-ended — reads as "file not readable (CODE)" rather than a refused request.
 */
export function describeImportFailure(t: TFunction, cause: unknown): string {
  return cause instanceof ApiError
    ? describeFileError(t, cause.code, cause.columns)
    : describeFailure(t, cause);
}
