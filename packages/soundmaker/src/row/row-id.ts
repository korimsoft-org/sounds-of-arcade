export type RowId = string;

export type RowTarget = {
  rowId: RowId;
};

export type RowValue<T> = RowTarget & {
  value: T;
};
