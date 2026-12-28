import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { type ReactNode } from 'react';

import { PANEL } from './panel';

/** What is missing, what comes of doing it, and at most one way forward (DESIGN.md §7). No illustration. */
export function EmptyState({
  message,
  hint,
  action,
}: {
  readonly message: string;
  /** What to do about it, or what will stand here once it is done. */
  readonly hint?: string;
  readonly action?: ReactNode;
}) {
  return (
    <Stack spacing={1.5} sx={{ ...PANEL, alignItems: 'flex-start', py: 3 }}>
      <Typography variant="h2" component="p" sx={{ maxWidth: '34rem' }}>
        {message}
      </Typography>
      {hint !== undefined && (
        <Typography color="textSecondary" sx={{ maxWidth: '34rem' }}>
          {hint}
        </Typography>
      )}
      {action}
    </Stack>
  );
}
