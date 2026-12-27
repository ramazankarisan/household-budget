import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { useImport } from './importContext';
import { MonthStepper } from './MonthStepper';
import { type MonthState } from './useMonth';
import { useShortcuts } from './useShortcuts';

interface TopBarProps {
  /** The page's one `h1`. */
  readonly title: string;
  /** Set where the page's own answer is the headline: the title steps back to a label. */
  readonly quiet?: boolean;
  /** Present on pages that show a month; drives the stepper and `[` / `]`. */
  readonly month?:
    | {
        readonly state: MonthState;
        readonly available: readonly string[];
        readonly allowAll: boolean;
      }
    | undefined;
  /** The page's own actions, right of the stepper. */
  readonly actions?: ReactNode;
}

/** On a phone the title and the import button share the first row; the rest goes below. */
const SECOND_ROW = { order: { xs: 1, sm: 0 }, width: { xs: '100%', sm: 'auto' } } as const;

/**
 * The top of every page: title on the left, the month and the page's actions on the right.
 * Rendered by the page — only the page knows its title, its months and its actions — so
 * every page's header is the same component and the same place.
 */
export function TopBar({ title, quiet = false, month, actions }: TopBarProps) {
  const { t } = useTranslation();
  const { openImport } = useImport();
  useShortcuts(
    {
      '[': () => month?.state.step(-1),
      ']': () => month?.state.step(1),
    },
    month !== undefined,
  );

  return (
    <Stack
      component="header"
      direction="row"
      spacing={2}
      useFlexGap
      sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 1 }}
    >
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Typography variant={quiet ? 'h2' : 'h1'} component="h1">
          {title}
        </Typography>
      </Box>
      {month === undefined ? null : (
        <Box sx={SECOND_ROW}>
          <MonthStepper
            month={month.state.month}
            available={month.available}
            allowAll={month.allowAll}
            onChange={month.state.setMonth}
          />
        </Box>
      )}
      {actions === undefined ? null : <Box sx={SECOND_ROW}>{actions}</Box>}
      <Button
        // One filled button a page: where the page brings its own actions, this steps back.
        variant={actions === undefined ? 'contained' : 'outlined'}
        onClick={() => {
          openImport();
        }}
      >
        {t('common.import.open')}
      </Button>
    </Stack>
  );
}
