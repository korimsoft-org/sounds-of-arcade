import {fireEvent, screen} from '@testing-library/react';

export function typeAndPressEnter(label: string, text: string): void {
  const field: HTMLElement = screen.getByLabelText(label);
  fireEvent.change(field, {target: {value: text}});
  fireEvent.keyDown(field, {key: 'Enter'});
}

export function typeAndLeave(label: string, text: string): void {
  const field: HTMLElement = screen.getByLabelText(label);
  fireEvent.change(field, {target: {value: text}});
  fireEvent.blur(field);
}
