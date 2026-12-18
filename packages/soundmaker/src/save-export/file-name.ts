const charactersFileNamesCannotHold: RegExp = /[/\\:*?"<>|]/g;

export function isBlankName(name: string): boolean {
  return name.trim() === '';
}

export function toFileName(name: string, extension: string): string {
  return `${name.trim().replace(charactersFileNamesCannotHold, '-')}.${extension}`;
}
