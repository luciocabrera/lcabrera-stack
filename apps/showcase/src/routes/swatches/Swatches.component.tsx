import { Title } from '@lcabrera/ui/components/Title';
import * as stylex from '@stylexjs/stylex';

import { SWATCHES } from './swatches.constants';
import { stillHeader, styles } from './swatches.stylex';
import { SwatchLink } from './SwatchLink.component';

export const Swatches = () => (
  <div {...stylex.props(styles.page)}>
    <header {...stylex.props(stillHeader)}>
      <Title level={1} variant='plain'>
        Swatches
      </Title>
    </header>
    <ul {...stylex.props(styles.list)}>
      {SWATCHES.map((swatch) => (
        <li key={swatch.id}>
          <SwatchLink swatch={swatch} />
        </li>
      ))}
    </ul>
  </div>
);
