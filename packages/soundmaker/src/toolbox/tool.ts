// The boxes a row can do without: they are pulled into it from the toolbox. In the order the signal flows, which is the order a row shows them in.
export const Tool = {
  Pitch: 'pitch',
  Envelope: 'envelope',
} as const;

export type Tool = (typeof Tool)[keyof typeof Tool];

export const toolNames: Record<Tool, string> = {
  [Tool.Pitch]: 'Pitch',
  [Tool.Envelope]: 'Envelope',
};
