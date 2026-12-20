import { hydrateApp } from '@lcabrera/ui/entry/hydrateApp.util';

import { loadTranslations } from '@/i18n/translations';

await loadTranslations(document.documentElement.lang);
hydrateApp();
