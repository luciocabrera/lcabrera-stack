import type { RefObject } from 'react';

import { useEffect, useRef, useState } from 'react';

import type { MenuPosition } from './TableActionsPopover.types';

import { applyRepositionOutcome } from './utils/applyRepositionOutcome.util';
import { closeTableActionsMenu } from './utils/closeTableActionsMenu.util';
import { getMenuBounds } from './utils/getMenuBounds.util';
import { handlePopoverToggle } from './utils/handlePopoverToggle.util';
import { handleToggleMenu } from './utils/handleToggleMenu.util';
import { resolveOpenMenuReposition } from './utils/resolveOpenMenuReposition.util';

type UseTableActionsPopoverPositionArgs = {
  readonly containerRef: RefObject<HTMLDivElement | null>;
  readonly isEnabled: boolean;
  readonly triggerId: string;
};

const readBounds = (containerElement: HTMLElement | null) =>
  getMenuBounds({
    containerElement,
    viewport: { height: globalThis.innerHeight, width: globalThis.innerWidth },
  });

export const useTableActionsPopoverPosition = ({
  containerRef,
  isEnabled,
  triggerId,
}: UseTableActionsPopoverPositionArgs) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuPosition, setMenuPosition] = useState<MenuPosition>();

  const closeMenu = () => {
    closeTableActionsMenu({ menuRef, setIsMenuOpen, setMenuPosition });
  };

  useEffect(() => {
    const menuElement = menuRef.current;
    const containerElement = containerRef.current;
    const triggerElement = document.getElementById(triggerId);

    if (!isEnabled || !menuElement || !containerElement || !triggerElement) {
      return;
    }

    const repositionWhenOpen = () => {
      applyRepositionOutcome({
        closeMenu: () => {
          closeTableActionsMenu({ menuRef, setIsMenuOpen, setMenuPosition });
        },
        outcome: resolveOpenMenuReposition({
          getContainerRect: () => readBounds(containerElement),
          menuElement,
          triggerElement,
        }),
        setMenuPosition,
      });
    };

    const resizeObserver =
      typeof ResizeObserver === 'undefined'
        ? undefined
        : new ResizeObserver(repositionWhenOpen);
    resizeObserver?.observe(containerElement);
    resizeObserver?.observe(menuElement);
    resizeObserver?.observe(triggerElement);

    const intersectionObserver =
      typeof IntersectionObserver === 'undefined'
        ? undefined
        : new IntersectionObserver(repositionWhenOpen, {
            root: containerElement,
            threshold: [0, 1],
          });
    intersectionObserver?.observe(triggerElement);

    return () => {
      intersectionObserver?.disconnect();
      resizeObserver?.disconnect();
    };
  }, [containerRef, isEnabled, triggerId]);

  return {
    closeMenu,
    handlePopoverToggle: () => {
      handlePopoverToggle({
        menuElement: menuRef.current,
        setIsMenuOpen,
        setMenuPosition,
      });
    },
    handleToggleMenu: () => {
      handleToggleMenu({
        closeMenu,
        getContainerRect: () => readBounds(containerRef.current),
        getTriggerElement: () => document.getElementById(triggerId),
        menuElement: menuRef.current,
        setIsMenuOpen,
        setMenuPosition,
      });
    },
    isMenuOpen,
    menuPosition,
    menuRef,
  };
};
