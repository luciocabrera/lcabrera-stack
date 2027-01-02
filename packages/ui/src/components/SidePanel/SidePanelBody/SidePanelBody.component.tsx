import * as stylex from '@stylexjs/stylex';
import { use, useRef } from 'react';

import { scrollRoom } from '#ui/design-system/tokens/scrollRoom.stylex';
import { useIsOverflowing } from '#ui/hooks/useIsOverflowing.hook';

import type { SidePanelBodyProps } from './SidePanelBody.types';

import { SidePanelNameContext } from '../SidePanelName.context';
import { sidePanelBodyStyles } from './SidePanelBody.stylex';

export const SidePanelBody = ({
  children,
  hasScrollRoom = true,
  ...props
}: SidePanelBodyProps) => {
  const panelName = use(SidePanelNameContext);
  const ref = useRef<HTMLDivElement>(null);
  const isOverflowing = useIsOverflowing({ ref });

  return (
    <div
      data-testid='side-panel-body'
      ref={ref}
      {...(isOverflowing && { ...panelName, role: 'group', tabIndex: 0 })}
      {...props}
      {...stylex.props(
        sidePanelBodyStyles.body,
        scrollRoom.measured,
        hasScrollRoom && scrollRoom.bothEdges,
      )}
    >
      {children}
    </div>
  );
};
