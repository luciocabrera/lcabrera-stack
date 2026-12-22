import * as stylex from '@stylexjs/stylex';

import type { HelpTopicListProps } from './HelpTopicList.types';

import { styles } from '../HelpGuide.stylex';
import { keyItems } from '../utils/keyItems.util';

export const HelpTopicList = ({
  heading,
  isOrdered,
  items,
  renderItem,
}: HelpTopicListProps) => {
  if (items.length === 0) return;

  const List = isOrdered ? 'ol' : 'ul';

  return (
    <>
      {heading}
      <List {...stylex.props(styles.list)}>
        {keyItems({ items, toText: String }).map(({ index, item, key }) => (
          <li key={key}>{renderItem({ index, item })}</li>
        ))}
      </List>
    </>
  );
};
