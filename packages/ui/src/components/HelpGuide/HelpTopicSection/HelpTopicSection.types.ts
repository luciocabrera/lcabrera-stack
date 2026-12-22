import type {
  HelpGuideHeadingLevel,
  HelpGuideLabels,
  HelpGuideRenderers,
  HelpTopic,
} from '../HelpGuide.types';

export type HelpTopicSectionProps<TId extends string> = {
  readonly headingLevel: HelpGuideHeadingLevel;
  readonly indexId?: string;
  readonly labels: Pick<HelpGuideLabels, 'backToIndex' | 'notes'>;
  readonly renderers: HelpGuideRenderers<TId>;
  readonly topic: HelpTopic<TId>;
};
