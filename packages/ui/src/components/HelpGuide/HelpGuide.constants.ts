import type {
  HelpGuideHeadingLevel,
  HelpGuideNotesHeading,
  HelpGuideRenderers,
  HelpGuideSubheadingLevel,
} from './HelpGuide.types';

export const DEFAULT_HELP_INDEX_ID = 'help-index';

export const NOTES_HEADING_MIN_STEPS = {
  always: 0,
  never: Number.POSITIVE_INFINITY,
  withSteps: 1,
} as const satisfies Record<HelpGuideNotesHeading, number>;

export const NO_RENDERERS: HelpGuideRenderers = {};

export const SUBHEADING_LEVELS = {
  1: 2,
  2: 3,
  3: 4,
  4: 5,
  5: 6,
} as const satisfies Record<HelpGuideHeadingLevel, HelpGuideSubheadingLevel>;
