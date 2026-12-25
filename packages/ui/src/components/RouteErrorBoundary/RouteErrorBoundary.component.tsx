import * as stylex from '@stylexjs/stylex';
import {
  isRouteErrorResponse,
  useNavigate,
  useRevalidator,
} from 'react-router';

import { Button } from '#ui/components/Button';
import { ErrorDescriptive } from '#ui/components/Icons';
import { Title } from '#ui/components/Title';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { RouteErrorBoundaryProps } from './RouteErrorBoundary.types';

import { styles } from './RouteErrorBoundary.stylex';

export const RouteErrorBoundary = ({
  defaultMessage,
  error,
  icon,
  notFoundIllustration,
  title,
}: RouteErrorBoundaryProps) => {
  const { errors } = useTranslations();
  const { revalidate } = useRevalidator();
  const navigate = useNavigate();

  const details =
    import.meta.env.DEV && error instanceof Error
      ? error.message
      : defaultMessage;

  const isNotFound = isRouteErrorResponse(error) && error.status === 404;
  const illustration =
    isNotFound && notFoundIllustration !== undefined ? (
      notFoundIllustration
    ) : (
      <ErrorDescriptive />
    );

  const handleNavigateHome = async () => {
    await navigate('/');
  };

  return (
    <div {...stylex.props(styles.container)}>
      <Title icon={icon}>{title ?? errors.routeTitle}</Title>
      {illustration}
      <p>{details}</p>
      <div {...stylex.props(styles.actions)}>
        <Button onClick={handleNavigateHome} variant='primary'>
          {errors.home}
        </Button>
        <Button onClick={revalidate} variant='outline'>
          {errors.retry}
        </Button>
      </div>
    </div>
  );
};
