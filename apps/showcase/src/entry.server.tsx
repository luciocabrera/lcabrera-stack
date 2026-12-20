import { createHandleRequest } from '@lcabrera/ui/server';

import { LANGUAGES } from '@/i18n/i18n.constants';
import { loadTranslations } from '@/i18n/translations';

const { handleRequest, streamTimeout } = createHandleRequest();

await Promise.all(LANGUAGES.map((language) => loadTranslations(language)));

export { streamTimeout };
export default handleRequest;
