import type { Navigation } from 'react-router';

import { PERSIST_COOKIE_REVALIDATE_FIELD } from '#ui/constants/globalSettings.constants';

import { isPersistCookieAction } from '../actions/isPersistCookieAction.util';

type IsWriteSubmissionArgs = Partial<
  Pick<Navigation, 'formAction' | 'formData' | 'formMethod'>
>;

export const isWriteSubmission = ({
  formAction,
  formData,
  formMethod,
}: IsWriteSubmissionArgs) =>
  formMethod !== undefined &&
  formMethod !== 'GET' &&
  (!isPersistCookieAction(formAction) ||
    formData?.has(PERSIST_COOKIE_REVALIDATE_FIELD) === true);
