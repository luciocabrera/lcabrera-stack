import type { Locator, Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { openGrid, openSettings, selectTab } from './grid';

type Rgb = readonly [number, number, number];

const NON_TEXT_CONTRAST = 3;

const THEMES = ['light', 'dark', 'sand', 'dusk'] as const;

const openSwitch = async (page: Page, theme: string) => {
  const url = it.info().project.use.baseURL ?? '';

  await page
    .context()
    .addCookies([{ name: 'react-router-theme', url, value: theme }]);
  await openGrid(page, '/skill-scores');
  await openSettings(page);
  await selectTab(page, 'Columns');

  return page.getByRole('switch', { exact: true, name: 'Show Clarity' });
};

const luminanceOf = (rgb: Rgb) => {
  const [red, green, blue] = rgb.map((channel) => {
    const value = channel / 255;

    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

const contrastOf = (left: Rgb, right: Rgb) => {
  const luminances = [luminanceOf(left), luminanceOf(right)];

  return (Math.max(...luminances) + 0.05) / (Math.min(...luminances) + 0.05);
};

const readPainted = async (control: Locator) => {
  const track = control.locator('..');
  const knob = track.locator('[aria-hidden="true"]').first();

  await track.scrollIntoViewIfNeeded();
  const shot = await track.screenshot({ animations: 'disabled' });
  const trackBox = await track.boundingBox();
  const knobBox = await knob.boundingBox();

  if (trackBox === null || knobBox === null) throw new Error('nothing drawn');

  const left = knobBox.x - trackBox.x;
  const right = trackBox.width - left - knobBox.width;

  return track.evaluate(
    async (_, { height, knobSize, knobX, png, trackX, width }) => {
      const bytes = Uint8Array.from(
        atob(png),
        (char) => char.codePointAt(0) ?? 0,
      );
      const image = await createImageBitmap(new Blob([bytes]));
      const canvas = new OffscreenCanvas(image.width, image.height);
      const context = canvas.getContext('2d');

      if (context === null) throw new Error('no canvas to read pixels from');

      context.drawImage(image, 0, 0);
      const scale = image.width / width;
      const at = (x: number, y: number) => {
        const [red = 0, green = 0, blue = 0] = context.getImageData(
          Math.round(x * scale),
          Math.round(y * scale),
          1,
          1,
        ).data;

        return [red, green, blue] as const;
      };
      const middle = height / 2;
      const steps = Array.from(
        { length: 41 },
        (_step, index) => ((index - 20) / 20) * (knobSize / 4),
      );

      return {
        inside: steps.flatMap((x) =>
          steps.map((y) => at(knobX + x, middle + y)),
        ),
        knob: at(knobX, middle - knobSize / 2 + 2),
        track: at(trackX, middle),
      };
    },
    {
      height: trackBox.height,
      knobSize: knobBox.width,
      knobX: left + knobBox.width / 2,
      png: shot.toString('base64'),
      trackX: left > right ? left / 2 : trackBox.width - right / 2,
      width: trackBox.width,
    },
  );
};

it.use({ deviceScaleFactor: 4 });

for (const theme of THEMES) {
  it(`the knob of a switch stands out from its track in the ${theme} theme`, async ({
    page,
  }) => {
    const control = await openSwitch(page, theme);

    await expect(control).toBeChecked();
    const on = await readPainted(control);

    expect
      .soft(contrastOf(on.knob, on.track), 'on, the knob on the track')
      .toBeGreaterThanOrEqual(NON_TEXT_CONTRAST);
    expect
      .soft(
        Math.max(...on.inside.map((pixel) => contrastOf(pixel, on.knob))),
        'on, the icon on the knob',
      )
      .toBeGreaterThanOrEqual(NON_TEXT_CONTRAST);

    await control.locator('..').click();
    await expect(control).not.toBeChecked();
    const off = await readPainted(control);

    expect
      .soft(contrastOf(off.knob, off.track), 'off, the knob on the track')
      .toBeGreaterThanOrEqual(NON_TEXT_CONTRAST);
  });
}
