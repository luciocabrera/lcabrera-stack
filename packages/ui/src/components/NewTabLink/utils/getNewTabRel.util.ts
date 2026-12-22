const NEW_TAB_REL = ['noopener', 'noreferrer'];

export const getNewTabRel = (extra = '') =>
  [...new Set([...NEW_TAB_REL, ...(extra.match(/\S+/gu) ?? [])])].join(' ');
