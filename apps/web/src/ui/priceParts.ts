import { formatAmount } from '../format';

/** The parts a shelf label sets in different sizes. */
export interface PriceParts {
  /** `1.685`, dots included. */
  readonly euros: string;
  /** `74`. */
  readonly cents: string;
  /** The whole price's width in em of the euros' size, for fitting it to its label. */
  readonly widthEm: number;
}

/*
 * Measured on Sofia Sans Extra Condensed 800: a digit is 0.36 em wide, the dot 0.17 em. The
 * cents are set at 45 % and stand 0.04 em off.
 */
const DIGIT_EM = 0.36;
const DOT_EM = 0.17;
const CENTS_EM = 0.38;

/** Unsigned: a price tag says „übrig“ or „über“ in words, never with a minus. */
export function priceParts(amountCents: number): PriceParts {
  const [euros = '0', rest = '00'] = formatAmount(Math.abs(amountCents)).split(',');
  const dots = euros.split('.').length - 1;
  return {
    euros,
    cents: rest.slice(0, 2),
    widthEm: (euros.length - dots) * DIGIT_EM + dots * DOT_EM + CENTS_EM,
  };
}
