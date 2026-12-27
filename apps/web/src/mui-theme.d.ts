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

interface OverColor extends StatusColor {
  /** The month's tag once the budget is spent, and what is printed on it. */
  readonly field: string;
  readonly ink: string;
}

interface StatusPalette {
  readonly income: StatusColor;
  readonly over: OverColor;
  readonly pending: StatusColor;
}

interface BorderPalette {
  /** Dividers and card edges — decorative, below 3:1. */
  readonly main: string;
  /** Input outlines — at least 3:1 against the surface. */
  readonly strong: string;
}

/** The label yellow: "look here", and nothing else (DESIGN.md §2.1). */
interface AccentPalette {
  readonly main: string;
  readonly hover: string;
  readonly ink: string;
}

/** What a bar is drawn on, and a bar that is not the one being read. */
interface BarPalette {
  readonly track: string;
  readonly past: string;
  readonly hover: string;
}

declare module '@mui/material/styles' {
  interface Palette {
    status: StatusPalette;
    border: BorderPalette;
    accent: AccentPalette;
    bar: BarPalette;
    /** DESIGN.md §2.2, eight entries, indexed by `CategoryPayload.colorIndex`. */
    category: readonly string[];
  }
  interface PaletteOptions {
    status?: StatusPalette;
    border?: BorderPalette;
    accent?: AccentPalette;
    bar?: BarPalette;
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
    price: React.CSSProperties;
  }
  interface TypographyVariantsOptions {
    price?: React.CSSProperties;
  }
}

declare module '@mui/material/Typography' {
  interface TypographyPropsVariantOverrides {
    price: true;
  }
}
