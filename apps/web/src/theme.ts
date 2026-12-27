import '@fontsource-variable/sofia-sans/wght.css';
import '@fontsource/sofia-sans-extra-condensed/800.css';

import ExpandMoreRounded from '@mui/icons-material/ExpandMoreRounded';
import { createTheme, type PaletteOptions } from '@mui/material/styles';

/**
 * DESIGN.md §2 as a theme. Every colour a page shows comes from here; `pages/`, `ui/` and
 * `shell/` name palette paths, never hex values.
 *
 * `colorSchemes` without `cssVariables` (plan 08, decision 14): with CSS variables on and
 * both schemes declared, MUI switches schemes by media query and ignores the choice
 * `ThemeToggle` stores in `mui-mode`.
 */

const SANS = [
  '"Sofia Sans Variable"',
  'system-ui',
  '-apple-system',
  '"Segoe UI"',
  'Roboto',
  'sans-serif',
].join(',');

/** Prices only (`ui/PriceTag.tsx`): the numerals of a shelf label. */
const PRICE = ['"Sofia Sans Extra Condensed"', '"Arial Narrow"', 'sans-serif'].join(',');

/**
 * DESIGN.md §2.2, in index order. Stored on a category as its index, never as a hex. Only
 * ever a small swatch beside the category's name, so one set serves both schemes.
 */
const CATEGORY = [
  '#5B8DD6',
  '#E08A4F',
  '#3FA796',
  '#C9A227',
  '#D676A6',
  '#84AB45',
  '#9A7FD1',
  '#A9745B',
] as const;

const INK = '#16181B';

const light: PaletteOptions = {
  mode: 'light',
  // MUI's own 4 % is not to be seen on the grey page.
  action: { hoverOpacity: 0.1, hover: 'rgba(22, 24, 27, 0.08)' },
  primary: { main: INK, dark: '#363C42', soft: '#DFE3E6', contrastText: '#FFFFFF' },
  info: { main: INK },
  error: { main: '#C2102F', soft: '#FBE6E9' },
  warning: { main: '#6B5600', soft: '#FFF4B0' },
  success: { main: '#17693A', soft: '#E0F0E5' },
  background: { default: '#E4E7E9', paper: '#FFFFFF', subtle: '#F1F3F4' },
  divider: '#CBD0D4',
  text: { primary: INK, secondary: '#596067', disabled: '#858C92' },
  border: { main: '#CBD0D4', strong: '#777E84' },
  accent: { main: '#FFDB00', hover: '#F2CF00', ink: INK },
  status: {
    income: { main: '#17693A', soft: '#E0F0E5' },
    over: { main: '#C2102F', soft: '#FBE6E9', field: '#C2102F', ink: '#FFFFFF' },
    pending: { main: '#596067', soft: '#DFE3E6' },
  },
  bar: { track: '#CCD2D7', past: '#7A8288', hover: '#5D656C' },
  category: CATEGORY,
};

const dark: PaletteOptions = {
  mode: 'dark',
  primary: { main: '#F3F4F5', dark: '#D5D9DC', soft: '#454D54', contrastText: INK },
  info: { main: '#F3F4F5' },
  error: { main: '#FF8390', soft: '#4A262C' },
  warning: { main: '#F2CF00', soft: '#3F3A16' },
  success: { main: '#7BD497', soft: '#203B2A' },
  background: { default: '#141618', paper: '#262B30', subtle: '#2F353B' },
  divider: '#3A4147',
  text: { primary: '#F3F4F5', secondary: '#A5ADB4', disabled: '#757D84' },
  border: { main: '#3A4147', strong: '#7B848C' },
  accent: { main: '#F2CF00', hover: '#FFDE2E', ink: INK },
  status: {
    income: { main: '#7BD497', soft: '#203B2A' },
    over: { main: '#FF8390', soft: '#4A262C', field: '#C4283F', ink: '#FFFFFF' },
    pending: { main: '#A5ADB4', soft: '#454D54' },
  },
  bar: { track: '#4B545C', past: '#626B73', hover: '#A5ADB4' },
  category: CATEGORY,
};

export const theme = createTheme({
  // MUI's own widths, in em: with the browser's text enlarged, the narrower layout takes over.
  breakpoints: { unit: 'em', values: { xs: 0, sm: 37.5, md: 56.25, lg: 75, xl: 96 } },
  colorSchemes: {
    light: { palette: light },
    dark: { palette: dark },
  },
  shape: {
    borderRadius: 6,
  },
  typography: {
    fontFamily: SANS,
    price: {
      fontFamily: PRICE,
      fontSize: '4.125rem',
      lineHeight: 0.8,
      fontWeight: 800,
      letterSpacing: '-0.01em',
    },
    h1: {
      fontSize: '1.75rem',
      lineHeight: 1.2,
      fontWeight: 800,
      letterSpacing: '-0.01em',
      textWrap: 'balance',
    },
    h2: { fontSize: '1.25rem', lineHeight: 1.3, fontWeight: 800, textWrap: 'balance' },
    h3: { fontSize: '1rem', lineHeight: 1.4, fontWeight: 700 },
    h6: { fontSize: '1.125rem', lineHeight: 1.4, fontWeight: 700 },
    subtitle1: { fontSize: '1rem', lineHeight: 1.4, fontWeight: 600 },
    body1: { fontSize: '1rem', lineHeight: 1.45 },
    // One size for everything that supports the text beside it.
    body2: { fontSize: '0.875rem', lineHeight: 1.4 },
    caption: { fontSize: '0.875rem', lineHeight: 1.4 },
    button: { textTransform: 'none', fontWeight: 600, fontSize: '1rem', lineHeight: 1.25 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: ({ palette }) => ({
        body: { fontVariantNumeric: 'tabular-nums' },
        p: { textWrap: 'pretty' },
        '::selection': {
          backgroundColor: palette.primary.main,
          color: palette.primary.contrastText,
        },
        // Nothing may come to rest under the header or the phone's bar when it takes focus.
        html: { scrollPaddingTop: 84, scrollPaddingBottom: 84 },
        // The ledger's column heads stay in view with the header.
        // A phone's snackbar covers what stands above the bar.
        '@media (max-width: 44.99em)': {
          'html:has(.MuiSnackbar-root)': { scrollPaddingBottom: 180 },
        },
        '@media (min-width: 75em)': { html: { scrollPaddingTop: 128 } },
        '@media (prefers-reduced-motion: reduce)': {
          '*, *::before, *::after': {
            transitionDuration: '0.01ms !important',
            animationDuration: '0.01ms !important',
            animationIterationCount: '1 !important',
          },
        },
        'a:focus-visible': { outline: `2px solid ${palette.primary.main}`, outlineOffset: 2 },
      }),
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          padding: '8px 16px',
          '@media (pointer: coarse)': { minHeight: 44 },
          // A ground is all that makes these a button, and forced colours take it away.
          '@media (forced-colors: active)': { border: '1px solid ButtonText' },
        },
        sizeSmall: { minHeight: 36, padding: '6px 12px', fontSize: '1rem' },
        outlined: ({ theme }) => ({
          borderColor: theme.palette.border.strong,
          color: theme.palette.text.primary,
        }),
        contained: { fontWeight: 700 },
      },
    },
    MuiButtonBase: {
      styleOverrides: {
        root: ({ theme }) => ({
          '&.Mui-focusVisible': {
            outline: `2px solid ${theme.palette.primary.main}`,
            outlineOffset: 2,
          },
        }),
      },
    },
    MuiPaper: {
      styleOverrides: { root: { backgroundImage: 'none' } },
    },
    MuiDialogTitle: {
      styleOverrides: { root: ({ theme }) => theme.typography.h2 },
    },
    MuiIconButton: {
      styleOverrides: {
        root: ({ theme }) => ({
          color: theme.palette.text.secondary,
          '&:hover': { color: theme.palette.text.primary },
          // At the end of its way an arrow keeps the focus, so it is not `disabled`.
          '&[aria-disabled="true"]': {
            color: theme.palette.text.disabled,
            backgroundColor: 'transparent',
            cursor: 'default',
          },
        }),
        sizeSmall: { '@media (pointer: coarse)': { minWidth: 44, minHeight: 44 } },
      },
    },
    // Square-shouldered like everything else here, rather than a pill with a shadowed knob.
    MuiSwitch: {
      styleOverrides: {
        root: {
          width: 36,
          height: 20,
          padding: 0,
          // The focus ring stands outside the track.
          overflow: 'visible',
          // A finger's height, whatever the track shows.
          '@media (pointer: coarse)': { '& input': { top: -15, height: 44 } },
          '&.MuiSwitch-sizeSmall': { width: 36, height: 20, padding: 0 },
        },
        switchBase: {
          padding: 3,
          '&.MuiSwitch-sizeSmall': { padding: 3 },
          '&&.Mui-checked': { transform: 'translateX(16px)', color: 'inherit' },
          '&.Mui-focusVisible + .MuiSwitch-track': { outline: '2px solid', outlineOffset: 2 },
        },
        thumb: ({ theme }) => ({
          '&&': { width: 14, height: 14 },
          borderRadius: 3,
          boxShadow: 'none',
          color: theme.palette.background.paper,
        }),
        track: ({ theme }) => ({
          borderRadius: 5,
          backgroundColor: theme.palette.border.strong,
          '&&': { opacity: 1 },
          '.Mui-checked.Mui-checked + &&&': {
            opacity: 1,
            backgroundColor: theme.palette.primary.main,
          },
        }),
      },
    },
    MuiSnackbar: {
      styleOverrides: {
        // Clear of the phone's bar.
        anchorOriginBottomLeft: { '@media (max-width: 44.99em)': { bottom: 72 } },
      },
    },
    MuiSnackbarContent: {
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundColor: theme.palette.text.primary,
          color: theme.palette.background.paper,
          // The page's ring is ink, and so is this ground.
          '&& .Mui-focusVisible': { outlineColor: 'currentColor' },
        }),
      },
    },
    MuiSelect: {
      defaultProps: { IconComponent: ExpandMoreRounded },
      // Room for the arrow that grows with the text.
      styleOverrides: { select: { '&&&': { paddingRight: '2.25rem' } } },
    },
    MuiPopover: {
      styleOverrides: {
        paper: ({ theme }) => ({
          // On the dark ground a shadow alone does not part a menu from the panel under it.
          ...(theme.palette.mode === 'dark' && {
            backgroundColor: theme.palette.background.subtle,
            border: `1px solid ${theme.palette.border.strong}`,
          }),
          '@media (forced-colors: active)': { border: '1px solid CanvasText' },
        }),
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: ({ theme, ownerState }) => ({
          color: theme.palette.text.primary,
          // Notes are paper like everything to read; only a verdict brings its own ground.
          backgroundColor: {
            info: theme.palette.background.paper,
            success: theme.palette.success.soft,
            warning: theme.palette.warning.soft,
            error: theme.palette.error.soft,
          }[ownerState.severity ?? 'success'],
        }),
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          '@media (pointer: coarse)': { minHeight: 44 },
          // Inside, or the scrolling list cuts it off.
          '&.Mui-focusVisible': { outlineOffset: -2 },
        },
      },
    },
    MuiInputBase: {
      styleOverrides: {
        input: ({ theme }) => ({
          '&::placeholder': { color: theme.palette.text.secondary, opacity: 1 },
        }),
      },
    },
    MuiDialogActions: {
      styleOverrides: { root: { padding: '8px 24px 20px' } },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundColor: theme.palette.background.paper,
          '@media (pointer: coarse)': { minHeight: 44 },
        }),
        notchedOutline: ({ theme }) => ({ borderColor: theme.palette.border.strong }),
      },
    },
  },
});
