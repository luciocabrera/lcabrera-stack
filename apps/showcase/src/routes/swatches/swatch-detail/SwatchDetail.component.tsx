import { Title } from '@lcabrera/ui/components/Title';
import * as stylex from '@stylexjs/stylex';
import { Link, useLoaderData } from 'react-router';

import type { loader } from './swatch-detail.loader';

import {
  sharedSwatch,
  stillHeader,
  styles,
  swatchColours,
} from '../swatches.stylex';

export const SwatchDetail = () => {
  const { swatch } = useLoaderData<typeof loader>();

  return (
    <div {...stylex.props(styles.page)}>
      <header {...stylex.props(stillHeader)}>
        <Title level={1} variant='plain'>
          {swatch.label}
        </Title>
      </header>
      <div
        data-testid={`swatch-${swatch.id}`}
        {...stylex.props(
          styles.detailSwatch,
          swatchColours[swatch.id],
          sharedSwatch(swatch.id),
        )}
      />
      <Link to='/swatches' viewTransition>
        All swatches
      </Link>
    </div>
  );
};
