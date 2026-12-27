import * as stylex from '@stylexjs/stylex';

import { Button } from '#ui/components/Button';
import { DisclosureIcon } from '#ui/components/Icons';
import { ICON_SIZE_SM } from '#ui/design-system/constants';

import type { NavbarGroupHeadingProps } from './NavbarGroupHeading.types';

import { styles } from './NavbarGroupHeading.stylex';

export const NavbarGroupHeading = ({
  id,
  isCollapsible,
  isCurrent,
  isOpen,
  label,
  listId,
  onToggle,
  size,
}: NavbarGroupHeadingProps) => {
  if (!isCollapsible) {
    return (
      <span id={id} {...stylex.props(styles.heading, styles.plain)}>
        {label}
      </span>
    );
  }

  return (
    <Button
      aria-controls={listId}
      aria-current={isCurrent || undefined}
      aria-expanded={isOpen}
      customStylex={[
        styles.heading,
        styles.toggle,
        isCurrent && styles.current,
      ]}
      icon={
        <span
          {...stylex.props(styles.chevron, !isOpen && styles.chevronFolded)}
        >
          <DisclosureIcon size={ICON_SIZE_SM} />
        </span>
      }
      iconStylex={styles.chevronSlot}
      id={id}
      onClick={onToggle}
      size={size}
      variant='ghost'
    >
      {label}
    </Button>
  );
};
