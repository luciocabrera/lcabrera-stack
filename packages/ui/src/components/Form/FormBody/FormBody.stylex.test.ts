import { describe, expect, it } from 'vite-plus/test';

import { compileStylexCode } from '#ui/utils/tests/compileStylexCode.util';
import { readStylexRules } from '#ui/utils/tests/readStylexRules.util';

import { formFooterVars } from './formFooter.stylex';

const SOURCES = import.meta.glob<string>('./FormBody.stylex.ts', {
  eager: true,
  import: 'default',
  query: '?raw',
});

const code = await compileStylexCode({
  path: 'components/Form/FormBody/FormBody.stylex.ts',
  source: SOURCES['./FormBody.stylex.ts'] ?? '',
});

const rules = readStylexRules(code);

const CLIP_KEYFRAMES =
  '{from{clip-path:inset(-100vmax -100vmax calc(100% + 1px) -100vmax);}to{clip-path:inset(-100vmax -100vmax 1px -100vmax);}}';

const readVarValue = (variable: string) =>
  rules.find((rule) => `var(${rule.property})` === variable)?.value;

const readKeyframesBody = (name: string | undefined) => {
  const compact = code.replaceAll(/\s+/gu, ' ');
  const start = compact.indexOf(`@keyframes ${name}{`);

  return start === -1
    ? undefined
    : compact.slice(
        start + `@keyframes ${name}`.length,
        compact.indexOf('}}', start) + 2,
      );
};

describe('FormBody styles', () => {
  it('binds the fields animation to keyframes that clip the list one pixel above the end of its timeline', () => {
    const name = readVarValue(formFooterVars.fieldsAnimation);

    expect(name).not.toBe('none');
    expect(readKeyframesBody(name)).toBe(CLIP_KEYFRAMES);
  });

  it('pins the footer with the same style that binds the animation', () => {
    expect(readVarValue(formFooterVars.position)).toBe('sticky');
  });
});
