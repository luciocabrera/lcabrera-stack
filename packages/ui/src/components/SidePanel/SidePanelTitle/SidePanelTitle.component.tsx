import * as stylex from '@stylexjs/stylex';

import type { SidePanelTitleProps } from './SidePanelTitle.types';

import { sidePanelTitleStyles } from './SidePanelTitle.stylex';

export const SidePanelTitle = ({
  children,
  customStylex,
  icon,
  level = 2,
  ...props
}: SidePanelTitleProps) => {
  const Heading = `h${level}` as const;

  return (
    <Heading
      data-testid='side-panel-title'
      {...props}
      {...stylex.props(sidePanelTitleStyles.title, customStylex)}
    >
      {Boolean(icon) && (
        <span {...stylex.props(sidePanelTitleStyles.icon)}>{icon}</span>
      )}
      {children}
    </Heading>
  );
};
