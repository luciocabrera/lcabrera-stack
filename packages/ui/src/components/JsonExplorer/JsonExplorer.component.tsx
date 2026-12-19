import * as stylex from '@stylexjs/stylex';

import { CopyButton } from '#ui/components/CopyButton';
import { Table } from '#ui/components/Table';
import { Tabs } from '#ui/components/Tabs';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { JsonExplorerProps } from './JsonExplorer.types';

import { styles } from './JsonExplorer.stylex';

export const JsonExplorer = ({ sections }: JsonExplorerProps) => {
  const { copy } = useTranslations();

  return (
    <Tabs
      tabs={sections.map((section) => ({
        children: (
          <>
            <div {...stylex.props(styles.sectionHeader)}>
              <CopyButton
                label={copy.rawJson}
                value={JSON.stringify(section.rows, undefined, 2)}
              />
            </div>
            <Table
              columns={section.columns}
              response={section.rows}
              title={section.label}
            />
          </>
        ),
        header: section.label,
        key: section.label,
      }))}
    />
  );
};
