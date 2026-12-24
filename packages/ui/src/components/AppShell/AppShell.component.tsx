import type { MouseEvent } from 'react';

import * as stylex from '@stylexjs/stylex';
import { useId, useRef } from 'react';
import { Outlet } from 'react-router';

import { AppNavigation } from '#ui/components/AppNavigation';
import { NotificationCenter } from '#ui/components/NotificationCenter';
import {
  useGetAppAfterContent,
  useGetAppBeforeContent,
} from '#ui/contexts/AppConfigContext/selectors';
import { accessibility } from '#ui/design-system/tokens/commons.stylex';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { AppBackground } from '../AppBackground';
import { AppDotted } from '../AppDotted';
import { styles } from './AppShell.stylex';

export const AppShell = () => {
  const { navigation } = useTranslations();
  const afterContent = useGetAppAfterContent();
  const beforeContent = useGetAppBeforeContent();
  const mainId = useId();
  const mainRef = useRef<HTMLElement>(null);

  const handleSkipToContent = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    mainRef.current?.focus();
  };

  return (
    <AppBackground>
      <a
        href={`#${mainId}`}
        onClick={handleSkipToContent}
        {...stylex.props(
          accessibility.visuallyHiddenUntilFocused,
          styles.skipLink,
        )}
      >
        {navigation.skipToContent}
      </a>
      <div {...stylex.props(styles.layout)}>
        <AppNavigation />
        <AppDotted>
          {beforeContent}
          <main
            id={mainId}
            ref={mainRef}
            tabIndex={-1}
            {...stylex.props(styles.main)}
          >
            <Outlet />
          </main>
          {afterContent}
        </AppDotted>
      </div>
      <NotificationCenter />
    </AppBackground>
  );
};
