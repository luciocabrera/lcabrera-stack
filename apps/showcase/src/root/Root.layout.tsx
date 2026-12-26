import type { LayoutProps } from '@lcabrera/ui';

import { AppDocument } from '@lcabrera/ui';
import { pageTransitionStyles } from '@lcabrera/ui/design-system/tokens/pageTransition.stylex';
import { useRouteLoaderData } from 'react-router';

import { THEMES } from '@/theme/themes';

import type { loader as rootLoader } from './root.loader';

export const Layout = ({ children }: LayoutProps) => {
  const rootData = useRouteLoaderData<typeof rootLoader>('root');

  return (
    <AppDocument
      customStylex={pageTransitionStyles.root}
      rootData={rootData}
      themes={THEMES}
    >
      {children}
    </AppDocument>
  );
};
