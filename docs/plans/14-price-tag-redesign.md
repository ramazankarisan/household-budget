---
date: 2026-12-27
branch: claude/project-thread-t85t8q
topic: 'Price tag: a second look for the whole web app, without changing what it does'
tags: [plan, apps-web, design]
status: implemented
---

# PLAN: Price tag redesign

[Register](13-register-redesign.md) spent its colour on telling categories apart, gave the best
part of the screen to a plum sidebar, and was hard on the eyes in both schemes. The owner was not
happy with it: the colours, light and dark mode, and usability. No behaviour changes here either.

## Who it is for

One person, mostly on a laptop, who opens the app to see what is left this month and to sort what
an import brought in ([PRODUCT.md](../../PRODUCT.md)).

## Options

Three directions were drawn as HTML with the same data, in light and dark:

|           | A. Price tag (chosen)                    | B. Transfer slip               | C. Clear sky             |
| --------- | ---------------------------------------- | ------------------------------ | ------------------------ |
| Idea      | A supermarket shelf label                | A German bank transfer form    | The month as a clear sky |
| Colour    | One yellow for "look here", red for over | Salmon form, blue for your own | Sky blue, one orange     |
| The month | A price: large euros, raised cents       | A filled-in form               | A headline over a chart  |

## Decisions

1. **Colour has three jobs.** Yellow is "look here" (the month's answer, what is unsorted), red is
   over the budget, ink is spent. A category's colour is a 10 px swatch beside its name.
2. **What is left is set like a price** (`ui/PriceTag.tsx`), for the month and for each category.
   Everything else is an ordinary amount.
3. **The navigation moves to one bar on top**, with the month and the import. The accounts, which
   the sidebar listed, move to Importe, where an import needs one.
4. **The month bars stand on Überblick only.** On the other pages the stepper picks the month.
5. **Every bar of a list has one scale.** The limit is at the same place in each row, and moves in
   only as far as the month's furthest overspend needs, up to twice the limit.
6. **Light and dark are two schemes**, each chosen by hand. The tag stays yellow in both.
7. **Breakpoints are in em**, so enlarged text gets the narrower layout instead of a broken one.

## Order

1. Header, theme and Überblick, shown to the owner before anything else is touched.
2. Umsätze, Regeln, Importe, dialogs and menus.
3. Passes over layout, type, colour and wording; critique and fix until nothing serious is left.
4. `DESIGN.md`, README images, screenshots.

## What came out differently

- **A category without a budget and without spending is left out** until budgets are edited. A
  salary's category read „0,00 €“ beside the salary itself.
- **A month without budgets has a plain tag**, and its categories stand by amount. Yellow means
  something is left.
- **In the list of unsorted rows only the row in hand is yellow.** Eighty yellow buttons said
  nothing.
- **An average line in the month bars** was tried and taken out: it crossed the figures.
- **`disabled` became `aria-disabled` or read-only** wherever a control is only busy, because the
  keyboard lost its place on every save.

Three rounds of critique by separate reviewers scored 28, 27 and 29 of 40. The serious findings of
each were fixed. Left for the owner, since they change behaviour: undo after setting a category or
clearing a budget, number keys straight from the category search, a click on „ohne Kategorie“ that
switches the filter off again, Escape to cancel a rule edit, no preselected category for a new rule,
and keeping the edit open when a budget is not a number.
