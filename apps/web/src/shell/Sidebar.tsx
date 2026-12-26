import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { LanguageToggle } from '../pages/LanguageToggle';
import { ThemeToggle } from '../pages/ThemeToggle';
import { MonthBars } from './MonthBars';
import { NavItemLink } from './NavItemLink';
import { useNavItems } from './navItems';
import { PAGE_TAB_RING, PANEL } from './panel';

/** ≥ 1024 px: name, nav, the months, whatever is in `extra`, and the preferences. */
export function Sidebar({ extra }: { readonly extra?: ReactNode }) {
  const { t } = useTranslation();
  const items = useNavItems();

  return (
    <Box
      component="nav"
      aria-label={t('common.navLabel')}
      sx={[
        PANEL,
        PAGE_TAB_RING,
        {
          width: 288,
          flexShrink: 0,
          boxSizing: 'border-box',
          position: 'sticky',
          top: 0,
          height: '100vh',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          px: 3.5,
          py: 3,
        },
      ]}
    >
      <Typography component="span" variant="h6">
        {t('common.appTitle')}
      </Typography>
      {/* The chosen page is a register tab: it runs to the panel's edge, into the page. */}
      <Box sx={{ mt: 2.5, mb: 5, ml: -2, mr: -3.5 }}>
        {items.map((item) => (
          <NavItemLink key={item.to} item={item}>
            {({ isActive, label, count }) => (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  height: 44,
                  pl: 2,
                  pr: 3.5,
                  borderRadius: '8px 0 0 8px',
                  typography: 'h6',
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? 'text.primary' : 'panel.muted',
                  backgroundColor: isActive ? 'background.default' : 'transparent',
                  '&:hover': isActive ? {} : { color: 'panel.text' },
                }}
              >
                <span>{label}</span>
                {count > 0 && <span aria-hidden>{count}</span>}
              </Box>
            )}
          </NavItemLink>
        ))}
      </Box>
      <MonthBars />
      <Box sx={{ flexGrow: 1, minHeight: 32 }} />
      {extra}
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', pt: 2 }}>
        <LanguageToggle />
        <Box sx={{ mr: -1 }}>
          <ThemeToggle />
        </Box>
      </Stack>
    </Box>
  );
}
