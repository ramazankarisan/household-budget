import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { useTranslation } from 'react-i18next';

import { LOCALES, toLocale } from '../locales/messages';

/**
 * `DE|EN`. The language is i18next's own state — changing it re-renders every
 * `useTranslation()` consumer, and `locales/i18n.ts` stores it and sets `<html lang>`.
 */
export function LanguageToggle() {
  const { t, i18n } = useTranslation();

  return (
    <ToggleButtonGroup
      exclusive
      size="small"
      aria-label={t('common.language.label')}
      value={toLocale(i18n.resolvedLanguage)}
      onChange={(_event, next: string | null) => {
        // Clicking the pressed button deselects it; a language is always chosen.
        if (next !== null) {
          void i18n.changeLanguage(next);
        }
      }}
    >
      {LOCALES.map((locale) => (
        <ToggleButton
          key={locale}
          value={locale}
          sx={{
            minWidth: 40,
            minHeight: 36,
            px: 1,
            py: 0,
            border: 0,
            fontSize: '1rem',
            fontWeight: 600,
            color: 'text.secondary',
            '@media (pointer: coarse)': { minWidth: 44, minHeight: 44 },
            '&.Mui-selected, &.Mui-selected:hover': {
              color: 'text.primary',
              backgroundColor: 'primary.soft',
              // Marked like the page shown: by a line, not by a shade of grey alone.
              boxShadow: 'inset 0 -2px 0 currentColor',
              '@media (forced-colors: active)': {
                outline: '2px solid Highlight',
                outlineOffset: -2,
              },
            },
          }}
        >
          {t(`common.language.${locale}`)}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
