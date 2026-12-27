import {describe, expect, it} from '@jest/globals';
import {
  type Export,
  exportDialogClosed,
  exportDialogOpened,
  exportSlice,
  initialExport,
  jsonPicked,
  nameTyped,
  wavPicked,
} from './exportSlice.ts';

describe('exportSlice', () => {
  it('opens with the dialog closed, the name "sound" and both WAV and JSON ticked', () => {
    expect(exportSlice.reducer(undefined, {type: 'init'})).toStrictEqual({
      isDialogOpen: false,
      name: 'sound',
      isWavPicked: true,
      isJsonPicked: true,
    });
  });

  it('opens and closes the dialog', () => {
    const openedExport: Export = exportSlice.reducer(
      initialExport,
      exportDialogOpened(),
    );
    const closedExport: Export = exportSlice.reducer(
      openedExport,
      exportDialogClosed(),
    );

    expect([
      openedExport.isDialogOpen,
      closedExport.isDialogOpen,
    ]).toStrictEqual([true, false]);
  });

  it('keeps a typed name as it is typed, spaces and all: " hit/2 "', () => {
    const exportWithTypedName: Export = exportSlice.reducer(
      initialExport,
      nameTyped(' hit/2 '),
    );

    expect(exportWithTypedName.name).toBe(' hit/2 ');
  });

  it('unticks WAV and JSON one by one', () => {
    const withoutWav: Export = exportSlice.reducer(
      initialExport,
      wavPicked(false),
    );
    const withoutBoth: Export = exportSlice.reducer(
      withoutWav,
      jsonPicked(false),
    );

    expect([
      withoutWav.isWavPicked,
      withoutWav.isJsonPicked,
      withoutBoth.isJsonPicked,
    ]).toStrictEqual([false, true, false]);
  });
});
