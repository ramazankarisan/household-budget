import Box from '@mui/material/Box';
import { useTranslation } from 'react-i18next';

import { ThemeToggle } from '../pages/ThemeToggle';
import { NavItemLink } from './NavItemLink';
import { useNavItems } from './navItems';
import { PAGE_TAB_RING, PANEL } from './panel';

/** 720–1023 px: the sidebar's nav as an 88 px column, an icon over each name. */
export function NavRail() {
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
          width: 88,
          flexShrink: 0,
          boxSizing: 'border-box',
          position: 'sticky',
          top: 0,
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: 0.5,
          py: 2,
        },
      ]}
    >
      {items.map((item) => (
        <NavItemLink key={item.to} item={item}>
          {({ isActive, label, icon }) => (
            <Box
              sx={{
                width: 80,
                height: 60,
                borderRadius: '8px 0 0 8px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                typography: 'caption',
                fontWeight: isActive ? 700 : 500,
                color: isActive ? 'text.primary' : 'panel.muted',
                backgroundColor: isActive ? 'background.default' : 'transparent',
                '&:hover': isActive ? {} : { color: 'panel.text' },
              }}
            >
              {icon}
              <span>{label}</span>
            </Box>
          )}
        </NavItemLink>
      ))}
      <Box sx={{ flexGrow: 1 }} />
      <Box sx={{ alignSelf: 'center' }}>
        <ThemeToggle />
      </Box>
    </Box>
  );
}
