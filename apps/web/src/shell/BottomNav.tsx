import MenuRounded from '@mui/icons-material/MenuRounded';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Drawer from '@mui/material/Drawer';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { LanguageToggle } from '../pages/LanguageToggle';
import { ThemeToggle } from '../pages/ThemeToggle';
import { NavItemLink } from './NavItemLink';
import { type NavItem, useNavItems } from './navItems';

/** An icon over its name; the name may take the height it needs when the text is enlarged. */
const BAR_ITEM = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 0.25,
  minHeight: 60,
  height: '100%',
  boxSizing: 'border-box',
  minWidth: 0,
  borderTop: '3px solid transparent',
  '@media (forced-colors: active)': { borderTopColor: 'Canvas' },
  typography: 'caption',
  // Five names share a phone's width: past that they cannot grow.
  fontSize: 'min(0.875rem, 4.2vw)',
  fontWeight: 600,
  lineHeight: 1.2,
} as const;

/** How many nav items fit on the bar before the rest go into „Mehr“. */
const ON_BAR = 4;

function BarItem({
  item,
  onNavigate,
}: {
  readonly item: NavItem;
  readonly onNavigate?: () => void;
}) {
  return (
    <NavItemLink item={item} {...(onNavigate === undefined ? {} : { onNavigate })}>
      {({ isActive, label, icon, badge }) => (
        <Box
          sx={{
            ...BAR_ITEM,
            color: isActive ? 'text.primary' : 'text.secondary',
            borderTopColor: isActive ? 'text.primary' : 'transparent',
            ...(isActive && {
              '@media (forced-colors: active)': { borderTopColor: 'Highlight' },
            }),
          }}
        >
          <Box component="span" sx={{ position: 'relative', display: 'flex' }}>
            {icon}
            {/* On the icon's shoulder: beside the name there is no room for it. */}
            <Box component="span" sx={{ position: 'absolute', left: '70%', bottom: '45%' }}>
              {badge}
            </Box>
          </Box>
          {label}
        </Box>
      )}
    </NavItemLink>
  );
}

/**
 * < 720 px: four items on a bar at the bottom, the preferences in a
 * sheet behind „Mehr“, so nothing the header offers is out of reach on a phone.
 */
export function BottomNav() {
  const { t } = useTranslation();
  const items = useNavItems();
  const [open, setOpen] = useState(false);
  const onBar = items.slice(0, ON_BAR);
  const rest = items.slice(ON_BAR);

  return (
    <>
      <Box
        component="nav"
        aria-label={t('common.navLabel')}
        sx={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: (theme) => theme.zIndex.appBar,
          display: 'grid',
          gridTemplateColumns: `repeat(${String(ON_BAR + 1)}, minmax(0, 1fr))`,
          pb: 'env(safe-area-inset-bottom)',
          backgroundColor: 'background.paper',
          borderTop: '1px solid',
          borderColor: 'divider',
        }}
      >
        {onBar.map((item) => (
          <BarItem key={item.to} item={item} />
        ))}
        <ButtonBase
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => {
            setOpen(true);
          }}
          sx={{ ...BAR_ITEM, color: 'text.secondary' }}
        >
          <MenuRounded fontSize="small" />
          {t('common.nav.more')}
        </ButtonBase>
      </Box>
      <Drawer
        anchor="bottom"
        open={open}
        onClose={() => {
          setOpen(false);
        }}
        slotProps={{
          paper: { 'aria-labelledby': 'more-title', sx: { borderRadius: '8px 8px 0 0', p: 2.5 } },
        }}
      >
        <Stack spacing={2}>
          <Typography variant="h2" id="more-title">
            {t('common.nav.more')}
          </Typography>
          {rest.map((item) => (
            <BarItem
              key={item.to}
              item={item}
              onNavigate={() => {
                setOpen(false);
              }}
            />
          ))}
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <LanguageToggle />
            <Box sx={{ flexGrow: 1 }} />
            <ThemeToggle />
          </Stack>
        </Stack>
      </Drawer>
    </>
  );
}
