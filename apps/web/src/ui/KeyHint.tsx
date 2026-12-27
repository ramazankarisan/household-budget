import Box from '@mui/material/Box';

/** A keyboard shortcut shown next to the control it triggers (DESIGN.md §5). */
export function KeyHint({ keys }: { readonly keys: string }) {
  return (
    <Box
      component="kbd"
      sx={{
        display: 'inline-flex',
        // No keyboard to press it on.
        '@media (hover: none)': { display: 'none' },
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 20,
        height: 20,
        px: 0.625,
        boxSizing: 'border-box',
        border: '1px solid',
        borderColor: 'border.strong',
        borderRadius: 0.5,
        color: 'text.secondary',
        '.Mui-selected &': { color: 'text.primary' },
        typography: 'caption',
        lineHeight: 1,
        // Inside a button's icon slot MUI sizes the first child as an icon; a hint is text.
        '&&': { fontSize: '0.75rem' },
      }}
    >
      {keys}
    </Box>
  );
}
