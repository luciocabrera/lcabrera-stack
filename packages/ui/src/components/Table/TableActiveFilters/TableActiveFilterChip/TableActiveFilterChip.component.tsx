import * as stylex from '@stylexjs/stylex';

import { MenuCloseIcon, RestoreIcon } from '#ui/components/Icons';
import {
  ICON_SIZE_MD,
  ICON_SIZE_XS,
} from '#ui/design-system/constants/iconSizes.constants';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableActiveFilterChipProps } from './TableActiveFilterChip.types';

import { styles } from './TableActiveFilterChip.stylex';

export const TableActiveFilterChip = ({
  isHidden = false,
  kind,
  onRemove,
  removeText,
  returnsToStart = false,
  text,
}: TableActiveFilterChipProps) => {
  const { common } = useTranslations();
  const chipStyles = stylex.props(
    styles.chip,
    onRemove === undefined && styles.required,
    kind === 'sort' && styles.sort,
  );
  const label = <span {...stylex.props(styles.text)}>{text}</span>;

  if (onRemove === undefined)
    return (
      <span data-chip={kind} inert={isHidden} title={text} {...chipStyles}>
        {label}
      </span>
    );

  return (
    <button
      aria-label={removeText ?? common.remove(text)}
      data-chip={kind}
      inert={isHidden}
      onClick={onRemove}
      title={returnsToStart ? removeText : text}
      type='button'
      {...chipStyles}
    >
      {label}
      <span {...stylex.props(styles.cross)}>
        {returnsToStart ? (
          <RestoreIcon size={ICON_SIZE_MD} />
        ) : (
          <MenuCloseIcon size={ICON_SIZE_XS} />
        )}
      </span>
    </button>
  );
};
