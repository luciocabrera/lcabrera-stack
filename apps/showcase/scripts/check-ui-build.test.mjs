import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import {
  createFixtureRoots,
  writeIn,
} from '../../../packages/repo-standards/scripts/repo-fixtures.mjs';

const MARK = 'Symbol.for(`react.memo_cache_sentinel`)';
const SIDES = ['client', 'server'];
const fixtures = createFixtureRoots('check-ui-build-');

const writeBuild = ({ code = MARK, uiCompiled }) => {
  const root = fixtures.make();
  const report = {
    app: { compiled: 1, total: 1 },
    chunks: [{ cacheMarks: 1, fileName: 'assets/a.js' }],
    ui: { compiled: uiCompiled, total: 2 },
  };

  for (const side of SIDES) {
    writeIn(root)(`${side}/compiler-report.json`, JSON.stringify(report));
    writeIn(root)(`${side}/assets/a.js`, code);
  }

  return root;
};

const runCheck = async ({ directory, form }) => {
  const log = vi.spyOn(console, 'log').mockReturnValue();
  const error = vi.spyOn(console, 'error').mockReturnValue();
  vi.stubEnv('SHOWCASE_UI_BUILD', form);
  vi.stubGlobal('process', {
    argv: ['node', 'check-ui-build.mjs', directory],
    env: process.env,
    exitCode: undefined,
  });
  vi.resetModules();
  await import('./check-ui-build.mjs');

  return {
    errors: error.mock.calls.flat(),
    exitCode: process.exitCode,
    output: log.mock.calls.flat(),
  };
};

const refusal = (form, problems) => ({
  errors: [
    [
      `The ui in this build is not ${form}. Build it with SHOWCASE_UI_BUILD=${form}.`,
      ...problems,
    ].join('\n'),
  ],
  exitCode: 1,
  output: [],
});

describe('check-ui-build', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    fixtures.removeAll();
  });

  it.each([
    { expected: 'compiled', form: 'compiled', uiCompiled: 1 },
    { expected: 'uncompiled', form: 'uncompiled', uiCompiled: 0 },
    { expected: 'compiled', form: undefined, uiCompiled: 1 },
  ])(
    'accepts a build whose ui is $expected for $form',
    async ({ expected, form, uiCompiled }) => {
      expect(
        await runCheck({ directory: writeBuild({ uiCompiled }), form }),
      ).toStrictEqual({
        errors: [],
        exitCode: undefined,
        output: [`The ui in this build is ${expected}.`],
      });
    },
  );

  it('refuses a build whose ui has the other form', async () => {
    expect(
      await runCheck({
        directory: writeBuild({ uiCompiled: 1 }),
        form: 'uncompiled',
      }),
    ).toStrictEqual(
      refusal(
        'uncompiled',
        SIDES.map(
          (side) =>
            `build/${side}: 1 of the 2 ui modules have a compiler cache`,
        ),
      ),
    );
  });

  it('refuses a build with no report', async () => {
    expect(
      await runCheck({ directory: fixtures.make(), form: 'uncompiled' }),
    ).toStrictEqual(
      refusal(
        'uncompiled',
        SIDES.map((side) => `build/${side}: there is no compiler-report.json`),
      ),
    );
  });

  it('refuses a report about other files', async () => {
    expect(
      await runCheck({
        directory: writeBuild({ code: '', uiCompiled: 0 }),
        form: 'uncompiled',
      }),
    ).toStrictEqual(
      refusal(
        'uncompiled',
        SIDES.map(
          (side) =>
            `build/${side}: assets/a.js is missing or is not the file the report describes`,
        ),
      ),
    );
  });

  it('refuses a report about a file the build does not have', async () => {
    const directory = fixtures.make();
    const report = {
      app: { compiled: 1, total: 1 },
      chunks: [{ cacheMarks: 0, fileName: 'gone.js' }],
      ui: { compiled: 0, total: 2 },
    };
    for (const side of SIDES) {
      writeIn(directory)(
        `${side}/compiler-report.json`,
        JSON.stringify(report),
      );
    }

    expect(await runCheck({ directory, form: 'uncompiled' })).toStrictEqual(
      refusal(
        'uncompiled',
        SIDES.map(
          (side) =>
            `build/${side}: gone.js is missing or is not the file the report describes`,
        ),
      ),
    );
  });
});
