import Box from '@mui/material/Box';
import useMediaQuery from '@mui/material/useMediaQuery';
import { type ReactNode, useMemo, useRef, useState } from 'react';

import { ImportDialog } from '../pages/import/ImportDialog';
import { DropOverlay } from '../ui/DropOverlay';
import { AppHeader } from './AppHeader';
import { BottomNav } from './BottomNav';
import { DemoBanner } from './DemoBanner';
import { HeaderSlotContext } from './headerSlot';
import { ImportContext, type ImportControl, type ImportRequest } from './importContext';
import { GUTTER, PAGE_WIDTH } from './layout';

/** DESIGN.md §3: the pages are in the header from 720 px, in a bar at the bottom below. */
export const MEDIUM = '(min-width:45em)';

/** The phone's bar, and some air above it. */
const BAR_CLEARANCE = 'calc(88px + env(safe-area-inset-bottom))';

/**
 * Every page's frame. The two layouts are picked by media query rather than CSS alone so each
 * renders exactly one `nav` landmark — a hidden second one would still be there for a screen
 * reader. `noSsr`: the app only renders in the browser, so the first render already knows
 * the width and never flashes the wrong layout.
 */
export function AppShell({ children }: { readonly children: ReactNode }) {
  const medium = useMediaQuery(MEDIUM, { noSsr: true });
  // State, not a ref: the page renders into it, so it has to render again once it is there.
  const [monthSlot, setMonthSlot] = useState<HTMLElement | null>(null);
  // The one import dialog. A new key per opening starts it fresh: the account last chosen,
  // a result from the last file — none of it belongs to the next import.
  const [importing, setImporting] = useState<
    (ImportRequest & { readonly key: number }) | undefined
  >(undefined);
  const importSeq = useRef(0);
  const control = useMemo<ImportControl>(
    () => ({
      openImport: (request = {}) => {
        importSeq.current += 1;
        setImporting({ ...request, key: importSeq.current });
      },
    }),
    [],
  );

  return (
    <ImportContext value={control}>
      <Box sx={{ minHeight: '100vh', backgroundColor: 'background.default' }}>
        <AppHeader phone={!medium} monthSlot={setMonthSlot} />
        {/* Statically false outside `--mode demo`, so the real build drops the banner. */}
        {import.meta.env.MODE === 'demo' && medium && <DemoBanner />}
        <Box
          component="main"
          // Takes the focus where a control went with nothing to follow it (`focusPage`).
          tabIndex={-1}
          sx={{
            boxSizing: 'border-box',
            outline: 'none',
            maxWidth: PAGE_WIDTH,
            mx: 'auto',
            px: GUTTER,
            pt: { xs: 2, sm: 3, lg: 4 },
            // Clear of the bar at the bottom, unless the demo's notice follows and does that.
            pb: medium || import.meta.env.MODE === 'demo' ? 5 : BAR_CLEARANCE,
            // On a phone what follows the page does not start out above it.
            minHeight: medium ? 0 : 'calc(100dvh - 180px)',
          }}
        >
          <HeaderSlotContext value={monthSlot}>{children}</HeaderSlotContext>
        </Box>
        {/* On a phone the month's answer comes first, and the notice after the page. */}
        {import.meta.env.MODE === 'demo' && !medium && <DemoBanner />}
        {medium ? null : <BottomNav />}
        <DropOverlay
          onDrop={(file) => {
            control.openImport({ file });
          }}
        />
        {importing !== undefined && (
          <ImportDialog
            key={importing.key}
            open
            file={importing.file}
            newAccount={importing.newAccount ?? false}
            onClose={() => {
              setImporting(undefined);
            }}
          />
        )}
      </Box>
    </ImportContext>
  );
}
