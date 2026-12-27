import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

import { useHousehold } from '../household/context';
import { useImport } from './importContext';

/** The accounts the household has, by name and the last four digits of the IBAN. */
export function AccountsList() {
  const { t } = useTranslation();
  const { accounts } = useHousehold();
  const { openImport } = useImport();
  if (accounts === undefined) {
    return null;
  }

  return (
    <Box component="section" aria-label={t('common.accounts.title')} sx={{ maxWidth: '34rem' }}>
      <Stack
        direction="row"
        sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 1 }}
      >
        <Typography variant="h2">{t('common.accounts.title')}</Typography>
        <Button
          size="small"
          variant="outlined"
          onClick={() => {
            openImport({ newAccount: true });
          }}
        >
          {t('common.accounts.add')}
        </Button>
      </Stack>
      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
        {accounts.map((account) => (
          <Box
            component="li"
            key={account.id}
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: 2,
              py: 1.25,
              borderTop: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Typography noWrap title={account.name} sx={{ fontWeight: 600 }}>
              {account.name}
            </Typography>
            <Typography color="textSecondary">…{account.iban.slice(-4)}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
