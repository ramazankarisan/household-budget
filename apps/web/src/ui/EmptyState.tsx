import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { type ReactNode } from 'react';

/** One sentence and at most one way forward (DESIGN.md §7). No illustration. */
export function EmptyState({
  message,
  action,
}: {
  readonly message: string;
  readonly action?: ReactNode;
}) {
  return (
    <Stack spacing={2} sx={{ alignItems: 'flex-start', maxWidth: '34rem', py: 3 }}>
      <Typography variant="h2" component="p">
        {message}
      </Typography>
      {action}
    </Stack>
  );
}
