import { createContext } from 'react';

type SaveWidths = (widths: Readonly<Record<string, number>>) => void;

/** Saves the column widths of a table that holds its own rows and has a `columnWidthsKey`. */
export const TableWidthsSaveContext = createContext<SaveWidths | undefined>(
  undefined,
);

TableWidthsSaveContext.displayName = 'TableWidthsSaveContext';
