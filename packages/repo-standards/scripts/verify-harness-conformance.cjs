#!/usr/bin/env node

/*
 * Why: a skill, path rule or subagent definition that is malformed, points at
 * a moved file, or carries a description too vague to ever trigger is never
 * used, and that is indistinguishable from one nobody needed.
 * Usage: `repo-verify-harness`.
 * Exit 0 only when every artifact under `.github/skills`, `.claude/rules`,
 * `.claude/agents` and each root `gates.harness.additionalRoots` adds satisfies its frontmatter contract, every path it names
 * resolves, every description says when to use it, and nothing under a root,
 * at any depth, is a symbolic link. `.claude/skills` and `.agents/skills` are
 * checked for links too when they are not one of those roots. A root reached
 * through a link, at the folder itself or a parent, is reported unless it
 * resolves to a root scanned directly, and nothing is read through it.
 */

const { checkConformance } = require('./conformance-check.cjs');
const { reportConformance } = require('./conformance-report.cjs');

const KIND_LABELS = {
  rule: { many: 'path rules', one: 'path rule' },
  skill: { many: 'skills', one: 'skill' },
  subagent: { many: 'subagents', one: 'subagent' },
};

/**
 * @param {string} kind
 * @param {number} count
 * @returns {string}
 */
const labelFor = (kind, count) =>
  (count === 1 ? KIND_LABELS[kind]?.one : KIND_LABELS[kind]?.many) ?? kind;

/**
 * @param {Record<string, readonly string[]>} checked
 * @returns {string}
 */
const renderCounts = (checked) =>
  Object.entries(checked)
    .map(([kind, names]) => `${names.length} ${labelFor(kind, names.length)}`)
    .join(', ');

const runCli = () => {
  try {
    const result = checkConformance({ repoRoot: process.cwd() });

    process.exitCode = reportConformance({
      failureHeading: 'Harness conformance failed:',
      messages: result.findings.map((found) => found.message),
      passedMessage: `Harness conformance passed: ${renderCounts(result.checked)}.`,
      skippedDirectories: result.skippedDirectories,
    });
  } catch (error) {
    console.error(
      `Harness conformance could not run: ${error instanceof Error ? error.message : String(error)}`,
    );
    process.exitCode = 1;
  }
};

if (require.main === module) {
  runCli();
}
