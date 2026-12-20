import {describe, expect, it} from '@jest/globals';
import {displayedNumber} from './displayed-number.ts';

describe('displayedNumber', () => {
  it.each([
    {value: 0.123456, text: '0.123'},
    {value: 0.5, text: '0.5'},
    {value: 0.1 + 0.2, text: '0.3'},
    {value: 440, text: '440'},
    {value: -0.0004, text: '0'},
  ])(
    'shows $value as $text',
    ({value, text}: {value: number; text: string}) => {
      expect(displayedNumber(value)).toBe(text);
    },
  );
});
