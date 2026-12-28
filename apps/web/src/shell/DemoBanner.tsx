import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import { useTranslation } from 'react-i18next';

import { GUTTER, PAGE_WIDTH } from './layout';

const REPOSITORY = 'https://github.com/ramazankarisan/household-budget#run-it-locally';

/**
 * What the hosted demo says on every page (plan 12): the data is made up and a reload
 * forgets every change. Rendered only in `--mode demo`; the real app's build drops it.
 */
export function DemoBanner() {
  const { t } = useTranslation();
  return (
    <Box
      component="aside"
      aria-label={t('common.demo.label')}
      sx={{
        boxSizing: 'border-box',
        maxWidth: PAGE_WIDTH,
        mx: 'auto',
        px: GUTTER,
        pt: { sm: 2 },
        // On a phone it closes the page, above the bar.
        pb: { xs: 14, sm: 0 },
        typography: 'body2',
        color: 'text.secondary',
      }}
    >
      <strong>{t('common.demo.label')}:</strong> {t('common.demo.text')}{' '}
      <Link href={REPOSITORY} color="inherit">
        {t('common.demo.link')}
      </Link>
    </Box>
  );
}
