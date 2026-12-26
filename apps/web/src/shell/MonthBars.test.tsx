import { type TransactionPayload } from '@household-budget/core';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router';
import { describe, expect, it } from 'vitest';

import { type Household, HouseholdContext, useHousehold } from '../household/context';
import { MonthBars } from './MonthBars';

/** de-DE puts U+00A0 between the amount and the €. */
const plain = (text: string | null | undefined): string => (text ?? '').replaceAll('\u00a0', ' ');

function spend(id: string, bookingDate: string, amountCents: number): TransactionPayload {
  return {
    id,
    bookingDate,
    valueDate: bookingDate,
    bookingText: null,
    purpose: null,
    bankCategory: null,
    counterpartyName: 'REWE',
    counterpartyIban: null,
    amountCents,
    currency: 'EUR',
    status: 'booked',
    categoryId: null,
    categoryLockedAt: null,
  };
}

/** June to September 2025 with an empty July and August, and one row from long before. */
const ROWS = [
  spend('t-1', '2014-03-03', -5000),
  spend('t-2', '2025-06-12', -205000),
  spend('t-3', '2025-09-02', -193802),
];

function Where() {
  const { pathname, search } = useLocation();
  return <output aria-label="where">{`${pathname}${search}`}</output>;
}

function Loaded({ rows }: { readonly rows: readonly TransactionPayload[] }) {
  const household: Household = {
    ...useHousehold(),
    transactions: rows,
    rowsByAccount: new Map([['acc-1', rows.filter((row) => row.id === 't-3')]]),
  };
  return (
    <HouseholdContext value={household}>
      <MonthBars />
      <Where />
    </HouseholdContext>
  );
}

function show(at: string, rows: readonly TransactionPayload[] = ROWS): void {
  render(
    <MemoryRouter initialEntries={[at]}>
      <Loaded rows={rows} />
    </MemoryRouter>,
  );
}

const bars = () => screen.getByRole('figure', { name: 'Verlauf' });
const links = () =>
  within(bars())
    .getAllByRole('link')
    .map((link) => plain(link.getAttribute('aria-label')));
const link = (name: RegExp) => within(bars()).getByRole('link', { name });
const where = () => screen.getByRole('status', { name: 'where' }).textContent;

describe('MonthBars', () => {
  it('names each month with what it spent, and links only the months that have rows', () => {
    show('/');

    expect(links()).toEqual(['Juni 2025: 2.050,00 €', 'September 2025: 1.938,02 €']);
    // The empty months keep their place, as gaps.
    expect(bars()).toHaveTextContent(/Apr.*Mai.*Jun.*Jul.*Aug.*Sep/u);
  });

  it('averages the months that have spending', () => {
    show('/');

    // (2.050,00 + 1.938,02) / 2: an empty month is a gap, not a zero to average in.
    expect(plain(bars().textContent)).toContain('1.994,01 €');
  });

  it('marks the month Überblick falls back to', () => {
    show('/');
    expect(link(/^September/u)).toHaveAttribute('aria-current', 'true');
  });

  it('marks no month on Umsätze until one is chosen, and keeps the filters beside it', () => {
    show('/transactions?c=uncategorized');
    expect(link(/^September/u)).not.toHaveAttribute('aria-current');

    fireEvent.click(link(/^Juni/u));

    expect(where()).toBe('/transactions?c=uncategorized&m=2025-06');
    expect(link(/^Juni/u)).toHaveAttribute('aria-current', 'true');
  });

  it('shows the months of the one account Umsätze is narrowed to', () => {
    show('/transactions?a=acc-1');

    expect(links()).toEqual(['September 2025: 1.938,02 €']);
  });

  it('leads to Überblick from a page that shows no month', () => {
    show('/rules');

    fireEvent.click(link(/^Juni/u));

    expect(where()).toBe('/?m=2025-06');
  });

  it('moves back to a month older than the ones it shows', () => {
    show('/?m=2014-03');

    expect(links()).toEqual(['März 2014: 50,00 €']);
  });

  it('is not there before there is anything to show', () => {
    show('/', []);

    expect(screen.queryByRole('figure')).toBeNull();
  });
});
