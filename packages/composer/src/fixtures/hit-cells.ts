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
