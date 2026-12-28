/*
 * Two small rescues for a control that goes away as it is used: the keyboard must not be sent
 * back to the top of the document. For rows of a list there is `useFocusAfterRemoval`.
 */

/** As a `ref`: the element takes the focus if nothing on the page has it any more. */
export function takeLostFocus(element: HTMLElement | null): void {
  if (document.activeElement === document.body) {
    element?.focus();
  }
}

/** To the page's content, for where no single control follows on from the one that went. */
export function focusPage(): void {
  document.querySelector<HTMLElement>('main')?.focus({ preventScroll: true });
}
