import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';

import { useFocusAfterRemoval } from './useFocusAfterRemoval';

function Rows() {
  const [rows, setRows] = useState<readonly string[]>(['a', 'b', 'c']);
  const [list, keepFocus] = useFocusAfterRemoval<HTMLUListElement>('button', rows);
  return (
    <ul ref={list} tabIndex={-1}>
      {rows.map((row) => (
        <li key={row}>
          <button
            type="button"
            onClick={(event) => {
              keepFocus(event.currentTarget);
              setRows(rows.filter((other) => other !== row));
            }}
          >
            {row}
          </button>
        </li>
      ))}
    </ul>
  );
}

function remove(name: string): void {
  const button = screen.getByRole('button', { name });
  button.focus();
  fireEvent.click(button);
}

describe('useFocusAfterRemoval', () => {
  it('moves on to the row that took the place, the last one, then the list', () => {
    render(<Rows />);

    remove('b');
    expect(screen.getByRole('button', { name: 'c' })).toHaveFocus();
    remove('c');
    expect(screen.getByRole('button', { name: 'a' })).toHaveFocus();
    remove('a');
    expect(screen.getByRole('list')).toHaveFocus();
  });
});
