// @vitest-environment jsdom

import type { ReactNode } from 'react';

import * as stylex from '@stylexjs/stylex';
import { cleanup, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type { HelpGuideProps, HelpTopic } from '#ui/components/HelpGuide';

import { HelpGuide } from '#ui/components/HelpGuide';
import { TranslationsProvider } from '#ui/contexts/TranslationsContext';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import { styles } from './HelpGuide.stylex';

type TopicId = 'export' | 'import' | 'trouble';

const IMPORT: HelpTopic<TopicId> = {
  id: 'import',
  intro: 'Bring rows in from a spreadsheet.',
  link: { label: 'Open the importer', to: '/import' },
  notes: ['Large files take a minute.', 'Empty rows are skipped.'],
  steps: ['Choose the file.', 'Pick the sheet.', 'Press Import.'],
  title: 'Import a file',
};

const EXPORT: HelpTopic<TopicId> = {
  id: 'export',
  steps: ['Press Export.'],
  title: 'Export a file',
};

const TROUBLE: HelpTopic<TopicId> = {
  id: 'trouble',
  questions: [
    { answer: 'Check the column names.', question: 'Why is a column empty?' },
    { answer: 'Save it as a spreadsheet first.', question: 'Can I use text?' },
  ],
  title: 'When something goes wrong',
};

const TOPICS = [IMPORT, EXPORT, TROUBLE];

const overrides = stylex.create({
  guide: { maxWidth: '40rem' },
  index: { borderRadius: '2px' },
  indexList: { columnCount: 2, marginBlockStart: 0 },
  note: { fontStyle: 'italic' },
  notes: { paddingInlineStart: '2rem' },
  section: { scrollMarginTop: '5rem' },
  step: { fontWeight: 600 },
  steps: { listStyle: 'none', paddingInlineStart: 0 },
  title: { fontFamily: 'serif', justifyContent: 'flex-start' },
  titleHeading: { fontSize: '2.5rem' },
});

const STEPLESS: HelpTopic<TopicId> = {
  id: 'export',
  notes: ['Exports keep the filters.'],
  title: 'Export a file',
};

const getNotesHeadings = () =>
  screen
    .queryAllByRole('heading', { level: 3, name: 'Good to know' })
    .map((heading) => heading.closest('section')?.id);

type RenderGuideArgs = {
  readonly props?: Partial<HelpGuideProps<TopicId>>;
  readonly wrap?: (children: ReactNode) => ReactNode;
};

const renderGuide = ({
  props = {},
  wrap = (children) => children,
}: RenderGuideArgs = {}) => {
  render(
    <MemoryRouter>
      {wrap(<HelpGuide topics={TOPICS} {...props} />)}
    </MemoryRouter>,
  );
};

const getSection = (name: string) =>
  screen.getByRole('region', { name }) as HTMLElement;

afterEach(cleanup);

describe('HelpGuide', () => {
  it('renders every topic in a section anchored at its id and named by its title', () => {
    renderGuide();

    expect(
      [IMPORT, EXPORT, TROUBLE].map(({ title }) => getSection(title).id),
    ).toStrictEqual(['import', 'export', 'trouble']);
    expect(
      screen
        .getAllByRole('heading', { level: 2 })
        .map(({ textContent }) => textContent),
    ).toStrictEqual([
      'Topics',
      'Import a file',
      'Export a file',
      'When something goes wrong',
    ]);
  });

  it('links the index to each topic, in order', () => {
    renderGuide();

    const index = screen.getByRole('navigation', { name: 'Topics' });
    const links = within(index).getAllByRole('link');

    expect(
      links.map((link) => [link.textContent, link.getAttribute('href')]),
    ).toStrictEqual([
      ['Import a file', '#import'],
      ['Export a file', '#export'],
      ['When something goes wrong', '#trouble'],
    ]);
    expect(
      links.every((link) =>
        hasStylexStyle({ element: link, style: styles.anchor }),
      ),
    ).toBe(true);
  });

  it('anchors the index and links back to it after each topic', () => {
    renderGuide();

    expect(
      screen.getByRole('heading', { level: 2, name: 'Topics' }).parentElement
        ?.parentElement?.id,
    ).toBe('help-index');
    expect(
      screen
        .getAllByRole('link', { name: 'Back to topics' })
        .map((link) => link.getAttribute('href')),
    ).toStrictEqual(['#help-index', '#help-index', '#help-index']);
  });

  it('takes the index anchor from indexId', () => {
    renderGuide({ props: { indexId: 'guide-topics' } });

    expect(
      screen.getByRole('heading', { name: 'Topics' }).parentElement
        ?.parentElement?.id,
    ).toBe('guide-topics');
    expect(
      screen
        .getByRole('navigation', { name: 'Topics' })
        .getAttribute('aria-labelledby'),
    ).toBe('guide-topics');
    expect(
      screen
        .getAllByRole('link', { name: 'Back to topics' })
        .map((link) => link.getAttribute('href')),
    ).toStrictEqual(['#guide-topics', '#guide-topics', '#guide-topics']);
  });

  it('leaves out the index and the links back to it when hasIndex is false', () => {
    renderGuide({ props: { hasIndex: false } });

    expect(screen.queryByRole('navigation')).toBeNull();
    expect(screen.queryByRole('link', { name: 'Back to topics' })).toBeNull();
    expect(getSection('Export a file').querySelector('p')).toBeNull();
    expect(
      screen.getByRole('link', { name: 'Open the importer' }).parentElement
        ?.children,
    ).toHaveLength(1);
  });

  it('renders the steps as an ordered list and the notes under their own heading', () => {
    renderGuide();

    const section = getSection('Import a file');
    const [steps, notes] = within(section).getAllByRole('list');

    expect(steps?.tagName).toBe('OL');
    expect(
      within(steps as HTMLElement)
        .getAllByRole('listitem')
        .map(({ textContent }) => textContent),
    ).toStrictEqual(['Choose the file.', 'Pick the sheet.', 'Press Import.']);
    expect(notes?.tagName).toBe('UL');
    expect(
      within(notes as HTMLElement)
        .getAllByRole('listitem')
        .map(({ textContent }) => textContent),
    ).toStrictEqual(['Large files take a minute.', 'Empty rows are skipped.']);
    expect(within(section).getByRole('heading', { level: 3 }).textContent).toBe(
      'Good to know',
    );
    expect(
      [steps, notes].every((list) =>
        hasStylexStyle({ element: list as Element, style: styles.list }),
      ),
    ).toBe(true);
  });

  it('renders the intro, and the link to where the task is done', () => {
    renderGuide();

    const section = getSection('Import a file');

    expect(within(section).getByText(IMPORT.intro ?? '').tagName).toBe('P');
    expect(
      within(section)
        .getByRole('link', { name: 'Open the importer' })
        .getAttribute('href'),
    ).toBe('/import');
  });

  it('renders each question as a heading one level down, followed by its answer', () => {
    renderGuide();

    const section = getSection('When something goes wrong');
    const questions = within(section).getAllByRole('heading', { level: 3 });

    expect(
      questions.map((heading) => [
        heading.textContent,
        heading.parentElement?.parentElement?.nextElementSibling?.textContent,
      ]),
    ).toStrictEqual([
      ['Why is a column empty?', 'Check the column names.'],
      ['Can I use text?', 'Save it as a spreadsheet first.'],
    ]);
    expect(
      hasStylexStyle({
        element: questions[0]?.parentElement?.parentElement
          ?.parentElement as Element,
        style: styles.question,
      }),
    ).toBe(true);
  });

  it('renders no list, notes heading or question for a topic without them', () => {
    renderGuide({
      props: {
        topics: [
          {
            id: 'export',
            notes: [],
            questions: [],
            steps: [],
            title: 'Export',
          },
        ],
      },
    });

    const section = getSection('Export');

    expect(within(section).queryByRole('list')).toBeNull();
    expect(within(section).getAllByRole('heading')).toHaveLength(1);
    expect(section.querySelectorAll('p')).toHaveLength(1);
  });

  it('starts the outline at headingLevel', () => {
    renderGuide({ props: { headingLevel: 3 } });

    expect(
      screen
        .getAllByRole('heading', { level: 3 })
        .map(({ textContent }) => textContent),
    ).toStrictEqual([
      'Topics',
      'Import a file',
      'Export a file',
      'When something goes wrong',
    ]);
    expect(
      screen
        .getAllByRole('heading', { level: 4 })
        .map(({ textContent }) => textContent),
    ).toStrictEqual([
      'Good to know',
      'Why is a column empty?',
      'Can I use text?',
    ]);
  });

  it('takes its labels from the help translations', () => {
    renderGuide({
      wrap: (children) => (
        <TranslationsProvider
          translations={{
            help: { backToIndex: 'Up', index: 'Contents', notes: 'Tips' },
          }}
        >
          {children}
        </TranslationsProvider>
      ),
    });

    expect(screen.getByRole('navigation', { name: 'Contents' })).toBeTruthy();
    expect(screen.getAllByRole('link', { name: 'Up' })).toHaveLength(3);
    expect(screen.getByRole('heading', { name: 'Tips' })).toBeTruthy();
  });

  it('lets labels override any of the translations', () => {
    renderGuide({ props: { labels: { notes: 'Worth knowing' } } });

    expect(screen.getByRole('heading', { name: 'Worth knowing' })).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Topics' })).toBeTruthy();
    expect(
      screen.getAllByRole('link', { name: 'Back to topics' }),
    ).toHaveLength(3);
  });

  it('hands each step and note to its renderer, inside its list item', () => {
    renderGuide({
      props: {
        renderers: {
          note: ({ index, note, topic }) =>
            `${topic.id} note ${index}: ${note}`,
          step: ({ index, step, topic }) => (
            <figure>
              <figcaption>{`${topic.id} ${index}: ${step}`}</figcaption>
            </figure>
          ),
        },
        topics: [IMPORT],
      },
    });

    const [steps, notes] = within(getSection('Import a file')).getAllByRole(
      'list',
    );

    expect(
      within(steps as HTMLElement)
        .getAllByRole('figure')
        .map((figure) => [figure.parentElement?.tagName, figure.textContent]),
    ).toStrictEqual([
      ['LI', 'import 0: Choose the file.'],
      ['LI', 'import 1: Pick the sheet.'],
      ['LI', 'import 2: Press Import.'],
    ]);
    expect(
      within(notes as HTMLElement)
        .getAllByRole('listitem')
        .map(({ textContent }) => textContent),
    ).toStrictEqual([
      'import note 0: Large files take a minute.',
      'import note 1: Empty rows are skipped.',
    ]);
  });

  it('replaces the intro, the question and the link with their renderers', () => {
    renderGuide({
      props: {
        headingLevel: 1,
        renderers: {
          intro: ({ intro, topic }) => <aside>{`${topic.id}: ${intro}`}</aside>,
          link: ({ link, topic }) => (
            <button type='button'>{`${topic.id}: ${link.label}`}</button>
          ),
          question: ({ headingLevel, question, topic }) => (
            <dl>
              <dt>{`${topic.id} h${headingLevel}: ${question.question}`}</dt>
              <dd>{question.answer}</dd>
            </dl>
          ),
        },
      },
    });

    expect(screen.getByRole('complementary').textContent).toBe(
      'import: Bring rows in from a spreadsheet.',
    );
    expect(screen.getByRole('button').textContent).toBe(
      'import: Open the importer',
    );
    expect(
      screen.getAllByRole('term').map(({ textContent }) => textContent),
    ).toStrictEqual([
      'trouble h2: Why is a column empty?',
      'trouble h2: Can I use text?',
    ]);
    expect(
      screen.queryByRole('link', { name: 'Open the importer' }),
    ).toBeNull();
  });

  it('passes native attributes through and applies customStylex last', () => {
    renderGuide({
      props: { 'aria-label': 'Guide', customStylex: overrides.guide },
    });

    const guide = screen.getByLabelText('Guide');

    expect(hasStylexStyle({ element: guide, style: styles.guide })).toBe(true);
    expect(hasStylexStyle({ element: guide, style: overrides.guide })).toBe(
      true,
    );
    expect(
      hasStylexStyle({
        element: getSection('Import a file'),
        style: styles.section,
      }),
    ).toBe(true);
    const index = screen.getByRole('navigation', { name: 'Topics' });

    expect(
      hasStylexStyle({
        element: within(index).getByRole('list'),
        style: styles.indexTopics,
      }),
    ).toBe(true);
    expect(
      hasStylexStyle({
        element: screen.getByRole('link', { name: 'Open the importer' })
          .parentElement as Element,
        style: styles.links,
      }),
    ).toBe(true);
  });

  it('applies each slot style after its defaults', () => {
    renderGuide({
      props: {
        indexListStylex: overrides.indexList,
        indexStylex: overrides.index,
        sectionStylex: overrides.section,
        titleStylex: overrides.title,
      },
    });

    const index = screen.getByRole('navigation', { name: 'Topics' });
    const indexBox = index.firstElementChild as Element;
    const indexList = within(index).getByRole('list');
    const sections = TOPICS.map(({ title }) => getSection(title));
    const titles = sections.map(
      (section) =>
        within(section).getAllByRole('heading')[0]?.parentElement
          ?.parentElement as Element,
    );

    expect(hasStylexStyle({ element: indexBox, style: overrides.index })).toBe(
      true,
    );
    expect([
      hasStylexStyle({ element: indexList, style: overrides.indexList }),
      hasStylexStyle({ element: indexList, style: styles.indexTopics }),
    ]).toStrictEqual([true, false]);
    expect(
      sections.map((section) => [
        hasStylexStyle({ element: section, style: overrides.section }),
        hasStylexStyle({ element: section, style: styles.section }),
      ]),
    ).toStrictEqual([
      [true, false],
      [true, false],
      [true, false],
    ]);
    expect(
      titles.map((title) =>
        hasStylexStyle({ element: title, style: overrides.title }),
      ),
    ).toStrictEqual([true, true, true]);
  });

  it('sizes each topic heading with titleHeadingStylex, not its container', () => {
    renderGuide({ props: { titleHeadingStylex: overrides.titleHeading } });

    const headings = TOPICS.map(
      ({ title }) => within(getSection(title)).getAllByRole('heading')[0],
    ).map((heading) => heading as Element);

    expect(
      headings.map((heading) =>
        hasStylexStyle({ element: heading, style: overrides.titleHeading }),
      ),
    ).toStrictEqual([true, true, true]);
    expect(
      headings.map((heading) =>
        hasStylexStyle({
          element: heading.parentElement?.parentElement as Element,
          style: overrides.titleHeading,
        }),
      ),
    ).toStrictEqual([false, false, false]);
  });

  it('draws media between the title and the intro, or before the steps without an intro', () => {
    renderGuide({
      props: {
        renderers: {
          media: ({ topic }) => <img alt={`${topic.id} diagram`} src='' />,
        },
      },
    });

    const [importTitle, importMedia, importIntro] =
      getSection('Import a file').children;
    const [exportTitle, exportMedia, exportSteps] =
      getSection('Export a file').children;

    expect([
      importTitle?.contains(
        screen.getByRole('heading', { name: 'Import a file' }),
      ),
      importMedia?.getAttribute('alt'),
      importIntro?.textContent,
    ]).toStrictEqual([true, 'import diagram', IMPORT.intro]);
    expect([
      exportTitle?.contains(
        screen.getByRole('heading', { name: 'Export a file' }),
      ),
      exportMedia?.getAttribute('alt'),
      exportSteps?.tagName,
    ]).toStrictEqual([true, 'export diagram', 'OL']);
  });

  it('leaves no element behind for media that renders nothing', () => {
    const { container: without } = render(
      <MemoryRouter>
        <HelpGuide topics={TOPICS} />
      </MemoryRouter>,
    );
    const { container: withNull } = render(
      <MemoryRouter>
        <HelpGuide renderers={{ media: () => null }} topics={TOPICS} />
      </MemoryRouter>,
    );
    const { container: withUndefined } = render(
      <MemoryRouter>
        <HelpGuide renderers={{ media: () => undefined }} topics={TOPICS} />
      </MemoryRouter>,
    );

    expect([
      withNull.isEqualNode(without),
      withUndefined.isEqualNode(without),
    ]).toStrictEqual([true, true]);
  });

  it('fills each index entry with indexItem, given the topic and the href of its anchor', () => {
    renderGuide({
      props: {
        renderers: {
          indexItem: ({ href, topic }) => (
            <a href={href}>
              <strong>{topic.id}</strong>
              {topic.title}
            </a>
          ),
        },
      },
    });

    const items = within(
      screen.getByRole('navigation', { name: 'Topics' }),
    ).getAllByRole('listitem');

    expect(
      items.map((item) => [
        item.childNodes.length,
        item.firstElementChild?.getAttribute('href'),
        item.firstElementChild?.firstElementChild?.tagName,
        item.textContent,
      ]),
    ).toStrictEqual([
      [1, '#import', 'STRONG', 'importImport a file'],
      [1, '#export', 'STRONG', 'exportExport a file'],
      [1, '#trouble', 'STRONG', 'troubleWhen something goes wrong'],
    ]);
    expect(TOPICS.map(({ title }) => `#${getSection(title).id}`)).toStrictEqual(
      ['#import', '#export', '#trouble'],
    );
  });

  it('applies the list and item slot styles after the defaults, each to its own list', () => {
    renderGuide({
      props: {
        notesStylex: overrides.notes,
        noteStylex: overrides.note,
        stepsStylex: overrides.steps,
        stepStylex: overrides.step,
        topics: [IMPORT],
      },
    });

    const [steps, notes] = within(getSection('Import a file')).getAllByRole(
      'list',
    ) as [HTMLElement, HTMLElement];
    const stepItems = within(steps).getAllByRole('listitem');
    const noteItems = within(notes).getAllByRole('listitem');

    expect([
      hasStylexStyle({ element: steps, style: overrides.steps }),
      hasStylexStyle({ element: steps, style: styles.list }),
      hasStylexStyle({ element: steps, style: overrides.notes }),
    ]).toStrictEqual([true, false, false]);
    expect([
      hasStylexStyle({ element: notes, style: overrides.notes }),
      hasStylexStyle({ element: notes, style: styles.list }),
      hasStylexStyle({ element: notes, style: overrides.steps }),
    ]).toStrictEqual([true, false, false]);
    expect(
      stepItems.map((item) => [
        hasStylexStyle({ element: item, style: overrides.step }),
        hasStylexStyle({ element: item, style: overrides.note }),
      ]),
    ).toStrictEqual([
      [true, false],
      [true, false],
      [true, false],
    ]);
    expect(
      noteItems.map((item) => [
        hasStylexStyle({ element: item, style: overrides.note }),
        hasStylexStyle({ element: item, style: overrides.step }),
      ]),
    ).toStrictEqual([
      [true, false],
      [true, false],
    ]);
  });

  it('renders the same tree when the slot styles are left unset', () => {
    const { container: without } = render(
      <MemoryRouter>
        <HelpGuide topics={TOPICS} />
      </MemoryRouter>,
    );
    const { container: withUnset } = render(
      <MemoryRouter>
        <HelpGuide
          indexListStylex={undefined}
          indexStylex={undefined}
          notesStylex={undefined}
          noteStylex={undefined}
          renderers={{ indexItem: undefined, media: undefined }}
          sectionStylex={undefined}
          stepsStylex={undefined}
          stepStylex={undefined}
          titleHeadingStylex={undefined}
          titleStylex={undefined}
          topics={TOPICS}
        />
      </MemoryRouter>,
    );

    expect(withUnset.isEqualNode(without)).toBe(true);
  });

  it('heads the notes of every topic by default', () => {
    renderGuide({ props: { topics: [IMPORT, STEPLESS] } });

    expect(getNotesHeadings()).toStrictEqual(['import', 'export']);
  });

  it('heads the notes of every topic when notesHeading is always', () => {
    renderGuide({
      props: { notesHeading: 'always', topics: [IMPORT, STEPLESS] },
    });

    expect(getNotesHeadings()).toStrictEqual(['import', 'export']);
  });

  it('heads no notes when notesHeading is never, and still lists them', () => {
    renderGuide({
      props: { notesHeading: 'never', topics: [IMPORT, STEPLESS] },
    });

    expect(getNotesHeadings()).toStrictEqual([]);
    expect(
      within(getSection('Export a file'))
        .getAllByRole('listitem')
        .map(({ textContent }) => textContent),
    ).toStrictEqual(['Exports keep the filters.']);
  });

  it('heads the notes only of a topic with steps when notesHeading is withSteps', () => {
    renderGuide({
      props: { notesHeading: 'withSteps', topics: [IMPORT, STEPLESS] },
    });

    expect(getNotesHeadings()).toStrictEqual(['import']);
    expect(
      within(getSection('Export a file')).getAllByRole('listitem'),
    ).toHaveLength(1);
  });
});
