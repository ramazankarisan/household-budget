import '@fontsource/familjen-grotesk/400.css';
import '@fontsource/familjen-grotesk/500.css';
import '@fontsource/familjen-grotesk/600.css';
import '@fontsource/familjen-grotesk/700.css';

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
  '"Familjen Grotesk"',
  'system-ui',
  '-apple-system',
  '"Segoe UI"',
  'Roboto',
  'sans-serif',
].join(',');

/**
 * DESIGN.md §2.2, in index order. Stored on a category as its index, never as a hex. One set
 * for both schemes: they are card stock, printed on with the same dark ink day and night.
 */
const CATEGORY = [
  '#8FB4F2',
  '#F79F79',
  '#78D2BC',
  '#F3C94F',
  '#F2A0C4',
  '#A9CF6C',
  '#B9A6EE',
  '#D3A87C',
] as const;

/** What is printed on category stock, the same in both schemes. */
const STOCK = { ink: '#221A26', over: '#8C0A15', onOver: '#FFFFFF' } as const;

const light: PaletteOptions = {
  mode: 'light',
  primary: { main: '#4B2247', soft: '#F1E7EF', contrastText: '#FFFFFF' },
  info: { main: '#4B2247' },
  error: { main: '#A3101C', soft: '#FBE8E8' },
  warning: { main: '#7A4A00', soft: '#FDF0D0' },
  success: { main: '#1C6B3C', soft: '#E4F3E6' },
  background: { default: '#FFFFFF', paper: '#FFFFFF', subtle: '#F5F1F5' },
  divider: '#E6E0E6',
  text: { primary: '#221A26', secondary: '#665C6B', disabled: '#8F8694' },
  border: { main: '#E6E0E6', strong: '#8F8694' },
  status: {
    income: { main: '#1C6B3C', soft: '#E4F3E6' },
    over: { main: '#A3101C', soft: '#FBE8E8' },
    pending: { main: '#4D4A7D', soft: '#ECEBF6' },
  },
  panel: { main: '#35172F', text: '#FFFFFF', muted: '#D7C3D2', bar: '#B98AAE', track: '#4A2C44' },
  stock: STOCK,
  category: CATEGORY,
};

const dark: PaletteOptions = {
  mode: 'dark',
  primary: { main: '#F0B7DC', soft: '#3E2539', contrastText: '#2A1326' },
  info: { main: '#F0B7DC' },
  error: { main: '#FF9C93', soft: '#43201F' },
  warning: { main: '#F3C94F', soft: '#3D3116' },
  success: { main: '#7FD39A', soft: '#1D3526' },
  background: { default: '#1C151B', paper: '#271D25', subtle: '#2C212A' },
  divider: '#3A2D38',
  text: { primary: '#F6EFF5', secondary: '#B9ABB7', disabled: '#8B7C88' },
  border: { main: '#3A2D38', strong: '#8B7C88' },
  status: {
    income: { main: '#7FD39A', soft: '#1D3526' },
    over: { main: '#FF9C93', soft: '#43201F' },
    pending: { main: '#B9B5EC', soft: '#2B2940' },
  },
  panel: { main: '#4A2444', text: '#FFFFFF', muted: '#E0CBDB', bar: '#C99ABD', track: '#64395D' },
  stock: STOCK,
  category: CATEGORY,
};

export const theme = createTheme({
  colorSchemes: {
    light: { palette: light },
    dark: { palette: dark },
  },
  shape: {
    borderRadius: 8,
  },
  typography: {
    fontFamily: SANS,
    display: { fontSize: '3.625rem', lineHeight: 1, fontWeight: 700, letterSpacing: '-0.03em' },
    h1: { fontSize: '2.125rem', lineHeight: 1.12, fontWeight: 700, letterSpacing: '-0.02em' },
    h2: { fontSize: '1.1875rem', lineHeight: 1.35, fontWeight: 700 },
    h3: { fontSize: '1rem', lineHeight: 1.4, fontWeight: 700 },
    h6: { fontSize: '1.125rem', lineHeight: 1.4, fontWeight: 700 },
    subtitle1: { fontSize: '1rem', lineHeight: 1.4, fontWeight: 600 },
    body1: { fontSize: '1rem', lineHeight: 1.4 },
    body2: { fontSize: '0.9375rem', lineHeight: 1.4 },
    caption: { fontSize: '0.875rem', lineHeight: 1.35 },
    button: { textTransform: 'none', fontWeight: 600, fontSize: '0.9375rem' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: ({ palette }) => ({
        body: { fontVariantNumeric: 'tabular-nums' },
        '::selection': {
          backgroundColor: palette.primary.main,
          color: palette.primary.contrastText,
        },
        'a:focus-visible': { outline: `2px solid ${palette.primary.main}`, outlineOffset: 2 },
      }),
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { '@media (pointer: coarse)': { minHeight: 40 } },
        // A text button is a link in all but name, and reads as one.
        text: {
          textDecoration: 'underline',
          textDecorationThickness: 1,
          textUnderlineOffset: '0.2em',
          // No box around the words, so they line up with the text above and below them.
          minWidth: 0,
          paddingInline: 0,
          '&:hover': {
            textDecoration: 'underline',
            textDecorationThickness: 2,
            backgroundColor: 'transparent',
          },
        },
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
        sizeSmall: { '@media (pointer: coarse)': { minWidth: 40, minHeight: 40 } },
      },
    },
    // Square-shouldered like everything else here, rather than a pill with a shadowed knob.
    MuiSwitch: {
      styleOverrides: {
        root: {
          width: 36,
          height: 20,
          padding: 0,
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
          color: theme.palette.background.default,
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
        // In the page's column: clear of the phone's bar, the rail and the sidebar's foot.
        anchorOriginBottomLeft: {
          '@media (max-width: 719.95px)': { bottom: 68 },
          '@media (min-width: 720px)': { left: 96 + 32 },
          '@media (min-width: 1024px)': { left: 288 + 32 },
        },
      },
    },
    MuiSnackbarContent: {
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundColor: theme.palette.panel.main,
          color: theme.palette.panel.text,
          // The page's ring is plum, and so is this ground.
          '&& .Mui-focusVisible': { outlineColor: theme.palette.panel.text },
        }),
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
      // Bare words need more room between them than boxes do.
      styleOverrides: { root: { padding: '8px 24px 20px', gap: 12 } },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme }) => ({ backgroundColor: theme.palette.background.default }),
        notchedOutline: ({ theme }) => ({ borderColor: theme.palette.border.strong }),
      },
    },
  },
});
