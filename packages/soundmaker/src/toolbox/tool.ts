// The boxes a row can do without: they are pulled into it from the toolbox.
export const Tool = {
  Pitch: 'pitch',
  Envelope: 'envelope',
} as const;

export type Tool = (typeof Tool)[keyof typeof Tool];

export const toolNames: Record<Tool, string> = {
  [Tool.Pitch]: 'Pitch',
  [Tool.Envelope]: 'Envelope',
};
