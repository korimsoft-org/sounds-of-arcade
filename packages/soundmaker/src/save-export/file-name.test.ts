import {describe, expect, it} from '@jest/globals';
import {isBlankName, toFileName} from './file-name.ts';

describe('toFileName', () => {
  it.each([
    ['jump', 'wav', 'jump.wav'],
    ['jump', 'json', 'jump.json'],
    ['  laser shot  ', 'wav', 'laser shot.wav'],
    ['hit/2', 'wav', 'hit-2.wav'],
    ['a\\b:c*d?e"f<g>h|i', 'wav', 'a-b-c-d-e-f-g-h-i.wav'],
  ])(
    'names %j with .%s as %j',
    (name: string, extension: string, fileName: string) => {
      expect(toFileName(name, extension)).toBe(fileName);
    },
  );
});

describe('isBlankName', () => {
  it.each([
    ['', true],
    ['   ', true],
    ['jump', false],
    [' jump ', false],
  ])('says %j is blank: %s', (name: string, isBlank: boolean) => {
    expect(isBlankName(name)).toBe(isBlank);
  });
});
