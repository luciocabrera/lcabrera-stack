/*
 * Making the placed skills reachable from the directory Claude Code reads.
 *
 * The skills are placed where `paths.skills` says, which every agent that reads
 * files can be pointed at, and Claude Code looks in one directory only. A link
 * gives both one copy. Whatever is already in that directory is the consumer's,
 * so it is never written to, and the run says what to do instead.
 */

import { mkdirSync, statSync, symlinkSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

import { isWithin } from '../assets/workspace/scripts/hooks-path.mjs';
import { SKILL_FILE, skillNamesIn } from './closure-skills.mjs';
import { CONFIG_FILE_NAME } from './config.mjs';
import { destinationIn, nodeKindIn } from './retirement.mjs';

const AGENT_SKILLS_PATH = '.claude/skills';

const nodeThroughLinks = (path) => {
  try {
    return statSync(path);
  } catch {
    return;
  }
};

const hasSkill = ({ directory, name }) =>
  nodeThroughLinks(join(directory, name, SKILL_FILE))?.isFile() === true;

const unreachableSkills = ({ names, root, skillsPath }) =>
  names.filter(
    (name) =>
      hasSkill({ directory: join(root, skillsPath), name }) &&
      !hasSkill({ directory: join(root, AGENT_SKILLS_PATH), name }),
  );

const tryLink = ({ root, skillsPath }) => {
  const destinationOf = destinationIn(root);
  const link = destinationOf(AGENT_SKILLS_PATH);
  const skills = destinationOf(skillsPath);
  if (
    link === undefined ||
    skills === undefined ||
    isWithin({ path: link, root: skills })
  ) {
    return false;
  }
  try {
    mkdirSync(dirname(link), { recursive: true });
    symlinkSync(relative(dirname(link), skills), link, 'dir');
    return true;
  } catch {
    return false;
  }
};

/**
 * @param {{ entries: { path: string }[], root: string, skillsPath: string }} args
 * @returns {{ outcome: 'reachable' | 'linked' | 'occupied' | 'blocked' | 'failed',
 *   unreachable: string[] }}
 */
export const linkSkills = ({ entries, root, skillsPath }) => {
  const names = skillNamesIn(entries.map((entry) => entry.path)).toSorted(
    (left, right) => left.localeCompare(right),
  );
  const unreachable = unreachableSkills({ names, root, skillsPath });
  if (unreachable.length === 0) return { outcome: 'reachable', unreachable };

  const path = join(root, AGENT_SKILLS_PATH);
  if (nodeThroughLinks(path)?.isDirectory() === true) {
    return { outcome: 'occupied', unreachable };
  }
  if (nodeKindIn(root)(AGENT_SKILLS_PATH) !== 'absent') {
    return { outcome: 'blocked', unreachable };
  }
  return tryLink({ root, skillsPath })
    ? { outcome: 'linked', unreachable: [] }
    : { outcome: 'failed', unreachable };
};

const PLACE_THERE = `set \`paths.skills\` to "${AGENT_SKILLS_PATH}" in ${CONFIG_FILE_NAME} and run \`devkit sync\``;

/**
 * @param {{ outcome: string, skillsPath: string, unreachable: string[] }} args
 * @returns {string | undefined} what the run did about the skills, or what is
 * left for the reader to do
 */
export const skillsLinkNotice = ({ outcome, skillsPath, unreachable }) => {
  const lead = `Claude Code looks for skills in \`${AGENT_SKILLS_PATH}\` and will not find these, which are in \`${skillsPath}\`: ${unreachable.join(', ')}.`;
  const notices = {
    blocked: `${lead}\n\`${AGENT_SKILLS_PATH}\` is here and is not a directory, so it was left as it is. Remove it and run \`devkit init --upgrade\`, which links it to \`${skillsPath}\`.`,
    failed: `${lead}\nA link could not be created. On Windows that needs Developer Mode. To do without one, ${PLACE_THERE}.`,
    linked: `Linked \`${AGENT_SKILLS_PATH}\` to \`${skillsPath}\`, because Claude Code looks for skills there.`,
    occupied: `${lead}\nYour \`${AGENT_SKILLS_PATH}\` was left as it is. To place the skills beside your own, ${PLACE_THERE}.`,
  };
  return notices[outcome];
};
