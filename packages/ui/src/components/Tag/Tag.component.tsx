import * as stylex from '@stylexjs/stylex';

import { Button } from '#ui/components/Button';
import { MenuCloseIcon } from '#ui/components/Icons';
import { ICON_SIZE_XS } from '#ui/design-system/constants/iconSizes.constants';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TagProps } from './Tag.types';

import { styles } from './Tag.stylex';

export const Tag = ({
  customStylex,
  isDisabled = false,
  label,
  labelId,
  onRemove,
}: TagProps) => {
  const translations = useTranslations();

  return (
    <span
      {...stylex.props(
        styles.tag,
        isDisabled && styles.tagDisabled,
        customStylex,
      )}
    >
      <span
        id={labelId}
        {...stylex.props(styles.label, isDisabled && styles.labelDisabled)}
      >
        {label}
      </span>
      {!isDisabled && onRemove !== undefined && (
        <Button
          aria-label={translations.common.remove(label)}
          icon={<MenuCloseIcon size={ICON_SIZE_XS} />}
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          size='embedded'
          tooltipContent={translations.common.remove(label)}
          variant='ghost'
        />
      )}
    </span>
  );
};
