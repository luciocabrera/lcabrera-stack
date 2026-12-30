import type { ImagePosition } from '@lcabrera/ui/components/ImagePositioner';

import { Form } from '@lcabrera/ui/components/Form';
import { ImagePositioner } from '@lcabrera/ui/components/ImagePositioner';
import { PositionedImage } from '@lcabrera/ui/components/PositionedImage';
import * as stylex from '@stylexjs/stylex';
import { useState } from 'react';

import type { PortraitValues } from './ImagePositionerSection.constants';

import { ShowcaseSection } from '../ShowcaseSection';
import {
  FACE,
  PORTRAIT_FIELDS,
  PORTRAIT_SRC,
} from './ImagePositionerSection.constants';
import { styles } from './ImagePositionerSection.stylex';

export const ImagePositionerSection = () => {
  const [cover, setCover] = useState<ImagePosition>({
    size: 1,
    x: 0.5,
    y: 0.4,
  });

  const [portrait, setPortrait] = useState(FACE);

  return (
    <ShowcaseSection title='Image Positioner'>
      <div {...stylex.props(styles.row)}>
        <Form<PortraitValues>
          fields={PORTRAIT_FIELDS}
          hasSubmit={false}
          initialValues={{ portrait: FACE }}
          mode='edit'
        />
        <ImagePositioner
          aspectRatio={16 / 9}
          label='Cover'
          onChange={setCover}
          src={PORTRAIT_SRC}
          value={cover}
        />
        <ImagePositioner
          aspectRatio={3 / 4}
          label='Arched portrait'
          onChange={setPortrait}
          previewWidths={[120, 64]}
          shape='arch'
          src={PORTRAIT_SRC}
          value={portrait}
        />
        <ImagePositioner
          label='Missing image'
          onChange={setCover}
          src='data:image/webp,'
          value={cover}
        />
        <PositionedImage
          alt='The cover as a visitor sees it'
          aspectRatio={16 / 9}
          customStylex={styles.cover}
          src={PORTRAIT_SRC}
          value={cover}
        />
      </div>
    </ShowcaseSection>
  );
};
