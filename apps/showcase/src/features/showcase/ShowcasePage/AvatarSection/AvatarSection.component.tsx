import { Avatar } from '@lcabrera/ui/components/Avatar';
import * as stylex from '@stylexjs/stylex';

import { ShowcaseSection } from '../ShowcaseSection';
import { styles } from './AvatarSection.stylex';

export const AvatarSection = () => (
  <ShowcaseSection title='Avatar'>
    <div {...stylex.props(styles.row)}>
      <Avatar color='#fffde7' name='Robin Vos' size='sm' />
      <Avatar color='#2f855a' name='Sam de Wit' />
      <Avatar name='Kim' size='lg' src='/no-such-picture.webp' />
      <Avatar
        color='#1a1a1a'
        name='Alex Stone'
        size='xl'
        src='/avatar-example.svg'
      />
    </div>
  </ShowcaseSection>
);
