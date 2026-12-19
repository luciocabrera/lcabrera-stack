import type { LoaderFunctionArgs } from 'react-router';

import { getRootLoaderData } from '@lcabrera/ui/routing/shared/getRootLoaderData.util';

import { APP_ID } from '@/constants/app.constants';
import { DEFAULT_LANGUAGE, LANGUAGES } from '@/i18n/i18n.constants';
import { isEvalsDashboardEnabled } from '@/routes/evals/.server/requireEvalsDashboard.service';

export const loader = ({ request }: LoaderFunctionArgs) => ({
  ...getRootLoaderData({
    appId: APP_ID,
    defaultLanguage: DEFAULT_LANGUAGE,
    languages: LANGUAGES,
    request,
  }),
  isEvalsDashboardEnabled: isEvalsDashboardEnabled(),
});
