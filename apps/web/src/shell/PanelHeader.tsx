import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';

import { GUTTER } from './layout';
import { MonthBars } from './MonthBars';
import { PANEL } from './panel';

/**
 * < 1024 px, where no sidebar holds them: the months across the top of the two pages that
 * show one. On a phone it also carries the app's name, on every page.
 */
export function PanelHeader({ named }: { readonly named: boolean }) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const months = pathname === '/' || pathname === '/transactions';
  if (!named && !months) {
    return null;
  }
  return (
    <Box sx={[PANEL, { px: GUTTER, py: 1.75 }]}>
      {named && (
        <Typography component="p" variant="h6" sx={{ mb: months ? 1.25 : 0 }}>
          {t('common.appTitle')}
        </Typography>
      )}
      {months && <MonthBars barHeight={40} />}
    </Box>
  );
}
