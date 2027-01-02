import {beforeEach, describe, expect, it} from '@jest/globals';
import {render, screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import RadioChoice from './RadioChoice.tsx';

let pickedSpeeds: number[];

function renderSpeedChoice(disabledOptions?: number[]): void {
  render(
    <RadioChoice
      legend="Speed"
      name="speed"
      options={[1, 2]}
      optionNames={{1: 'Slow', 2: 'Fast'}}
      disabledOptions={disabledOptions}
      picked={1}
      onPick={(speed: number) => pickedSpeeds.push(speed)}
    />,
  );
}

describe('RadioChoice', () => {
  beforeEach(() => {
    pickedSpeeds = [];
  });

  it('is a group named by its legend, with the picked option checked', () => {
    renderSpeedChoice();

    expect([
      screen.getByRole('group', {name: 'Speed'}).tagName,
      screen.getByLabelText<HTMLInputElement>('Slow').checked,
      screen.getByLabelText<HTMLInputElement>('Fast').checked,
    ]).toStrictEqual(['FIELDSET', true, false]);
  });

  it('gives the option itself, not its text, when one is picked', async () => {
    renderSpeedChoice();

    await userEvent.click(screen.getByLabelText('Fast'));

    expect(pickedSpeeds).toStrictEqual([2]);
  });

  it('greys out the disabled options and does not pick them', async () => {
    renderSpeedChoice([2]);

    await userEvent.click(screen.getByLabelText('Fast'));

    expect([
      screen.getByLabelText<HTMLInputElement>('Slow').disabled,
      screen.getByLabelText<HTMLInputElement>('Fast').disabled,
      pickedSpeeds,
    ]).toStrictEqual([false, true, []]);
  });
});
