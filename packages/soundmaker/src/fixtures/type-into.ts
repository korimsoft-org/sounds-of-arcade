import {screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';

async function typeInto(label: string, text: string): Promise<void> {
  const field: HTMLElement = screen.getByLabelText(label);
  await userEvent.clear(field);
  await userEvent.type(field, text);
}

export async function typeAndPressEnter(
  label: string,
  text: string,
): Promise<void> {
  await typeInto(label, text);
  await userEvent.keyboard('{Enter}');
}

export async function typeAndLeave(label: string, text: string): Promise<void> {
  await typeInto(label, text);
  await userEvent.tab();
}
