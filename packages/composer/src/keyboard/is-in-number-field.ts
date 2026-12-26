// A number field uses keys such as Delete and Ctrl+Z itself, for the digits typed in it.
export function isInNumberField(event: KeyboardEvent): boolean {
  return (
    event.target instanceof HTMLInputElement && event.target.type === 'number'
  );
}
