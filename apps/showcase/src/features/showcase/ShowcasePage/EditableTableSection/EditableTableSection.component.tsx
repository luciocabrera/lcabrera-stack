import type { TableColumn } from '@lcabrera/ui/components/Table';

import { Table } from '@lcabrera/ui/components/Table';
import { TextInput } from '@lcabrera/ui/components/TextInput';
import { useState } from 'react';

import type { EditableLine } from './EditableTableSection.types';

import { ShowcaseSection } from '../ShowcaseSection';
import { INITIAL_LINES } from './EditableTableSection.constants';

export const EditableTableSection = () => {
  const [lines, setLines] = useState(INITIAL_LINES);

  const handleDescriptionChange = (changed: EditableLine) => {
    setLines((current) =>
      current.map((line) => (line.id === changed.id ? changed : line)),
    );
  };

  const columns: readonly TableColumn<EditableLine>[] = [
    { key: 'id', label: 'Line' },
    {
      key: 'description',
      label: 'Description',
      render: ({ description, id }) => (
        <TextInput
          aria-label={`Description of line ${id}`}
          onChange={(event) => {
            handleDescriptionChange({ description: event.target.value, id });
          }}
          value={description}
        />
      ),
    },
  ];

  return (
    <ShowcaseSection title='Editable Table'>
      <Table
        columns={columns}
        compactLayout='cards'
        layout='static'
        response={lines}
      />
    </ShowcaseSection>
  );
};
