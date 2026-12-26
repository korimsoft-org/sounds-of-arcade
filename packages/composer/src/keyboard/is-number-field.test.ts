import {describe, expect, it} from '@jest/globals';
import {isNumberField} from './is-number-field.ts';

function anInput(type: string): HTMLInputElement {
  const input: HTMLInputElement = document.createElement('input');
  input.type = type;
  return input;
}

describe('isNumberField', () => {
  it.each([
    {element: 'a number field', target: anInput('number'), expected: true},
    {element: 'a radio button', target: anInput('radio'), expected: false},
    {
      element: 'a button',
      target: document.createElement('button'),
      expected: false,
    },
  ])('is $expected for $element', ({target, expected}) => {
    expect(isNumberField(target)).toBe(expected);
  });
});
