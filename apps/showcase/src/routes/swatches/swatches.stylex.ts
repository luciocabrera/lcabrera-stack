import { spacing } from '@lcabrera/ui/design-system/tokens/base.stylex';
import { pageTransitionStyles } from '@lcabrera/ui/design-system/tokens/pageTransition.stylex';
import * as stylex from '@stylexjs/stylex';

import type { Swatch } from './swatches.types';

export const swatchColours = stylex.create({
  amber: { backgroundImage: 'linear-gradient(135deg, #ffc857, #d1495b)' },
  cobalt: { backgroundImage: 'linear-gradient(135deg, #5bc0eb, #1b3a8a)' },
  moss: { backgroundImage: 'linear-gradient(135deg, #b8d86b, #2f5d3a)' },
});

export const styles = stylex.create({
  detailSwatch: { borderRadius: '1rem', height: '20rem', width: '100%' },
  link: { textDecoration: 'none', color: 'inherit', display: 'block' },
  list: {
    padding: 0,
    gap: spacing.md,
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 10rem)',
    listStyleType: 'none',
  },
  listSwatch: { borderRadius: '1rem', height: '6rem', width: '10rem' },
  page: { padding: spacing.lg },
});

export const sharedSwatch = (id: Swatch['id']) =>
  pageTransitionStyles.shared(`swatch-${id}`);

export const stillHeader = pageTransitionStyles.still('swatches-header');
