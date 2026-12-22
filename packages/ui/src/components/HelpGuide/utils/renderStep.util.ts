import type { HelpGuideRenderStepArgs } from '../HelpGuide.types';

export const renderStep = <TId extends string>({
  step,
}: HelpGuideRenderStepArgs<TId>) => step;
