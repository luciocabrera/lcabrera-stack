import type { ShouldRevalidateFunctionArgs } from 'react-router';

import { PERSIST_COOKIE_REVALIDATE_FIELD } from '#ui/constants/globalSettings.constants';

import { isPersistCookieAction } from './isPersistCookieAction.util';

export const shouldRevalidatePersistCookieAction = ({
  actionStatus,
  defaultShouldRevalidate,
  formAction,
  formData,
}: ShouldRevalidateFunctionArgs) => {
  return (
    (actionStatus !== 204 ||
      !isPersistCookieAction(formAction) ||
      formData?.has(PERSIST_COOKIE_REVALIDATE_FIELD) === true) &&
    defaultShouldRevalidate
  );
};
