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
  readonly title?: string | undefined;
  readonly sx?: SxProps<Theme>;
}

/** A chip of a category's stock. Always rendered beside the name, never alone. */
export function CategorySwatch({
  colorIndex,
  size = 14,
}: {
  readonly colorIndex: number;
  readonly size?: number;
}) {
  return (
    <Box
      component="span"
      aria-hidden
      sx={(theme) => ({
        width: size,
        height: size,
        borderRadius: 0.5,
        flexShrink: 0,
        backgroundColor: categoryColor(theme, colorIndex),
      })}
    />
  );
}

/**
 * A category as a label cut from its own stock: the name, printed on the colour (DESIGN.md
 * §2.2 — a colour never appears without its name). Clickable variant is a real `button`.
 */
export function CategoryPill({
  category,
  onClick,
  disabled = false,
  'aria-label': ariaLabel,
  title,
  sx,
}: CategoryPillProps) {
  const { t } = useTranslation();
  const content: ReactNode = (
    <>
      <Box
        component="span"
        sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}
      >
        {category?.name ?? t('common.uncategorized')}
      </Box>
      {onClick === undefined ? null : <ExpandMoreRounded aria-hidden sx={{ fontSize: '1.2em' }} />}
    </>
  );

  const base: SxProps<Theme> = (theme) => ({
    ...theme.typography.body2,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 0.5,
    maxWidth: '100%',
    minHeight: 28,
    px: 1,
    borderRadius: 0.5,
    fontWeight: 600,
    textAlign: 'left',
    whiteSpace: 'nowrap',
    ...(category === null
      ? {
          border: '1px dashed',
          borderColor: 'border.strong',
          color: 'text.primary',
        }
      : {
          color: 'stock.ink',
          backgroundColor: categoryColor(theme, category.colorIndex),
        }),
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
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      title={title}
      aria-haspopup="menu"
      sx={[
        base,
        { '&:hover': { textDecoration: 'underline', textUnderlineOffset: '0.2em' } },
        disabled ? { opacity: 0.6 } : {},
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {content}
    </ButtonBase>
  );
}
