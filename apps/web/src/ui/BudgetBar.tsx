import { type CategoryReport } from '@household-budget/core';
import Box from '@mui/material/Box';

import { budgetTone, SHOWN_AT_MOST, usedShare } from '../trend';

interface BudgetBarProps {
  readonly entry: CategoryReport;
  /** The bar's accessible name — the sentence that says what it shows. */
  readonly label: string;
  /** From `limitPosition`, for the whole list. */
  readonly limitAt?: number;
  /** How much of the month is gone, 0 to 1; marked on the bar while the month runs. */
  readonly elapsed?: number | undefined;
  /** The mark's name, given to one bar of a list. */
  readonly today?: string | undefined;
}

/** How much of the limit `cents` covers. A limit of 0 has no scale; anything spent fills it. */
function share(cents: number, limit: number): number {
  if (limit === 0) {
    return cents > 0 ? 100 : 0;
  }
  return Math.min(Math.max(cents, 0) / limit, 1) * 100;
}

/**
 * Forced colours take every ground away, and a bar is nothing else. These come back in the
 * system's own colours; the figures beside the bar say the same in words.
 */
const forced = (color: string) =>
  ({
    '@media (forced-colors: active)': { forcedColorAdjust: 'none', backgroundColor: color },
  }) as const;

const percent = (value: number): string => `${String(value)}%`;

/**
 * One category against its limit (DESIGN.md §5): the track is the limit, booked is solid ink,
 * vorgemerkt is hatched after it — shown, never merged into the booked part. An overspend
 * sticks out past the track's end, in red, at the same scale.
 *
 * Renders nothing for a category without a limit: a bar against nothing is a claim.
 */
export function BudgetBar({ entry, label, limitAt = 100, elapsed, today }: BudgetBarProps) {
  const limit = entry.budgetCents;
  if (limit === null) {
    return null;
  }
  const booked = share(entry.bookedCents, limit);
  const spent = share(entry.bookedCents + entry.pendingCents, limit);
  const used = usedShare(entry);
  const over = (Math.min(used, SHOWN_AT_MOST) - 1) * limitAt;

  return (
    <Box
      role="img"
      aria-label={label}
      data-tone={budgetTone(entry)}
      sx={{ position: 'relative', height: 10 }}
    >
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          width: percent(limitAt),
          borderRadius: '2px',
          overflow: 'hidden',
          backgroundColor: 'bar.track',
          // Where the limit ends has to be seen on the panel's ground.
          outline: '1px solid',
          outlineColor: 'border.strong',
          outlineOffset: '-1px',
          '@media (forced-colors: active)': { border: '1px solid CanvasText', outline: 'none' },
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            width: percent(booked),
            backgroundColor: 'text.primary',
            ...forced('CanvasText'),
          }}
        />
        {spent > booked && (
          <Box
            data-testid="pending-segment"
            sx={(theme) => ({
              position: 'absolute',
              inset: 0,
              left: percent(booked),
              width: percent(spent - booked),
              background: `repeating-linear-gradient(135deg, ${theme.palette.text.primary} 0 2px, transparent 2px 5px)`,
              '@media (forced-colors: active)': {
                forcedColorAdjust: 'none',
                background:
                  'repeating-linear-gradient(135deg, CanvasText 0 2px, transparent 2px 5px)',
              },
            })}
          />
        )}
      </Box>
      {over > 0 && (
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            left: `calc(${percent(limitAt)} + 2px)`,
            right: 'auto',
            // A few cents over is still over, and has to be seen.
            minWidth: 6,
            width: `calc(${percent(over)} - 2px)`,
            borderRadius: '2px',
            backgroundColor: 'status.over.main',
            ...forced('Highlight'),
            // Torn off rather than ended: there is more than the row can show.
            ...(used > SHOWN_AT_MOST && {
              clipPath: 'polygon(0 0, 100% 0, calc(100% - 6px) 50%, 100% 100%, 0 100%)',
            }),
          }}
        />
      )}
      {elapsed !== undefined && (
        <Box
          sx={{
            position: 'absolute',
            top: -5,
            bottom: -5,
            left: percent(elapsed * limitAt),
            width: 2,
            ml: '-1px',
            backgroundColor: 'text.primary',
            ...forced('CanvasText'),
            // Cut free of the bar it crosses, which is the same ink.
            boxShadow: (theme) => `0 0 0 1.5px ${theme.palette.background.paper}`,
          }}
        >
          {today !== undefined && (
            <Box
              component="span"
              sx={{
                position: 'absolute',
                bottom: '100%',
                left: '50%',
                transform: 'translateX(-50%)',
                typography: 'caption',
                lineHeight: 1.3,
              }}
            >
              {today}
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
}
