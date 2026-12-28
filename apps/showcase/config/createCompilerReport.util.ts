import type {
  CompilerReport,
  ModuleOwner,
  ReportedChunk,
} from './uiBuild.types.ts';

import { getModuleOwner } from './getModuleOwner.util.ts';

type CreateCompilerReportArgs = {
  readonly chunks: readonly ReportedChunk[];
  readonly importsOf: (id: string) => readonly string[];
  readonly moduleIds: readonly string[];
};

const COMPILER_RUNTIME = /(?:^|\/)react\/compiler-runtime(?:\.js)?$/u;

export const createCompilerReport = ({
  chunks,
  importsOf,
  moduleIds,
}: CreateCompilerReportArgs): CompilerReport => {
  const countModules = (owner: ModuleOwner) => {
    const owned = moduleIds.filter((id) => getModuleOwner(id) === owner);
    const compiled = owned.filter((id) =>
      importsOf(id).some((imported) => COMPILER_RUNTIME.test(imported)),
    );

    return { compiled: compiled.length, total: owned.length };
  };

  return { app: countModules('app'), chunks, ui: countModules('ui') };
};
