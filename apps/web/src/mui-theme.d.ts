import '@mui/material/styles';
import '@mui/material/Typography';

/**
 * The palette keys DESIGN.md §2 adds to MUI's, declared once so `sx={{ color:
 * 'status.over.main' }}` and `theme.palette.category[i]` typecheck.
 */

interface StatusColor {
  readonly main: string;
  readonly soft: string;
}

interface StatusPalette {
  readonly income: StatusColor;
  readonly over: StatusColor;
  readonly pending: StatusColor;
}

interface BorderPalette {
  /** Dividers and card edges — decorative, below 3:1. */
  readonly main: string;
  /** Input outlines — at least 3:1 against the surface. */
  readonly strong: string;
}

/** The plum panel that holds navigation and months: DESIGN.md §2.1. */
interface PanelPalette {
  readonly main: string;
  readonly text: string;
  readonly muted: string;
  readonly bar: string;
  readonly track: string;
}

/** What is printed on a category's colour: DESIGN.md §2.2. */
interface StockPalette {
  readonly ink: string;
  readonly over: string;
  readonly onOver: string;
}

declare module '@mui/material/styles' {
  interface Palette {
    status: StatusPalette;
    border: BorderPalette;
    panel: PanelPalette;
    stock: StockPalette;
    /** DESIGN.md §2.2, eight entries, indexed by `CategoryPayload.colorIndex`. */
    category: readonly string[];
  }
  interface PaletteOptions {
    status?: StatusPalette;
    border?: BorderPalette;
    panel?: PanelPalette;
    stock?: StockPalette;
    category?: readonly string[];
  }
  interface PaletteColor {
    soft?: string;
  }
  interface SimplePaletteColorOptions {
    soft?: string;
  }
  interface TypeBackground {
    subtle: string;
  }
  interface TypographyVariants {
    display: React.CSSProperties;
  }
  interface TypographyVariantsOptions {
    display?: React.CSSProperties;
  }
}

declare module '@mui/material/Typography' {
  interface TypographyPropsVariantOverrides {
    display: true;
  }
}
