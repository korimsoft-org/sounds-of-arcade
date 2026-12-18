import {describe, expect, it} from '@jest/globals';
import {
  type SoundFile,
  fileSlice,
  initialFile,
  nameTyped,
} from './fileSlice.ts';

describe('fileSlice', () => {
  it('opens with the name "sound"', () => {
    expect(fileSlice.reducer(undefined, {type: 'init'})).toStrictEqual({
      name: 'sound',
    });
  });

  it('keeps a typed name as it is typed, spaces and all: " hit/2 "', () => {
    const file: SoundFile = fileSlice.reducer(
      initialFile,
      nameTyped(' hit/2 '),
    );

    expect(file.name).toBe(' hit/2 ');
  });
});
