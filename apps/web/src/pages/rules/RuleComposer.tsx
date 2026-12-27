import {
  type CategoryPayload,
  parseRuleInput,
  type RuleInputError,
  type RulePayload,
  type TransactionPayload,
} from '@household-budget/core';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { createRule } from '../../api/client';
import { previewRule } from '../../rulePreview';
import { describeRulePreview, describeRuleErrors } from '../../locales/sentences';
import { type RuleCondition, RuleSentenceEditor } from '../../ui/RuleSentence';
import { PANEL } from '../../ui/panel';
import { ruleErrorsOf } from './ruleErrors';

interface RuleComposerProps {
  readonly categories: readonly CategoryPayload[];
  readonly rules: readonly RulePayload[];
  readonly transactions: readonly TransactionPayload[];
  /** `uncategorized`: rows without a category the new rule matches — what applying it would sort. */
  readonly onCreated: (uncategorized: number) => void;
  readonly onError: (cause: unknown) => void;
}

/**
 * A new rule, written as the sentence it will be read as, with what it would reach
 * counted while it is typed. No priority to type: it is appended (plan 08, decision 8),
 * and the preview says which place that is.
 */
export function RuleComposer({
  categories,
  rules,
  transactions,
  onCreated,
  onError,
}: RuleComposerProps) {
  const { t } = useTranslation();
  const first = categories[0]?.id ?? '';
  const [draft, setDraft] = useState<RuleCondition>({
    field: 'counterpartyName',
    operator: 'contains',
    value: '',
    categoryId: first,
  });
  // Core's errors, not their sentences; worded at render.
  const [errors, setErrors] = useState<readonly RuleInputError[]>([]);
  // A category deleted while it was chosen, or none chosen before the list arrived.
  const current = categories.some((category) => category.id === draft.categoryId)
    ? draft
    : { ...draft, categoryId: first };
  const preview = previewRule(current, transactions, rules);

  function submit(): void {
    // The parser the API runs, so the common mistake never leaves the browser.
    const parsed = parseRuleInput({ ...current, active: true });
    if (!parsed.ok) {
      setErrors(parsed.errors);
      return;
    }
    setErrors([]);
    const { priority: _default, ...appended } = parsed.rule;
    createRule(appended)
      .then(() => {
        setDraft({ ...current, value: '' });
        onCreated(preview.uncategorized);
      })
      .catch((cause: unknown) => {
        const refused = ruleErrorsOf(cause);
        if (refused.length > 0) {
          setErrors(refused);
          return;
        }
        onError(cause);
      });
  }

  const neverWins = preview.matches > 0 && preview.claimedEarlier === preview.matches;

  return (
    <Box component="section" aria-label={t('rules.newRule')}>
      <Typography variant="h2" component="h2" sx={{ pb: 1.5 }}>
        {t('rules.newRule')}
      </Typography>
      <Stack
        component="form"
        spacing={2}
        sx={{ ...PANEL, py: 2.5 }}
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        {categories.length === 0 ? (
          <Typography variant="body2" color="textSecondary">
            {t('rules.needsCategory')}
          </Typography>
        ) : (
          <>
            <RuleSentenceEditor
              rule={current}
              categories={categories}
              onChange={setDraft}
              marks={describeRuleErrors(t, errors)}
            />
            {/* Counts for an empty keyword are noise: "0 passen" before anything is typed. */}
            <Typography variant="body2" color="textSecondary" role="status">
              {/* An appended rule that never gets a row is worth more than a clause among the counts. */}
              {neverWins && (
                <Box
                  component="span"
                  sx={{ display: 'block', color: 'text.primary', fontWeight: 600 }}
                >
                  {t('rulePreview.neverWins')}
                </Box>
              )}
              {current.value.trim() === ''
                ? t('rules.previewHint')
                : `${describeRulePreview(t, preview)} · ${t('rules.willBeRule', { position: rules.length + 1 })}`}
            </Typography>
          </>
        )}
        <Button
          type="submit"
          variant="contained"
          disabled={categories.length === 0}
          sx={{ alignSelf: 'flex-start' }}
        >
          {t('rules.addRule')}
        </Button>
      </Stack>
    </Box>
  );
}
