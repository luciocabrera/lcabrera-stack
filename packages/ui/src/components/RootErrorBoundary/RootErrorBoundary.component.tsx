import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { RootErrorBoundaryProps } from './RootErrorBoundary.types';

export const RootErrorBoundary = ({ error }: RootErrorBoundaryProps) => {
  const { errors } = useTranslations();
  let details = errors.rootMessage;
  let stack: string | undefined;

  if (import.meta.env.DEV && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main>
      <h1>{errors.rootTitle}</h1>
      <p>{details}</p>
      {Boolean(stack) && (
        <pre>
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
};
