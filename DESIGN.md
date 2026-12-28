# DESIGN.md

The design rules for `apps/web`. Read before building or changing any UI. The look is called
**Price tag**: the month's answer is set like the price on a shelf label. Why it is this and what
it replaced is in [plan 14](docs/plans/14-price-tag-redesign.md). This file is the rulebook.

Rules are written as **MUST** (a reviewer blocks on it), **SHOULD** (deviate only with a reason
in the PR), and **AVOID**.

---

## 1. Principles

1. **Answer first.** Every page opens with the answer to its question — "how is this month
   going", "what still needs sorting" — as a sentence or a large number, then the detail.
2. **Numbers are the interface.** Amounts are the most-read thing in the app. They get the best
   typography, the most consistent alignment, and never wrap.
3. **Colour has three jobs.** Yellow is "look here": what is left, and what still needs sorting.
   Red is over budget and errors, never ordinary spending. Ink is everything else. A category's
   colour is a small swatch beside its name.
4. **Honest about uncertainty.** Vorgemerkt is shown, labelled and never silently summed. Data
   still loading is shown as loading, not as zero or empty.
5. **Fast hands.** The frequent tasks — sorting transactions, stepping months, searching — work
   from the keyboard.
6. **No furniture.** White panels on a grey page hold what belongs together, and hairlines part
   their rows. No icon tiles, avatars, decorative charts, or panels inside panels.
7. **Local and quiet.** No external fonts, CDNs, analytics or remote images. Everything ships in
   the bundle.

---

## 2. Tokens

All colours, sizes and radii come from the theme (`apps/web/src/theme.ts`). Pages MUST NOT
contain hex, `rgb()` or pixel font sizes; they use palette paths (`text.secondary`,
`status.over.main`) and theme spacing.

### 2.1 Colour — semantic roles

| Role                         | Light                 | Dark                  | Use                                                  |
| ---------------------------- | --------------------- | --------------------- | ---------------------------------------------------- |
| `background.default`         | `#E4E7E9`             | `#141618`             | The page                                             |
| `background.paper`           | `#FFFFFF`             | `#262B30`             | Header, panels, dialogs, inputs                      |
| `background.subtle`          | `#F1F3F4`             | `#2F353B`             | A rule being dragged; menus in the dark              |
| `divider`                    | `#CBD0D4`             | `#3A4147`             | Hairlines (decorative, below 3:1)                    |
| `border.strong`              | `#777E84`             | `#7B848C`             | Input and button outlines, key hints (≥ 3:1)         |
| `text.primary`               | `#16181B`             | `#F3F4F5`             | Body, amounts, spent on a bar                        |
| `text.secondary`             | `#596067`             | `#A5ADB4`             | Purpose, captions, figures behind a price            |
| `primary`                    | `#16181B`             | `#F3F4F5`             | Filled buttons, focus, the line under the page shown |
| `primary.soft`               | `#DFE3E6`             | `#454D54`             | Hover and the chosen one of a pair                   |
| `accent.main` / `.ink`       | `#FFDB00` / `#16181B` | `#F2CF00` / `#16181B` | The month's tag and what still needs sorting         |
| `status.income`              | `#17693A`             | `#7BD497`             | Positive amounts (money in)                          |
| `status.over`                | `#C2102F`             | `#FF8390`             | Over budget, errors                                  |
| `status.over.field` / `.ink` | `#C2102F` / `#FFFFFF` | `#C4283F` / `#FFFFFF` | The month's tag once it is over                      |
| `status.pending`             | `#596067`             | `#A5ADB4`             | The word „vorgemerkt"                                |
| `bar.track` / `.past`        | `#CCD2D7` / `#7A8288` | `#4B545C` / `#626B73` | What is left of a limit; the months not shown        |

- Text MUST meet WCAG 2.2 AA on what it stands on: 4.5:1 for body, 3:1 for large text
  (≥ 18.66 px bold / 24 px) and for non-text UI (focus ring, input borders).
- Yellow MUST NOT mean anything but "look here", and MUST NOT be text. Where every row would carry
  it, as in the list of unsorted rows, only the row under the pointer or the focus does.
- A month without budgets has nothing left over to say, so its tag is `background.paper`.
- The two schemes are each chosen by hand. The tag stays yellow in both.
- Set a colour through `sx` or as `color="textSecondary"`. MUI's `Typography` ignores
  `color="text.secondary"` without a word.
- Forced colours take grounds away. Anything drawn only with a ground (bars, swatches, the line
  under the page shown) MUST bring its own under `@media (forced-colors: active)`.

### 2.2 Colour — categories

Every category has one colour from this fixed palette, assigned in creation order and changeable
by the user. Stored as the index (`0`–`7`), never as a hex. One set for both schemes.

| #   | Name   | Colour    |
| --- | ------ | --------- |
| 0   | Blue   | `#5B8DD6` |
| 1   | Orange | `#E08A4F` |
| 2   | Aqua   | `#3FA796` |
| 3   | Yellow | `#C9A227` |
| 4   | Pink   | `#D676A6` |
| 5   | Green  | `#84AB45` |
| 6   | Violet | `#9A7FD1` |
| 7   | Brown  | `#A9745B` |

- A category colour MUST always appear **with the category name**, as a swatch of 10 to 12 px.
  Never as a band, a tab, a tint or a bar. Only the colour picker shows it alone, larger and
  outlined.
- Category colours MUST NOT be used for status.
- „Ohne Kategorie" has no palette colour. Where it can be set, it is a button „Kategorie wählen".

### 2.3 Typography

Two cuts of one family, bundled via `@fontsource` (local means local: no font CDN at runtime):
**Sofia Sans** for everything, with tabular figures, and **Sofia Sans Extra Condensed** 800 for
prices only. Fallback: `system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`.

| Token              | Size     | Weight | Use                                                               |
| ------------------ | -------- | ------ | ----------------------------------------------------------------- |
| `price`            | variable | 800    | `PriceTag` only: the month's tag (up to 196 px) and a row (54 px) |
| `h1`               | 28 px    | 800    | Page title                                                        |
| `h2`               | 20 px    | 800    | Section titles, dialog titles                                     |
| `h3`               | 16 px    | 700    | Titles inside a panel                                             |
| `body1`            | 16 px    | 400    | Default; names and amounts at 600                                 |
| `body2`, `caption` | 14 px    | 400    | What supports the text beside it. Nothing meaningful is smaller   |

- Sizes are in rem and breakpoints in em, so enlarged text gets the narrower layout.
- Amounts, counts, dates and percentages are `tabular-nums` (the theme sets it on `body`; do not
  override it off).
- Amounts MUST NOT wrap (`white-space: nowrap`) and MUST be right-aligned in columns.
- Text is **sentence case** everywhere, including buttons. No capitals, no letter-spaced labels
  above headings.
- Line length for prose (hints, empty states) SHOULD stay under 70 characters.

### 2.4 Space, radius, elevation

- Spacing is a 4 px grid: `0.5 1 1.5 2 3 4 6 8` in theme units (`theme.spacing(1) = 8px`).
- Radius: `8` for panels and the tag, `6` for inputs and buttons, `2` to `4` for swatches and bars.
- Only overlays (menus, dialogs, snackbars) get a shadow; in the dark they get an outline too.
- Row height: 68 px for a budget, 44 px for a transaction, 56 px for a rule. Touch targets ≥ 44 px
  where the pointer is coarse.

### 2.5 Motion

- 120–180 ms, `cubic-bezier(0.2, 0, 0, 1)`. Only MUI's own menu, dialog and button
  transitions are used; nothing decorative animates.
- `prefers-reduced-motion: reduce` MUST turn all of it off.
- Nothing animates on first page load except skeleton shimmer.

---

## 3. Layout

- **App shell.** One header holds the app's name, the pages, the month, language and scheme, and
  „Importieren". One row from 1200 px, where it stays in view; two rows below; under 720 px the
  pages move to a bar at the bottom, and language and scheme behind „Mehr".
- **The page shown is underlined** in ink, in the header as on the bar.
- **Content width.** Up to 1600 px, with a gutter of 40, 24 or 16 px (`GUTTER`, `PAGE_WIDTH` in
  `shell/layout.ts`). Prose keeps its own measure.
- **Überblick** is the tag with the month's largest spending and income under it on the left, the
  budgets with the six months under them on the right; from 720 to 1199 px the tag has the notes
  beside it.
- Columns that must line up share one grid (`subgrid`), not guessed widths.
- **One month for the app.** The selected month lives in the URL (`?m=YYYY-MM`) and every page
  reads it. A page MUST NOT keep its own month state that disagrees with the shell.

---

## 4. Money, dates and data

- Amounts go through `formatAmount` and dates through `formatBookingDate` — never a raw
  `toFixed` or `toLocaleString`. Both stay `de-DE` in both languages (plan 07).
- **Money out is `text.primary`.** Money in is `status.income` with a leading `+`. Red is never
  used for an ordinary negative amount.
- In a report (Überblick, bars), spending is shown as a positive magnitude — the report already
  does this; the UI MUST NOT re-negate it.
- **Vorgemerkt** MUST be visible, labelled with the word „vorgemerkt" (icon + word, or
  word alone), and MUST NOT be summed into a booked total. In bars it is a hatched segment
  after the solid booked segment.
- **Over budget** is colour **and** word **and** accessible name: `status.over`, „über", and the
  bar's `aria-label`. Close to the limit has no colour of its own: the bar is nearly full.
- **A price** (`PriceTag`) is for the one number a tag or a row is about, which is what is left.
  Every other amount is an `AmountText`.
- Loading numbers show a skeleton or `…` with an accessible label — never `0,00 €` and never
  an empty input that invites typing over a stored value.

---

## 5. Components

Build these once and use them everywhere — shared components in `apps/web/src/ui/`, the shell's
in `apps/web/src/shell/`. A page SHOULD NOT restyle an MUI primitive inline when one of these
exists. The last column says where each one lives, or that it is a pattern rather than a
component.

| Component              | Contract                                                                                                                                                | Lives in                           |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| `AppShell`             | Header, bottom bar and the content slot. Owns the global drop target.                                                                                   | `shell/AppShell.tsx`               |
| `MonthStepper`         | `‹ September 2025 ›` with a menu on the label. `[` and `]` step months. Reads/writes `?m=`.                                                             | `shell/MonthStepper.tsx`           |
| `AccountsList`         | The accounts and the way to add one, on Importe.                                                                                                        | `shell/AccountsList.tsx`           |
| `Hero`                 | The month's tag: what is left as a price, then how it came about. Yellow, red once over, plain without budgets.                                         | `pages/overview/Hero.tsx`          |
| `PriceTag`             | Large euros, raised cents, small €. Read out as one amount.                                                                                             | `ui/`                              |
| `BudgetRows`           | One row per category: name, price, bar, spent of limit. The order holds while budgets are edited.                                                       | `pages/overview/BudgetRows.tsx`    |
| `BudgetBar`            | The track is the limit, at the same place in every row; booked solid, vorgemerkt hatched, overspend sticking out in red. Today is one mark, named once. | `ui/`                              |
| `MonthBars`            | The last six months as bars, each a link to its month. Stays put when one is chosen.                                                                    | `pages/overview/MonthBars.tsx`     |
| `Ledger`               | One panel, days with their date said once, columns named at the top. A row without a category asks for one.                                             | `pages/transactions/Ledger.tsx`    |
| `CategoryPill`         | Swatch and name. The clickable variant opens `CategoryMenu`.                                                                                            | `ui/`                              |
| `CategoryMenu`         | Searchable list, "Neue Kategorie…" at the end. Number keys pick once the list has the focus, and are only shown then.                                   | `ui/`                              |
| `RuleSentence`         | „Wenn _Feld_ _Operator_ „Wert“ dann _Kategorie_“ with match count. Editable in place.                                                                   | `ui/`                              |
| `StatusIcon`           | `pending` (schedule), `locked` (lock), `clear` (cross).                                                                                                 | `ui/`                              |
| `EmptyState`           | What is missing, what comes of doing it, one action. No illustrations.                                                                                  | `ui/`                              |
| `DelayedSkeleton`      | Skeleton rows that appear only if loading outlasts a short delay, with an accessible label.                                                             | `ui/`                              |
| `useFocusAfterRemoval` | Acting on a row that then goes: the next row's button takes the focus.                                                                                  | `ui/`                              |
| `PANEL`                | The white ground, its radius and its padding, as `sx`.                                                                                                  | `ui/panel.ts`                      |
| Inline alert           | MUI `Alert`, placed next to the thing that failed, worded by `describeFailure`.                                                                         | pattern — used inline on each page |
| Undo snackbar          | Every destructive action: act immediately, offer „Rückgängig" for 6 s.                                                                                  | pattern — on Regeln and Importe    |
| `DropOverlay`          | Full-window overlay while a file is dragged over the app; asks for the account if more than one.                                                        | `ui/`                              |
| `KeyHint`              | Small `kbd` showing a shortcut next to its action. Hidden where there is no keyboard to hover with.                                                     | `ui/`                              |

- **No emoji as UI.** `⏳ 🔒 ⚠ ✕` are replaced by `@mui/icons-material` Rounded icons at
  `1.125em`, `aria-hidden` when a word next to them already says it, labelled otherwise.
- **Buttons.** Filled ink for the step a view is about, filled yellow for sorting, outlined for the
  rest, plain text for the quietest. Never underlined text as an action. Destructive actions are
  neutral and always undoable. Labels are verbs: „Importieren", „Regel anlegen", not „OK".
- **Icon buttons in a row** (rules): edit and delete always show; the arrows come with hover or
  focus in the place of the count, and always show on touch.
- **While something is saved, a control is `aria-disabled` or read-only, not `disabled`**, which
  would drop the keyboard's place.
- **Inputs.** `outlined`, `size="small"` in toolbars, labels above on forms. Validation messages
  under the field, worded from `locales/`.

---

## 6. Charts

- Choose the form by the question: _spent vs limit per category_ → `BudgetRows`; _change over
  months_ → `MonthBars`; _share of the month_ → a sentence with a percentage, never a pie or donut.
- They are plain elements, not a chart library: each bar is one box in a grid.
- Every chart is a named `figure` with a `figcaption`, and its numbers available as text
  (the accessible name, a `title`, or the rows next to it).
- A chart with no data renders nothing and lets the page's empty state speak.
- Load the `dataviz` skill before writing chart code.

---

## 7. States

| State               | Rule                                                                                               |
| ------------------- | -------------------------------------------------------------------------------------------------- |
| Loading             | < 300 ms: nothing. Then a skeleton in the shape of the content. Spinners only inside buttons.      |
| Empty               | Say what is missing and the one action that fixes it: „Noch keine Umsätze." + „CSV importieren".   |
| Filtered to nothing | Different sentence from empty, plus „Filter zurücksetzen".                                         |
| Error               | Inline, next to its source, worded at render by `describeFailure`. Page-level only for page loads. |
| Success             | Quiet: a snackbar or the changed row. Import results stay visible until dismissed.                 |
| Saving              | Disable only the control being saved, never the page.                                              |

---

## 8. Accessibility

- WCAG 2.2 AA is the floor. Contrast as in §2.1.
- Visible focus on every interactive element: 2 px `primary` outline, 2 px offset. Never
  `outline: none` without a replacement.
- Everything reachable by keyboard in DOM order. Shortcuts are additive, shown with `KeyHint`,
  and never the only way to do something. Single-key shortcuts are off while a text field has
  focus.
- Colour is never the only carrier: over = word, category = name, income = `+`, vorgemerkt =
  word or labelled icon.
- Icon-only buttons MUST have an `aria-label` from `locales/`.
- Landmarks: `nav` for the pages, `main` for content, one `h1` per page.

---

## 9. Words

- All UI text lives in `apps/web/src/locales/{de,en}.ts` (invariant in `apps/web/CLAUDE.md`).
- German uses **Sie**, sentence case, and the bank's own terms: Umsätze, vorgemerkt, Empfänger,
  Verwendungszweck. English mirrors meaning, not word order.
- The app name is localized: „Haushaltsbuch" / "Household budget".
- Numbers in sentences use the formatter: „318,50 € ohne Kategorie", not „318.5".
- Say the thing plainly: „221,11 € übrig". No slogans, no exclamation marks, no arrows or dashes
  standing in for words.
- Error text says what happened and what to do, never a status code or `Failed to fetch`.

---

## 10. Implementation notes

- Fonts: `@fontsource-variable/sofia-sans` and `@fontsource/sofia-sans-extra-condensed` (800),
  imported once in `theme.ts`.
- `theme.ts` uses `createTheme({ colorSchemes: { light: { palette }, dark: { palette } } })` with
  the §2 palette — **not** `cssVariables: true`, which with both schemes defaults the selector to
  `'media'` and ignores the user's stored choice (`mui-mode`). Component overrides live there too:
  the square switch, the snackbar's place, alert grounds, coarse-pointer targets.
- Custom palette keys (`status`, `category`, `accent`, `bar`, `border`) are declared by module
  augmentation in `mui-theme.d.ts` so `sx={{ color: 'status.over.main' }}` typechecks.
- Shared components go in `apps/web/src/ui/`, the app shell (nav, top bar, month stepper,
  shortcuts) in `apps/web/src/shell/`, page-specific pieces in `pages/`.
- A UI change is verified in **both schemes and both languages** and at 390 px, 1024 px and
  1440 px before it is called done.

## 11. Review checklist

- [ ] No hex, rgb or px font sizes in `pages/` or `ui/`
- [ ] Amounts: `AmountText` / `formatAmount`, tabular, right-aligned, no wrap
- [ ] Red only for over budget and errors
- [ ] Yellow only for "look here"; category colour only as a swatch beside its name
- [ ] Vorgemerkt labelled and not summed
- [ ] No emoji; icons labelled or hidden correctly
- [ ] Sentence case; text from `locales/`, both languages present
- [ ] Loading, empty, filtered-empty and error states designed
- [ ] Keyboard path works; focus visible
- [ ] Checked light + dark, DE + EN, 390 / 1024 / 1440 px
