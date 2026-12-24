import * as stylex from '@stylexjs/stylex';

import { InfoBox } from '#ui/components/InfoBox';
import { Title } from '#ui/components/Title';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { HelpGuideProps } from './HelpGuide.types';

import { DEFAULT_HELP_INDEX_ID, NO_RENDERERS } from './HelpGuide.constants';
import { styles } from './HelpGuide.stylex';
import { HelpTopicSection } from './HelpTopicSection/HelpTopicSection.component';
import { renderIndexItem as renderDefaultIndexItem } from './utils/renderIndexItem.util';

export const HelpGuide = <TId extends string>({
  customStylex,
  hasIndex,
  headingLevel = 2,
  indexId = DEFAULT_HELP_INDEX_ID,
  indexListStylex,
  indexStylex,
  labels,
  notesHeading = 'always',
  notesStylex,
  noteStylex,
  renderers = NO_RENDERERS,
  sectionStylex,
  stepsStylex,
  stepStylex,
  titleHeadingStylex,
  titleStylex,
  topics,
  ...rest
}: HelpGuideProps<TId>) => {
  const { help } = useTranslations();
  const { backToIndex, index, notes } = { ...help, ...labels };
  const { indexItem: renderIndexItem = renderDefaultIndexItem } = renderers;

  return (
    <div {...rest} {...stylex.props(styles.guide, customStylex)}>
      {hasIndex !== false && (
        <nav aria-labelledby={indexId}>
          <InfoBox customStylex={indexStylex}>
            <Title id={indexId} level={headingLevel} variant='plain'>
              {index}
            </Title>
            <ul {...stylex.props(styles.indexTopics, indexListStylex)}>
              {topics.map((topic) => (
                <li key={topic.id}>
                  {renderIndexItem({ href: `#${topic.id}`, topic })}
                </li>
              ))}
            </ul>
          </InfoBox>
        </nav>
      )}
      {topics.map((topic) => (
        <HelpTopicSection
          headingLevel={headingLevel}
          indexId={hasIndex === false ? undefined : indexId}
          key={topic.id}
          labels={{ backToIndex, notes }}
          notesHeading={notesHeading}
          notesStylex={notesStylex}
          noteStylex={noteStylex}
          renderers={renderers}
          sectionStylex={sectionStylex}
          stepsStylex={stepsStylex}
          stepStylex={stepStylex}
          titleHeadingStylex={titleHeadingStylex}
          titleStylex={titleStylex}
          topic={topic}
        />
      ))}
    </div>
  );
};
