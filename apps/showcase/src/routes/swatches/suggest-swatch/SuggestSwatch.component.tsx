import { Form, SectionCard } from '@lcabrera/ui';
import { useActionData } from 'react-router';

import type { action } from './suggest-swatch.action';
import type { SuggestSwatchValues } from './SuggestSwatch.types';

import { FIELDS } from './SuggestSwatch.constants';

export const SuggestSwatch = () => {
  const actionData = useActionData<typeof action>();

  return (
    <SectionCard
      description='Send the name and the colours of a swatch to add.'
      title='Suggest a swatch'
    >
      {actionData?.isSent ? (
        <p role='status'>Thank you. The suggestion was sent.</p>
      ) : (
        <Form<SuggestSwatchValues>
          cancelTo='/swatches'
          fields={FIELDS}
          isFooterPinned={false}
          mode='create'
          serverErrors={actionData?.errors}
          submitLabel='Send suggestion'
        />
      )}
    </SectionCard>
  );
};
