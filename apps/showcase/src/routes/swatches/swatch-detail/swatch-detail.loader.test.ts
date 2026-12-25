import type { LoaderFunctionArgs } from 'react-router';

import { describe, expect, it } from 'vite-plus/test';

import { loader } from './swatch-detail.loader';

const load = (swatchId: string) => () =>
  loader({ params: { swatchId } } as unknown as LoaderFunctionArgs);

describe('swatch-detail loader', () => {
  it('answers the swatch the address names', () => {
    expect(load('moss')()).toEqual({ swatch: { id: 'moss', label: 'Moss' } });
  });

  it('answers 404 for a swatch it does not have', () => {
    expect(load('plaid')).toThrow(
      expect.objectContaining({
        data: 'Swatch not found.',
        init: { status: 404 },
      }),
    );
  });
});
