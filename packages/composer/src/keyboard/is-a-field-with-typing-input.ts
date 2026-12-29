const typingFieldTypes: string[] = ['number', 'text'];

export function isAFieldWithTypingInput(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLInputElement && typingFieldTypes.includes(target.type)
  );
}
