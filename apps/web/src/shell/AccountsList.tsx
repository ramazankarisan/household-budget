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
    <Stack spacing={0.5}>
      <Typography variant="body2" sx={{ fontWeight: 700 }}>
        {t('common.accounts.title')}
      </Typography>
      {accounts.map((account) => (
        <Stack key={account.id} direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <Typography
            variant="body2"
            sx={{ flexGrow: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
          >
            {account.name}
          </Typography>
          <Typography variant="body2">…{account.iban.slice(-4)}</Typography>
        </Stack>
      ))}
      <Button
        size="small"
        color="inherit"
        onClick={() => {
          openImport({ newAccount: true });
        }}
        sx={{ alignSelf: 'flex-start' }}
      >
        {t('common.accounts.add')}
      </Button>
    </Stack>
  );
}
