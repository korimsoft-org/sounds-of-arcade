import {describe, expect, it} from '@jest/globals';
import {isInNumberField} from './is-in-number-field.ts';

function isKeyInNumberField(target: HTMLElement): boolean | undefined {
  let isInside: boolean | undefined;
  target.addEventListener('keydown', (event: KeyboardEvent) => {
    isInside = isInNumberField(event);
  });
  target.dispatchEvent(new KeyboardEvent('keydown', {key: 'Delete'}));
  return isInside;
}

function anInput(type: string): HTMLInputElement {
  const input: HTMLInputElement = document.createElement('input');
  input.type = type;
  return input;
}

describe('isInNumberField', () => {
  it.each([
    {place: 'a number field', target: anInput('number'), isInside: true},
    {place: 'a radio button', target: anInput('radio'), isInside: false},
    {
      place: 'a button',
      target: document.createElement('button'),
      isInside: false,
    },
  ])('is $isInside for a key pressed in $place', ({target, isInside}) => {
    expect(isKeyInNumberField(target)).toBe(isInside);
  });
});
