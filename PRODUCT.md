# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

One person who runs a household's money and has their bank's CSV export at hand, in Germany, reading
German (an English switch exists). It is their own bank history, on
their own machine: mostly at a laptop, a phone second. They open it to see what is left this month, and
to sort new transactions after an import.

A second reader, from the README: someone trying the hosted demo to judge the work.

## Product Purpose

Import a bank's CSV, sort every transaction into a category by rules the user writes, and show each
month's spending per category against a limit. Success is knowing what is left this month, and why,
without retyping anything.

## Positioning

Local only. No account, no upload, no bank login: a CSV goes into SQLite on the user's machine. The
sorting is the user's own sentences (_Wenn Empfänger enthält „Bäckerei“ dann Lebensmittel_), not a guess.

## Operating Context

1. Export a CSV from the bank, drop it on any page. Bank and encoding are detected.
2. Rules sort what they know; the rest waits as „Ohne Kategorie“ and is sorted by hand, or by a new rule.
3. Überblick answers the month: what is left, per category and in all, against the day of the month.

## Capabilities and Constraints

- Four pages: Überblick, Umsätze, Regeln, Importe. Import opens as a dialog from all of them.
- Several accounts; budgets are household-wide. Categories have a stored colour index (eight).
- Vorgemerkt (pending) rows are shown but never counted into what was spent, and cannot be sorted yet.
- The month lives in the URL and holds across pages. Shortcuts: `/`, `[`, `]`, `Alt+↑/↓` on rules.
- A category set by hand is locked against rules. An import and a deletion can be undone.
- Amounts and numeric dates are `de-DE` in both languages. Light and dark. From 390 px up.
- Scale: hundreds of rows a month is a lot; years of history; 5 to 15 categories; 10 to 60 rules.

## Brand Commitments

The name in the app is „Haushaltsbuch“. No logo, no brand colour, no required typeface. The voice is
plain, short German, addressed with „Sie“.

## Evidence on Hand

Synthetic data only (`apps/web/src/demo`, `fixtures/`). Real bank data never enters the repository or a
screenshot.

## Product Principles

1. The answer before the detail: what is left, then where it went.
2. A number is exact, or it says that it is not there yet.
3. What the user decided by hand is never overruled.
4. Everything that writes can be undone or says why not.

## Accessibility & Inclusion

WCAG 2.1 AA on every page in both schemes, checked by axe in CI. Colour never carries meaning alone.
