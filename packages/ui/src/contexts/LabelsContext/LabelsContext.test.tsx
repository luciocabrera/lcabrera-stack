// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { useLabels } from '#ui/hooks/useLabels.hook';

import { LabelsProvider } from './LabelsContext.provider';

const Probe = () => {
  const { common } = useLabels();

  return <p>{`${common.accept} / ${common.cancel}`}</p>;
};

afterEach(cleanup);

describe('LabelsProvider', () => {
  it('leaves a component in English without a provider', () => {
    render(<Probe />);

    expect(screen.getByText('Accept / Cancel')).toBeDefined();
  });

  it('replaces the texts it is given and follows a language change', () => {
    const { rerender } = render(
      <LabelsProvider labels={{ common: { accept: 'Aceptar' } }}>
        <Probe />
      </LabelsProvider>,
    );

    expect(screen.getByText('Aceptar / Cancel')).toBeDefined();

    rerender(
      <LabelsProvider labels={{ common: { accept: 'Akkoord' } }}>
        <Probe />
      </LabelsProvider>,
    );

    expect(screen.getByText('Akkoord / Cancel')).toBeDefined();
  });
});
