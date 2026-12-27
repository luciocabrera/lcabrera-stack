import type { TableColumn } from '@lcabrera/ui/components/Table';

import { Button } from '@lcabrera/ui/components/Button';
import { Table } from '@lcabrera/ui/components/Table';
import * as stylex from '@stylexjs/stylex';
import { useState } from 'react';

import type { OrderSave } from './TableLinesSection.types';

import { ShowcaseSection } from '../ShowcaseSection';
import { SAVES, SHORT_LINE_COUNT } from './TableLinesSection.constants';
import { styles } from './TableLinesSection.stylex';

export const TableLinesSection = () => {
  const [openSaves, setOpenSaves] = useState<readonly string[]>([]);

  const handleToggle = (id: string) => {
    setOpenSaves((current) =>
      current.includes(id)
        ? current.filter((open) => open !== id)
        : [...current, id],
    );
  };

  const rows = SAVES.map(({ changes, ...save }): OrderSave => {
    const isOpen = openSaves.includes(save.id);
    const shown = isOpen ? changes : changes.slice(0, SHORT_LINE_COUNT);
    const toggle = isOpen ? 'fewer' : 'all';

    return {
      ...save,
      after: shown.map(({ after }) => after),
      before: shown.map(({ before }) => before),
      field: shown.map(({ field }) => field),
      more: changes.length > SHORT_LINE_COUNT ? toggle : '',
    };
  });

  const columns: readonly TableColumn<OrderSave>[] = [
    { compact: 'hidden', isPrimaryKey: true, key: 'id', label: 'Id' },
    { compact: 'title', dataType: 'date', key: 'savedAt', label: 'Saved on' },
    { compact: 'title', key: 'person', label: 'Person' },
    {
      compact: 'title',
      isSortable: false,
      key: 'field',
      label: 'Field',
      renderLines: ({ field }) => field,
    },
    {
      isSortable: false,
      key: 'before',
      label: 'Before',
      renderLines: ({ before }) => before,
      shouldFitLabel: true,
    },
    {
      isSortable: false,
      key: 'after',
      label: 'After',
      renderLines: ({ after }) => after,
      width: 'fill',
    },
    {
      compact: 'full',
      isSortable: false,
      key: 'more',
      label: 'More',
      render: ({ id, more }) =>
        more !== '' && (
          <Button
            aria-expanded={more === 'fewer'}
            aria-label={`All changes of ${id}`}
            onClick={() => {
              handleToggle(id);
            }}
            size='sm'
            variant='outline'
          >
            Show {more}
          </Button>
        ),
    },
  ];

  const renderHistory = (title: string) => (
    <Table
      columns={columns}
      compactLayout='cards'
      layout='static'
      response={rows}
      title={title}
    />
  );

  return (
    <ShowcaseSection title='Table with several lines per row'>
      {renderHistory('Changes')}
      <div {...stylex.props(styles.narrow)}>
        {renderHistory('Changes in a narrow box')}
      </div>
    </ShowcaseSection>
  );
};
