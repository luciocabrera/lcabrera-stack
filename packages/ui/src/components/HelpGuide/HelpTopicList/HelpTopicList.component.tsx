import * as stylex from '@stylexjs/stylex';

import { keyItems } from '#ui/utils/keyItems.util';

import type { HelpTopicListProps } from './HelpTopicList.types';

import { styles } from '../HelpGuide.stylex';

export const HelpTopicList = ({
  heading,
  isOrdered,
  items,
  itemStylex,
  listStylex,
  renderItem,
}: HelpTopicListProps) => {
  if (items.length === 0) return;

  const List = isOrdered ? 'ol' : 'ul';

  return (
    <>
      {heading}
      <List {...stylex.props(styles.list, listStylex)}>
        {keyItems({ items, toText: String }).map(({ index, item, key }) => (
          <li key={key} {...stylex.props(itemStylex)}>
            {renderItem({ index, item })}
          </li>
        ))}
      </List>
    </>
  );
};
