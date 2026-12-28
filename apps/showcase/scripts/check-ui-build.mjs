/**
 * Proves which form of `@lcabrera/ui` a finished showcase build holds, so the
 * compiled and the uncompiled browser run cannot silently be the same one.
 * The global setup of the browser suite runs it; `COMMANDS.md` has the details.
 *
 * Usage: SHOWCASE_UI_BUILD=<compiled|uncompiled> node scripts/check-ui-build.mjs
 * Exit codes: 0 the build has the expected form · 1 it does not, or cannot be read.
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { countCacheMarks } from '../config/countCacheMarks.util.ts';
import { findUiBuildProblems } from '../config/findUiBuildProblems.util.ts';
import { readUiBuildForm } from '../config/readUiBuildForm.util.ts';
import {
  COMPILER_REPORT_FILE,
  UI_BUILD_ENV,
} from '../config/uiBuild.constants.ts';

const BUILD_ROOT = path.join(import.meta.dirname, '../build');

const readBuildFile = (file) => {
  const target = path.join(BUILD_ROOT, file);
  return existsSync(target) ? readFileSync(target, 'utf8') : undefined;
};

const findProblemsIn = (side, form) => {
  const report = readBuildFile(`${side}/${COMPILER_REPORT_FILE}`);

  if (report === undefined) return [`there is no ${COMPILER_REPORT_FILE}`];

  return findUiBuildProblems({
    form,
    report: JSON.parse(report),
    servedCacheMarks: (fileName) => {
      const code = readBuildFile(`${side}/${fileName}`);
      return code === undefined ? undefined : countCacheMarks(code);
    },
  });
};

try {
  const form = readUiBuildForm(process.env[UI_BUILD_ENV]) ?? 'compiled';
  const problems = ['client', 'server'].flatMap((side) =>
    findProblemsIn(side, form).map((problem) => `build/${side}: ${problem}`),
  );

  if (problems.length > 0) {
    throw new Error(
      `The ui in this build is not ${form}. Build it with ${UI_BUILD_ENV}=${form}.\n${problems.join('\n')}`,
    );
  }

  console.log(`The ui in this build is ${form}.`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
