import type { ReactNode } from 'react';

import * as stylex from '@stylexjs/stylex';

import type { OptionAvatar } from '#ui/components/VirtualList';
import type { Translations } from '#ui/contexts/TranslationsContext';

import { Avatar } from '#ui/components/Avatar';
import { Tag } from '#ui/components/Tag';

import type { VirtualSelectMode } from '../../VirtualSelect.types';

import { styles } from '../VirtualSelectTrigger.stylex';

type RenderTriggerContentArgs = {
  readonly avatar?: OptionAvatar;
  readonly hasSelection: boolean;
  readonly isDisabled?: boolean;
  readonly mode: VirtualSelectMode;
  readonly onRemoveTag: (option: string) => void;
  readonly overflowCount: number;
  readonly placeholder: string;
  readonly selected: readonly string[];
  readonly translations: Translations['select'];
  readonly valueIds?: readonly string[];
  readonly visibleTags: readonly string[];
};

export const renderTriggerContent = ({
  avatar,
  hasSelection,
  isDisabled = false,
  mode,
  onRemoveTag,
  overflowCount,
  placeholder,
  selected,
  translations,
  valueIds = [],
  visibleTags,
}: RenderTriggerContentArgs): ReactNode => {
  if (!hasSelection) {
    return (
      <span
        id={valueIds[0]}
        {...stylex.props(
          styles.triggerPlaceholder,
          isDisabled && styles.triggerTextDisabled,
        )}
      >
        {placeholder}
      </span>
    );
  }

  if (mode === 'single') {
    const label = visibleTags[0] ?? selected[0];

    return (
      <>
        {avatar !== undefined && label !== undefined && (
          <Avatar
            {...avatar}
            customStylex={styles.triggerAvatar}
            isDecorative
            name={label}
            size='sm'
          />
        )}
        <span
          id={valueIds[0]}
          {...stylex.props(
            styles.triggerLabel,
            isDisabled && styles.triggerTextDisabled,
          )}
        >
          {label}
        </span>
      </>
    );
  }

  return (
    <>
      {visibleTags.map((value, index) => (
        <Tag
          customStylex={styles.triggerTag}
          isDisabled={isDisabled}
          key={value}
          label={value}
          labelId={valueIds[index]}
          onRemove={() => {
            onRemoveTag(value);
          }}
        />
      ))}
      {overflowCount > 0 && (
        <span
          data-overflow
          id={valueIds[visibleTags.length]}
          {...stylex.props(
            styles.overflowTag,
            isDisabled && styles.triggerTextDisabled,
          )}
        >
          {translations.overflow(overflowCount)}
        </span>
      )}
    </>
  );
};
