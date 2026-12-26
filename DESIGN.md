# DESIGN.md

The design rules for `apps/web`. Read before building or changing any UI. The look is
called **Register**; why it is this and what it replaced is in
[plan 13](docs/plans/13-register-redesign.md). This file is the rulebook.

Rules are written as **MUST** (a reviewer blocks on it), **SHOULD** (deviate only with a reason
in the PR), and **AVOID**.

---

## 1. Principles

1. **Answer first.** Every page opens with the answer to its question — "how is this month
   going", "what still needs sorting" — as a sentence or a large number, then the detail.
2. **Numbers are the interface.** Amounts are the most-read thing in the app. They get the best
   typography, the most consistent alignment, and never wrap.
3. **Colour is the category.** The page is white (or near-black) with dark ink; the only large
   colours on it are categories, and a category is the same colour on every page. Red is for
   _over budget_ and _errors_ — never for ordinary spending.
4. **Honest about uncertainty.** Vorgemerkt is shown, labelled and never silently summed. Data
   still loading is shown as loading, not as zero or empty.
5. **Fast hands.** The frequent tasks — sorting transactions, stepping months, searching — work
   from the keyboard.
6. **No furniture.** No cards, pills, avatars, dots, badges or icon tiles. A section is a
   heading and its content; a list is rows with a hairline or a 3 px gap between them.
7. **Local and quiet.** No external fonts, CDNs, analytics or remote images. Everything ships in
   the bundle.

---

## 2. Tokens

All colours, sizes and radii come from the theme (`apps/web/src/theme.ts`). Pages MUST NOT
contain hex, `rgb()` or pixel font sizes; they use palette paths (`text.secondary`,
`status.over.main`) and theme spacing.

### 2.1 Colour — semantic roles

| Role                     | Light                 | Dark                  | Use                                                   |
| ------------------------ | --------------------- | --------------------- | ----------------------------------------------------- |
| `background.default`     | `#FFFFFF`             | `#1C151B`             | The page                                              |
| `background.paper`       | `#FFFFFF`             | `#271D25`             | Menus, dialogs, the phone's sheet                     |
| `background.subtle`      | `#F5F1F5`             | `#2C212A`             | Rows without a category, the demo strip               |
| `divider`                | `#E6E0E6`             | `#3A2D38`             | Hairlines (decorative, below 3:1)                     |
| `border.strong`          | `#8F8694`             | `#8B7C88`             | Input outlines, dashed tabs (≥ 3:1)                   |
| `text.primary`           | `#221A26`             | `#F6EFF5`             | Body, amounts                                         |
| `text.secondary`         | `#665C6B`             | `#B9ABB7`             | Purpose line, labels, captions, placeholders          |
| `primary`                | `#4B2247`             | `#F0B7DC`             | Buttons, links, focus                                 |
| `panel.main`             | `#35172F`             | `#4A2444`             | The plum panel: sidebar, rail, phone header and bar   |
| `panel.text` / `.muted`  | `#FFFFFF` / `#D7C3D2` | `#FFFFFF` / `#E0CBDB` | On the panel                                          |
| `panel.bar` / `.track`   | `#B98AAE` / `#4A2C44` | `#C99ABD` / `#64395D` | The month bars                                        |
| `status.income`          | `#1C6B3C`             | `#7FD39A`             | Positive amounts (money in)                           |
| `status.over`            | `#A3101C`             | `#FF9C93`             | Over budget on the page, errors                       |
| `status.pending`         | `#4D4A7D`             | `#B9B5EC`             | The word „vorgemerkt" on the page                     |
| `stock.ink`              | `#221A26`             | `#221A26`             | Everything printed on a category colour, both schemes |
| `stock.over` / `.onOver` | `#8C0A15` / `#FFFFFF` | same                  | Over budget on a band                                 |

- Text MUST meet WCAG 2.2 AA on what it stands on: 4.5:1 for body, 3:1 for large text
  (≥ 18.66 px bold / 24 px) and for non-text UI (focus ring, input borders).
- `primary` and `status.*` MUST NOT be text on a category colour: `stock.ink` is, and an error
  message there gets a `background.default` plate.
- Set a colour through `sx` or as `color="textSecondary"`. MUI's `Typography` ignores
  `color="text.secondary"` without a word.

### 2.2 Colour — categories

Every category has one colour from this fixed palette, assigned in creation order and changeable
by the user. Stored as the index (`0`–`7`), never as a hex. One set for both schemes: it is card
stock, printed on with the same dark ink day and night.

| #   | Name   | Colour    |
| --- | ------ | --------- |
| 0   | Blue   | `#8FB4F2` |
| 1   | Orange | `#F79F79` |
| 2   | Aqua   | `#78D2BC` |
| 3   | Yellow | `#F3C94F` |
| 4   | Pink   | `#F2A0C4` |
| 5   | Green  | `#A9CF6C` |
| 6   | Violet | `#B9A6EE` |
| 7   | Brown  | `#D3A87C` |

Run through the `dataviz` skill's `validate_palette.js` (adjacent pairs): CVD ΔE 9.0,
normal-vision ΔE 16.5, both passing. It fails the skill's lightness and chroma bands and sits below
3:1 on white, on purpose: those are limits for thin marks on a page, and these are fields with
text on them (`stock.ink` on every one ≥ 7.5:1). The next rule is what makes that safe.

- A category colour MUST always appear **with the category name**. It is an index for the eye,
  not information on its own.
- Category colours MUST NOT be used for status.
- Its three strengths: full (tab, tag, spent), 34 % into the page (unspent; 75 % in the dark, so
  the same ink stays readable) and 14 % (a ledger row).
- „Ohne Kategorie" has no palette colour: it is a dashed outline.
- Run the palette through the validator before changing any value.

### 2.3 Typography

One family, bundled via `@fontsource` (local means local: no font CDN at runtime): **Familjen
Grotesk**, 400/500/600/700, with tabular figures. Hierarchy is size and weight, nothing else.
Fallback: `system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`.

| Token     | Size  | Weight | Use                                                           |
| --------- | ----- | ------ | ------------------------------------------------------------- |
| `display` | 58 px | 700    | The one answer on Überblick (44 px on a phone)                |
| `h1`      | 34 px | 700    | Page title; the word beside the answer                        |
| `h2`      | 19 px | 700    | Section titles; Überblick's own title, since its answer leads |
| `h3`      | 16 px | 700    | Day headers                                                   |
| `h6`      | 18 px | 700    | Nav, and the names and results on the bands                   |
| `body1`   | 16 px | 400    | Default                                                       |
| `body2`   | 15 px | 400    | Purpose line, hints                                           |
| `caption` | 14 px | 400    | Keys, month labels. Nothing meaningful is smaller.            |

- Amounts, counts, dates and percentages are `tabular-nums` (the theme sets it on `body`; do not
  override it off).
- Amounts MUST NOT wrap (`white-space: nowrap`) and MUST be right-aligned in columns.
- Text is **sentence case** everywhere, including buttons. No capitals, no letter-spaced labels
  above headings.
- Line length for prose (hints, empty states) SHOULD stay under 70 characters.

### 2.4 Space, radius, elevation

- Spacing is a 4 px grid: `0.5 1 1.5 2 3 4 6 8` in theme units (`theme.spacing(1) = 8px`).
- Radius: `8` for inputs, buttons, menus and the panel's tabs; `4` for category tags, swatches and
  bars; `0` for anything that runs to an edge (bands, ledger rows).
- Only overlays (menus, dialogs, snackbars) get a shadow.
- Row height: 62 px for a band (66 px on a phone), 48 px for a ledger row (60 px), 44 px for a line
  in a list. Touch targets ≥ 40 px where the pointer is coarse.

### 2.5 Motion

- 120–180 ms, `cubic-bezier(0.2, 0, 0, 1)`. Only MUI's own menu, dialog and button
  transitions are used; nothing decorative animates.
- `prefers-reduced-motion: reduce` MUST turn all of it off.
- Nothing animates on first page load except skeleton shimmer.

---

## 3. Layout

- **App shell.** ≥ 1024 px: the plum panel, 288 px: name, nav, the last six months, accounts and
  preferences. 720–1023 px: an 88 px rail of labelled icons, and the months across the top of the
  pages that show one. < 720 px: the same strip with the app's name, and a bar at the bottom.
- **The chosen page is a register tab**: page-coloured, running from the panel into the page.
- **Content width.** None: bands and ledger rows run from edge to edge (`BLEED`), and their text
  keeps the page's gutter (`GUTTER`, 32 px, 20 px on a phone; both in `shell/layout.ts`). Prose
  keeps its own measure.
- A `Stack` with `spacing` resets its children's margins, so a bleeding child needs a box around it.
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
  band's
  `aria-label`. Close to the limit has no colour of its own: the band is nearly full, and says so.
- Loading numbers show a skeleton or `…` with an accessible label — never `0,00 €` and never
  an empty input that invites typing over a stored value.

---

## 5. Components

Build these once and use them everywhere — shared components in `apps/web/src/ui/`, the shell's
in `apps/web/src/shell/`. A page SHOULD NOT restyle an MUI primitive inline when one of these
exists. The last column says where each one lives, or that it is a pattern rather than a
component.

| Component         | Contract                                                                                                                                                     | Lives in                           |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------- |
| `AppShell`        | Panel, rail or bottom bar, and the content slot. Owns the global drop target.                                                                                | `shell/AppShell.tsx`               |
| `MonthBars`       | The last six months as bars, each a link to its month. Stays put when one is chosen.                                                                         | `shell/MonthBars.tsx`              |
| `MonthStepper`    | `‹ September 2025 ›` with a menu on the label. `[` and `]` step months. Reads/writes `?m=`.                                                                  | `shell/MonthStepper.tsx`           |
| `AmountText`      | Formats cents, tabular, nowrap; `tone="auto"` colours income.                                                                                                | `ui/`                              |
| `BudgetRows`      | One band per category: name, spent / limit, what is left. Two ticks per band mark today, never a line through the words.                                     | `pages/overview/BudgetRows.tsx`    |
| `BudgetBar`       | The band's ground. Full width = the limit; booked solid, vorgemerkt hatched, overspend a `stock.over` block from the right at the same scale, up to a third. | `ui/`                              |
| `Ledger`          | Rows by day: category tab from the page's edge, name, purpose, amount, on a 14 % tint.                                                                       | `pages/transactions/Ledger.tsx`    |
| `CategoryPill`    | The category's name printed on its colour. The clickable variant opens `CategoryMenu`; the ledger grows it into a tab. Uncategorized = dashed outline.       | `ui/`                              |
| `CategorySwatch`  | A 14 px square of the colour, always beside the name.                                                                                                        | `ui/CategoryPill.tsx`              |
| `CategoryMenu`    | Searchable list, number-key shortcuts, "Neue Kategorie…" at the end.                                                                                         | `ui/`                              |
| `RuleSentence`    | „Wenn _Feld_ _Operator_ „Wert“ dann _Kategorie_“ with match count. Editable in place.                                                                        | `ui/`                              |
| `StatusIcon`      | `pending` (schedule), `locked` (lock), `income` (south-west arrow), `clear` (cross).                                                                         | `ui/`                              |
| `EmptyState`      | One sentence, one primary action. No illustrations.                                                                                                          | `ui/`                              |
| `DelayedSkeleton` | Skeleton rows that appear only if loading outlasts a short delay, with an accessible label.                                                                  | `ui/`                              |
| Inline alert      | MUI `Alert`, placed next to the thing that failed, worded by `describeFailure`.                                                                              | pattern — used inline on each page |
| Undo snackbar     | Every destructive action: act immediately, offer „Rückgängig" for 6 s. Sits in the page's column, never over the panel.                                      | pattern — on Regeln and Importe    |
| `DropOverlay`     | Full-window overlay while a file is dragged over the app; asks for the account if more than one.                                                             | `ui/`                              |
| `KeyHint`         | Small `kbd` showing a shortcut next to its action. Hidden where there is no keyboard to hover with.                                                          | `ui/`                              |

- **No emoji as UI.** `⏳ 🔒 ⚠ ✕` are replaced by `@mui/icons-material` Rounded icons at
  `1.125em`, `aria-hidden` when a word next to them already says it, labelled otherwise.
- **Buttons.** One `contained` primary per view; with page actions beside it, „Importieren" is
  outlined. Lesser actions are underlined text without a box around it. Buttons carry words, not
  icons with words. Destructive actions are neutral and always undoable. Labels are verbs:
  „Importieren", „Regel anlegen", not „OK".
- **Icon buttons in a row** (rules) are quiet until the row is hovered or focused, and always
  visible on touch.
- **Inputs.** `outlined`, `size="small"` in toolbars, labels above on forms. Validation messages
  under the field, worded from `locales/`.
- A list of things to read, transactions, is a ledger: day groups, a coloured tab, name, purpose,
  amount.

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
- Visible focus on every interactive element: 2 px `primary` outline, 2 px offset. On the
  panel the ring is `panel.text`, on its page-coloured tab `text.primary`. Never `outline: none`
  without a replacement.
- Everything reachable by keyboard in DOM order. Shortcuts are additive, shown with `KeyHint`,
  and never the only way to do something. Single-key shortcuts are off while a text field has
  focus.
- Colour is never the only carrier: over = word, category = name, income = `+`, vorgemerkt =
  word or labelled icon.
- Icon-only buttons MUST have an `aria-label` from `locales/`.
- Landmarks: `nav` for the sidebar, `main` for content, one `h1` per page.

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

- Fonts: `@fontsource/familjen-grotesk` (400/500/600/700), imported once in `theme.ts`.
- `theme.ts` uses `createTheme({ colorSchemes: { light: { palette }, dark: { palette } } })` with
  the §2 palette — **not** `cssVariables: true`, which with both schemes defaults the selector to
  `'media'` and ignores the user's stored choice (`mui-mode`). Component overrides live there too:
  underlined text buttons, the square switch, the snackbar's place, coarse-pointer targets.
- Custom palette keys (`status`, `category`, `stock`, `panel`, `border`) are declared by module
  augmentation in `mui-theme.d.ts` so `sx={{ color: 'status.over.main' }}` typechecks.
- Shared components go in `apps/web/src/ui/`, the app shell (nav, top bar, month stepper,
  shortcuts) in `apps/web/src/shell/`, page-specific pieces in `pages/`.
- A UI change is verified in **both schemes and both languages** and at 390 px, 1024 px and
  1440 px before it is called done.

## 11. Review checklist

- [ ] No hex, rgb or px font sizes in `pages/` or `ui/`
- [ ] Amounts: `AmountText` / `formatAmount`, tabular, right-aligned, no wrap
- [ ] Red only for over budget and errors
- [ ] No card, pill, dot, badge or icon tile added; colour is a category
- [ ] Vorgemerkt labelled and not summed
- [ ] No emoji; icons labelled or hidden correctly
- [ ] Sentence case; text from `locales/`, both languages present
- [ ] Loading, empty, filtered-empty and error states designed
- [ ] Keyboard path works; focus visible
- [ ] Checked light + dark, DE + EN, 390 / 1024 / 1440 px
