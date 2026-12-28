import {describe, expect, it} from '@jest/globals';
import {isAFieldWithTypingInput} from './is-a-field-with-typing-input.ts';

function anInput(type: string): HTMLInputElement {
  const input: HTMLInputElement = document.createElement('input');
  input.type = type;
  return input;
}

describe('isAFieldWithTypingInput', () => {
  it.each([
    {element: 'a number field', target: anInput('number'), expected: true},
    {element: 'a text field', target: anInput('text'), expected: true},
    {element: 'a radio button', target: anInput('radio'), expected: false},
    {
      element: 'a button',
      target: document.createElement('button'),
      expected: false,
    },
  ])('is $expected for $element', ({target, expected}) => {
    expect(isAFieldWithTypingInput(target)).toBe(expected);
  });
});
