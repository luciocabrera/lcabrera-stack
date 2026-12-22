import type { HelpGuideNotesHeading } from '../HelpGuide.types';

import { NOTES_HEADING_MIN_STEPS } from '../HelpGuide.constants';

type HasNotesHeadingArgs = {
  readonly notesHeading: HelpGuideNotesHeading;
  readonly steps: readonly string[];
};

export const hasNotesHeading = ({ notesHeading, steps }: HasNotesHeadingArgs) =>
  steps.length >= NOTES_HEADING_MIN_STEPS[notesHeading];
