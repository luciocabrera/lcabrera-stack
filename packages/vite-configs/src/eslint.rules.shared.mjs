/**
 * The rule blocks both ESLint factories set identically.
 *
 * Package-internal: it is not in `exports`, because it is here to keep one copy
 * of these blocks rather than to be a contract. The two factories are otherwise
 * independent — one carries the React/StyleX layers, the other deliberately does
 * not — and these were the only part that had drifted apart by being written
 * twice.
 *
 * The `security/*` escalations are from `warn` to `error` so a
 * bulk-suppression baseline can cover the inherited findings while NEW
 * occurrences fail the gate: suppressions only apply at error severity, so a
 * warning is unbaselineable and therefore unenforceable.
 */

export const SHARED_PLUGIN_RULE_SEVERITIES = {
  'perfectionist/sort-imports': [
    'error',
    { order: 'asc', partitionByComment: { block: true }, type: 'natural' },
  ],
  'security/detect-non-literal-fs-filename': 'error',
  'security/detect-non-literal-regexp': 'error',
  'security/detect-object-injection': 'off',
  'security/detect-unsafe-regex': 'error',
  'unicorn/consistent-boolean-name': [
    'error',
    {
      prefixes: {
        are: true,
      },
    },
  ],
  'unicorn/filename-case': 'off',
  // Both spellings of a Node builtin import pass. The rule's default asks for
  // `import path from 'node:path'`, on the reading that `path.join(a, b)` says
  // at the call site what a bare `join(a, b)` does not. That is a fair point and
  // it is not free here: `path` is also the obvious name for the thing itself,
  // and the tooling scripts bind it — `const path = join(directory, name)` — in
  // dozens of places, where a default import would be shadowed inside the very
  // function that needs it. Renaming real variables to satisfy a spelling is
  // the wrong way round, and a second import name for one module is worse than
  // the mix. Both styles are legible; neither is a defect.
  //
  // The key is `path`, not `node:path`: the rule strips the `node:` prefix
  // before it looks a module up, so a `node:`-prefixed key matches nothing and
  // leaves the default in force — which reads exactly like a config that
  // applied.
  'unicorn/import-style': [
    'error',
    { styles: { path: { default: true, named: true } } },
  ],
  'unicorn/name-replacements': 'off',
  'unicorn/no-array-reduce': 'off',
  // Purely stylistic: it rejects the ` * ` line prefix that editors insert
  // into every JSDoc block. It changes no behaviour and catches no bug.
  'unicorn/no-asterisk-prefix-in-documentation-comments': 'off',
  // Each report is a pure factory call — `export default defineConfig(...)`,
  // `export default createRule(...)`, a config array — and the only fix is to
  // bind the same call to a variable first.
  'unicorn/no-top-level-side-effects': 'off',
  // A `flatMap` callback may return a bare value, but one that returns an
  // array from every branch shows "zero, one or many" at a glance, and the
  // bare value saves one allocation.
  'unicorn/no-unnecessary-array-flat-map': 'off',
  // Two positions are exempt, both because the fixer is unsafe there rather
  // than because the rule is wrong.
  //
  // `checkArguments`: in argument position the rule cannot tell a redundant
  // `undefined` from a load-bearing one, and its fixer deletes both.
  // `reduce(fn, undefined)` proves it — dropping the initial value changes an
  // empty array from `undefined` to a thrown TypeError, which is what it did
  // to `earliestDay` before a suite caught it.
  //
  // `checkArrowFunctionBody`: it rewrites `() => undefined` to `() => {}`,
  // which is the same value and a worse callback. Biome then reports the
  // result twice over — `noEmptyBlockStatements`, and
  // `useIterableCallbackReturn` where the callback feeds `map()`.
  //
  // A useless `undefined` in a return or a variable is still reported.
  'unicorn/no-useless-undefined': [
    'error',
    { checkArguments: false, checkArrowFunctionBody: false },
  ],
  // One spelling of NaN and Infinity for every analyser: the global constants
  // are reported in favour of `Number.NaN` and `Number.POSITIVE_INFINITY`,
  // which is also what Biome's `useNumberNamespace` and Sonar's S7773 ask for.
  // The recommended preset ships the opposite rule on as well, and no code can
  // satisfy both.
  'unicorn/prefer-global-number-constants': 'off',
  // The auto-fixer rewrites http:// to https:// inside string literals, which
  // silently corrupts test fixtures and local-dev URLs — a fixture asserting
  // that an http origin is rejected became https, and the test inverted.
  'unicorn/prefer-https': 'off',
  'unicorn/prefer-number-properties': [
    'error',
    { checkInfinity: true, checkNaN: true },
  ],
  'unicorn/prefer-query-selector': 'off',
  // The rule merges an `if` that returns with the `return` after it.
  // `only-single-line` keeps that where the condition and both values each fit
  // on one line, and leaves a multi-line guard as it is.
  'unicorn/prefer-ternary': ['error', 'only-single-line'],
  'unicorn/prevent-abbreviations': 'off',
  // Off deliberately and temporarily, not as a verdict on the rule: its
  // default `multiline` fixer rewrites every one-line `/** … */` doc comment
  // into an asterisk-less three-line block, which is not JSDoc, and choosing
  // between that, `single-line` and off is a house-style call that should not
  // be made under release pressure. #828 decides it; an off-switch with no
  // expiry is how `minimumReleaseAgeExclude` rotted.
  'unicorn/single-line-block-comment-style': 'off',
};

/**
 * The config block for plain JavaScript files — a project's own tooling and
 * config scripts, which are Node whatever the workspace around them targets.
 *
 * `globals` is a parameter rather than an import because the two factories reach
 * it differently: the base one imports it statically, and the React one resolves
 * it from the consumer's own `tsconfigRootDir`.
 *
 * @param {{ globals: { node: Record<string, unknown> } }} args
 */
export const createNodeScriptFileConfig = ({ globals }) => ({
  files: ['**/*.js', '**/*.mjs', '**/*.cjs'],
  languageOptions: {
    ecmaVersion: 'latest',
    globals: {
      ...globals.node,
    },
  },
  rules: {
    'no-console': 'off',
    'unicorn/prefer-module': 'off',
    'unicorn/prevent-abbreviations': 'off',
  },
});

/**
 * The narrower block for the scripts a repository runs on itself.
 *
 * These five settings rest on one fact, and it is a fact about a file's
 * position rather than its language: a file under `scripts/`, or a config file
 * a tool loads, is a command a developer ran. The block above cannot carry
 * them, because it is every plain-JavaScript file a consumer has — including
 * the `.mjs` that serves a request, which is the code `detect-non-literal-fs-filename`
 * exists for.
 *
 * The three `security/*` entries are the judgements here; the rest are facts
 * about the runtime. Each of those rules exists to catch untrusted input
 * reaching a dangerous construct, and a file in this block has no untrusted
 * input: it is a command a developer ran, over paths and text the repository or
 * the command line gave it.
 *
 * `detect-non-literal-fs-filename` flags any `readFileSync(x)` with a computed
 * path, because it cannot trace where `x` came from and a path built from a
 * request is how directory traversal works. Building that path with `join()` is
 * the whole job here.
 *
 * `detect-unsafe-regex` and `detect-non-literal-regexp` are the same argument
 * about a different construct: catastrophic backtracking is an attack when the
 * subject is a request, and a slow scan of the repository's own markdown when it
 * is not. The heuristic behind the first is a star-height approximation that
 * reports ordinary anchored patterns.
 *
 * All three stay on wherever a request could reach, which is everywhere this
 * block does not match. Scope them back the moment one of these files starts
 * serving something.
 *
 * `unicorn/max-nested-calls` goes from three to four here and nowhere else.
 * Four is what `JSON.parse(readFileSync(join(root, name), 'utf8'))` costs, and
 * a script that reads a file it composed a path for is the shape of every file
 * in this block. Naming an intermediate for each is longer, not clearer. TypeScript
 * source keeps three, and real complexity is measured rather than approximated
 * by nesting depth — that is what the fallow health thresholds are for.
 *
 * `unicorn/no-null` is off for a reason that is not style. In a file like this
 * `null` is usually somebody else's value or a visible one: it is what
 * `RegExp#exec` returns and what `child_process` puts in `status` for a signal,
 * it is the second argument `JSON.stringify` takes, and in a report it is an
 * absence a reader can see where `undefined` is a key that vanishes. The rest
 * are tests whose subject is `null` itself. `undefined` remains the repository's
 * absent value everywhere the rule still applies.
 *
 * `patterns` adds further positions with the same fact: a repository whose
 * own commands live in a directory not named `scripts/` names it here, and
 * the block applies there as it does under `scripts/`.
 *
 * @param {readonly string[]} [patterns]
 */
export const createToolingScriptFileConfig = (patterns = []) => ({
  files: [
    '**/scripts/**/*.{js,mjs,cjs}',
    '**/*.config.{js,mjs,cjs}',
    ...patterns,
  ],
  rules: {
    'perfectionist/sort-objects': [
      'error',
      {
        type: 'unsorted',
        useConfigurationIf: {
          allNamesMatchPattern:
            '^(?:types|import|require|node|browser|development|production|default)$',
        },
      },
      { order: 'asc', type: 'natural' },
    ],
    'security/detect-non-literal-fs-filename': 'off',
    'security/detect-non-literal-regexp': 'off',
    'security/detect-unsafe-regex': 'off',
    'unicorn/max-nested-calls': ['error', { max: 4 }],
    'unicorn/no-null': 'off',
  },
});

/**
 * The narrower block for CommonJS files, which `.cjs` declares a file to be.
 *
 * `require()` is not a lapse there, it is the module system the extension
 * selects — so the rule that bans it has nothing to say about these files. It
 * is deliberately not folded into the Node block above: a `require()` in a
 * `.mjs` file is a real error, and that block covers `.mjs` too.
 */
export const createCommonJsFileConfig = () => ({
  files: ['**/*.cjs'],
  rules: {
    '@typescript-eslint/no-require-imports': 'off',
  },
});

/**
 * The narrower block for tests, which `.test.*`, `.spec.*` and an `e2e/`
 * directory declare a file to be.
 *
 * `unicorn/no-unnecessary-parameters` reports a parameter that receives the
 * same value at every call. In a test nearly every such parameter belongs to a
 * helper that the current cases happen to call the same way, and inlining the
 * value makes a general helper specific to them. Source code keeps the rule.
 */
export const createTestFileConfig = () => ({
  files: [
    '**/*.{test,spec}.{js,mjs,cjs,jsx,ts,mts,cts,tsx}',
    '**/e2e/**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}',
  ],
  rules: {
    'unicorn/no-unnecessary-parameters': 'off',
  },
});

export const createTypeScriptFileConfig = () => ({
  files: ['**/*.{ts,mts,cts,tsx}'],
  rules: {
    'unicorn/prefer-smaller-scope': 'off',
  },
});
