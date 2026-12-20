import type { ReactNode } from 'react';

import * as stylex from '@stylexjs/stylex';

import type { Translations } from '#ui/contexts/TranslationsContext';

import { Tag } from '#ui/components/Tag';

import type { VirtualSelectMode } from '../../VirtualSelect.types';

import { styles } from '../VirtualSelectTrigger.stylex';

type RenderTriggerContentArgs = {
  readonly hasSelection: boolean;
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
  hasSelection,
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
      <span id={valueIds[0]} {...stylex.props(styles.triggerPlaceholder)}>
        {placeholder}
      </span>
    );
  }

  if (mode === 'single') {
    return (
      <span id={valueIds[0]} {...stylex.props(styles.triggerLabel)}>
        {visibleTags[0] ?? selected[0]}
      </span>
    );
  }

  return (
    <>
      {visibleTags.map((value, index) => (
        <Tag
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
          {...stylex.props(styles.overflowTag)}
        >
          {translations.overflow(overflowCount)}
        </span>
      )}
    </>
  );
};
