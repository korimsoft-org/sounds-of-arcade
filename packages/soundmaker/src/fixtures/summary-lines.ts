export function summaryLines(smallBox: HTMLElement): (string | null)[] {
  return Array.from(
    smallBox.querySelectorAll('.small-box-line'),
    (line: Element) => line.textContent,
  );
}
