import {describe, expect, it} from '@jest/globals';
import {render, screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import Switch from './Switch.tsx';

function theSwitch(): HTMLInputElement {
  return screen.getByRole<HTMLInputElement>('switch', {name: 'Loop'});
}

describe('Switch', () => {
  it.each([
    {isOn: true, state: 'on'},
    {isOn: false, state: 'off'},
  ])('is named by its label and stands $state', ({isOn}) => {
    render(<Switch label="Loop" isOn={isOn} onSwitch={() => {}} />);

    expect(theSwitch().checked).toBe(isOn);
  });

  it.each([
    {isOn: false, reported: true},
    {isOn: true, reported: false},
  ])(
    'reports $reported on a click while it is $isOn',
    async ({isOn, reported}) => {
      const reports: boolean[] = [];
      render(
        <Switch
          label="Loop"
          isOn={isOn}
          onSwitch={(isNowOn: boolean) => reports.push(isNowOn)}
        />,
      );

      await userEvent.click(theSwitch());

      expect(reports).toStrictEqual([reported]);
    },
  );
});
