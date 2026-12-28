import UploadFileRounded from '@mui/icons-material/UploadFileRounded';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { type Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';

import { useHousehold } from '../household/context';
import { LanguageToggle } from '../pages/LanguageToggle';
import { ThemeToggle } from '../pages/ThemeToggle';
import { useImport } from './importContext';
import { GUTTER, PAGE_WIDTH } from './layout';
import { NavItemLink } from './NavItemLink';
import { useNavItems } from './navItems';

/** The pages, by icon and name; the one shown is underlined. */
function HeaderNav() {
  const { t } = useTranslation();
  const items = useNavItems();
  return (
    <Box
      component="nav"
      aria-label={t('common.navLabel')}
      sx={{ gridArea: 'nav', display: 'flex', alignSelf: 'stretch', ml: { md: -1.5, lg: 0 } }}
    >
      {items.map((item) => (
        <NavItemLink key={item.to} item={item}>
          {({ isActive, label, icon, badge }) => (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                height: '100%',
                minHeight: 52,
                boxSizing: 'border-box',
                px: 1.75,
                borderBlock: '4px solid transparent',
                borderBottomColor: isActive ? 'text.primary' : 'transparent',
                // Forced colours paint a transparent border like any other.
                '@media (forced-colors: active)': {
                  borderTopColor: 'Canvas',
                  borderBottomColor: isActive ? 'Highlight' : 'Canvas',
                },
                fontWeight: 600,
                whiteSpace: 'nowrap',
                color: isActive ? 'text.primary' : 'text.secondary',
                '&:hover': { color: 'text.primary' },
              }}
            >
              <Box
                component="span"
                sx={{
                  display: 'flex',
                  // One row gets tight before it gets roomy; the names matter more.
                  '@media (min-width: 45em) and (max-width: 56.24em), (min-width: 75em) and (max-width: 84.99em)':
                    { display: 'none' },
                }}
              >
                {icon}
              </Box>
              {label}
              {badge}
            </Box>
          )}
        </NavItemLink>
      ))}
    </Box>
  );
}

/**
 * The one bar at the top of every page: the app's name, the pages, the month and the import.
 * One row from 1200 px, where it also stays in view; two rows below that; on a phone the
 * pages are in the bar at the bottom instead.
 */
export function AppHeader({
  phone,
  monthSlot,
}: {
  readonly phone: boolean;
  readonly monthSlot: Ref<HTMLDivElement>;
}) {
  const { t } = useTranslation();
  const { openImport } = useImport();
  const { transactions } = useHousehold();
  const { pathname } = useLocation();
  // Two pages show a month. Its row keeps its place while the rows it comes from load.
  const monthRow = (pathname === '/' || pathname === '/transactions') && transactions?.length !== 0;

  return (
    <Box
      component="header"
      sx={{
        backgroundColor: 'background.paper',
        position: { lg: 'sticky' },
        top: 0,
        zIndex: (theme) => theme.zIndex.appBar,
      }}
    >
      <Box
        sx={{
          display: 'grid',
          boxSizing: 'border-box',
          maxWidth: PAGE_WIDTH,
          mx: 'auto',
          px: GUTTER,
          alignItems: 'center',
          columnGap: { xs: 1, lg: 2.5 },
          gridTemplateColumns: phone
            ? 'minmax(0, 1fr) auto'
            : { xs: 'minmax(0, 1fr) auto auto', lg: 'auto minmax(0, 1fr) auto auto auto' },
          gridTemplateAreas: phone
            ? '"name import" "month month"'
            : {
                xs: '"name prefs import" "nav month month"',
                lg: '"name nav month prefs import"',
              },
          '@media (max-width: 19em)': {
            gridTemplateColumns: 'minmax(0, 1fr)',
            gridTemplateAreas: '"name" "import" "month"',
            justifyItems: 'start',
            pt: 1,
          },
          gridTemplateRows: { xs: 'minmax(60px, auto) auto', lg: '68px' },
        }}
      >
        <Typography
          component="span"
          sx={{ gridArea: 'name', fontSize: '1.25rem', fontWeight: 800, whiteSpace: 'nowrap' }}
        >
          {t('common.appTitle')}
        </Typography>
        {!phone && <HeaderNav />}
        {!phone && <Box ref={monthSlot} sx={{ gridArea: 'month', justifySelf: 'end' }} />}
        {!phone && (
          <Box sx={{ gridArea: 'prefs', display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <LanguageToggle />
            <ThemeToggle />
          </Box>
        )}
        <Button
          variant="contained"
          startIcon={<UploadFileRounded />}
          onClick={() => {
            openImport();
          }}
          sx={{ gridArea: 'import' }}
        >
          {t('common.import.open')}
        </Button>
        {/* Below the import on a phone, and after it for the keyboard too. */}
        {phone && (
          <Box
            ref={monthSlot}
            sx={{ gridArea: 'month', minWidth: 0, minHeight: monthRow ? 44 : 0 }}
          />
        )}
      </Box>
    </Box>
  );
}
