import ExpandMoreRounded from '@mui/icons-material/ExpandMoreRounded';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import { type SxProps, type Theme } from '@mui/material/styles';
import { type MouseEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { categoryColor } from './categoryColor';

interface PillCategory {
  readonly name: string;
  readonly colorIndex: number;
}

interface CategoryPillProps {
  /** `null` is the uncategorized bucket: no colour, a dashed outline. */
  readonly category: PillCategory | null;
  /** Makes the pill a button with a chevron. */
  readonly onClick?: ((event: MouseEvent<HTMLButtonElement>) => void) | undefined;
  readonly disabled?: boolean;
  /** The button's accessible name; defaults to what it shows. */
  readonly 'aria-label'?: string | undefined;
  /** What stands there without a category; „Ohne Kategorie“ unless said. */
  readonly emptyLabel?: string | undefined;
  readonly title?: string | undefined;
  readonly sx?: SxProps<Theme>;
}

/** A category's colour. Always rendered beside the name, never alone. */
export function CategorySwatch({
  colorIndex,
  size = 10,
}: {
  readonly colorIndex: number;
  readonly size?: number;
}) {
  return (
    <Box
      component="span"
      aria-hidden
      sx={(theme) => ({
        width: `${String(size / 16)}rem`,
        height: `${String(size / 16)}rem`,
        borderRadius: '2px',
        flexShrink: 0,
        backgroundColor: categoryColor(theme, colorIndex),
        forcedColorAdjust: 'none',
      })}
    />
  );
}

/**
 * A category as its colour and its name (DESIGN.md §2.2 — a colour never appears without its
 * name). Clickable variant is a real `button`.
 */
export function CategoryPill({
  category,
  onClick,
  disabled = false,
  'aria-label': ariaLabel,
  emptyLabel,
  title,
  sx,
}: CategoryPillProps) {
  const { t } = useTranslation();
  const content: ReactNode = (
    <>
      {category !== null && <CategorySwatch colorIndex={category.colorIndex} />}
      <Box
        component="span"
        sx={{
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          // A button keeps its one line; a name that is only read may take a second.
          whiteSpace: onClick === undefined ? 'normal' : 'nowrap',
          overflowWrap: 'anywhere',
          hyphens: 'auto',
          minWidth: 0,
          mr: 'auto',
        }}
      >
        {category?.name ?? emptyLabel ?? t('common.uncategorized')}
      </Box>
      {onClick === undefined ? null : <ExpandMoreRounded aria-hidden sx={{ fontSize: '1.2em' }} />}
    </>
  );

  const base: SxProps<Theme> = (theme) => ({
    ...theme.typography.body1,
    display: 'inline-flex',
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 1,
    maxWidth: '100%',
    minHeight: 28,
    px: 1,
    borderRadius: 0.5,
    fontWeight: category === null ? 700 : 400,
    textAlign: 'left',
    ...(category === null
      ? {
          border: '1px dashed',
          borderColor: 'border.strong',
          color: 'text.primary',
        }
      : {}),
  });

  if (onClick === undefined) {
    return (
      <Box component="span" title={title} sx={[base, ...(Array.isArray(sx) ? sx : [sx])]}>
        {content}
      </Box>
    );
  }

  return (
    <ButtonBase
      // Still there for the focus while its save runs: a disabled button would drop it.
      onClick={disabled ? undefined : onClick}
      aria-disabled={disabled || undefined}
      aria-label={ariaLabel}
      title={title}
      aria-haspopup="menu"
      sx={[
        base,
        {
          '&:hover': { backgroundColor: 'primary.soft' },
          '@media (pointer: coarse)': { minHeight: 44 },
        },
        disabled ? { opacity: 0.6 } : {},
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {content}
    </ButtonBase>
  );
}
