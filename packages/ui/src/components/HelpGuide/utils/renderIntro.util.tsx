import { Text } from '#ui/components/Text';

import type { HelpGuideRenderIntroArgs } from '../HelpGuide.types';

export const renderIntro = <TId extends string>({
  intro,
}: HelpGuideRenderIntroArgs<TId>) => <Text>{intro}</Text>;
