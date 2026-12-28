import { type CategoryReport } from '@household-budget/core';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { limitPosition } from '../../trend';
import { BudgetBar } from '../../ui/BudgetBar';
import { SortCallout } from './SideNotes';

function entry(overrides: Partial<CategoryReport>): CategoryReport {
  const bookedCents = overrides.bookedCents ?? 0;
  const pendingCents = overrides.pendingCents ?? 0;
  const budgetCents = overrides.budgetCents ?? null;
  return {
    categoryId: 'cat-wohnen',
    bookedCents,
    pendingCents,
    budgetCents,
    remainingCents: budgetCents === null ? null : budgetCents - bookedCents - pendingCents,
    isOver: budgetCents !== null && bookedCents + pendingCents > budgetCents,
    transactionCount: 1,
    ...overrides,
  };
}

describe('BudgetBar', () => {
  it('is named by the sentence it shows', () => {
    render(
      <BudgetBar
        entry={entry({ bookedCents: 90000, budgetCents: 100000 })}
        label="Wohnen: 900,00 € von 1.000,00 €, 100,00 € übrig"
      />,
    );

    expect(
      screen.getByRole('img', { name: 'Wohnen: 900,00 € von 1.000,00 €, 100,00 € übrig' }),
    ).toHaveAttribute('data-tone', 'near');
  });

  it('draws vorgemerkt as its own segment, and only when there is some', () => {
    const { rerender } = render(
      <BudgetBar entry={entry({ bookedCents: 5000, budgetCents: 10000 })} label="x" />,
    );
    expect(screen.queryByTestId('pending-segment')).toBeNull();

    rerender(
      <BudgetBar
        entry={entry({ bookedCents: 5000, pendingCents: 1000, budgetCents: 10000 })}
        label="x"
      />,
    );
    expect(screen.getByTestId('pending-segment')).toBeInTheDocument();
  });

  it('draws nothing for a category without a limit', () => {
    const { container } = render(<BudgetBar entry={entry({ bookedCents: 5000 })} label="x" />);

    expect(container).toBeEmptyDOMElement();
  });
});

describe('SortCallout', () => {
  it('leads to the rows of the chosen month', () => {
    render(
      <MemoryRouter>
        <SortCallout total={12} inMonth={7} href="/transactions?m=2025-09&c=uncategorized" />
      </MemoryRouter>,
    );

    const callout = screen.getByRole('link', { name: '7 Umsätze ohne Kategorie' });
    expect(callout).toHaveAttribute('href', '/transactions?m=2025-09&c=uncategorized');
  });

  it('points at the other months once this one is done', () => {
    render(
      <MemoryRouter>
        <SortCallout total={5} inMonth={0} href="/transactions?m=all&c=uncategorized" />
      </MemoryRouter>,
    );

    const callout = screen.getByRole('link', { name: '5 ohne Kategorie in anderen Monaten' });
    expect(callout).toHaveAttribute('href', '/transactions?m=all&c=uncategorized');
  });
});

describe('limitPosition', () => {
  const at = (bookedCents: number, budgetCents: number | null) =>
    entry({ bookedCents, budgetCents });

  it('puts the limit at the end while nothing is over', () => {
    expect(limitPosition([at(5000, 10000), at(10000, 10000), at(700, null)])).toBe(100);
  });

  it('makes room for the furthest overspend, at one scale for every row', () => {
    expect(limitPosition([at(12500, 10000), at(11000, 10000)])).toBe(80);
  });

  it('stops at twice the limit, a limit of 0 included', () => {
    expect(limitPosition([at(90000, 10000)])).toBe(50);
    expect(limitPosition([at(100, 0)])).toBe(50);
  });
});
