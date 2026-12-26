import { useId } from 'react';

import type { NavbarFoldableGroupProps } from './NavbarFoldableGroup.types';

import { useGroupFold } from '../hooks/useGroupFold.hook';
import { useIsGroupCurrent } from '../hooks/useIsGroupCurrent.hook';
import { NavbarGroupHeading } from '../NavbarGroupHeading/NavbarGroupHeading.component';
import { NavbarGroupList } from '../NavbarGroupList/NavbarGroupList.component';

export const NavbarFoldableGroup = ({
  group,
  size,
}: NavbarFoldableGroupProps) => {
  const headingId = useId();
  const listId = useId();
  const { isOpen, onToggle } = useGroupFold(group);
  const isCurrent = useIsGroupCurrent(group.items);

  return (
    <>
      <NavbarGroupHeading
        id={headingId}
        isCollapsible={group.isCollapsible ?? true}
        isCurrent={!isOpen && isCurrent}
        isOpen={isOpen}
        label={group.label}
        listId={listId}
        onToggle={onToggle}
        size={size}
      />
      <NavbarGroupList
        aria-labelledby={headingId}
        id={listId}
        isCompact={false}
        isFolded={!isOpen}
        items={group.items}
        orientation='vertical'
        size={size}
      />
    </>
  );
};
