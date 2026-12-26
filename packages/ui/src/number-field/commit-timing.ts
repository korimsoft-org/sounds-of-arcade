export const CommitTiming = {
  WhileTyping: 'while-typing',
  AfterEditing: 'after-editing',
} as const;

export type CommitTiming = (typeof CommitTiming)[keyof typeof CommitTiming];
