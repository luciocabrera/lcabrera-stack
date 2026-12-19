import { RootErrorBoundary, TranslationsProvider } from '@lcabrera/ui';
import { useRouteLoaderData } from 'react-router';

import { DEFAULT_LANGUAGE } from '@/i18n/i18n.constants';
import { getTranslations } from '@/i18n/translations';

import type { Route } from '../+types/root';
import type { loader } from './root.loader';

export const ErrorBoundary = ({ error }: Route.ErrorBoundaryProps) => {
  const language =
    useRouteLoaderData<typeof loader>('root')?.language ?? DEFAULT_LANGUAGE;

  return (
    <TranslationsProvider translations={getTranslations(language)}>
      <RootErrorBoundary error={error} />
    </TranslationsProvider>
  );
};
