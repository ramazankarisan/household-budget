/**
 * The plum panel's ground, shared by the sidebar, the rail, the phone's header and its bar.
 * The focus ring is the panel's text colour: the page's primary is plum too, and a plum ring
 * on it would be no ring at all.
 */
export const PANEL = {
  backgroundColor: 'panel.main',
  color: 'panel.text',
  '&& :focus-visible, && .Mui-focusVisible': {
    outline: '2px solid',
    outlineColor: 'currentColor',
    outlineOffset: '-2px',
  },
} as const;

/** Where the chosen item is a tab of the page's colour, its ring is the page's text colour. */
export const PAGE_TAB_RING = {
  '&& [aria-current="page"]:focus-visible': { outlineColor: 'text.primary' },
} as const;
