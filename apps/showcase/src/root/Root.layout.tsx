import type { LayoutProps } from '@lcabrera/ui';

import { AppDocument } from '@lcabrera/ui';
import { useRouteLoaderData } from 'react-router';

import type { loader as rootLoader } from './root.loader';

export const Layout = ({ children }: LayoutProps) => {
  const rootData = useRouteLoaderData<typeof rootLoader>('root');

  return <AppDocument rootData={rootData}>{children}</AppDocument>;
};
