import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { type ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { visuallyHidden } from '../ui/visuallyHidden';
import { useHeaderSlot } from './headerSlot';
import { MonthStepper } from './MonthStepper';
import { type MonthState } from './useMonth';
import { useShortcuts } from './useShortcuts';

interface TopBarProps {
  /** The page's one `h1`. */
  readonly title: string;
  /** Set where the page's own answer is the headline: the title is only read out. */
  readonly quiet?: boolean;
  /** Present on pages that show a month; drives the stepper and `[` / `]`. */
  readonly month?:
    | {
        readonly state: MonthState;
        readonly available: readonly string[];
        readonly allowAll: boolean;
      }
    | undefined;
  /** The page's own actions, right of the title. */
  readonly actions?: ReactNode;
}

/**
 * The top of every page: its title and its actions, and the month it shows, which stands in
 * the app's header. Rendered by the page, since only the page knows the three.
 */
export function TopBar({ title, quiet = false, month, actions }: TopBarProps) {
  const slot = useHeaderSlot();
  useShortcuts(
    {
      '[': () => month?.state.step(-1),
      ']': () => month?.state.step(1),
    },
    month !== undefined,
  );

  const stepper =
    month === undefined ? null : (
      <MonthStepper
        month={month.state.month}
        available={month.available}
        allowAll={month.allowAll}
        onChange={month.state.setMonth}
      />
    );

  return (
    <>
      {slot === null || stepper === null ? stepper : createPortal(stepper, slot)}
      {quiet ? (
        <Box component="h1" sx={visuallyHidden}>
          {title}
        </Box>
      ) : (
        <Stack
          direction="row"
          spacing={2}
          useFlexGap
          sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}
        >
          <Typography variant="h1">{title}</Typography>
          {actions}
        </Stack>
      )}
    </>
  );
}
