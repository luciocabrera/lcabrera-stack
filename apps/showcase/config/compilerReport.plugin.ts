import type { Plugin, Rolldown } from 'vite-plus';

import { countCacheMarks } from './countCacheMarks.util.ts';
import { createCompilerReport } from './createCompilerReport.util.ts';
import { COMPILER_REPORT_FILE } from './uiBuild.constants.ts';

export const compilerReport = (): Plugin => ({
  generateBundle(this: Rolldown.PluginContext, _options, bundle) {
    const chunks = Object.values(bundle).filter(
      (output) => output.type === 'chunk',
    );
    const report = createCompilerReport({
      chunks: chunks.map(({ fileName, modules }) => ({
        cacheMarks: countCacheMarks(
          Object.values(modules)
            .map(({ code }) => code)
            .join('\n'),
        ),
        fileName,
      })),
      importsOf: (id) => this.getModuleInfo(id)?.importedIds ?? [],
      moduleIds: chunks.flatMap(({ modules }) => Object.keys(modules)),
    });

    this.emitFile({
      fileName: COMPILER_REPORT_FILE,
      source: JSON.stringify(report),
      type: 'asset',
    });
  },
  name: 'compiler-report',
});
