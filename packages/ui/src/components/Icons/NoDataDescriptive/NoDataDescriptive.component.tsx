import * as stylex from '@stylexjs/stylex';
import { useId } from 'react';

import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { FloatingParticles } from './FloatingParticles';
import { MagnifyingGlass } from './MagnifyingGlass';
import { styles } from './NoDataDescriptive.stylex';
import { PulseHalo } from './PulseHalo';
import { TableSheet } from './TableSheet';

export const NoDataDescriptive = () => {
  const translations = useTranslations();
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
      <title id={titleId}>{translations.table.emptyImageTitle}</title>
      <desc id={descId}>{translations.table.emptyImageDescription}</desc>

      <PulseHalo />
      <TableSheet />
      <MagnifyingGlass />
      <FloatingParticles />
    </svg>
  );
};
