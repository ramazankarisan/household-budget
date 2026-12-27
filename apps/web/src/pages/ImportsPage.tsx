import { type ImportBatchPayload } from '@household-budget/core';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { listImports, restoreImport, undoImport } from '../api/client';
import { useHousehold } from '../household/context';
import { describeFailure, describeImportCounts } from '../locales/sentences';
import { AccountsList } from '../shell/AccountsList';
import { useImport } from '../shell/importContext';
import { TopBar } from '../shell/TopBar';
import { DelayedSkeleton } from '../ui/DelayedSkeleton';
import { EmptyState } from '../ui/EmptyState';
import { focusPage } from '../ui/keepFocus';
import { PANEL } from '../ui/panel';
import { useFocusAfterRemoval } from '../ui/useFocusAfterRemoval';

const WHEN = new Intl.DateTimeFormat('de-DE', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

/**
 * `/imports` — every upload, newest first (plan 08, decision 9): the answer to "did I
 * import August already?". An upload that brought nothing new is listed like any other —
 * that is exactly the one worth seeing. Reloaded whenever the household is, so an import
 * made in the dialog appears here at once.
 *
 * An upload can be removed — the way out of a file imported into the wrong account. Like
 * every destructive action it happens at once and offers „Rückgängig“ for six seconds; a
 * removed upload stays listed, dimmed and marked, so the history still answers what came in.
 * Only each account's newest standing upload offers it: the API removes newest first, since
 * an older upload owns rows a later overlapping file skipped (plan 11).
 */
export function ImportsPage() {
  const { t } = useTranslation();
  const { openImport } = useImport();
  const { accounts, transactions, reload } = useHousehold();
  const [batches, setBatches] = useState<readonly ImportBatchPayload[] | undefined>(undefined);
  const [error, setError] = useState<{ readonly cause: unknown } | undefined>(undefined);
  // `key` is new for every removal, so a second one remounts the snackbar with its own six
  // seconds rather than what was left of the first's.
  const [undoable, setUndoable] = useState<
    { readonly key: number; readonly batch: ImportBatchPayload } | undefined
  >(undefined);
  const undoSeq = useRef(0);
  // The upload a request is in flight for: its button stays disabled until the answer, so
  // a double click sends one removal.
  const [busy, setBusy] = useState<string | undefined>(undefined);

  const [list, keepFocus] = useFocusAfterRemoval<HTMLUListElement>('button', batches);

  // Keyed on the household's rows: an import reloads them, and then this list too.
  useEffect(() => {
    const controller = new AbortController();
    listImports(controller.signal)
      .then((loaded) => {
        if (!controller.signal.aborted) {
          setBatches(loaded);
        }
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError({ cause });
        }
      });
    return () => {
      controller.abort();
    };
  }, [transactions]);

  const accountName = (id: string) => accounts?.find((account) => account.id === id)?.name ?? '';

  const removable = newestStanding(batches ?? []);

  // Every page shows the rows, so the household reloads — and this list with it.
  function remove(batch: ImportBatchPayload): void {
    setError(undefined);
    setBusy(batch.id);
    undoImport(batch.id)
      .then(() => {
        undoSeq.current += 1;
        setUndoable({ key: undoSeq.current, batch });
        reload();
      })
      .catch((cause: unknown) => {
        setError({ cause });
      })
      .finally(() => {
        setBusy(undefined);
      });
  }

  function restore(batch: ImportBatchPayload): void {
    restoreImport(batch.id)
      .then(reload)
      .catch((cause: unknown) => {
        setError({ cause });
      });
  }

  return (
    <>
      <Stack spacing={3}>
        <TopBar title={t('common.pages.imports')} />
        {error !== undefined && <Alert severity="error">{describeFailure(t, error.cause)}</Alert>}
        {batches === undefined ? (
          error === undefined && <DelayedSkeleton rows={4} label={t('common.loading')} />
        ) : batches.length === 0 ? (
          <EmptyState
            message={t('imports.empty')}
            hint={t('imports.emptyHint')}
            action={
              <Button
                variant="contained"
                size="small"
                onClick={() => {
                  openImport();
                }}
              >
                {t('common.import.title')}
              </Button>
            }
          />
        ) : (
          <Box
            component="ul"
            ref={list}
            tabIndex={-1}
            aria-label={t('imports.listLabel')}
            sx={{ ...PANEL, listStyle: 'none', m: 0, py: 0.5 }}
          >
            {batches.map((batch) => (
              <Box
                component="li"
                key={batch.id}
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: 'minmax(0, 1fr)',
                    md: 'minmax(0, 1fr) auto 6.5rem',
                  },
                  columnGap: 3,
                  rowGap: 0.5,
                  alignItems: { md: 'center' },
                  py: 1.75,
                  'li + &': { borderTop: '1px solid', borderColor: 'divider' },
                  // Dimmed by colour, not opacity, so it can still be read.
                  color: batch.undoneAt === null ? 'text.primary' : 'text.secondary',
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>
                    {batch.fileName}
                  </Typography>
                  <Typography variant="body2" color="textSecondary" component="div">
                    {WHEN.format(new Date(batch.importedAt))} · {accountName(batch.accountId)} ·{' '}
                    {/* A surprise encoding here means the bank changed its export format. */}
                    {t(`common.import.dialect.${batch.dialect}`)} ({batch.encoding})
                  </Typography>
                </Box>
                <Typography>
                  {describeImportCounts(t, { ...batch, rowsFailed: 0 })}
                  {batch.rowsFailed > 0 && (
                    <>
                      {' · '}
                      <Typography component="span" color="error">
                        {t('imports.failed', { count: batch.rowsFailed })}
                      </Typography>
                    </>
                  )}
                </Typography>
                {batch.undoneAt !== null && (
                  <Typography sx={{ fontWeight: 600, textAlign: { md: 'right' } }}>
                    {t('imports.removedMark')}
                  </Typography>
                )}
                {removable.has(batch.id) && (
                  <Button
                    size="small"
                    aria-label={t('imports.removeLabel', { file: batch.fileName })}
                    // Not `disabled`, which would drop the focus.
                    aria-disabled={busy !== undefined}
                    onClick={(event) => {
                      if (busy !== undefined) {
                        return;
                      }
                      keepFocus(event.currentTarget);
                      remove(batch);
                    }}
                    sx={{ justifySelf: { xs: 'start', md: 'end' }, mx: -1.5 }}
                  >
                    {t('imports.remove')}
                  </Button>
                )}
              </Box>
            ))}
          </Box>
        )}
        <AccountsList />
      </Stack>
      {undoable !== undefined && (
        <Snackbar
          key={undoable.key}
          open
          autoHideDuration={6000}
          message={t('imports.removed', { file: undoable.batch.fileName })}
          onClose={(_event, reason) => {
            // A click anywhere else on the page is not a decision about the undo.
            if (reason !== 'clickaway') {
              setUndoable(undefined);
            }
          }}
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => {
                setUndoable(undefined);
                focusPage();
                restore(undoable.batch);
              }}
            >
              {t('imports.undo')}
            </Button>
          }
        />
      )}
    </>
  );
}

/** Each account's newest upload that still stands — the only one the API will remove. */
function newestStanding(batches: readonly ImportBatchPayload[]): ReadonlySet<string> {
  const seen = new Set<string>();
  const newest = new Set<string>();
  // Newest first, as listed: the first standing upload of an account is its newest.
  for (const batch of batches) {
    if (batch.undoneAt === null && !seen.has(batch.accountId)) {
      seen.add(batch.accountId);
      newest.add(batch.id);
    }
  }
  return newest;
}
