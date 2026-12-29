export function numberedName(patternNumber: number): string {
  return `Pattern ${patternNumber}`;
}

export function nextNumberAfter(name: string, nextNumber: number): number {
  const takenNumber: string | undefined = /^Pattern (\d+)$/.exec(name)?.[1];
  return takenNumber === undefined
    ? nextNumber
    : Math.max(nextNumber, Number(takenNumber) + 1);
}
