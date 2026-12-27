import * as stylex from '@stylexjs/stylex';
import { useId, useState } from 'react';

import { Button } from '#ui/components/Button';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { ActivityListChangesProps } from './ActivityListChanges.types';

import { ActivityListChange } from '../ActivityListChange/ActivityListChange.component';
import { FOLDED_CHANGE_COUNT } from './ActivityListChanges.constants';
import { styles } from './ActivityListChanges.stylex';

export const ActivityListChanges = ({ changes }: ActivityListChangesProps) => {
  const { activity } = useTranslations();
  const listId = useId();
  const [isExpanded, setIsExpanded] = useState(false);
  if (changes.length === 0) return;

  const isFoldable = changes.length > FOLDED_CHANGE_COUNT + 1;
  const shownCount =
    isFoldable && !isExpanded ? FOLDED_CHANGE_COUNT : changes.length;

  return (
    <>
      <dl id={listId} {...stylex.props(styles.list)}>
        {changes.map((change, index) => (
          <ActivityListChange
            change={change}
            isHidden={index >= shownCount}
            key={change.id}
          />
        ))}
      </dl>
      {isFoldable && (
        <div>
          <Button
            aria-controls={listId}
            aria-expanded={isExpanded}
            onClick={() => {
              setIsExpanded(!isExpanded);
            }}
            size='sm'
            type='button'
            variant='ghost'
          >
            {isExpanded
              ? activity.showFewer
              : activity.showMore(changes.length - FOLDED_CHANGE_COUNT)}
          </Button>
        </div>
      )}
    </>
  );
};
