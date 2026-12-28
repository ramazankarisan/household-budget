/** The white ground everything that is read or worked on lies on (DESIGN.md §3). */
export const PANEL = {
  backgroundColor: 'background.paper',
  borderRadius: '8px',
  px: { xs: 2, sm: 3 },
} as const;

/** A list that takes the focus itself once its last row is gone (`useFocusAfterRemoval`). */
export const LIST_FOCUS = {
  outline: 'none',
  '&:focus-visible': { outline: '2px solid', outlineOffset: 8, borderRadius: '8px' },
} as const;
