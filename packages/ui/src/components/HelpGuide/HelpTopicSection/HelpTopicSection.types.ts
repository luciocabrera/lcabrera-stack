import type { StyleXStyles } from '@stylexjs/stylex';

import type {
  HelpGuideHeadingLevel,
  HelpGuideLabels,
  HelpGuideNotesHeading,
  HelpGuideRenderers,
  HelpTopic,
} from '../HelpGuide.types';

export type HelpTopicSectionProps<TId extends string> = {
  readonly headingLevel: HelpGuideHeadingLevel;
  readonly indexId?: string;
  readonly labels: Pick<HelpGuideLabels, 'backToIndex' | 'notes'>;
  readonly notesHeading: HelpGuideNotesHeading;
  readonly notesStylex?: StyleXStyles;
  readonly noteStylex?: StyleXStyles;
  readonly renderers: HelpGuideRenderers<TId>;
  readonly sectionStylex?: StyleXStyles;
  readonly stepsStylex?: StyleXStyles;
  readonly stepStylex?: StyleXStyles;
  readonly titleHeadingStylex?: StyleXStyles;
  readonly titleStylex?: StyleXStyles;
  readonly topic: HelpTopic<TId>;
};
