import {screen} from '@testing-library/react';

export function exportDialog(): HTMLDialogElement {
  return screen.getByRole('dialog', {hidden: true});
}

export function button(name: string): HTMLButtonElement {
  return screen.getByRole('button', {name, hidden: true});
}

export function checkbox(name: string): HTMLInputElement {
  return screen.getByRole('checkbox', {name, hidden: true});
}

export function nameField(): HTMLInputElement {
  return screen.getByLabelText('Name');
}
