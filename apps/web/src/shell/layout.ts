/** The space beside a page's content (DESIGN.md §3), in theme spacing. */
export const GUTTER = { xs: 2.5, md: 4 } as const;

/** Undoes `GUTTER`: a coloured band runs from edge to edge of the page. */
export const BLEED = { xs: -2.5, md: -4 } as const;
