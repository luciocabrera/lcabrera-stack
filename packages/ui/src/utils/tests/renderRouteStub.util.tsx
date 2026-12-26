import type { ReactNode } from 'react';

import { render } from '@testing-library/react';
import { createRoutesStub } from 'react-router';

export const renderRouteStub = (Component: () => ReactNode) => {
  const Stub = createRoutesStub([{ Component, path: '/' }]);

  return render(<Stub />);
};
