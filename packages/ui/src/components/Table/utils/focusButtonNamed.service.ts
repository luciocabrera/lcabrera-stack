import { isRendered } from './isRendered.service';

type FocusButtonNamedArgs = {
  readonly container: HTMLElement | null;
  readonly names: readonly string[];
};

export const focusButtonNamed = ({
  container,
  names,
}: FocusButtonNamedArgs) => {
  const buttons = [...(container?.querySelectorAll('button') ?? [])];
  const candidates = names.flatMap((name) =>
    buttons.filter(
      (button) =>
        button.getAttribute('aria-label') === name && isRendered(button),
    ),
  );

  for (const button of candidates) {
    button.focus();
    if (document.activeElement === button) return;
  }
};
