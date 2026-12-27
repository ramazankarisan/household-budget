import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { type ReactNode } from 'react';

import { PANEL } from './panel';

/** One sentence and at most one way forward (DESIGN.md §7). No illustration. */
export function EmptyState({
  message,
  action,
}: {
  readonly message: string;
  readonly action?: ReactNode;
}) {
  return (
    <Stack spacing={2} sx={{ ...PANEL, alignItems: 'flex-start', py: 3 }}>
      <Typography variant="h2" component="p" sx={{ maxWidth: '34rem' }}>
        {message}
      </Typography>
      {action}
    </Stack>
  );
}
