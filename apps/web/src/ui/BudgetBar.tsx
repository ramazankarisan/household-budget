import { type CategoryReport } from '@household-budget/core';
import Box from '@mui/material/Box';

import { budgetTone } from '../trend';
import { categoryColor } from './categoryColor';

/** The overspend's block stops here, short of the row's name and figures. */
const MAX_OVER = 33;

interface BudgetBarProps {
  readonly entry: CategoryReport;
  readonly colorIndex: number;
  /** The bar's accessible name — the sentence that says what it shows. */
  readonly label: string;
}

/** How much of the band `cents` covers. A limit of 0 has no scale; anything spent fills it. */
function share(cents: number, limit: number): number {
  if (limit === 0) {
    return cents > 0 ? 100 : 0;
  }
  return Math.min(Math.max(cents, 0) / limit, 1) * 100;
}

/**
 * One category against its limit (DESIGN.md §5), as the ground its row is printed on: the
 * row's full width is the limit, booked is solid, vorgemerkt is hatched after it — shown,
 * never merged into the booked part. Past the limit the band is full, and the overspend is a
 * dark red block at its end.
 *
 * Fills the positioned element it stands in. Renders nothing for a category without a
 * limit: a bar against nothing is a claim.
 */
export function BudgetBar({ entry, colorIndex, label }: BudgetBarProps) {
  const limit = entry.budgetCents;
  if (limit === null) {
    return null;
  }
  const booked = share(entry.bookedCents, limit);
  const spent = share(entry.bookedCents + entry.pendingCents, limit);

  const over = Math.min(share(entry.bookedCents + entry.pendingCents - limit, limit), MAX_OVER);

  return (
    <Box
      role="img"
      aria-label={label}
      data-tone={budgetTone(entry)}
      sx={{ position: 'absolute', inset: 0 }}
    >
      <Box
        sx={(theme) => ({
          position: 'absolute',
          inset: 0,
          right: 'auto',
          width: `${String(booked)}%`,
          backgroundColor: categoryColor(theme, colorIndex),
        })}
      />
      {spent > booked && (
        <Box
          data-testid="pending-segment"
          sx={(theme) => ({
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `${String(booked)}%`,
            width: `${String(spent - booked)}%`,
            background: `repeating-linear-gradient(135deg, ${categoryColor(theme, colorIndex)} 0 4px, transparent 4px 8px)`,
          })}
        />
      )}
      {over > 0 && (
        // What went past the limit, measured back from the edge at the band's own scale.
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            left: 'auto',
            width: `${String(over)}%`,
            backgroundColor: 'stock.over',
          }}
        />
      )}
    </Box>
  );
}
