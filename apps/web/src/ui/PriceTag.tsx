import Box from '@mui/material/Box';

import { formatAmount } from '../format';
import { priceParts } from './priceParts';
import { visuallyHidden } from './visuallyHidden';

interface PriceTagProps {
  /** Integer cents; the sign is dropped, since `word` says which side it is on. */
  readonly cents: number;
  /** „übrig“ or „über“, beside the price. Left out where a heading says it. */
  readonly word?: string;
  /** The euros' size; the cents and the € follow it. Defaults to a row's. */
  readonly size?: string | Readonly<Record<string, string>>;
  /** Price and word on two columns of the grid it stands in, from `md` up. */
  readonly columns?: boolean;
}

/**
 * An amount the way a shelf label prints a price: large euros, the cents raised beside them,
 * a small € below (DESIGN.md §4). For the one number a tag or a row is about; every other
 * amount is an `AmountText`. Read out as one plain amount, not as its pieces.
 */
export function PriceTag({ cents, word, size, columns = false }: PriceTagProps) {
  const price = priceParts(cents);
  const spoken = formatAmount(Math.abs(cents));

  return (
    <Box
      component="span"
      sx={[
        { display: 'inline-flex', alignItems: 'baseline', columnGap: 1 },
        columns && {
          display: { md: 'grid' },
          gridColumn: '1 / -1',
          gridTemplateColumns: 'subgrid',
          // On the row's own middle line, with the name and the figures.
          alignItems: { md: 'center' },
        },
      ]}
    >
      <Box
        component="span"
        aria-hidden
        sx={{
          typography: 'price',
          ...(size === undefined ? {} : { fontSize: size }),
          display: 'inline-flex',
          alignItems: 'flex-start',
          whiteSpace: 'nowrap',
          // A label's price is set tight; there is no column of digits here to keep in line.
          fontVariantNumeric: 'proportional-nums',
          // Forced colours put a ground behind every line of text; this one's covers the heading.
          '@media (forced-colors: active)': { forcedColorAdjust: 'none', color: 'CanvasText' },
        }}
      >
        <span>{price.euros}</span>
        <Box
          component="span"
          sx={{
            display: 'flex',
            flexDirection: 'column',
            ml: '0.09em',
            fontSize: '0.45em',
            lineHeight: 0.86,
          }}
        >
          <span>{price.cents}</span>
          <Box component="span" sx={{ fontSize: '0.7em', mt: '0.2em' }}>
            €
          </Box>
        </Box>
      </Box>
      {word !== undefined && (
        <Box
          component="span"
          aria-hidden
          sx={columns ? { typography: 'body2', opacity: 1 } : { fontWeight: 600 }}
        >
          {word}
        </Box>
      )}
      <Box component="span" sx={visuallyHidden}>
        {word === undefined ? spoken : `${spoken} ${word}`}
      </Box>
    </Box>
  );
}
