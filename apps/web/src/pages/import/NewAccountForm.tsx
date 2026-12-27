import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface NewAccountFormProps {
  readonly onCreate: (iban: string, name: string) => Promise<void>;
  readonly onError: (cause: unknown) => void;
  /** Why the IBAN was refused, said at its field. */
  readonly ibanError?: string | undefined;
}

/** An import has to land in an account chosen first — never one guessed from the file. */
export function NewAccountForm({ onCreate, onError, ibanError }: NewAccountFormProps) {
  const { t } = useTranslation();
  const [iban, setIban] = useState('');
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);

  return (
    <Stack
      component="form"
      spacing={2}
      onSubmit={(event) => {
        event.preventDefault();
        setSaving(true);
        onCreate(iban, name)
          .catch(onError)
          .finally(() => {
            setSaving(false);
          });
      }}
    >
      <Typography color="textSecondary">{t('common.account.createHint')}</Typography>
      <TextField
        label={t('common.account.iban')}
        value={iban}
        error={ibanError !== undefined}
        helperText={ibanError}
        // eslint-disable-next-line jsx-a11y/no-autofocus -- the user just asked for this form; its first field takes the focus of the button that is gone.
        autoFocus
        required
        onChange={(event) => {
          setIban(event.target.value);
        }}
      />
      <TextField
        label={t('common.account.name')}
        value={name}
        required
        onChange={(event) => {
          setName(event.target.value);
        }}
      />
      <Button type="submit" variant="contained" disabled={saving} sx={{ alignSelf: 'start' }}>
        {t('common.account.submit')}
      </Button>
    </Stack>
  );
}
