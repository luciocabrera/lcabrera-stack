import * as stylex from '@stylexjs/stylex';

import type { TableStaticFrameProps } from './TableStaticFrame.types';

import { useGetTableIsRounded } from '../../contexts/TableConfig/meta/selectors';
import { TableDrawersSection } from '../../TableDrawersSection';
import { tableStaticContentStyles as styles } from '../TableStaticContent.stylex';

export const TableStaticFrame = ({
  children,
  hasCards,
  shouldFillHeight,
  wrapperRef,
}: TableStaticFrameProps) => {
  const isRounded = useGetTableIsRounded();

  return (
    <div
      data-layout='static'
      ref={wrapperRef}
      {...stylex.props(
        styles.wrapper,
        shouldFillHeight ? styles.wrapperFill : styles.wrapperAuto,
        isRounded && styles.roundedRing,
      )}
    >
      <div
        {...stylex.props(
          styles.frame,
          shouldFillHeight ? styles.frameFill : styles.frameAuto,
          hasCards && styles.box,
          isRounded && styles.rounded,
        )}
      >
        {children}
      </div>
      <TableDrawersSection />
    </div>
  );
};
