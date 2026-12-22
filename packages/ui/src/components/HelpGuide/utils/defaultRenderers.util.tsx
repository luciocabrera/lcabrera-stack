import * as stylex from '@stylexjs/stylex';

import { NavLink } from '#ui/components/NavLink';
import { Text } from '#ui/components/Text';
import { Title } from '#ui/components/Title';

import type {
  HelpGuideRenderIntroArgs,
  HelpGuideRenderLinkArgs,
  HelpGuideRenderNoteArgs,
  HelpGuideRenderQuestionArgs,
  HelpGuideRenderStepArgs,
} from '../HelpGuide.types';

import { styles } from '../HelpGuide.stylex';

export const renderIntro = <TId extends string>({
  intro,
}: HelpGuideRenderIntroArgs<TId>) => <Text>{intro}</Text>;

export const renderLink = <TId extends string>({
  link,
}: HelpGuideRenderLinkArgs<TId>) => (
  <NavLink to={link.to} variant='inline'>
    {link.label}
  </NavLink>
);

export const renderNote = <TId extends string>({
  note,
}: HelpGuideRenderNoteArgs<TId>) => note;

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

export const renderStep = <TId extends string>({
  step,
}: HelpGuideRenderStepArgs<TId>) => step;
