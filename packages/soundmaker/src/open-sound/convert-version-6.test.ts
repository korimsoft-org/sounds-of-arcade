import {describe, expect, it} from '@jest/globals';
import {convertVersion6} from './convert-version-6.ts';

describe('convertVersion6', () => {
  it.each([
    {
      name: 'moves the gate to the oscillator as its length and takes a switched-off slide away',
      row: {
        oscillator: {frequency: 440, slide: {active: false, frequency: 110}},
        envelope: {sustain: 0.6, gate: 0.7},
      },
      oscillator: {frequency: 440, length: 0.7, slide: null},
    },
    {
      name: 'keeps a switched-on slide',
      row: {
        oscillator: {frequency: 440, slide: {active: true, frequency: 110}},
        envelope: {sustain: 0.6, gate: 0.7},
      },
      oscillator: {
        frequency: 440,
        length: 0.7,
        slide: {active: true, frequency: 110},
      },
    },
  ])('$name', ({row, oscillator}) => {
    expect(convertVersion6({name: 'jump', rows: [row]})).toStrictEqual({
      name: 'jump',
      rows: [{...row, oscillator}],
    });
  });

  it.each([
    {file: {rows: 'two'}},
    {file: {rows: [7, {oscillator: 7, envelope: {}}, {oscillator: {}}]}},
  ])('leaves wrong or missing parts as they are: $file', ({file}) => {
    expect(convertVersion6(file)).toStrictEqual(file);
  });
});
