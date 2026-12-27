import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { AmountText } from './AmountText';
import { CategoryPill } from './CategoryPill';
import { DelayedSkeleton, SKELETON_DELAY_MS } from './DelayedSkeleton';
import { DropOverlay } from './DropOverlay';
import { PageErrorBoundary } from './ErrorBoundary';
import { StatusIcon } from './StatusIcon';

/** `Intl` puts U+00A0 between the amount and the €. */
const plain = (text: string | null): string => (text ?? '').replaceAll('\u00a0', ' ');

describe('StatusIcon', () => {
  it('is named when it carries the meaning', () => {
    render(<StatusIcon kind="pending" label="vorgemerkt" />);

    expect(screen.getByRole('img', { name: 'vorgemerkt' })).toBeInTheDocument();
  });

  it('is hidden when a word beside it already says it', () => {
    const { container } = render(<StatusIcon kind="locked" />);

    expect(screen.queryByRole('img')).toBeNull();
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('AmountText', () => {
  it('writes money out as the statement does', () => {
    render(<AmountText cents={-83290} tone="auto" />);

    expect(plain(screen.getByText(/832,90/).textContent)).toBe('−832,90 €');
  });

  it('marks money in with a plus, and only when asked to', () => {
    const { rerender } = render(<AmountText cents={245000} tone="auto" />);
    expect(plain(screen.getByText(/2\.450,00/).textContent)).toBe('+2.450,00 €');

    rerender(<AmountText cents={245000} />);
    expect(plain(screen.getByText(/2\.450,00/).textContent)).toBe('2.450,00 €');
  });

  it('never wraps mid-number', () => {
    render(<AmountText cents={-100} />);

    expect(screen.getByText(/1,00/)).toHaveStyle({ whiteSpace: 'nowrap' });
  });
});

describe('CategoryPill', () => {
  it('shows the name beside the colour, never the colour alone', () => {
    render(<CategoryPill category={{ name: 'Wohnen', colorIndex: 3 }} />);

    expect(screen.getByText('Wohnen')).toBeInTheDocument();
  });

  it('names the uncategorized bucket', () => {
    render(<CategoryPill category={null} />);

    expect(screen.getByText('Ohne Kategorie')).toBeInTheDocument();
  });

  it('is a button only when it does something', () => {
    const onClick = vi.fn();
    const { rerender } = render(<CategoryPill category={{ name: 'Wohnen', colorIndex: 0 }} />);
    expect(screen.queryByRole('button')).toBeNull();

    rerender(<CategoryPill category={{ name: 'Wohnen', colorIndex: 0 }} onClick={onClick} />);
    act(() => {
      screen.getByRole('button', { name: 'Wohnen' }).click();
    });
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe('DelayedSkeleton', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows nothing for a quick load, then the shape of what is coming', () => {
    vi.useFakeTimers();
    render(<DelayedSkeleton label="Wird geladen" />);

    act(() => {
      vi.advanceTimersByTime(SKELETON_DELAY_MS - 1);
    });
    expect(screen.queryByRole('status')).toBeNull();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByRole('status', { name: 'Wird geladen' })).toBeInTheDocument();
  });
});

describe('DropOverlay', () => {
  const file = new File(['x'], 'september.csv', { type: 'text/csv' });
  const files = { dataTransfer: { types: ['Files'], files: [file] } };

  it('hands a file dropped anywhere on', () => {
    const onDrop = vi.fn();
    render(
      <>
        <DropOverlay onDrop={onDrop} />
        <p>Seite</p>
      </>,
    );

    fireEvent.drop(screen.getByText('Seite'), files);

    expect(onDrop).toHaveBeenCalledExactlyOnceWith(file);
  });

  it('leaves a file alone that a drop zone inside the page already took', () => {
    const onDrop = vi.fn();
    render(
      <>
        <DropOverlay onDrop={onDrop} />
        <div
          onDrop={(event) => {
            event.preventDefault();
          }}
        >
          Ablage
        </div>
      </>,
    );

    fireEvent.drop(screen.getByText('Ablage'), files);

    expect(onDrop).not.toHaveBeenCalled();
  });
});

describe('PageErrorBoundary', () => {
  it('replaces only a page that throws, and lets it try again', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    let broken = true;
    function Page() {
      if (broken) {
        throw new Error('render failed');
      }
      return <p>Überblick</p>;
    }
    render(
      <MemoryRouter>
        <nav>Navigation</nav>
        <PageErrorBoundary>
          <Page />
        </PageErrorBoundary>
      </MemoryRouter>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Ihre Daten sind unverändert');
    expect(screen.getByText('Navigation')).toBeInTheDocument();

    broken = false;
    fireEvent.click(screen.getByRole('button', { name: 'Erneut versuchen' }));
    expect(screen.getByText('Überblick')).toBeInTheDocument();
    vi.mocked(console.error).mockRestore();
  });
});
