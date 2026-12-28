import type { CompilerReport, UiBuildForm } from './uiBuild.types.ts';

type FindUiBuildProblemsArgs = {
  readonly form: UiBuildForm;
  readonly report: CompilerReport;
  readonly servedCacheMarks: (fileName: string) => number | undefined;
};

export const findUiBuildProblems = ({
  form,
  report,
  servedCacheMarks,
}: FindUiBuildProblemsArgs) => {
  const { app, chunks, ui } = report;
  const isCompiled = form === 'compiled';
  const checks = [
    {
      failed: ui.total === 0,
      problem: 'no module of packages/ui/src is in the build',
    },
    {
      failed: app.compiled === 0,
      problem: "none of the application's own modules has a compiler cache",
    },
    {
      failed: isCompiled && ui.compiled === 0,
      problem: `none of the ${String(ui.total)} ui modules has a compiler cache`,
    },
    {
      failed: !isCompiled && ui.compiled !== 0,
      problem: `${String(ui.compiled)} of the ${String(ui.total)} ui modules have a compiler cache`,
    },
    ...chunks.map(({ cacheMarks, fileName }) => ({
      failed: servedCacheMarks(fileName) !== cacheMarks,
      problem: `${fileName} is missing or is not the file the report describes`,
    })),
  ];

  return checks.filter(({ failed }) => failed).map(({ problem }) => problem);
};
