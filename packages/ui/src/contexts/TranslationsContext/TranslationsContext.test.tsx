// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { TranslationsProvider } from './TranslationsContext.provider';

const Probe = () => {
  const { common } = useTranslations();

  return <p>{`${common.accept} / ${common.cancel}`}</p>;
};

afterEach(cleanup);

describe('TranslationsProvider', () => {
  it('leaves a component in English without a provider', () => {
    render(<Probe />);

    expect(screen.getByText('Accept / Cancel')).toBeDefined();
  });

  it('replaces the texts it is given and follows a language change', () => {
    const { rerender } = render(
      <TranslationsProvider translations={{ common: { accept: 'Aceptar' } }}>
        <Probe />
      </TranslationsProvider>,
    );

    expect(screen.getByText('Aceptar / Cancel')).toBeDefined();

    rerender(
      <TranslationsProvider translations={{ common: { accept: 'Akkoord' } }}>
        <Probe />
      </TranslationsProvider>,
    );

    expect(screen.getByText('Akkoord / Cancel')).toBeDefined();
  });

  it('adds to the texts of the provider around it', () => {
    render(
      <TranslationsProvider translations={{ common: { accept: 'Aceptar' } }}>
        <TranslationsProvider translations={{ common: { cancel: 'Volver' } }}>
          <Probe />
        </TranslationsProvider>
      </TranslationsProvider>,
    );

    expect(screen.getByText('Aceptar / Volver')).toBeDefined();
  });
});
