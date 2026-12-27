import { createContext, useContext } from 'react';

/**
 * Where the header keeps room for the month. The page owns its month (only it knows which
 * months it has), the header owns the place, so `TopBar` portals the stepper into this
 * element. `null` outside the shell, where the stepper stands in the page itself.
 */
export const HeaderSlotContext = createContext<HTMLElement | null>(null);

export function useHeaderSlot(): HTMLElement | null {
  return useContext(HeaderSlotContext);
}
