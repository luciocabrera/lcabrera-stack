import * as stylex from '@stylexjs/stylex';

import { Text } from '#ui/components/Text';
import { Title } from '#ui/components/Title';

import type { HelpGuideRenderQuestionArgs } from '../HelpGuide.types';

import { styles } from '../HelpGuide.stylex';

export const renderQuestion = <TId extends string>({
  headingLevel,
  question,
}: HelpGuideRenderQuestionArgs<TId>) => (
  <div {...stylex.props(styles.question)}>
    <Title level={headingLevel} variant='plain'>
      {question.question}
    </Title>
    <Text>{question.answer}</Text>
  </div>
);
