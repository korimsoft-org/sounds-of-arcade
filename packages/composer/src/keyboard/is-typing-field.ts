const typingFieldTypes: string[] = ['number', 'text'];

// A field one types in uses keys such as Delete and Ctrl+Z itself.
export function isTypingField(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLInputElement && typingFieldTypes.includes(target.type)
  );
}
