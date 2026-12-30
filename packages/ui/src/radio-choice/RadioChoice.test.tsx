import {beforeEach, describe, expect, it} from '@jest/globals';
import {render, screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import RadioChoice from './RadioChoice.tsx';

let pickedSpeeds: number[];

describe('RadioChoice', () => {
  beforeEach(() => {
    pickedSpeeds = [];
    render(
      <RadioChoice
        legend="Speed"
        name="speed"
        options={[1, 2]}
        optionNames={{1: 'Slow', 2: 'Fast'}}
        picked={1}
        onPick={(speed: number) => pickedSpeeds.push(speed)}
      />,
    );
  });

  it('is a group named by its legend, with the picked option checked', () => {
    expect([
      screen.getByRole('group', {name: 'Speed'}).tagName,
      screen.getByLabelText<HTMLInputElement>('Slow').checked,
      screen.getByLabelText<HTMLInputElement>('Fast').checked,
    ]).toStrictEqual(['FIELDSET', true, false]);
  });

  it('gives the option itself, not its text, when one is picked', async () => {
    await userEvent.click(screen.getByLabelText('Fast'));

    expect(pickedSpeeds).toStrictEqual([2]);
  });
});
