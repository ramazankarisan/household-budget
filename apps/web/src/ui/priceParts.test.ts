import { describe, expect, it } from 'vitest';

import { priceParts } from './priceParts';

describe('priceParts', () => {
  it('splits an amount into the sizes a label sets it in', () => {
    expect(priceParts(168574)).toMatchObject({ euros: '1.685', cents: '74' });
    expect(priceParts(600)).toMatchObject({ euros: '6', cents: '00' });
    expect(priceParts(5)).toMatchObject({ euros: '0', cents: '05' });
  });

  it('drops the sign: the word beside it says which side of the limit it is', () => {
    expect(priceParts(-2211)).toMatchObject({ euros: '22', cents: '11' });
  });

  it('knows a longer price is a wider one', () => {
    expect(priceParts(1234567).widthEm).toBeGreaterThan(priceParts(12345).widthEm);
  });
});
