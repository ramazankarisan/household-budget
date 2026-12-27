---
date: 2026-12-26
branch: claude/project-thread-t85t8q
topic: 'Register: a new look for the whole web app, without changing what it does'
tags: [plan, apps-web, design]
status: implemented
---

# PLAN: Register redesign

The UI from [plan 08](08-ui-redesign.md) worked, and looked like every other dashboard: a green
primary on warm grey, a serif for the headline, rounded cards in two columns, pills, dots, letter
avatars, tinted icon tiles. The owner asked for the opposite, with no change in behaviour.

## Options

Three directions were drawn as HTML, each with the same October data on all four pages:

|              | A. Kontoblatt              | B. Fahrplan                    | C. Register (chosen)                         |
| ------------ | -------------------------- | ------------------------------ | -------------------------------------------- |
| Idea         | A bank statement on paper  | A timetable: the month as time | An index: a coloured divider per category    |
| Colour       | Almost none                | One signal colour              | The categories are the colour                |
| Main surface | Ruled table, limits in ink | Days across, spending in lanes | Full-width bands that fill as money is spent |

## Decisions

1. **A category is a full-width band** whose width is its budget. It replaces the row of dot, name,
   thin bar and amounts, and the same colour is the tab on a ledger row and the tag in a rule.
2. **One palette for both schemes, printed on in dark ink** (`stock.ink`). It replaces two sets of
   eight. Colours are still stored as an index, so nothing migrates.
3. **The headline is what is left, not what was spent**, since that is the question. What was spent
   and the limit follow in the sentence below it. Same numbers, same booked-only rule (plan 08,
   decision 6).
4. **The trend moves into the panel** and each bar links to its month. It is the same
   `monthlyReport` total. `@mui/x-charts` goes: six boxes in a grid do not need a chart library.
5. **One typeface**, Familjen Grotesk, instead of three.
6. **No maximum width.** Bands run to the window's edge; prose keeps its own measure.

## Departures from plan 08

- The trend no longer draws the budget as a dashed line: in the panel the bars are 40 to 92 px high,
  and only the shown month's limit is loaded. The hero says the limit in words.
- The „near" tone (≥ 85 %) has no colour. The band shows it, and amber is a category now.
  `budgetTone` still tells it apart, as `data-tone`.
- The account chosen on Umsätze is written to `?a=`, which the page so far only read on arrival. The
  month bars need it to show that account's months. The page reads it from there alone, so the
  back button can change it too.
- The „Schneller als der Monat“ chip became the sentence under the headline.
- The „category in use“ warning stands under its category, not under the list.
- Day headings in the ledger are `h2`, not `h3`: nothing stands between them and the page's title.
- „Alle Konten" under the title and „nach Auslastung sortiert" are gone: both described the page
  rather than the money.

## Review

Impeccable's critique was run on the build by two separate reviewers, one looking and one measuring.
Fixed from it: focus rings on the panel, overspend drawn as a block instead of only a word, the today
line kept off the words, the dark panel told apart from the page, error text on bands, placeholder
contrast, dashed tabs for rows without a category, touch targets, snackbars over the panel.

Left, because the fix would change behaviour:

- Saving a limit in edit mode re-sorts the bands at once.
- After a category is picked from the keyboard, focus does not return to the row.
- The rail (720–1023 px) has no way to the accounts or the language.
- A new rule preselects the first category.
