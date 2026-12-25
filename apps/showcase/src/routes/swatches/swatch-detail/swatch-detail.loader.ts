import type { LoaderFunctionArgs } from 'react-router';

import { data } from 'react-router';

import { SWATCHES } from '../swatches.constants';

export const loader = ({ params }: LoaderFunctionArgs) => {
  const swatch = SWATCHES.find(({ id }) => id === params.swatchId);

  if (!swatch) {
    throw data('Swatch not found.', { status: 404 });
  }

  return { swatch };
};
