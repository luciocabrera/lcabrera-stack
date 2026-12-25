import * as stylex from '@stylexjs/stylex';
import { Link, useViewTransitionState } from 'react-router';

import type { SwatchLinkProps } from './SwatchLink.types';

import { sharedSwatch, styles, swatchColours } from './Swatches.stylex';

export const SwatchLink = ({ swatch }: SwatchLinkProps) => {
  const to = `/swatches/${swatch.id}`;
  const isChangingPage = useViewTransitionState(to);

  return (
    <Link to={to} viewTransition {...stylex.props(styles.link)}>
      <div
        data-testid={`swatch-${swatch.id}`}
        {...stylex.props(
          styles.listSwatch,
          swatchColours[swatch.id],
          isChangingPage && sharedSwatch(swatch.id),
        )}
      />
      {swatch.label}
    </Link>
  );
};
