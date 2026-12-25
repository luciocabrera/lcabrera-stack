import { RouteErrorBoundary, useNotifyOnError } from '@lcabrera/ui';

import type { Route } from './+types/root';

export const ErrorBoundary = ({ error }: Route.ErrorBoundaryProps) => {
  useNotifyOnError(error);

  return (
    <RouteErrorBoundary
      defaultMessage='There is no swatch at this address.'
      error={error}
    />
  );
};
