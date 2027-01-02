import {userEvent} from '@testing-library/user-event';

export function queryCell(
  row: string,
  bar: number,
  columnInBar: number,
  container: ParentNode = document,
): HTMLElement | null {
  return container.querySelector<HTMLElement>(
    `[data-row="${row}"][data-bar="${bar}"][data-column="${columnInBar}"]`,
  );
}

export function getCell(
  row: string,
  bar: number,
  columnInBar: number,
  container: ParentNode = document,
): HTMLElement {
  const cell: HTMLElement | null = queryCell(row, bar, columnInBar, container);
  if (cell === null) {
    throw new Error(`No cell in row ${row}, bar ${bar}, column ${columnInBar}`);
  }
  return cell;
}

export async function clickCell(
  row: string,
  bar: number,
  columnInBar: number,
  container: ParentNode = document,
): Promise<void> {
  await userEvent.click(getCell(row, bar, columnInBar, container));
}

export function queryNote(
  row: string,
  bar: number,
  splitColumnInBar: number,
  noteNumber: number,
): HTMLElement | null {
  return document.querySelector<HTMLElement>(
    `[data-row="${row}"][data-bar="${bar}"][data-column="${splitColumnInBar}"][data-note="${noteNumber}"]`,
  );
}

export function getNote(
  row: string,
  bar: number,
  splitColumnInBar: number,
  noteNumber: number,
): HTMLElement {
  const note: HTMLElement | null = queryNote(
    row,
    bar,
    splitColumnInBar,
    noteNumber,
  );
  if (note === null) {
    throw new Error(
      `No note ${noteNumber} in row ${row}, bar ${bar}, column ${splitColumnInBar}`,
    );
  }
  return note;
}

export async function dragCell(
  target: HTMLElement,
  ...heights: number[]
): Promise<void> {
  await userEvent.pointer([
    {keys: '[MouseLeft>]', target, coords: {clientY: 100}},
    ...heights.map((clientY: number) => ({target, coords: {clientY}})),
    {keys: '[/MouseLeft]', target},
  ]);
}
