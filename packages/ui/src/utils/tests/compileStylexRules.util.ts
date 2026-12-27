/**
 * Compiles StyleX modules with the StyleX plugin and lists the single-class rules they emit.
 * jsdom applies no compiled CSS, so a test that needs the value a class sets reads it from these rules.
 */

import type { StylexModuleSource } from './tests.types';

import { compileStylexCode } from './compileStylexCode.util';
import { inlineStylexConstants } from './inlineStylexConstants.util';
import { readStylexRules } from './readStylexRules.util';

export const compileStylexRules = async (
  modules: readonly StylexModuleSource[],
) => {
  const outputs = await Promise.all(
    modules.map((module) => compileStylexCode(module)),
  );

  return readStylexRules(inlineStylexConstants(outputs.join('\n')));
};
