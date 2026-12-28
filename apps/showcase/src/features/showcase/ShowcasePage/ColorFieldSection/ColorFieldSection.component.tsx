import { Form } from '@lcabrera/ui/components/Form';

import type { ColorFieldValues } from './ColorFieldSection.constants';

import { ShowcaseSection } from '../ShowcaseSection';
import { COLOR_FIELDS } from './ColorFieldSection.constants';

export const ColorFieldSection = () => (
  <ShowcaseSection title='Color field'>
    <Form<ColorFieldValues>
      fields={COLOR_FIELDS}
      hasSubmit={false}
      initialValues={{ color: '#2f855a' }}
      mode='edit'
    />
  </ShowcaseSection>
);
