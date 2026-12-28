/**
 * Proves which form of `@lcabrera/ui` a finished showcase build holds, so the
 * compiled and the uncompiled browser run cannot silently be the same one.
 * The global setup of the browser suite runs it; `COMMANDS.md` has the details.
 *
 * Usage: SHOWCASE_UI_BUILD=<compiled|uncompiled> node scripts/check-ui-build.mjs <build directory>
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

const readIfPresent = (file) =>
  existsSync(file) ? readFileSync(file, 'utf8') : undefined;

const findProblemsIn = (directory, form) => {
  const report = readIfPresent(path.join(directory, COMPILER_REPORT_FILE));

  if (report === undefined) return [`there is no ${COMPILER_REPORT_FILE}`];

  return findUiBuildProblems({
    form,
    report: JSON.parse(report),
    servedCacheMarks: (fileName) => {
      const code = readIfPresent(path.join(directory, fileName));
      return code === undefined ? undefined : countCacheMarks(code);
    },
  });
};

try {
  const form = readUiBuildForm(process.env[UI_BUILD_ENV]) ?? 'compiled';
  const problems = ['client', 'server'].flatMap((side) =>
    findProblemsIn(path.join(process.argv[2], side), form).map(
      (problem) => `build/${side}: ${problem}`,
    ),
  );

  if (problems.length === 0) {
    console.log(`The ui in this build is ${form}.`);
  } else {
    console.error(
      `The ui in this build is not ${form}. Build it with ${UI_BUILD_ENV}=${form}.\n${problems.join('\n')}`,
    );
    process.exitCode = 1;
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
