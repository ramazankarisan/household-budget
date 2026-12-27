import {
  type Announcements,
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  type UniqueIdentifier,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  type CategoryPayload,
  parseRuleInput,
  type RuleInputError,
  type RulePayload,
} from '@household-budget/core';
import ArrowDownwardRounded from '@mui/icons-material/ArrowDownwardRounded';
import ArrowUpwardRounded from '@mui/icons-material/ArrowUpwardRounded';
import DragIndicatorRounded from '@mui/icons-material/DragIndicatorRounded';
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import EditRounded from '@mui/icons-material/EditRounded';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import { type KeyboardEvent, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { updateRule } from '../../api/client';
import { describeRuleErrors } from '../../locales/sentences';
import { displayValue } from '../../ui/displayValue';
import { type RuleCondition, RuleSentence, RuleSentenceEditor } from '../../ui/RuleSentence';
import { LIST_FOCUS, PANEL } from '../../ui/panel';
import { useFocusAfterRemoval } from '../../ui/useFocusAfterRemoval';
import { ruleErrorsOf } from './ruleErrors';

interface RuleListProps {
  /** In the engine's order, which is the order shown: position is priority. */
  readonly rules: readonly RulePayload[];
  readonly categories: readonly CategoryPayload[];
  /** Rows each rule wins now, by id (`ruleWins`). */
  readonly wins: ReadonlyMap<string, number>;
  /** A new order, first to last; the page saves it and puts it back if refused. */
  readonly onMove: (ordered: readonly RulePayload[]) => void;
  readonly onChanged: () => void;
  readonly onDelete: (rule: RulePayload) => void;
  readonly onError: (cause: unknown) => void;
}

/**
 * The rules as sentences, in the order they are tried (plan 08, phase 4). The order is
 * changed by dragging, by the ↑/↓ buttons, or with `Alt+↑`/`Alt+↓` on a focused row — all
 * three the same move, saved through one `PUT /api/rules/order`.
 */
export function RuleList({
  rules,
  categories,
  wins,
  onMove,
  onChanged,
  onDelete,
  onError,
}: RuleListProps) {
  const { t } = useTranslation();
  const [editing, setEditing] = useState<string | undefined>(undefined);
  // The rule whose edit just ended: its pencil takes the focus the form had.
  const [edited, setEdited] = useState<string | undefined>(undefined);
  const [list, keepFocus] = useFocusAfterRemoval<HTMLElement>('[data-row-delete]', rules);
  const moved = useRef(false);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  // A rule moved from its own buttons takes the focus along, and may leave the screen with it.
  useEffect(() => {
    if (moved.current && list.current?.contains(document.activeElement) === true) {
      document.activeElement?.scrollIntoView({ block: 'nearest' });
    }
    moved.current = false;
  }, [list, rules]);

  function move(from: number, to: number): void {
    if (from === to || to < 0 || to >= rules.length) {
      return;
    }
    moved.current = true;
    onMove(arrayMove([...rules], from, to));
  }

  // dnd-kit's own sentences are English and name the rules by id.
  const said = (id: UniqueIdentifier) => {
    const index = rules.findIndex((rule) => rule.id === id);
    const rule = rules[index];
    return { rule: rule === undefined ? '' : displayValue(rule), position: index + 1 };
  };
  const announcements: Announcements = {
    onDragStart: ({ active }) => t('rules.drag.start', said(active.id)),
    onDragOver: ({ active, over }) =>
      over === null
        ? undefined
        : t('rules.drag.over', { ...said(active.id), position: said(over.id).position }),
    onDragEnd: ({ active, over }) =>
      t('rules.drag.end', { ...said(active.id), position: said(over?.id ?? active.id).position }),
    onDragCancel: ({ active }) => t('rules.drag.cancel', said(active.id)),
  };

  function onDragEnd(event: DragEndEvent): void {
    const { active, over } = event;
    if (over === null || active.id === over.id) {
      return;
    }
    move(
      rules.findIndex((rule) => rule.id === active.id),
      rules.findIndex((rule) => rule.id === over.id),
    );
  }

  return (
    <Box
      component="section"
      ref={list}
      tabIndex={-1}
      aria-label={t('rules.rulesTitle')}
      sx={LIST_FOCUS}
    >
      <Stack spacing={0.25} sx={{ pb: 1.5 }}>
        <Typography variant="h2" component="h2">
          {t('rules.orderTitle')}
        </Typography>
        <Typography variant="body2" color="textSecondary">
          {t('rules.orderHint')} {/* No keyboard to press it on. */}
          <Box component="span" sx={{ '@media (hover: none)': { display: 'none' } }}>
            {t('rules.orderKeys')}
          </Box>
        </Typography>
      </Stack>
      {rules.length === 0 ? (
        <Typography color="textSecondary" sx={{ ...PANEL, py: 2 }}>
          {t('rules.noRules')}
        </Typography>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={onDragEnd}
          accessibility={{
            announcements,
            screenReaderInstructions: { draggable: t('rules.drag.how') },
          }}
        >
          <SortableContext
            items={rules.map((rule) => rule.id)}
            strategy={verticalListSortingStrategy}
          >
            <Box
              component="ol"
              aria-label={t('rules.rulesTitle')}
              sx={{ ...PANEL, listStyle: 'none', m: 0, py: 0.5 }}
            >
              {rules.map((rule, index) => (
                <SortableRule
                  key={rule.id}
                  rule={rule}
                  position={index + 1}
                  last={index === rules.length - 1}
                  categories={categories}
                  wins={wins.get(rule.id) ?? 0}
                  editing={editing === rule.id}
                  focusEdit={edited === rule.id}
                  onEdit={() => {
                    setEdited(undefined);
                    setEditing(rule.id);
                  }}
                  onEditDone={(saved) => {
                    setEditing(undefined);
                    setEdited(rule.id);
                    if (saved) {
                      onChanged();
                    }
                  }}
                  onMove={(delta) => {
                    move(index, index + delta);
                  }}
                  onDelete={(button) => {
                    keepFocus(button);
                    onDelete(rule);
                  }}
                  onChanged={onChanged}
                  onError={onError}
                />
              ))}
            </Box>
          </SortableContext>
        </DndContext>
      )}
    </Box>
  );
}

interface SortableRuleProps {
  readonly rule: RulePayload;
  readonly position: number;
  readonly last: boolean;
  readonly categories: readonly CategoryPayload[];
  readonly wins: number;
  readonly editing: boolean;
  readonly focusEdit: boolean;
  readonly onEdit: () => void;
  readonly onEditDone: (saved: boolean) => void;
  readonly onMove: (delta: -1 | 1) => void;
  readonly onDelete: (button: HTMLElement) => void;
  readonly onChanged: () => void;
  readonly onError: (cause: unknown) => void;
}

function SortableRule({
  rule,
  position,
  last,
  categories,
  wins,
  editing,
  focusEdit,
  onEdit,
  onEditDone,
  onMove,
  onDelete,
  onChanged,
  onError,
}: SortableRuleProps) {
  const { t } = useTranslation();
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: rule.id });
  const shown = displayValue(rule);

  function onKeyDown(event: KeyboardEvent): void {
    if (!event.altKey) {
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      onMove(-1);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      onMove(1);
    }
  }

  return (
    <Box
      component="li"
      ref={setNodeRef}
      onKeyDown={onKeyDown}
      sx={{
        transform: CSS.Transform.toString(transform),
        transition,
        position: 'relative',
        zIndex: isDragging ? 1 : 'auto',
        display: 'flex',
        alignItems: { xs: 'flex-start', md: editing ? 'flex-start' : 'center' },
        columnGap: 0.75,
        minHeight: 56,
        py: 1,
        'li + &': { borderTop: '1px solid', borderColor: 'divider' },
        backgroundColor: isDragging ? 'background.subtle' : 'background.paper',
        // The arrows come with the pointer or the focus; always there without a hover.
        '@media (hover: hover)': {
          // They stand where the count does, so the row keeps its width.
          '.rule-moves': { gridArea: '1 / 1', opacity: 0 },
          '.rule-count': { gridArea: '1 / 1' },
          '&:hover, &:focus-within': {
            '.rule-moves': { opacity: 1 },
            // It lies over the arrows, and would take their clicks.
            '.rule-count': { opacity: 0, pointerEvents: 'none' },
          },
        },
        flexWrap: { xs: 'wrap', md: 'nowrap' },
      }}
    >
      <IconButton
        ref={setActivatorNodeRef}
        size="small"
        aria-label={`${t('rules.dragHandle')}: ${shown}`}
        {...attributes}
        {...listeners}
        sx={{ ml: -1, mt: editing ? '5px' : 0, cursor: 'grab', color: 'text.secondary' }}
      >
        <DragIndicatorRounded fontSize="small" />
      </IconButton>
      <Typography
        component="span"
        color="textSecondary"
        // Beside the edit form it stands on the first line's middle, like the words there.
        sx={{
          minWidth: '1.25rem',
          flexShrink: 0,
          textAlign: 'right',
          mr: 1,
          ...(editing && { lineHeight: '40px' }),
        }}
      >
        {position}
      </Typography>

      <Box
        sx={{
          flex: '1 1 0',
          minWidth: 0,
          // Quieter while switched off, and still text that can be read.
          color: rule.active || editing ? 'text.primary' : 'text.secondary',
        }}
      >
        {editing ? (
          <RuleEditor rule={rule} categories={categories} onDone={onEditDone} onError={onError} />
        ) : (
          <RuleSentence rule={rule} categories={categories} />
        )}
      </Box>

      {!editing && (
        <Stack
          direction="row"
          sx={{
            alignItems: 'center',
            justifyContent: 'flex-end',
            // Its own line on a phone, so the sentence keeps the row's width.
            flex: { xs: '1 0 100%', md: '0 0 auto' },
            flexWrap: { xs: 'wrap', md: 'nowrap' },
          }}
        >
          <Box
            sx={{
              display: { xs: 'contents', md: 'grid' },
              minWidth: '6.5rem',
              alignItems: 'center',
              '& .rule-count': { mr: { xs: 'auto', md: 0 }, order: { xs: -1, md: 0 } },
            }}
          >
            <Stack direction="row" className="rule-moves" sx={{ justifySelf: 'end' }}>
              <IconButton
                size="small"
                aria-label={`${t('rules.moveUp')}: ${shown}`}
                aria-disabled={position === 1}
                onClick={() => {
                  onMove(-1);
                }}
              >
                <ArrowUpwardRounded fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                aria-label={`${t('rules.moveDown')}: ${shown}`}
                aria-disabled={last}
                onClick={() => {
                  onMove(1);
                }}
              >
                <ArrowDownwardRounded fontSize="small" />
              </IconButton>
            </Stack>
            <Typography
              variant="body2"
              color="textSecondary"
              className="rule-count"
              sx={{ whiteSpace: 'nowrap', justifySelf: { md: 'end' } }}
            >
              {rule.active ? t('rules.rowCount', { count: wins }) : t('rules.inactive')}
            </Typography>
          </Box>
          <Switch
            size="small"
            checked={rule.active}
            slotProps={{ input: { 'aria-label': `${t('rules.active')}: ${shown}` } }}
            onChange={(event) => {
              updateRule(rule.id, { ...rule, active: event.target.checked })
                .then(onChanged)
                .catch(onError);
            }}
            sx={{ mx: 1.25 }}
          />
          <IconButton
            size="small"
            // eslint-disable-next-line jsx-a11y/no-autofocus -- the edit form just closed; its focus goes back to the button that opened it.
            autoFocus={focusEdit}
            aria-label={`${t('rules.editRule')}: ${shown}`}
            onClick={onEdit}
          >
            <EditRounded fontSize="small" />
          </IconButton>
          <IconButton
            size="small"
            aria-label={`${t('rules.deleteRule')}: ${shown}`}
            data-row-delete
            onClick={(event) => {
              onDelete(event.currentTarget);
            }}
          >
            <DeleteOutlineRounded fontSize="small" />
          </IconButton>
        </Stack>
      )}
    </Box>
  );
}

/** The row's sentence, editable in place. Sends the stored priority: an edit never moves it. */
function RuleEditor({
  rule,
  categories,
  onDone,
  onError,
}: {
  readonly rule: RulePayload;
  readonly categories: readonly CategoryPayload[];
  readonly onDone: (saved: boolean) => void;
  readonly onError: (cause: unknown) => void;
}) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState<RuleCondition>({ ...rule, value: displayValue(rule) });
  const [errors, setErrors] = useState<readonly RuleInputError[]>([]);

  function save(): void {
    const parsed = parseRuleInput({ ...draft, priority: rule.priority, active: rule.active });
    if (!parsed.ok) {
      setErrors(parsed.errors);
      return;
    }
    updateRule(rule.id, parsed.rule)
      .then(() => {
        onDone(true);
      })
      .catch((cause: unknown) => {
        const refused = ruleErrorsOf(cause);
        if (refused.length > 0) {
          setErrors(refused);
          return;
        }
        onError(cause);
      });
  }

  return (
    <Stack
      component="form"
      spacing={1.25}
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <RuleSentenceEditor
        rule={draft}
        categories={categories}
        onChange={setDraft}
        marks={describeRuleErrors(t, errors)}
        autoFocusValue
      />
      <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 1 }}>
        <Button type="submit" variant="contained" size="small">
          {t('rules.saveRule')}
        </Button>
        <Button
          size="small"
          onClick={() => {
            onDone(false);
          }}
        >
          {t('rules.cancel')}
        </Button>
      </Stack>
    </Stack>
  );
}
