export function cellsWide(count: number): string {
  return `calc(${count} * var(--cell-size))`;
}
