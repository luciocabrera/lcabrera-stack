import { Avatar } from '@lcabrera/ui/components/Avatar';
import { Form } from '@lcabrera/ui/components/Form';
import * as stylex from '@stylexjs/stylex';

import type { PersonValues } from './AvatarSection.constants';

import { ShowcaseSection } from '../ShowcaseSection';
import { PERSON_FIELDS } from './AvatarSection.constants';
import { styles } from './AvatarSection.stylex';

export const AvatarSection = () => (
  <ShowcaseSection title='Avatar'>
    <div {...stylex.props(styles.row)}>
      <Avatar color='#fffde7' name='Robin Vos' size='sm' />
      <Avatar color='#2f855a' name='Sam de Wit' />
      <Avatar name='Kim' size='lg' src='data:image/webp,' />
      <Avatar
        color='#1a1a1a'
        name='Alex Stone'
        size='xl'
        src='/avatar-example.svg'
      />
    </div>
    <Form<PersonValues>
      fields={PERSON_FIELDS}
      hasSubmit={false}
      initialValues={{ person: 'alex' }}
      mode='edit'
    />
  </ShowcaseSection>
);
