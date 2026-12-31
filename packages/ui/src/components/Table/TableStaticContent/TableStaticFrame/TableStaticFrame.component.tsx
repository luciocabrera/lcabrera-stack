import * as stylex from '@stylexjs/stylex';

import type { TableStaticFrameProps } from './TableStaticFrame.types';

import {
  useGetTableIsPinnedPanelUnmeasured,
  useGetTableIsRounded,
} from '../../contexts/TableConfig/meta/selectors';
import { TableDrawersSection } from '../../TableDrawersSection';
import { unmeasuredPanelStyles } from '../../TableDrawersSection/unmeasuredPanel.stylex';
import { tableStaticContentStyles as styles } from '../TableStaticContent.stylex';

export const TableStaticFrame = ({
  children,
  hasCards,
  shouldFillHeight,
  wrapperRef,
}: TableStaticFrameProps) => {
  const isPanelUnmeasured = useGetTableIsPinnedPanelUnmeasured();
  const isRounded = useGetTableIsRounded();

  return (
    <div
      data-layout='static'
      ref={wrapperRef}
      {...stylex.props(
        styles.wrapper,
        shouldFillHeight && styles.wrapperFill,
        isPanelUnmeasured && unmeasuredPanelStyles.wrapper,
      )}
    >
      <div
        {...stylex.props(
          styles.frame,
          shouldFillHeight ? styles.frameFill : styles.frameAuto,
          hasCards && styles.box,
          isRounded && styles.rounded,
          isPanelUnmeasured && unmeasuredPanelStyles.frame,
        )}
      >
        {children}
      </div>
      <TableDrawersSection />
    </div>
  );
};
