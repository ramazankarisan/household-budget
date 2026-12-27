/** The space beside a page's content (DESIGN.md §3), in theme spacing. */
export const GUTTER = { xs: 2, sm: 3, lg: 5 } as const;

/** Undoes `GUTTER`, for what runs from edge to edge of the page. */
export const BLEED = { xs: -2, sm: -3, lg: -5 } as const;

/** Past this the page stops growing: a row's name and its amount must stay one glance apart. */
export const PAGE_WIDTH = 1600;
