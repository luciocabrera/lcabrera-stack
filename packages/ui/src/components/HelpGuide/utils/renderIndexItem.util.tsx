import * as stylex from '@stylexjs/stylex';

import type { HelpGuideRenderIndexItemArgs } from '../HelpGuide.types';

import { styles } from '../HelpGuide.stylex';

export const renderIndexItem = <TId extends string>({
  href,
  topic,
}: HelpGuideRenderIndexItemArgs<TId>) => (
  <a href={href} {...stylex.props(styles.anchor)}>
    {topic.title}
  </a>
);
