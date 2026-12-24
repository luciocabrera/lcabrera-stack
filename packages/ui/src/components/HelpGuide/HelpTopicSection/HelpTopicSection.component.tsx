import * as stylex from '@stylexjs/stylex';
import { Fragment } from 'react';

import { Title } from '#ui/components/Title';
import { keyItems } from '#ui/utils/keyItems.util';

import type { HelpTopicSectionProps } from './HelpTopicSection.types';

import { SUBHEADING_LEVELS } from '../HelpGuide.constants';
import { styles } from '../HelpGuide.stylex';
import { HelpTopicList } from '../HelpTopicList/HelpTopicList.component';
import { hasNotesHeading } from '../utils/hasNotesHeading.util';
import { renderIntro as renderDefaultIntro } from '../utils/renderIntro.util';
import { renderLink as renderDefaultLink } from '../utils/renderLink.util';
import { renderNote as renderDefaultNote } from '../utils/renderNote.util';
import { renderQuestion as renderDefaultQuestion } from '../utils/renderQuestion.util';
import { renderStep as renderDefaultStep } from '../utils/renderStep.util';

export const HelpTopicSection = <TId extends string>({
  headingLevel,
  indexId,
  labels,
  notesHeading,
  notesStylex,
  noteStylex,
  renderers: {
    intro: renderIntro = renderDefaultIntro,
    link: renderLink = renderDefaultLink,
    media: renderMedia,
    note: renderNote = renderDefaultNote,
    question: renderQuestion = renderDefaultQuestion,
    step: renderStep = renderDefaultStep,
  },
  sectionStylex,
  stepsStylex,
  stepStylex,
  titleHeadingStylex,
  titleStylex,
  topic,
}: HelpTopicSectionProps<TId>) => {
  const {
    id,
    intro,
    link,
    notes = [],
    questions = [],
    steps = [],
    title,
  } = topic;
  const subheadingLevel = SUBHEADING_LEVELS[headingLevel];
  const titleId = `${id}-title`;

  return (
    <section
      aria-labelledby={titleId}
      id={id}
      {...stylex.props(styles.section, sectionStylex)}
    >
      <Title
        customStylex={titleStylex}
        headingStylex={titleHeadingStylex}
        id={titleId}
        level={headingLevel}
        variant='plain'
      >
        {title}
      </Title>
      {renderMedia?.({ topic })}
      {intro !== undefined && renderIntro({ intro, topic })}
      <HelpTopicList
        isOrdered
        items={steps}
        itemStylex={stepStylex}
        listStylex={stepsStylex}
        renderItem={({ index, item }) =>
          renderStep({ index, step: item, topic })
        }
      />
      <HelpTopicList
        heading={
          hasNotesHeading({ notesHeading, steps }) && (
            <Title level={subheadingLevel} variant='plain'>
              {labels.notes}
            </Title>
          )
        }
        isOrdered={false}
        items={notes}
        itemStylex={noteStylex}
        listStylex={notesStylex}
        renderItem={({ index, item }) =>
          renderNote({ index, note: item, topic })
        }
      />
      {keyItems({
        items: questions,
        toText: ({ question }) => question,
      }).map(({ item, key }) => (
        <Fragment key={key}>
          {renderQuestion({
            headingLevel: subheadingLevel,
            question: item,
            topic,
          })}
        </Fragment>
      ))}
      {(link !== undefined || indexId !== undefined) && (
        <p {...stylex.props(styles.links)}>
          {link !== undefined && renderLink({ link, topic })}
          {indexId !== undefined && (
            <a href={`#${indexId}`} {...stylex.props(styles.anchor)}>
              {labels.backToIndex}
            </a>
          )}
        </p>
      )}
    </section>
  );
};
