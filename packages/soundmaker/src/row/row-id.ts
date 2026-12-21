export type RowId = string;

// Names the row an action of the oscillator, pitch or envelope box changes.
export type RowTarget = {
  rowId: RowId;
};

export type RowValue<T> = RowTarget & {
  value: T;
};
