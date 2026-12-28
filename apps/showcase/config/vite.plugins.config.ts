import { createReactRouterPluginsConfig } from '@lcabrera/vite-config/plugins';

import { compilerReport } from './compilerReport.plugin.ts';
import { getModuleOwner } from './getModuleOwner.util.ts';
import { readUiBuildForm } from './readUiBuildForm.util.ts';
import { UI_BUILD_ENV } from './uiBuild.constants.ts';

const uiBuildForm = readUiBuildForm(process.env[UI_BUILD_ENV]);

export const pluginsConfig = createReactRouterPluginsConfig({
  appRootUrl: import.meta.url,
  babelConfigOverrides: {
    ...(uiBuildForm === 'uncompiled' && {
      plugins: [
        [
          'babel-plugin-react-compiler',
          { sources: (file: string) => getModuleOwner(file) === 'app' },
        ],
      ],
    }),
    presets: [
      [
        '@babel/preset-typescript',
        { allExtensions: true, allowDeclareFields: true, isTSX: true },
      ],
    ],
  },
  babelIncludePattern: /\/src\/(?!.*\.test\.).*\.[jt]sx?(\?.*)?$/,
  pluginsAfter: uiBuildForm === undefined ? [] : [compilerReport()],
  // The StyleX alias for @lcabrera/ui's source. It is a path into this repo's
  // layout, so the config package takes it as an option and defaults to none
  // (ADR-069) — resolved against `appRootUrl`, which sits at <workspace>/config/.
  stylexAliases: { '@lcabrera/ui/*': '../../../packages/ui/src/*' },
});
