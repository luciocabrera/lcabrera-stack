const TEXT_ATTRIBUTES = ['aria-label', 'title', 'alt', 'placeholder'];

export const listUnmarkedTexts = (root: Element) =>
  [...root.querySelectorAll('*')]
    .flatMap((element) => [
      ...[...element.childNodes]
        .filter(({ nodeType }) => nodeType === Node.TEXT_NODE)
        .map(({ textContent }) => String(textContent)),
      ...TEXT_ATTRIBUTES.map((name) =>
        String(element.getAttribute(name) ?? ''),
      ),
    ])
    .filter((text) => /[a-z]/i.test(text) && !text.includes('«'));
