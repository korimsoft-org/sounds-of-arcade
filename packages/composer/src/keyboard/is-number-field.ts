// A number field uses keys such as Delete and Ctrl+Z itself, for the digits typed in it.
export function isNumberField(target: EventTarget | null): boolean {
  return target instanceof HTMLInputElement && target.type === 'number';
}
