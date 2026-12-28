import { type RefObject, useCallback, useEffect, useRef } from 'react';

/**
 * Keeps the keyboard where it was when acting on a row takes the row's own button away: the
 * same button of the row that moved up gets the focus, or the list itself once none is left.
 *
 * Put the ref on the list, and call the function with the button as it is pressed. `items` is what the rows are
 * rendered from; the focus moves when it changes and the button has gone with it.
 */
export function useFocusAfterRemoval<T extends HTMLElement>(
  selector: string,
  items: unknown,
): readonly [RefObject<T | null>, (button: HTMLElement) => void] {
  const list = useRef<T>(null);
  const pressed = useRef<{ readonly button: HTMLElement; readonly index: number }>(undefined);

  useEffect(() => {
    if (pressed.current === undefined || pressed.current.button.isConnected) {
      return;
    }
    const { index } = pressed.current;
    pressed.current = undefined;
    // Gone for another reason, such as a search typed since: the focus is where it belongs.
    if (document.activeElement !== document.body) {
      return;
    }
    const buttons = buttonsIn(list.current, selector);
    (buttons[Math.min(index, buttons.length - 1)] ?? list.current)?.focus();
  }, [selector, items]);

  const keepFocus = useCallback(
    (button: HTMLElement) => {
      pressed.current = { button, index: buttonsIn(list.current, selector).indexOf(button) };
    },
    [selector],
  );
  return [list, keepFocus];
}

function buttonsIn(list: HTMLElement | null, selector: string): readonly HTMLElement[] {
  return [...(list?.querySelectorAll<HTMLElement>(selector) ?? [])];
}
