import * as stylex from '@stylexjs/stylex';
import { useId, useRef, useState } from 'react';
import { useLocation } from 'react-router';

import { Button } from '#ui/components/Button';
import { MenuCloseIcon, MenuIcon } from '#ui/components/Icons';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { NavigationBody } from '../NavigationBody/NavigationBody.component';
import { NavigationFooter } from '../NavigationFooter/NavigationFooter.component';
import { useDismissMenu } from './hooks/useDismissMenu.hook';
import { NavigationPhoneMenuContext } from './NavigationPhoneMenu.context';
import { styles } from './NavigationPhoneMenu.stylex';

export const NavigationPhoneMenu = () => {
  const { navigation } = useTranslations();
  const { key: locationKey } = useLocation();
  const menuId = useId();
  const barRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [shownLocationKey, setShownLocationKey] = useState(locationKey);

  if (shownLocationKey !== locationKey) {
    setShownLocationKey(locationKey);
    setIsOpen(false);
  }

  const handleDismiss = () => {
    setIsOpen(false);
  };
  const handleToggle = () => {
    setIsOpen(!isOpen);
  };

  useDismissMenu({ isOpen, onDismiss: handleDismiss, ref: barRef });

  return (
    <>
      <div
        data-testid='navigation-phone-bar'
        ref={barRef}
        {...stylex.props(styles.bar)}
      >
        <span {...stylex.props(styles.title)}>{navigation.title}</span>
        <Button
          aria-controls={isOpen ? menuId : undefined}
          aria-expanded={isOpen}
          aria-label={navigation.label}
          customStylex={styles.toggle}
          icon={isOpen ? <MenuCloseIcon /> : <MenuIcon />}
          isIconOnly
          onClick={handleToggle}
          size='md'
          variant='ghost'
        />
        {Boolean(isOpen) && (
          <div id={menuId} {...stylex.props(styles.menu)}>
            <NavigationPhoneMenuContext value>
              <NavigationBody />
              <NavigationFooter />
            </NavigationPhoneMenuContext>
          </div>
        )}
      </div>
      {Boolean(isOpen) && (
        <div
          data-testid='navigation-phone-overlay'
          {...stylex.props(styles.overlay)}
        />
      )}
    </>
  );
};
