# Evals

Checks for the agent-facing surface: the skills under `.github/skills/`, the
subagents under `.claude/agents/` and the path rules under `.claude/rules/`.
`vp run harness:verify` already checks each one's frontmatter and that every
path it names resolves; nothing here repeats that. CI runs this directory in
[`agent-evals.yml`](../.github/workflows/agent-evals.yml), the model suites
once a month on `main` in
[`evals-scheduled.yml`](../.github/workflows/evals-scheduled.yml), and the
pull request report in [`eval-report.yml`](../.github/workflows/eval-report.yml). Locally, `check:push`
and `check:safe` run the rules check, and `test:all` and `test:ci` run the
suites' own tests.

| Suite                                    | Run locally                   | Calls a model |
| ---------------------------------------- | ----------------------------- | ------------- |
| [Rules consistency](./rules-consistency) | `vp run evals:rules:verify`   | no            |
| [Skill triggers](./skills)               | `vp run evals:skills`         | yes           |
| [Skill quality](./skill-quality)         | `vp run evals:skills:quality` | yes           |
| [Verifier fixtures](./verifier-fixtures) | `vp run evals:verifier`       | yes           |
| [False-positive panel](./fp-panel)       | `vp run evals:fp-panel`       | yes           |
| The suites' own tests                    | `vp run test:evals`           | no            |

## What a run leaves behind

Every runner, the tooled verifier (`vp run evals:verifier:tooled`) included,
writes one run envelope to `.tmp/eval-results/<suite>/<run_id>.json`, with the
run's transcripts beside it in `<run_id>/`. The envelope is the schema in
[`@repo/eval-history`](../packages/eval-history) and holds the run's identity,
settings and environment, the hash of every subject and task, and one trial per
session, with its tokens, cost and durations. Each suite's own output under
`.tmp/` is still written, and skill quality builds `report.html` from the
envelope.

Every file a runner writes is scrubbed as it is written, through
`writeScrubbed` in [`transcript-scrub.mjs`](./transcript-scrub.mjs): the
envelope, the transcripts, and each runner's own output under `.tmp/`, such as
`trials.json`, which CI uploads as an artifact. A test fails if a runner, or an `evals/` module it
imports, writes a file any other way outside its own scratch directory. The scrubber redacts the value of every environment
variable whose name marks it secret (a name ending in `TOKEN`, `SECRET`,
`PASSWORD`, `API_KEY`, `ACCESS_KEY`, `DATABASE_URL` and the like, with a value
of at least 8 characters), the password in any URL, with or without a user, and
known token shapes such as GitHub, npm and API keys, JWTs and private key
blocks. Each is replaced with `[REDACTED:<kind>]`. The size and sha256 the
envelope records are taken from the scrubbed file, and a file with nothing to
redact is written unchanged. A value is matched as written or JSON-escaped, so
the same secret URL-encoded, base64-encoded or wrapped across lines is not
caught unless its shape is.

The envelope is written on every way out: `complete` on a normal finish,
`partial` when the run throws, and `aborted` on Ctrl-C or SIGTERM. A runner
whose envelope fails the schema writes none, names each failing field and exits 1.

Beside the envelope's path, each runner prints a `Pass rate:` line. It gives
n, the number passed, the rate and its Wilson interval at the `z` in
[`regression.config.json`](#regression-thresholds). Errors, timeouts and skipped
trials are left out of n, and the line says how many there were. With fewer
counted trials than `minTrialsForRate`, the line reads `insufficient data`. The
envelope's `totals.pass_rate` holds the same figures, with `rate`, `lower` and
`upper` set to null when the data is insufficient.

A complete or partial envelope is then sent to the eval-history database that
`EVALS_DATABASE_URL` names. Every `vp run evals:*` command loads
`docker/local/.env` first, so a local run finds it there, and a variable
already set in the environment, as in CI, wins over the file. When the
variable is unset or the database is down,
the runner warns and still exits as its results say; `vp run evals:ingest`
sends whatever is under `.tmp/eval-results/` later, and skips a run already
stored. An aborted run is left for that command too.

## Comparing two runs

`vp run evals:report -- --compare main` answers whether a change made a suite
better or worse. It takes, from the database `EVALS_DATABASE_URL` names, the
newest complete run of each suite on `main` and on the current branch, and
prints one markdown section per suite that has both:

1. the tasks that flipped, with passed over counted trials on each side. A
   task flips when it went from passing every trial to not, from passing none
   to some, or the other way, or when only one run has it;
2. each run's pass rate with n and its Wilson interval, or `insufficient data`
   below `minTrialsForRate` counted trials;
3. the reported cost and the median trial duration of each run;
4. which input hashes changed: the harness version, the skill catalog, the
   content of each subject both runs hold, the task, fixture and expected
   hashes of each task both runs hold, and the judge and agent prompts. A task
   or subject only one run reached is not named as a cause; the task shows in
   the flip list. One changed hash is
   named as the one cause; more than one is reported as multiple causes,
   because no single change then explains the difference.

`--suite` narrows it to one suite and `--branch` names the run under test's
branch. `--subject <name>`, repeatable, narrows both runs to those subjects'
tasks, so a run of one skill compares with a run of every skill. The report
then names the subjects it kept, and its cost and duration still cover each
whole run. `--a <run> --b <run>` compares two runs given as run ids or as
envelope files, so two CI artifacts compare with no database. `--json` prints
the same comparison as JSON.

The report ends with a section headed "Judge agreement (all recorded hand
grades, by judge model and prompt hash)": the share of every recorded hand
grade equal to the judge's score, per judge model and judge prompt hash, with
n, its Wilson interval and the mean gap, exactly as `evals:grade` prints it.
Agreement measures a judge, not a run, so its n counts hand grades on any run,
not only on the two being compared. Hand grades are
stored only in the database, so when both runs come from envelope files the
section says agreement needs the database instead. Everything above that
section is the same whichever way the runs were read. `--json` carries the same
choice as `agreement`, with `kind` `read` or `needs-database`.

A run holds the tasks it has trials for, and only the subjects those tasks
name, whether it is read from a file or from the database. A task that a
partial or aborted run planned but never reached is absent from it, so the
report shows that task as present in only one run rather than as one that
failed every trial.

Runs of two models are not compared: the report says which models they used
and exits 1, because a pass rate measures the model as much as the inputs.
`--allow-model-change` compares them anyway and lists the model among the
changes.

### The regression rule

Each comparison ends with the verdict of the rule in
[`regression.config.json`](#regression-thresholds), applied to run B against
run A. A binary suite is flagged when B's pass rate falls below the lower
bound of A's Wilson interval, or when a regression-set task that passed every
trial in A fails `binary.flip` of its trials in B. skill-quality is flagged when
a subject's mean judge score in B falls more than `scored.sigma` standard
deviations below its baseline mean. Both rules compare like with like. The
binary rule pools only the tasks both runs hold, so a skill added since run A
cannot pull B's rate down. The suite-wide score counts only the subjects the
baseline covers. Every finding names its subject, so a run with
`--hide react-19` is flagged as `skill react-19`, and an unchanged rerun is not
flagged.

The rule reads two things only the database holds, so it needs
`EVALS_DATABASE_URL` and a run named by its id or `--compare`. With two
envelope files the report says it was not applied.

- **The noise floor.** For every suite `evals:baseline` records, the rule
  applies only when `evals.eval_baseline` holds a baseline for run B's model.
  Without one the report says `no baseline for <model>` and flags nothing, so
  changing a runner's default `--model` means recording a baseline before the
  first comparison. A refused comparison of two models says the same when the
  new model has none. rules-consistency runs no model and needs no baseline.
- **Flaky tasks.** A task whose trials disagreed in more than
  `flaky.disagreeFraction` of its last `flaky.window` runs, on any model, is
  flaky. Those runs leave out the two being compared, so a task that regresses
  in run B is judged on its earlier history and is not excused as flaky by its
  own regression. The report lists each one under "Flaky, left out of the rule" with
  its passed over counted trials in both runs and how many recent runs
  disagreed, and the rule ignores it.

A binary suite also needs the same model and harness version in both runs.
skill-quality is judged against the baseline rather than run A, so it needs the
harness version the baseline's runs recorded. `--allow-harness-change` lifts
the harness condition when the harness is what changed. A flagged
regression is a finding, not a gate: the command still exits 0, and `--json`
carries the verdict as `regression` on each comparison.

## The pull request comment

The **Eval report (Claude, advisory)** job in
[`eval-report.yml`](../.github/workflows/eval-report.yml) runs on every push to
a pull request from this repository, and again when the `evals` label is added.
It keeps one comment, which starts with `<!-- eval-history-report -->`.
[`upsert-comment.mjs`](./pr-report/upsert-comment.mjs) edits the bot comment
that starts with that marker, reading every page of the pull request's
comments, and posts one only when there is none. A new push rewrites the same
comment.

[`select-skills.mjs`](./pr-report/select-skills.mjs) selects skills from the
diff against the merge base:

- when a `SKILL.md`'s name, description or paths changed, or a skill was
  added or removed, it selects every skill, because that catalog is what every
  session sees;
- otherwise, it selects each skill whose `.github/skills/<skill>/` or
  `evals/skills/<skill>/` directory changed.

Model runs are opt-in. `evals:skills` runs on the selection only when the pull
request carries the `evals` label. Without it, the comment says no model suite
ran, names the skills the label would run, and says that adding the label
starts the run with no new push. Each later push re-runs it while the label
stays. When the diff touches `.github/skills/`, `.claude/rules/`,
`.claude/agents/` or `evals/` but selects no skill, the comment says nothing
ran. When a push leaves those paths altogether, an existing comment is edited
to say its earlier report no longer applies, and no comment is posted on a pull
request that never had one.

After a run, [`write-comment.mjs`](./pr-report/write-comment.mjs) compares the
pull request's run with main's, narrowed with `--subject` to the skills that
ran. With `EVALS_DATABASE_URL` set and the run complete, it reads main from the
database, as `--compare main` does, and only once the database holds the
pull request's run. Otherwise it reads the newest unexpired
`eval-envelopes-skills` artifact from a run on main, which
[`evals-scheduled.yml`](../.github/workflows/evals-scheduled.yml) uploads
once a month, so main's side can be some weeks old. When
main has no complete run, the comment gives the pull request's run alone, with
its `Pass rate:` line. Either way a side below `minTrialsForRate` counted
trials reads `insufficient data`. A run the session limit cut off is partial,
and the comment says so. The skill run step is capped at 90 minutes.

It is its own workflow because a `labeled` trigger on `agent-evals.yml` would
rerun that workflow's verifier-fixtures model job on every label added. It is
not a required check.

## Recording a noise floor

Two runs of the same suite on the same commit and model do not score the same.
`vp run evals:baseline -- --suite <suite>` measures how far apart they land.
It runs the suite `--runs` times, `baseline.defaultRuns` from
[`regression.config.json`](#regression-thresholds) unless told otherwise, and
passes one `baseline_id` to every run, so each envelope is tagged
`trigger: baseline`. It then stores the mean and sample standard deviation per
suite and per subject in `evals.eval_baseline`. For skill-quality that is the
judge's overall score; for the other suites it is the pass rate, with the same
outcomes left out of n as the `Pass rate:` line. Unlike that line, a run below
`minTrialsForRate` still contributes its rate. `--model <id>` reaches the skills and skill-quality
runners; the verifier runners fix their own model.

Each row carries its suite, model and subject, and each baseline gets its own
`baseline_id`. A baseline for another model never replaces one already stored.

A baseline does not have to be built in one sitting. `--baseline-id <id>`
adds `--runs` more runs to the baseline started under that id, which may be one
run at a time. Rows are written once the baseline holds two usable runs, and
each later chunk rewrites them from every run carrying the id. A chunk that
leaves fewer than two usable runs ingests them and writes no rows. It exits 0
when every run it started left a usable envelope, and 1 when one left none or
was left out, so a crashed run never reads as a short chunk. Runs an earlier
chunk left out do not count against it. Continuing is refused before any run when no readable envelope under
`.tmp/eval-results/<suite>/` carries the id, or when HEAD is not the commit the
baseline was started on. For skills and skill-quality, the model the baseline
was started with is passed to the runner, and a different `--model` is
refused. Either refusal names both commits or both models. Run every chunk
from the same checkout, since the envelopes on its disk are what the rows are
computed from.

A trial that fails on the subscription's session limit is classed
`session_limit`, not `rate_limit`. The runner starts no session after it,
saves the run as `partial` and exits 75. `evals:baseline` then starts no
further run, records the baseline from the runs it already holds, leaving the
cut-off run out with that reason, and exits 75, so the chunk can be run again
with `--baseline-id` once the limit resets.
`readBaseline` in
[`@repo/eval-history`](../packages/eval-history) returns the latest row for
each subject of a suite and model.

It refuses a dirty tree, naming the changes, because a baseline has to describe
a commit. It also refuses before any run when `EVALS_DATABASE_URL` is unset or
unreachable, or when its role cannot insert into `evals.eval_run` and
`evals.eval_baseline` there: an unmigrated database, the wrong database on the
right server, or a missing grant. None of those costs a model run. After
each run but the last it reads that run's envelope and stops, writing nothing,
when the run left none, left one carrying the baseline's id that fails to
parse, ended partial, recorded no trials or saw every trial end in error: those
point at the harness, and the remaining runs would fail the same way. On a
continued baseline it reads only the runs this chunk added, so an earlier cut-off
run does not stop the next chunk. A file in
the results directory that cannot be read names no baseline, so it never stops
a run; it is reported when the baseline is recorded. The last run has none left to save, so a failure there is left out
like any other unusable run and the baseline is written from the rest. A
run the session limit cut off, a partial, aborted or dirty run is left out with its reason, as is a run with no
trials or only errored ones, an envelope carrying the baseline's id that fails
to parse, a file that cannot be read, and a run that left no envelope at all. So is a subject
with a counted result in fewer than two runs. A baseline whose runs span two
commits or two models records nothing.

## What a full run costs

The skill-trigger and verifier suites run each task or fixture three times by
default, so a task that fails one trial in three shows as flaky rather than
broken. To measure what one full run costs, run each suite at its defaults
under `time`:

```bash
time vp run evals:skills
time vp run evals:verifier
```

Each runner ends with a `Cost:` line: the sum of the `total_cost_usd` every
session reported, and how many sessions reported none. On a Claude subscription
that figure is notional, priced as if the tokens were billed per call, so it
compares one run with another and is not a bill. The count of sessions is the task
count times `--runs`, so `--runs 1` on the skills runner costs about a third of
the default. The verifier refuses fewer than 2 runs.

The recorded measurement, with its date, model and the task set it ran
against, is on [#1292](https://github.com/luciocabrera/lcabrera-stack/issues/1292).

## Turning a real failure into a task

When an agent in real work loads the wrong skill, or misses one it needed,
keep the prompt that caused it as a task in [`skills/`](./skills):

1. Add a file under `evals/skills/<skill>/tasks/` for the skill that should
   have loaded (a trigger task) or should have stayed out (a near-miss task).
   Copy the user's words, cut to what the decision needed, and end the prompt
   with the sentence every prompt ends with.
2. Give it an `id` the skill's other tasks do not use, `set: capability` and
   `source: incident`. `capability` because the skill just failed it.
3. Run `vp run evals:skills -- <skill>`. For a trigger task, also run it with
   `--hide <skill>` and confirm it fails.
4. Once the fix to the skill makes it pass reliably, change `set` to
   `regression` and keep `source: incident`.

## Regression thresholds

[`regression.config.json`](./regression.config.json) holds every threshold
the statistics in [`@repo/eval-history`](../packages/eval-history) apply, so
changing one is a change to this file and never to code. The package rejects
the file at load when a field is missing, unknown or out of range.

| Field                    | Meaning                                                                                                    |
| ------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `minTrialsForRate`       | Below this many counted trials a pass rate is reported as insufficient data                                |
| `z`                      | The normal quantile for the Wilson interval; 1.96 is 95%                                                   |
| `binary.flip`            | The failure share that flags a task, and the fewest counted trials it is judged on (below)                 |
| `scored.sigma`           | A scored suite is flagged when the PR mean falls more than this many baseline standard deviations below it |
| `flaky.window`           | How many of a task's most recent runs flaky detection reads                                                |
| `flaky.disagreeFraction` | A task is flaky when more than this share of those runs had trials that disagree                           |
| `baseline.defaultRuns`   | How many runs an A/A baseline takes when none is given; at least 2                                         |

`binary.flip` compares shares, not counts. A regression-set task that passed
every trial on main is flagged when the share of its counted PR trials that
failed is at least `failAtLeast / ofTrials`. At the default 2 and 3, 2 failures
of 3 flag, 3 of 6 do not, and 4 of 6 do. `ofTrials` is also the fewest counted
trials the share is judged on. When `error`, `timeout` or `skipped` leaves a
task short of it, the task is flagged if its counted failures already reach
`failAtLeast`, because it flips however the missing trials would have gone. It
makes the verdict insufficient, naming the task, if the missing trials would
decide it. It adds nothing if even failing every missing trial would not reach
`failAtLeast`.

`error`, `timeout` and `skipped` trials count toward none of these. A flaky
task, and any task tagged `set: capability`, is left out of both binary rules.

## Rules consistency

Fails when:

- a file under `.claude/rules/` is missing from the table in AGENTS.md
  §2 "Path-Specific Rules", or a row there names a rule that does not exist;
- a rule's `paths:` globs match no tracked file, so the rule never loads.

It prints, without failing, every pair of rules that loads on the same file.
Whether two such rules contradict each other is a judgement: no rule declares
which one wins, so there is nothing a script could compare. That is a gap in
the rules' metadata, not in this check. If the rules gain a precedence field,
this is where to enforce it.

It does not compare the index's "Applies to" column with the frontmatter. That
column summarises (`config/entries`) rather than copying the globs, so a
mismatch there is not necessarily drift.
