import { CATEGORY_COLOR_COUNT, type CategoryPayload } from '@household-budget/core';
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import ExpandMoreRounded from '@mui/icons-material/ExpandMoreRounded';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import Popover from '@mui/material/Popover';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { type TFunction } from 'i18next';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ApiError, createCategory, deleteCategory, updateCategory } from '../../api/client';
import {
  categoryUseOf,
  type CategoryUse,
  describeCategoryDeleted,
  describeCategoryInUse,
} from '../../locales/sentences';
import { CategorySwatch } from '../../ui/CategoryPill';
import { categoryColor } from '../../ui/categoryColor';
import { LIST_FOCUS, PANEL } from '../../ui/panel';
import { useFocusAfterRemoval } from '../../ui/useFocusAfterRemoval';

/** A sentence still to be worded, in whatever language is current when it renders. */
export type Describe = (t: TFunction) => string;

interface CategoryPanelProps {
  readonly categories: readonly CategoryPayload[];
  /** Rows per category id, for the count beside each name. */
  readonly counts: ReadonlyMap<string, number>;
  readonly onChanged: () => void;
  readonly onError: (cause: unknown) => void;
  readonly onUndoable: (describe: Describe, restore: () => Promise<unknown>) => void;
}

/**
 * Categories are managed beside the rules rather than on a page of their own: a category
 * exists to be pointed at by a rule, and the two are edited in the same sitting. Each has
 * its colour (DESIGN.md §2.2), chosen here from the eight the palette has.
 */
export function CategoryPanel({
  categories,
  counts,
  onChanged,
  onError,
  onUndoable,
}: CategoryPanelProps) {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  // `undefined` = the colour the server would pick next; shown as chosen, sent only if changed.
  const [color, setColor] = useState<number | undefined>(undefined);
  // The counts of the last refused delete; worded at render.
  const [refusal, setRefusal] = useState<
    { readonly id: string; readonly use: CategoryUse } | undefined
  >(undefined);
  const [recolouring, setRecolouring] = useState<
    { readonly anchor: HTMLElement; readonly category: CategoryPayload } | undefined
  >(undefined);
  const [list, keepFocus] = useFocusAfterRemoval<HTMLElement>('[data-row-delete]', categories);
  const nextColor = categories.length % CATEGORY_COLOR_COUNT;

  function add(): void {
    if (name.trim() === '') {
      return;
    }
    createCategory(name)
      .then((created) =>
        color === undefined || color === created.colorIndex
          ? created
          : updateCategory(created.id, { colorIndex: color }),
      )
      .then(() => {
        setName('');
        setColor(undefined);
        setRefusal(undefined);
        onChanged();
      })
      .catch(onError);
  }

  /*
   * Deleting stays one click and immediate; the snackbar offers the way back. Undo is a
   * re-create by name, and that loses nothing: the API refuses to delete a category any
   * rule, budget or live row points at, so the one that went was only ever a name.
   */
  function remove(category: CategoryPayload): void {
    // The refusal is not cleared before the request: a repeat click on a category still
    // in use would drop the warning and put it back (dogfood ISSUE-012).
    deleteCategory(category.id)
      .then(() => {
        setRefusal(undefined);
        onUndoable(
          (tr) => describeCategoryDeleted(tr, category.name),
          () => createCategory(category.name),
        );
        onChanged();
      })
      .catch((cause: unknown) => {
        if (cause instanceof ApiError && cause.code === 'CATEGORY_IN_USE') {
          setRefusal({ id: category.id, use: categoryUseOf(cause.details) });
          return;
        }
        // The counts on screen belong to the last refused category, and would
        // stay up beside an error about another one.
        setRefusal(undefined);
        onError(cause);
      });
  }

  return (
    <Box
      component="section"
      ref={list}
      tabIndex={-1}
      aria-label={t('rules.categoriesTitle')}
      sx={LIST_FOCUS}
    >
      <Typography variant="h2" component="h2" sx={{ pb: 1.5 }}>
        {t('rules.categoriesTitle')}
      </Typography>

      <Box sx={{ ...PANEL, pt: 0.5, pb: 2.5 }}>
        {categories.length === 0 ? (
          <Typography color="textSecondary" sx={{ py: 1.5 }}>
            {t('rules.noCategories')}
          </Typography>
        ) : (
          <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
            {categories.map((category) => (
              <Box
                component="li"
                key={category.id}
                sx={{ '&:not(:first-of-type)': { borderTop: '1px solid', borderColor: 'divider' } }}
              >
                <Stack
                  direction="row"
                  spacing={1}
                  useFlexGap
                  sx={{ alignItems: 'center', minHeight: 48 }}
                >
                  <ButtonBase
                    aria-label={`${t('rules.changeColor')}: ${category.name}`}
                    onClick={(event) => {
                      setRecolouring({ anchor: event.currentTarget, category });
                    }}
                    sx={{ ...SWATCH_BUTTON, width: 40, gap: 0.25, ml: -0.75 }}
                  >
                    <CategorySwatch colorIndex={category.colorIndex} size={12} />
                    <ExpandMoreRounded
                      aria-hidden
                      sx={{ fontSize: '1rem', color: 'text.secondary' }}
                    />
                  </ButtonBase>
                  <Typography
                    sx={{
                      fontWeight: 600,
                      flexGrow: 1,
                      minWidth: 0,
                      overflowWrap: 'anywhere',
                      hyphens: 'auto',
                    }}
                  >
                    {category.name}
                  </Typography>
                  <Typography variant="body2" color="textSecondary" noWrap sx={{ flexShrink: 0 }}>
                    {t('rules.rowCount', { count: counts.get(category.id) ?? 0 })}
                  </Typography>
                  <IconButton
                    size="small"
                    aria-label={`${t('rules.deleteCategory')}: ${category.name}`}
                    data-row-delete
                    onClick={(event) => {
                      keepFocus(event.currentTarget);
                      remove(category);
                    }}
                  >
                    <DeleteOutlineRounded fontSize="small" />
                  </IconButton>
                </Stack>
                {refusal?.id === category.id && (
                  <Alert severity="warning" sx={{ mb: 1.5 }}>
                    {describeCategoryInUse(t, refusal.use)}
                  </Alert>
                )}
              </Box>
            ))}
          </Box>
        )}

        <Stack
          component="form"
          spacing={1.5}
          useFlexGap
          sx={{ pt: 2.5, borderTop: '1px solid', borderColor: 'divider' }}
          onSubmit={(event) => {
            event.preventDefault();
            add();
          }}
        >
          <TextField
            size="small"
            label={t('rules.categoryName')}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
            }}
          />
          {/* Eight colours are a lot to look at for a category nobody is adding. */}
          {name !== '' && (
            <ColorPicker
              label={t('rules.colorLabel')}
              value={color ?? nextColor}
              onChange={setColor}
            />
          )}
          <Button type="submit" variant="outlined" sx={{ alignSelf: 'flex-start' }}>
            {t('rules.addCategory')}
          </Button>
        </Stack>
      </Box>

      <Popover
        open={recolouring !== undefined}
        anchorEl={recolouring?.anchor}
        onClose={() => {
          setRecolouring(undefined);
        }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{ paper: { sx: { p: 1.5 } } }}
      >
        {recolouring !== undefined && (
          <ColorPicker
            label={`${t('rules.changeColor')}: ${recolouring.category.name}`}
            focused
            value={recolouring.category.colorIndex}
            onChange={(colorIndex) => {
              const { category } = recolouring;
              setRecolouring(undefined);
              updateCategory(category.id, { colorIndex }).then(onChanged).catch(onError);
            }}
          />
        )}
      </Popover>
    </Box>
  );
}

/** A colour to press: more room than the swatch it shows. */
const SWATCH_BUTTON = {
  width: 36,
  height: 36,
  flexShrink: 0,
  borderRadius: 1,
  '&:hover': { backgroundColor: 'primary.soft' },
  '@media (pointer: coarse)': { minWidth: 44, height: 44 },
} as const;

function Swatch({
  colorIndex,
  chosen = false,
}: {
  readonly colorIndex: number;
  readonly chosen?: boolean;
}) {
  return (
    <Box
      component="span"
      sx={(theme) => ({
        width: 22,
        height: 22,
        borderRadius: '4px',
        backgroundColor: categoryColor(theme, colorIndex),
        // Some of the eight are light, and here nothing but the colour is there to see.
        outline: '1px solid',
        outlineColor: 'border.strong',
        outlineOffset: '-1px',
        ...(chosen && {
          outline: '2px solid',
          outlineColor: 'text.primary',
          outlineOffset: '2px',
        }),
        '@media (forced-colors: active)': {
          forcedColorAdjust: 'none',
          ...(chosen && { outlineColor: 'Highlight' }),
        },
      })}
    />
  );
}

/** The eight colours as a radio group, each swatch named „Farbe n“ and checked when chosen. */
function ColorPicker({
  label,
  value,
  focused = false,
  onChange,
}: {
  readonly label: string;
  /** Opened on request: the chosen colour takes the focus. */
  readonly focused?: boolean;
  readonly value: number;
  readonly onChange: (colorIndex: number) => void;
}) {
  const { t } = useTranslation();
  return (
    <Stack
      direction="row"
      useFlexGap
      role="radiogroup"
      aria-label={label}
      // One stop for the Tab key; the arrows go from colour to colour, and pick nothing yet.
      onKeyDown={(event) => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
        if (step === undefined) {
          return;
        }
        event.preventDefault();
        const colors = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')];
        const from = colors.findIndex((color) => color === document.activeElement);
        colors[(from + step + colors.length) % colors.length]?.focus();
      }}
      sx={{ flexWrap: 'wrap', mx: '-7px' }}
    >
      {Array.from({ length: CATEGORY_COLOR_COUNT }, (_, index) => (
        <ButtonBase
          key={index}
          role="radio"
          aria-checked={index === value}
          tabIndex={index === value ? 0 : -1}
          // eslint-disable-next-line jsx-a11y/no-autofocus -- only in the popover the user just opened to pick a colour.
          autoFocus={focused && index === value}
          aria-label={t('rules.colorN', { n: index + 1 })}
          onClick={() => {
            onChange(index);
          }}
          sx={SWATCH_BUTTON}
        >
          <Swatch colorIndex={index} chosen={index === value} />
        </ButtonBase>
      ))}
    </Stack>
  );
}
