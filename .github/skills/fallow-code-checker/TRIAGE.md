# Reading a fallow finding before labelling it

Reference for step 4 of the `fallow-code-checker` skill. Each section is a
fact about how fallow builds its module graph that decides whether a finding
can be a false positive. Fallow's own agent skill documents them, adapted here
to this repository's rules. Re-derive any of them for the installed version
with the two commands below rather than trusting this page.

## Ask fallow why first

`vp run fallow:dead-code --trace <file>:<export> --format json` prints the
evidence for one export: `direct_references`, every barrel it passes through in
`re_export_chains`, `is_entry_point`, a `reason`, and `kept_by_tag` when a JSDoc
tag keeps it. Without `--format json` the same trace is printed as prose,
without those field names. `vp run fallow:full explain <rule>` states what a
rule checks. A "potential false positive" label needs a trace behind it.

## Not a reason to call a finding false

Fallow follows each of these, so a finding that involves one still stands:

- an export re-exported through barrel files, with `export *` or by name, at
  any depth. A JSON trace of an unused export lists the barrels in
  `re_export_chains` with a `reference_count` of 0;
- `import()` of a template literal with a static prefix, and
  `import.meta.glob`;
- a method called on an instance of its class;
- a type referenced only from a JSDoc `import()` annotation in a `.mjs` file.

## Where fallow cannot see

These make a finding a real candidate for the
[`false-positive`](../false-positive/SKILL.md) skill, never a dismissal on
their own:

- `import(variable)` with no static prefix;
- an export picked at runtime by a conditional that fallow cannot evaluate.

## What hides a finding

A clean result is evidence only when nothing below applies.

- **A JSDoc visibility tag.** An export under a `/** @public */`,
  `/** @internal */`, `/** @beta */` or `/** @alpha */` block is never
  reported, consumer or not. The repository's comment rule keeps `@internal` in
  `.ts` files, so a tagged export that nothing imports passes dead-code
  silently. A JSON trace reports the tag in `kept_by_tag`. A line comment such as
  `// @internal` does not count.
- **An entry file.** Every export of a file that `entry` or `supportEntry`
  matches counts as used in a default run; see the entry policy in
  [CONFIGURATION.md](CONFIGURATION.md#configuration).
- **`-w`.** It filters the findings reported, not the graph analysed.
- **The configuration.** `ignoreExports`, `ignorePatterns` and
  `ignoreDependencies` in `.fallowrc.json` drop exports, files and dependencies
  from every scan, and a rule set to `off` in an `overrides` entry stops it for
  the files that entry matches. Read the current `.fallowrc.json` before
  trusting a clean result on a path any of them covers.

## Remedies fallow suggests that this repository does not take

Fallow's documentation offers these. A scan applies none of them.

- `// fallow-ignore-next-line`, `// fallow-ignore-file`, `/** @expected-unused
  */` and a rule set to `off` are suppressions. Rule 11 allows one only after
  the `false-positive` skill's panel confirms the finding is false.
- `fallow fix --yes` deletes what fallow reports, without the per-finding
  verification this skill exists for.
- `--save-baseline` rewrites what the audit gate compares against. The
  baselines are tracked for that reason, and the public packages never take
  one.
- A new `ignoreExports`, `ignorePatterns`, `ignoreDependencies`, `entry`,
  `supportEntry`, `dynamicallyLoaded`, `publicPackages` or `keepExportTags` value, or a rule
  turned `off` in `overrides`, changes what fallow reports across the whole
  repository. A report can propose one, with the trace that motivates it;
  the change itself follows the entry policy in
  [CONFIGURATION.md](CONFIGURATION.md#configuration).
