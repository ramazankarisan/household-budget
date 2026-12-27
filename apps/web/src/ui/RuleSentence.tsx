import {
  type CategoryPayload,
  operatorsForField,
  RULE_FIELDS,
  type RuleField,
  type RuleOperator,
} from '@household-budget/core';
import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

import { CategorySwatch, CategoryPill } from './CategoryPill';
import { displayValue } from './displayValue';

/** The part of a rule a sentence says: everything but its place and its switch. */
export interface RuleCondition {
  readonly field: RuleField;
  readonly operator: RuleOperator;
  readonly value: string;
  readonly categoryId: string;
}

interface RuleSentenceProps {
  readonly rule: RuleCondition;
  readonly categories: readonly CategoryPayload[];
}

/**
 * A rule the way it reads (plan 08, phase 4): „Wenn Empfänger enthält ‚rewe‘ dann Lebensmittel“
 * rather than five table cells. An IBAN is shown upper-case and without quotes.
 */
export function RuleSentence({ rule, categories }: RuleSentenceProps) {
  const { t } = useTranslation();
  const category = categories.find((candidate) => candidate.id === rule.categoryId);
  const iban = rule.field === 'counterpartyIban';

  return (
    <Box
      sx={{
        display: 'grid',
        // Side by side the categories stand in one column, so a list of rules reads down it.
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) 10.5rem' },
        columnGap: 2,
        alignItems: 'baseline',
        minWidth: 0,
      }}
    >
      <Stack
        direction="row"
        spacing={0.625}
        useFlexGap
        sx={{ alignItems: 'baseline', flexWrap: 'wrap', minWidth: 0 }}
      >
        <Typography component="span" color="textSecondary">
          {t('rulePreview.ruleIf')}
        </Typography>
        <Typography component="span">{t(`rules.fields.${rule.field}`)}</Typography>
        <Typography component="span" color="textSecondary">
          {t(`rules.operators.${rule.operator}`)}
        </Typography>
        <Typography component="span" sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>
          {iban ? displayValue(rule) : `„${rule.value}“`}
        </Typography>
      </Stack>
      <Stack
        direction="row"
        sx={{
          alignItems: 'baseline',
          minWidth: 0,
          '@media (max-width: 19em)': { flexWrap: 'wrap' },
        }}
      >
        <Typography component="span" color="textSecondary">
          {t('rulePreview.ruleThen')}
        </Typography>
        {category === undefined ? '—' : <CategoryPill category={category} />}
      </Stack>
    </Box>
  );
}

/** A word and the field it leads to: they go to the next line together. */
const PAIR = {
  display: 'flex',
  gap: 1,
  minWidth: 0,
  maxWidth: '100%',
  // A phone with its text enlarged: the word over a field as wide as the row.
  '@media (max-width: 19em)': {
    flexDirection: 'column',
    gap: 0,
    width: '100%',
    '& .MuiTextField-root': { width: '100%' },
  },
} as const;

interface RuleSentenceEditorProps {
  readonly rule: RuleCondition;
  readonly categories: readonly CategoryPayload[];
  readonly onChange: (rule: RuleCondition) => void;
  /** Per-field messages from core's parser, keyed by field name. */
  readonly marks?: Readonly<Record<string, string>>;
  readonly autoFocusValue?: boolean;
}

/**
 * The same sentence with its parts editable. Only the operators core allows for the field
 * are offered, and switching to IBAN while „enthält“ is chosen moves to one it allows —
 * a form whose only outcome is a rejection is not offered.
 */
export function RuleSentenceEditor({
  rule,
  categories,
  onChange,
  marks = {},
  autoFocusValue = false,
}: RuleSentenceEditorProps) {
  const { t } = useTranslation();

  return (
    <Stack
      direction="row"
      spacing={1}
      useFlexGap
      sx={{ alignItems: 'flex-start', flexWrap: 'wrap' }}
    >
      <Box sx={PAIR}>
        <Typography component="span" color="textSecondary" sx={{ lineHeight: '40px' }}>
          {t('rulePreview.ruleIf')}
        </Typography>
        <TextField
          select
          size="small"
          value={rule.field}
          error={marks['field'] !== undefined}
          helperText={marks['field']}
          slotProps={{ select: { 'aria-label': t('rules.field') } }}
          onChange={(event) => {
            const field = event.target.value as RuleField;
            const allowed = operatorsForField(field);
            onChange({
              ...rule,
              field,
              operator: allowed.includes(rule.operator)
                ? rule.operator
                : (allowed[0] ?? rule.operator),
            });
          }}
        >
          {RULE_FIELDS.map((field) => (
            <MenuItem key={field} value={field}>
              {t(`rules.fields.${field}`)}
            </MenuItem>
          ))}
        </TextField>
      </Box>
      <TextField
        select
        size="small"
        value={rule.operator}
        error={marks['operator'] !== undefined}
        helperText={marks['operator']}
        slotProps={{ select: { 'aria-label': t('rules.operator') } }}
        onChange={(event) => {
          onChange({ ...rule, operator: event.target.value as RuleOperator });
        }}
      >
        {operatorsForField(rule.field).map((operator) => (
          <MenuItem key={operator} value={operator}>
            {t(`rules.operators.${operator}`)}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        size="small"
        value={rule.value}
        // eslint-disable-next-line jsx-a11y/no-autofocus -- set only by the inline edit form the user just opened on a rule; never on page load.
        autoFocus={autoFocusValue}
        error={marks['value'] !== undefined}
        helperText={marks['value']}
        onChange={(event) => {
          onChange({ ...rule, value: event.target.value });
        }}
        slotProps={{
          htmlInput: {
            'aria-label': t('rules.value'),
            placeholder: t('rules.value'),
          },
        }}
        sx={{ width: { xs: '100%', sm: 200 } }}
      />
      <Box sx={{ ...PAIR, flexGrow: { xs: 1, sm: 0 } }}>
        <Typography component="span" color="textSecondary" sx={{ lineHeight: '40px' }}>
          {t('rulePreview.ruleThen')}
        </Typography>
        <TextField
          select
          size="small"
          value={rule.categoryId}
          error={marks['categoryId'] !== undefined}
          helperText={marks['categoryId']}
          slotProps={{ select: { 'aria-label': t('rules.category') } }}
          onChange={(event) => {
            onChange({ ...rule, categoryId: event.target.value });
          }}
          sx={{ minWidth: { xs: 0, sm: 170 }, flexGrow: { xs: 1, sm: 0 } }}
        >
          {categories.map((category) => (
            <MenuItem key={category.id} value={category.id} sx={{ gap: 1 }}>
              <CategorySwatch colorIndex={category.colorIndex} />
              {category.name}
            </MenuItem>
          ))}
        </TextField>
      </Box>
    </Stack>
  );
}
