import * as stylex from '@stylexjs/stylex';
import { useId } from 'react';

import { useLabels } from '#ui/hooks/useLabels.hook';

import { FloatingParticles } from './FloatingParticles';
import { MagnifyingGlass } from './MagnifyingGlass';
import { styles } from './NoDataDescriptive.stylex';
import { PulseHalo } from './PulseHalo';
import { TableSheet } from './TableSheet';

export const NoDataDescriptive = () => {
  const labels = useLabels();
  const titleId = useId();
  const descId = useId();

  return (
    <svg
      {...stylex.props(styles.svg)}
      aria-labelledby={`${titleId} ${descId}`}
      height='100%'
      role='img'
      viewBox='0 0 360 220'
      width='100%'
      xmlns='http://www.w3.org/2000/svg'
    >
      <title id={titleId}>{labels.table.emptyImageTitle}</title>
      <desc id={descId}>{labels.table.emptyImageDescription}</desc>

      <PulseHalo />
      <TableSheet />
      <MagnifyingGlass />
      <FloatingParticles />
    </svg>
  );
};
